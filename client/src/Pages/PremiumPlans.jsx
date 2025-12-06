import React, { useState } from "react";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";

const PremiumPlans = () => {
  const user = useSelector((state) => state.currentUser);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const plans = [
    { name: "bronze", price: 10, limit: 7 },
    { name: "silver", price: 50, limit: 10 },
    { name: "gold", price: 100, limit: "Unlimited" },
  ];

  const purchasePlan = async (plan) => {
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/premium/purchase",
        { plan },
        { headers: { Authorization: localStorage.getItem("token") } }
      );

      const { paymentId, providerPaymentId } = res.data;

      const confirmRes = await axios.post(
        "http://localhost:5000/premium/confirm",
        {
          paymentId,
          providerPaymentId,
          status: "success",
        },
        { headers: { Authorization: localStorage.getItem("token") } }
      );

      alert("🎉 Plan Activated! Check your email for the invoice.");

      dispatch({
        type: "UPDATE_PLAN",
        payload: plan,
      });
    } catch (err) {
      console.error(err);
      alert("Payment failed");
    }
    setLoading(false);
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h2>Upgrade Your Plan</h2>
      <div
        style={{
          display: "flex",
          gap: "20px",
          justifyContent: "center",
          marginTop: "20px",
        }}
      >
        {plans.map((p) => (
          <div
            key={p.name}
            style={{
              padding: "20px",
              border: "1px solid #ccc",
              width: "180px",
              borderRadius: "10px",
            }}
          >
            <h3>{p.name.toUpperCase()}</h3>
            <p>₹ {p.price}</p>
            <p>Watch Limit: {p.limit} mins</p>
            <button disabled={loading} onClick={() => purchasePlan(p.name)}>
              {loading ? "Processing..." : "Buy"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PremiumPlans;
