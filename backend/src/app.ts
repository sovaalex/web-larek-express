import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import { errors } from 'celebrate';
import cookieParser from 'cookie-parser';
import routers from './routes';
import { PORT, DB_URL } from './config';
import { requestLogger, errorLogger } from './middlewares/logger';
import notFound from './middlewares/validations';
import errorHandler from './middlewares/error-handler';

const app = express();
mongoose.connect(DB_URL);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(requestLogger);
app.use('/product', routers.productRouter);
app.use('/order', routers.orderRouter);
app.use('/auth', routers.authRouter);
app.use('/upload', routers.uploadRouter);

app.use(errorLogger);
app.use(errors());
app.use(notFound);
app.use(errorHandler);
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
