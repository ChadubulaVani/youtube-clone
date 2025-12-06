import React, { useState } from "react";
import "./otp.css";

const EmailOtp = () => {
  const [otp, setOtp] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Email OTP submitted:", otp);
    alert("Email OTP Verified Successfully!");
    window.location.href = "/";
  };

  return (
    <div className="otp-container">
      <h2>Email OTP Verification</h2>
      <p>An OTP has been sent to your registered email.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          maxLength={6}
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
        />

        <button type="submit">Verify OTP</button>
      </form>
    </div>
  );
};

export default EmailOtp;
