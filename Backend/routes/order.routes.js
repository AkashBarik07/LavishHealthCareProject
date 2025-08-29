import express from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { placeOrder, verifyOrder, userOrders, listOrders, updateStatus } from "../controllers/order.controller.js";
import { Router } from "express";


const orderRouter = Router();

orderRouter.post("/place", verifyJWT, placeOrder);
orderRouter.post("/verify", verifyOrder);
orderRouter.post("/userorders", verifyJWT, userOrders);
orderRouter.get("/list", listOrders);
orderRouter.post("/status", updateStatus);

export default orderRouter;