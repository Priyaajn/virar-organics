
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
    /^[0-9]{10}$/.test(String(address.phone).trim())
  );
};

const verifySignature = (receivedSignature, expectedSignature) => {
  if (
    typeof receivedSignature !== "string" ||
    typeof expectedSignature !== "string"
  ) {
    return false;
  }

  const received = Buffer.from(receivedSignature, "utf8");
  const expected = Buffer.from(expectedSignature, "utf8");

  return (
    received.length === expected.length &&
    crypto.timingSafeEqual(received, expected)
  );
};

// Reserve stock atomically using a MongoDB transaction.
const reserveProducts = async (items) => {
  const quantities = new Map();

  for (const item of items) {
    const productId = String(item.productId || item.product || "").trim();
    const quantity = Number(item.quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      throw new Error("Invalid product in cart.");
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error("Invalid product quantity.");
    }

    const totalQuantity = (quantities.get(productId) || 0) + quantity;

    if (!Number.isSafeInteger(totalQuantity)) {
      throw new Error("Invalid total product quantity.");
    }

    quantities.set(productId, totalQuantity);
  }

  const session = await mongoose.startSession();
  let result = null;

  try {
    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotal = 0;

      for (const [productId, quantity] of quantities.entries()) {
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

      result = { orderItems, subtotal };
    });

    return result;
  } finally {
    await session.endSession();
  }
};

// Restore reserved stock in a transaction.
const rollbackReservedStock = async (items) => {
  if (!items?.length) return;

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      for (const item of items) {
        const result = await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );

        if (result.matchedCount !== 1) {
          throw new Error("Unable to restore reserved product stock.");
        }
      }
    });
  } finally {
    await session.endSession();
  }
};

// Restore an online order's stock exactly once.
// This is for explicit cancellation/expiry workflows, not payment.failed.
const restoreOrderStock = async (orderId) => {
  const session = await mongoose.startSession();
  let restoredOrder = null;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOneAndUpdate(
        {
          _id: orderId,
          paymentMethod: "RAZORPAY",
          paymentStatus: { $in: ["Pending", "Failed"] },
          orderStatus: "Pending",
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
        {
          new: true,
          session,
        }
      );

      if (!order) return;

      for (const item of order.items) {
        const result = await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );

        if (result.matchedCount !== 1) {
          throw new Error(`Unable to restore stock for ${item.name}.`);
        }
      }

      restoredOrder = order;
    });

    return restoredOrder;
  } finally {
    await session.endSession();
  }
};

// Customer: create Razorpay order and reserve inventory.
export const createRazorpayOrder = async (req, res) => {
  let reservation = null;
  let orderCreated = false;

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

    reservation = await reserveProducts(items);

    const { orderItems, subtotal } = reservation;
    const shippingFee = subtotal >= 999 ? 0 : 50;
    const totalAmount = Math.round(
      (subtotal + shippingFee + Number.EPSILON) * 100
    ) / 100;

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

    orderCreated = true;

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
    console.error("Create Razorpay order error:", error);

    // If no local order was created, return the stock reservation.
    if (reservation && !orderCreated) {
      try {
        await rollbackReservedStock(reservation.orderItems);
      } catch (rollbackError) {
        console.error("Razorpay stock rollback failed:", rollbackError);
      }
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to create payment order.",
    });
  }
};

// Mark a Razorpay order Paid exactly once.
const markOrderPaid = async ({
  razorpayOrderId,
  razorpayPaymentId,
}) => {
  const existingOrder = await Order.findOne({
    razorpayOrderId,
    paymentMethod: "RAZORPAY",
  });

  if (!existingOrder) {
    throw new Error("Order not found for this payment.");
  }

  // A repeated successful webhook/checkout verification is safe.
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
      orderStatus: "Pending",
      stockReserved: true,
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

// Customer: verify Razorpay checkout signature and captured payment.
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

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new Error("Razorpay secret is not configured.");
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (!verifySignature(razorpay_signature, expectedSignature)) {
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

// Razorpay webhook: app.js must mount express.raw() before express.json().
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

    if (!verifySignature(signature, expectedSignature)) {
      return res.status(400).send("Invalid webhook signature.");
    }

    const event = JSON.parse(req.body.toString("utf8"));

    // Do not restore stock on payment.failed.
    // Customers may retry payment against the same Razorpay order.
    if (event.event === "payment.failed") {
      return res.status(200).json({
        received: true,
        message: "Failed payment recorded; stock remains reserved for retry.",
      });
    }

    if (
      event.event === "payment.captured" ||
      event.event === "order.paid"
    ) {
      const payment = event.payload?.payment?.entity;

      if (!payment?.order_id || !payment?.id) {
        return res.status(200).json({ received: true });
      }

      const order = await Order.findOne({
        razorpayOrderId: payment.order_id,
        paymentMethod: "RAZORPAY",
      });

      if (!order) {
        console.error(
          "Razorpay webhook: local order not found for",
          payment.order_id
        );

        // Return an error so Razorpay can retry the webhook.
        return res.status(500).send("Local order not found.");
      }

      if (
        payment.status !== "captured" ||
        payment.amount !== Math.round(order.totalAmount * 100) ||
        payment.currency !== "INR"
      ) {
        return res.status(400).send("Payment details do not match.");
      }

      await markOrderPaid({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
      });
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return res.status(500).send("Webhook processing failed.");
  }
};
