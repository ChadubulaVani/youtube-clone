import express from "express";
import { login } from "../Controllers/Auth.js";
import { updatechaneldata, getallchanels } from "../Controllers/channel.js";
import { purchasePlan, confirmPayment } from "../Controllers/premium.js";
import auth from "../middleware/auth.js";

const routes = express.Router();

routes.post("/login", login);
routes.patch("/update/:id", updatechaneldata);
routes.get("/getallchannel", getallchanels);
routes.post("/premium/order", auth, purchasePlan);
routes.post("/premium/activate", auth, confirmPayment);

export default routes;
