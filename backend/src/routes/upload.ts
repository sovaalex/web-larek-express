import { Router } from 'express';
import auth from '../middlewares/auth';
import uploadFile from '../controllers/upload';
import upload from '../middlewares/file';

const router = Router();

router.post('/', auth, upload.single('file'), uploadFile);

export default router;
