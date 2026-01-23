import { Router } from "express";
import { createOrder } from "../controllers/order";
import { orderSchema } from "../controllers/order";
import { celebrate, Segments } from "celebrate";

const router = Router();

router.post("/", celebrate({ [Segments.BODY]: orderSchema }), createOrder);

export default router;
