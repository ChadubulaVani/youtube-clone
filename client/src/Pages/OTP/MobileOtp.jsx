import React, { useState } from "react";
import "./otp.css";

const MobileOtp = () => {
  const [otp, setOtp] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Mobile OTP submitted:", otp);
    alert("Mobile OTP Verified Successfully!");
    window.location.href = "/";
  };

  return (
    <div className="otp-container">
      <h2>Mobile OTP Verification</h2>
      <p>An OTP has been sent to your registered phone number.</p>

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

export default MobileOtp;
