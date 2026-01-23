import { Router } from "express";
import {
  login,
  register,
  refreshAccessToken,
  logout,
  getCurrentUser,
} from "../controllers/auth";
import { celebrate, Segments } from "celebrate";
import { userSchema } from "../controllers/auth";
import auth from "../middlewares/auth";

const router = Router();

router.post("/login", celebrate({ [Segments.BODY]: userSchema }), login);
router.post("/register", celebrate({ [Segments.BODY]: userSchema }), register);
router.get("/token", refreshAccessToken);
router.get("/logout", logout);
router.get("/user", auth, getCurrentUser);

export default router;
