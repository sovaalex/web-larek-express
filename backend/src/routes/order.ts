import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import { createOrder, orderSchema } from '../controllers/order';
import auth from '../middlewares/auth';

const router = Router();

router.post('/', auth, celebrate({ [Segments.BODY]: orderSchema }), createOrder);

export default router;
