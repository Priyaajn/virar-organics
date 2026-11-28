
import crypto from "crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const generateOrderNumber = () =>
  `VO-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

const isValidAddress = (address) => {
  const fields = ["name", "phone", "street", "city", "state", "postalCode"];

  return (
    address &&
    fields.every((field) => String(address[field] || "").trim()) &&
    /^[0-9]{10}$/.test(String(address.phone))
  );
};

const reserveProducts = async (items) => {
  const quantities = new Map();

  for (const item of items) {
    const productId = String(item.productId || item.product || "");
    const quantity = Number(item.quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      throw new Error("Invalid product in cart.");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Invalid product quantity.");
    }

    quantities.set(
      productId,
      (quantities.get(productId) || 0) + quantity
    );
  }

  const reserved = [];
  const orderItems = [];
  let subtotal = 0;

  try {
    for (const [productId, quantity] of quantities.entries()) {
      const product = await Product.findOne({
        _id: productId,
        isActive: true,
      });

      if (!product) {
        throw new Error("One or more products are unavailable.");
      }

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          isActive: true,
          stock: { $gte: quantity },
        },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        throw new Error(`Insufficient stock for ${product.name}.`);
      }

      reserved.push({ productId, quantity });

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        quantity,
      });

      subtotal += product.price * quantity;
    }

    return { reserved, orderItems, subtotal };
  } catch (error) {
    for (const item of reserved) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { stock: item.quantity } }
      );
    }

    throw error;
  }
};

const restoreOrderStock = async (orderId) => {
  const order = await Order.findOneAndUpdate(
    {
      _id: orderId,
      paymentMethod: "RAZORPAY",
      paymentStatus: { $in: ["Pending", "Failed"] },
      stockReserved: true,
      stockRestored: false,
    },
    {
      $set: {
        paymentStatus: "Failed",
        orderStatus: "Cancelled",
        stockRestored: true,
      },
    },
    { new: true }
  );

  if (!order) return null;

  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } }
    );
  }

  return order;
};

// Customer: create an online order and reserve stock.
export const createRazorpayOrder = async (req, res) => {
  let reserved = [];

  try {
    const { items, deliveryAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (!isValidAddress(deliveryAddress)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid delivery address and 10-digit phone number.",
      });
    }

    const reservation = await reserveProducts(items);
    reserved = reservation.reserved;

    const { orderItems, subtotal } = reservation;
    const shippingFee = subtotal >= 999 ? 0 : 50;
    const totalAmount = subtotal + shippingFee;

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      throw new Error("Invalid order amount.");
    }

    const orderNumber = generateOrderNumber();

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: orderNumber,
      notes: {
        customerId: String(req.user._id),
        orderNumber,
      },
    });

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: orderItems,
      deliveryAddress,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod: "RAZORPAY",
      paymentStatus: "Pending",
      orderStatus: "Pending",
      razorpayOrderId: razorpayOrder.id,
      stockReserved: true,
      stockRestored: false,
    });

    reserved = [];

    return res.status(201).json({
      success: true,
      message: "Payment order created.",
      orderId: order._id,
      orderNumber: order.orderNumber,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    for (const item of reserved) {
      try {
        await Product.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.quantity } }
        );
      } catch (rollbackError) {
        console.error("Stock rollback failed:", rollbackError);
      }
    }

    console.error("Create Razorpay order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create payment order.",
    });
  }
};

// Mark an order paid exactly once.
const markOrderPaid = async ({
  razorpayOrderId,
  razorpayPaymentId,
}) => {
  const existingOrder = await Order.findOne({ razorpayOrderId });

  if (!existingOrder) {
    throw new Error("Order not found for this payment.");
  }

  if (existingOrder.paymentStatus === "Paid") {
    if (existingOrder.paymentId !== razorpayPaymentId) {
      throw new Error("This order has already been paid with another payment.");
    }

    return existingOrder;
  }

  if (
    existingOrder.paymentStatus !== "Pending" ||
    existingOrder.stockRestored
  ) {
    throw new Error("This order is no longer payable.");
  }

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: existingOrder._id,
      razorpayOrderId,
      paymentStatus: "Pending",
      stockRestored: false,
    },
    {
      $set: {
        paymentStatus: "Paid",
        orderStatus: "Paid",
        paymentId: razorpayPaymentId,
        paymentVerifiedAt: new Date(),
      },
    },
    { new: true }
  );

  if (updatedOrder) return updatedOrder;

  const latestOrder = await Order.findById(existingOrder._id);

  if (
    latestOrder?.paymentStatus === "Paid" &&
    latestOrder.paymentId === razorpayPaymentId
  ) {
    return latestOrder;
  }

  throw new Error("Unable to confirm payment.");
};

// Customer: verify the Razorpay checkout signature.
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are incomplete.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      paymentMethod: "RAZORPAY",
      razorpayOrderId: razorpay_order_id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const received = Buffer.from(razorpay_signature, "utf8");
    const expected = Buffer.from(expectedSignature, "utf8");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed.",
      });
    }

    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or payment details do not match.",
      });
    }

    const updatedOrder = await markOrderPaid({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Razorpay verification error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Payment verification failed.",
    });
  }
};

// Razorpay webhook: raw request body is required for signature verification.
export const razorpayWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !secret || !Buffer.isBuffer(req.body)) {
      return res.status(400).send("Invalid webhook request.");
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest("hex");

    const received = Buffer.from(signature, "utf8");
    const expected = Buffer.from(expectedSignature, "utf8");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).send("Invalid webhook signature.");
    }

    const event = JSON.parse(req.body.toString("utf8"));

    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;

      if (payment?.order_id && payment?.id) {
        const order = await Order.findOne({
          razorpayOrderId: payment.order_id,
          paymentMethod: "RAZORPAY",
        });

        if (order && order.paymentStatus !== "Paid") {
          if (
            payment.status === "captured" &&
            payment.amount === Math.round(order.totalAmount * 100) &&
            payment.currency === "INR"
          ) {
            await markOrderPaid({
              razorpayOrderId: payment.order_id,
              razorpayPaymentId: payment.id,
            });
          }
        }
      }
    }

    if (event.event === "payment.failed") {
      const payment = event.payload?.payment?.entity;

      if (payment?.order_id) {
        const order = await Order.findOne({
          razorpayOrderId: payment.order_id,
          paymentMethod: "RAZORPAY",
        });

        if (order && order.paymentStatus === "Pending") {
          await restoreOrderStock(order._id);
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return res.status(500).send("Webhook processing failed.");
  }
};
