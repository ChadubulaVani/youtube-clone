import PDFDocument from "pdfkit";
import getStream from "get-stream";

export default async function generateInvoicePdfBuffer({ payment, user }) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  doc.fontSize(20).text("Invoice", { align: "center" });
  doc.moveDown();

  doc.fontSize(12).text(`Invoice ID: ${payment._id}`);
  doc.text(`Date: ${new Date(payment.createdAt).toLocaleString()}`);
  doc.text(`Customer: ${user.name || user.email}`);
  doc.moveDown();

  doc.text(`Plan: ${payment.plan}`);
  doc.text(`Amount: ₹${payment.amount}`);
  doc.text(`Payment Status: ${payment.status}`);
  doc.moveDown();

  doc.text("Thank you for your purchase.");
  doc.end();

  const buffer = await getStream.buffer(doc);
  return buffer;
}
