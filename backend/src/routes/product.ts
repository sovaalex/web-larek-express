import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import {
  getAllProducts,
  addProduct,
  productSchema,
  deleteProduct,
  updateProduct,
} from '../controllers/products';
import auth from '../middlewares/auth';
import upload from '../middlewares/file';

const router = Router();

router.get('/', getAllProducts);
router.post(
  '/',
  auth,
  celebrate({ [Segments.BODY]: productSchema }),
  upload.single('file'),
  addProduct,
);
router.patch('/:id', auth, upload.single('file'), updateProduct);
router.delete('/:id', auth, deleteProduct);

export default router;
