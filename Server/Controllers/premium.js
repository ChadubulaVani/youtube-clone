import User from "../Models/Auth.js";
import Payment from "../Models/Payment.js";
import generateInvoicePdfBuffer from "../utils/generateInvoicePdf.js";
import sendInvoiceEmail from "../utils/emailInvoice.js";

const PLAN_DETAILS = {
  free: { amount: 0, watchLimit: 5 },
  bronze: { amount: 10, watchLimit: 7 },
  silver: { amount: 50, watchLimit: 10 },
  gold: { amount: 100, watchLimit: -1 },
};

export const purchasePlan = async (req, res) => {
  try {
    const userId = req.userId;
    const { plan } = req.body;

    if (!plan || !PLAN_DETAILS[plan]) {
      return res.status(400).json({ message: "Invalid plan selected" });
    }

    const payment = await Payment.create({
      user: userId,
      plan: plan,
      amount: PLAN_DETAILS[plan].amount,
      status: "pending",
      providerPaymentId: null,
    });

    const providerPaymentId = "DUMMY_PAY_" + Date.now();

    return res.status(200).json({
      message: "Dummy payment initiated",
      paymentId: payment._id,
      providerPaymentId: providerPaymentId,
      amount: PLAN_DETAILS[plan].amount,
      plan: plan,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const confirmPayment = async (req, res) => {
  try {
    const { paymentId, providerPaymentId, status } = req.body;

    const pay = await Payment.findById(paymentId).populate("user");
    if (!pay) return res.status(404).json({ error: "Payment not found" });

    // If payment failed
    if (status !== "success") {
      pay.status = "failed";
      await pay.save();
      return res.json({ ok: false, message: "Payment failed" });
    }

    // Mark payment success
    pay.status = "success";
    pay.providerPaymentId = providerPaymentId || pay.providerPaymentId;
    pay.paidAt = new Date();
    await pay.save();

    // Update user plan
    const user = await User.findById(pay.user._id);
    user.plan = pay.plan;
    user.planActivatedAt = new Date();
    user.isPremium = pay.plan !== "free";

    await user.save();

    // Generate invoice PDF
    const invoiceBuffer = await generateInvoicePdfBuffer({
      payment: pay,
      user,
    });

    // Send invoice email
    try {
      await sendInvoiceEmail(user.email, invoiceBuffer, pay);
    } catch (e) {
      console.error("Error sending email:", e);
    }

    return res.json({ ok: true, message: "Plan activated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
