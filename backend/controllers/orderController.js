
import crypto from "crypto";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const generateOrderNumber = () =>
  `VO-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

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

// Create a COD order. Stock reservations and order creation are one transaction.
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

  const quantities = new Map();

  for (const item of items) {
    const productId = String(item.productId || item.product || "").trim();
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

  const session = await mongoose.startSession();
  let createdOrder = null;
  let orderError = null;

  try {
    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotal = 0;

      for (const [productId, quantity] of quantities.entries()) {
        // Reserve only when the product is active and enough stock remains.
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

          throw new Error(`Insufficient stock for ${existingProduct.name}.`);
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0] || "",
          price: product.price,
          quantity,
        });

        subtotal += product.price * quantity;
      }

      subtotal = Math.round((subtotal + Number.EPSILON) * 100) / 100;
      const shippingFee = subtotal >= 999 ? 0 : 50;
      const totalAmount = Math.round(
        (subtotal + shippingFee + Number.EPSILON) * 100
      ) / 100;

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
    orderError = error;
    console.error("Create order failed:", orderError);

    return res.status(400).json({
      success: false,
      message: orderError.message || "Unable to place order.",
    });
  } finally {
    await session.endSession();
  }
};

// Get logged-in customer's orders.
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 });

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

// Admin: Get all customer orders.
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

// Cancel an order and restore stock exactly once, in the same transaction.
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

      // Claim the cancellation and stock restoration atomically.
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

      for (const item of claimedOrder.items) {
        const result = await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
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

// Customer: Cancel own order.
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

// Admin: Update order status.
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

    const transitions = {
      Pending: ["Paid"],
      Paid: ["Shipped"],
      Shipped: ["Delivered"],
      Delivered: [],
    };

    if (
      status !== order.orderStatus &&
      !transitions[order.orderStatus]?.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${order.orderStatus} to ${status}.`,
      });
    }

    // Razorpay payments must only be marked Paid by verified checkout/webhook.
    if (
      status === "Paid" &&
      order.paymentMethod === "RAZORPAY" &&
      order.paymentStatus !== "Paid"
    ) {
      return res.status(409).json({
        success: false,
        message: "Razorpay payments can only be marked Paid after payment verification.",
      });
    }

    if (status === "Paid" && order.paymentMethod === "COD") {
      order.paymentStatus = "Paid";
    }

    order.orderStatus = status;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated.",
      order,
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
