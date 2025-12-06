import users from "../Models/Auth.js";
import jwt from "jsonwebtoken";
import geoip from "geoip-lite";
import nodemailer from "nodemailer";

const SOUTH_STATES = ["TN", "KL", "KA", "AP", "TG"];

export const login = async (req, res) => {
  const { email } = req.body;

  try {
    // 1. GET USER IP & STATE
    const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const geo = geoip.lookup(ip);
    let userState = geo?.region || "UNKNOWN";

    console.log("User IP:", ip);
    console.log("Detected State:", userState);

    const isSouth = SOUTH_STATES.includes(userState);

    // 2. CHECK TIME FOR THEME
    const hour = new Date().getHours();
    const isMorning = hour >= 10 && hour < 12;

    let theme = "dark";
    if (isSouth && isMorning) {
      theme = "white";
    }

    // 3. FIND OR CREATE USER
    let user = await users.findOne({ email });

    if (!user) {
      user = await users.create({ email });
    }

    // 4. GENERATE JWT
    const token = jwt.sign(
      { email: user.email, id: user._id },
      process.env.JWT_SECERT,
      { expiresIn: "1h" }
    );

    // 5. OTP LOGIC (EMAIL or SMS)
    const otp = Math.floor(100000 + Math.random() * 900000);

    if (isSouth) {
      // Send OTP through EMAIL
      await sendMailOtp(email, otp);
    } else {
      // Send OTP through MOBILE
      // await sendSmsOtp(user.mobile, otp);
      console.log("SMS OTP sent to mobile (dummy):", otp);
    }
    // 6. SEND RESPONSE TO FRONTEND
    res.status(200).json({
      result: user,
      token,
      theme,
      otpMethod: isSouth ? "email" : "mobile",
      state: userState,
      otp,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ mess: "Something went wrong..." });
  }
};

// EMAIL OTP SENDER FUNCTION
async function sendMailOtp(email, otp) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Your App" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Your OTP Verification Code",
    text: `Your OTP is: ${otp}`,
  });
}
