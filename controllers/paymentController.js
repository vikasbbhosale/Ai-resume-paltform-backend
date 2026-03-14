// Payment Controller - Handles Razorpay payment integration
const razorpay = require('razorpay');
const crypto = require('crypto');
const User = require('../models/User');
const Subscription = require('../models/Subscription');

// Initialize Razorpay
const rzp = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Razorpay order
const createOrder = async (req, res) => {
  try {
    const { plan } = req.body;
    const userId = req.user._id;

    if (plan !== 'PRO') {
      return res.status(400).json({ message: 'Invalid plan' });
    }

    // Check if user already has PRO subscription
    const user = await User.findById(userId);
    if (user.subscription === 'PRO' && user.subscriptionExpiry > new Date()) {
      return res.status(400).json({ message: 'You already have an active PRO subscription' });
    }

    // Amount in paise (₹999 = 99900 paise)
    const amount = 99900; // ₹999 for PRO plan

    // Create Razorpay order
    const options = {
      amount: amount,
      currency: 'INR',
      receipt: `receipt_${userId}_${Date.now()}`,
      notes: {
        userId: userId.toString(),
        plan: plan
      }
    };

    const order = await rzp.orders.create(options);

    // Save subscription record
    const subscription = new Subscription({
      userId,
      razorpayOrderId: order.id,
      amount: amount / 100, // Convert to rupees
      plan: plan,
      status: 'PENDING'
    });

    await subscription.save();

    res.json({
      message: 'Order created successfully',
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Verify payment and upgrade user
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const userId = req.user._id;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment details' });
    }

    // Find subscription record
    const subscription = await Subscription.findOne({ 
      razorpayOrderId: razorpay_order_id,
      userId 
    });

    if (!subscription) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (subscription.status === 'COMPLETED') {
      return res.status(400).json({ message: 'Payment already verified' });
    }

    // Verify signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    // Update subscription status
    subscription.razorpayPaymentId = razorpay_payment_id;
    subscription.razorpaySignature = razorpay_signature;
    subscription.status = 'COMPLETED';
    await subscription.save();

    // Upgrade user to PRO
    const user = await User.findById(userId);
    user.subscription = 'PRO';
    user.subscriptionExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    await user.save();

    res.json({
      message: 'Payment verified and subscription upgraded successfully',
      subscription: {
        plan: user.subscription,
        expiry: user.subscriptionExpiry
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createOrder,
  verifyPayment
};

