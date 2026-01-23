import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import routers from "./routes";
import path from "path";
import { errors } from "celebrate";
import { PORT, DB_URL } from "./config";
import { requestLogger, errorLogger } from "./middlewares/logger";
import notFound from "./middlewares/validations";
import errorHandler from "./middlewares/error-handler";
import cookieParser from "cookie-parser";

const app = express();
mongoose.connect(DB_URL);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use(requestLogger);
app.use("/product", routers.productRouter);
app.use("/order", routers.orderRouter);
app.use("/auth", routers.authRouter);
app.use("/upload", routers.uploadRouter);

app.use(errorLogger);
app.use(errors());
app.use(notFound);
app.use(errorHandler);
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
