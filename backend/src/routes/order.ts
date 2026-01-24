import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import { createOrder, orderSchema } from '../controllers/order';

const router = Router();

router.post('/', celebrate({ [Segments.BODY]: orderSchema }), createOrder);

export default router;
