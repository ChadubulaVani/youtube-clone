import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export default async function sendInvoiceEmail(
  toEmail,
  invoiceBuffer,
  payment
) {
  const mailOptions = {
    from: `"Your App" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: toEmail,
    subject: `Payment Successful - ${payment.plan} plan`,
    text: `Hello,\n\nYour payment of ₹${payment.amount} for ${payment.plan} plan was successful. Invoice attached.\n\nThanks.`,
    attachments: [
      {
        filename: `invoice_${payment._id}.pdf`,
        content: invoiceBuffer,
        contentType: "application/pdf",
      },
    ],
  };

  return transporter.sendMail(mailOptions);
}
