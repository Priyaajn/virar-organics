
import crypto from "crypto";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// Generate a unique-looking order reference.
const generateOrderNumber = () =>
  `VO-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

// Delivery address validation.
const requiredAddressFields = [
  "name",
  "phone",
  "street",
  "city",
  "state",
  "postalCode",
];

const validateAddress = (address) => {
  if (!address) return "Delivery address is required.";

  for (const field of requiredAddressFields) {
    if (!String(address[field] || "").trim()) {
      return `${field} is required in the delivery address.`;
    }
  }

  if (!/^[0-9]{10}$/.test(String(address.phone).trim())) {
    return "Please provide a valid 10-digit phone number.";
  }

  return null;
};

// Normalize product IDs from cart items.
const getProductId = (item) => {
  const product = item.product;

  return String(
    item.productId ||
      (typeof product === "object" ? product?._id : product) ||
      ""
  ).trim();
};

// ======================================================
// CUSTOMER: CREATE COD ORDER
// Stock is deducted only when the order is created.
// MongoDB transaction rolls back stock if order creation fails.
// ======================================================
export const createOrder = async (req, res) => {
  const { items, deliveryAddress, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Your cart is empty.",
    });
  }

  if (paymentMethod !== "COD") {
    return res.status(400).json({
      success: false,
      message: "Use the Razorpay checkout endpoint for online payments.",
    });
  }

  const addressError = validateAddress(deliveryAddress);

  if (addressError) {
    return res.status(400).json({
      success: false,
      message: addressError,
    });
  }

  // Combine duplicate products in the cart.
  const quantities = new Map();

  for (const item of items) {
    const productId = getProductId(item);
    const quantity = Number(item.quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product in cart.",
      });
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid product quantity.",
      });
    }

    const nextQuantity = (quantities.get(productId) || 0) + quantity;

    if (!Number.isSafeInteger(nextQuantity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid total product quantity.",
      });
    }

    quantities.set(productId, nextQuantity);
  }

  let session;

  try {
    session = await mongoose.startSession();

    let createdOrder = null;

    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotal = 0;

      for (const [productId, quantity] of quantities.entries()) {
        // Atomic stock deduction: succeeds only if enough stock exists.
        const product = await Product.findOneAndUpdate(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!product) {
          const existingProduct = await Product.findById(productId)
            .session(session);

          if (!existingProduct || !existingProduct.isActive) {
            throw new Error("One or more products are unavailable.");
          }

          throw new Error(
            `Insufficient stock for ${existingProduct.name}. Available stock: ${existingProduct.stock}.`
          );
        }

        const price = Number(product.price);

        if (!Number.isFinite(price) || price < 0) {
          throw new Error(`Invalid price for ${product.name}.`);
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0] || "",
          price,
          quantity,
        });

        subtotal += price * quantity;
      }

      subtotal = Math.round((subtotal + Number.EPSILON) * 100) / 100;

      const shippingFee = subtotal >= 999 ? 0 : 50;

      const totalAmount =
        Math.round((subtotal + shippingFee + Number.EPSILON) * 100) / 100;

      // Create order in the same transaction as stock deduction.
      const orders = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            user: req.user._id,
            items: orderItems,
            deliveryAddress,
            subtotal,
            shippingFee,
            totalAmount,
            paymentMethod: "COD",
            paymentStatus: "Pending",
            orderStatus: "Pending",
            stockReserved: true,
            stockRestored: false,
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Create COD order failed:", error);

    const isStockError =
      error.message.includes("Insufficient stock") ||
      error.message.includes("unavailable");

    return res.status(isStockError ? 409 : 400).json({
      success: false,
      message: error.message || "Unable to place order.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// ======================================================
// CUSTOMER: GET OWN ORDERS
// ======================================================
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get my orders failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// ======================================================
// ADMIN: GET ALL ORDERS
// ======================================================
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get all orders failed:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// ======================================================
// INTERNAL: CANCEL ORDER AND RESTORE STOCK EXACTLY ONCE
// ======================================================
const cancelOrderAndRestoreStock = async (orderId, userId = null) => {
  const session = await mongoose.startSession();

  let cancelledOrder = null;

  try {
    await session.withTransaction(async () => {
      const filter = {
        _id: orderId,
        orderStatus: "Pending",
        paymentStatus: { $in: ["Pending", "Failed"] },
        stockReserved: true,
        stockRestored: false,
      };

      if (userId) {
        filter.user = userId;
      }

      // Claim the order first. A second cancellation cannot claim it.
      const claimedOrder = await Order.findOneAndUpdate(
        filter,
        {
          $set: {
            orderStatus: "Cancelled",
            stockRestored: true,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!claimedOrder) {
        throw new Error(
          "This order cannot be cancelled. It may already be processed, paid, shipped, or cancelled."
        );
      }

      // Restore every product's reserved quantity.
      for (const item of claimedOrder.items) {
        const result = await Product.updateOne(
          { _id: item.product },
          {
            $inc: {
              stock: item.quantity,
            },
          },
          { session }
        );

        if (result.matchedCount !== 1) {
          throw new Error(
            `Could not restore stock for product ${item.name}.`
          );
        }
      }

      cancelledOrder = claimedOrder;
    });

    return cancelledOrder;
  } finally {
    await session.endSession();
  }
};

// ======================================================
// CUSTOMER: CANCEL OWN PENDING ORDER
// ======================================================
export const cancelMyOrder = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const cancelledOrder = await cancelOrderAndRestoreStock(
      req.params.id,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: "Order cancelled and stock restored.",
      order: cancelledOrder,
    });
  } catch (error) {
    console.error("Customer order cancellation failed:", error);

    const statusCode = error.message.includes("cannot be cancelled")
      ? 409
      : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Unable to cancel order.",
    });
  }
};

// ======================================================
// ADMIN: UPDATE ORDER STATUS
// COD: Pending -> Shipped -> Delivered
// COD payment becomes Paid on delivery.
// RAZORPAY: Pending -> Paid -> Shipped -> Delivered
// Razorpay Paid status must come from verified payment.
// ======================================================
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Paid",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Cancellation uses the transactional stock-restoration function.
    if (status === "Cancelled") {
      const cancelledOrder = await cancelOrderAndRestoreStock(order._id);

      return res.status(200).json({
        success: true,
        message: "Order cancelled and stock restored.",
        order: cancelledOrder,
      });
    }

    if (order.orderStatus === "Cancelled") {
      return res.status(409).json({
        success: false,
        message: "A cancelled order cannot be updated.",
      });
    }

    // Repeating the current status is harmless.
    if (status === order.orderStatus) {
      return res.status(200).json({
        success: true,
        message: "Order status is already up to date.",
        order,
      });
    }

    const transitions =
      order.paymentMethod === "COD"
        ? {
            Pending: ["Shipped"],
            Paid: ["Shipped"],
            Shipped: ["Delivered"],
            Delivered: [],
          }
        : {
            Pending: ["Paid"],
            Paid: ["Shipped"],
            Shipped: ["Delivered"],
            Delivered: [],
          };

    if (!transitions[order.orderStatus]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${order.orderStatus} to ${status}.`,
      });
    }

    // Razorpay orders can only become Paid after verification.
    if (
      status === "Paid" &&
      order.paymentMethod === "RAZORPAY" &&
      order.paymentStatus !== "Paid"
    ) {
      return res.status(409).json({
        success: false,
        message: "Razorpay payment must be verified before marking the order Paid.",
      });
    }

    const updateFields = {
      orderStatus: status,
    };

    // COD payment is collected when delivery is completed.
    if (status === "Delivered" && order.paymentMethod === "COD") {
      updateFields.paymentStatus = "Paid";
    }

    // Compare-and-update prevents two admins from applying conflicting
    // status changes to the same order at the same time.
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
      },
      {
        $set: updateFields,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "This order was updated by another request. Refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status failed:", error);

    const statusCode = error.message.includes("cannot be cancelled")
      ? 409
      : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Unable to update order.",
    });
  }
};
