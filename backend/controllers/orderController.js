
import crypto from "crypto";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// Generate a unique order number
const generateOrderNumber = () => {
  return `VO-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
};

// Restore reserved stock if order creation fails
const rollbackStock = async (reservedItems) => {
  for (const item of reservedItems) {
    await Product.updateOne(
      { _id: item.productId },
      { $inc: { stock: item.quantity } }
    );
  }
};

// Create a COD order and reserve inventory atomically
export const createOrder = async (req, res) => {
  const reservedItems = [];

  try {
    const { items, deliveryAddress, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (!deliveryAddress || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Delivery address and payment method are required.",
      });
    }

    // Razorpay will be implemented in the payment integration step.
    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Currently, only Cash on Delivery is available.",
      });
    }

    const requiredAddressFields = [
      "name",
      "phone",
      "street",
      "city",
      "state",
      "postalCode",
    ];

    for (const field of requiredAddressFields) {
      if (!String(deliveryAddress[field] || "").trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} is required in the delivery address.`,
        });
      }
    }

    if (!/^[0-9]{10}$/.test(String(deliveryAddress.phone))) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 10-digit phone number.",
      });
    }

    // Combine duplicate product IDs so stock is reserved correctly.
    const quantities = new Map();

    for (const item of items) {
      const productId = String(item.productId || item.product || "");
      const quantity = Number(item.quantity);

      if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product in cart.",
        });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity.",
        });
      }

      quantities.set(
        productId,
        (quantities.get(productId) || 0) + quantity
      );
    }

    const orderItems = [];
    let subtotal = 0;

    for (const [productId, quantity] of quantities.entries()) {
      const product = await Product.findOne({
        _id: productId,
        isActive: true,
      });

      if (!product) {
        throw new Error("One or more products are unavailable.");
      }

      // Atomic conditional update: only reserve if enough stock exists.
      const updatedProduct = await Product.findOneAndUpdate(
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
        }
      );

      if (!updatedProduct) {
        throw new Error(`Insufficient stock for ${product.name}.`);
      }

      reservedItems.push({ productId, quantity });

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        quantity,
      });

      subtotal += product.price * quantity;
    }

    const shippingFee = subtotal >= 999 ? 0 : 50;
    const totalAmount = subtotal + shippingFee;

    const order = await Order.create({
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
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });
  } catch (error) {
    // If any product or order operation fails, restore earlier reservations.
    try {
      await rollbackStock(reservedItems);
    } catch (rollbackError) {
      console.error("Stock rollback failed:", rollbackError);
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place order.",
    });
  }
};

// Get logged-in customer's orders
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
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// Admin: Get all customer orders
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
    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// Cancel an order and restore stock only once
const cancelOrderAndRestoreStock = async (order) => {
  const claimedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      orderStatus: { $nin: ["Cancelled", "Shipped", "Delivered"] },
      stockRestored: false,
    },
    {
      $set: {
        orderStatus: "Cancelled",
        stockRestored: true,
      },
    },
    { new: true }
  );

  if (!claimedOrder) {
    throw new Error(
      "This order cannot be cancelled or its stock has already been restored."
    );
  }

  for (const item of claimedOrder.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } }
    );
  }

  return claimedOrder;
};

// Customer: Cancel own order
export const cancelMyOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const cancelledOrder = await cancelOrderAndRestoreStock(order);

    return res.status(200).json({
      success: true,
      message: "Order cancelled and stock restored.",
      order: cancelledOrder,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Update order status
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

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "A cancelled order cannot be updated.",
      });
    }

    if (status === "Cancelled") {
      const cancelledOrder = await cancelOrderAndRestoreStock(order);

      return res.status(200).json({
        success: true,
        message: "Order cancelled and stock restored.",
        order: cancelledOrder,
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

    order.orderStatus = status;

    if (status === "Paid") {
      order.paymentStatus = "Paid";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated.",
      order,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update order.",
    });
  }
};
