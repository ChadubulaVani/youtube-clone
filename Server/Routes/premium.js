import express from "express";
import auth from "../middleware/auth.js";
import { purchasePlan, confirmPayment } from "../Controllers/premium.js";

const router = express.Router();

router.post("/purchase", auth, purchasePlan);

router.post("/confirm", auth, confirmPayment);

export default router;
