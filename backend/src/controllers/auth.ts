import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import User from "../models/user";
import authError from "../errors/auth-error";
import ServerError from "../errors/server-error";
import BadRequestError from "../errors/bad-request-error";
import bcrypt from "bcryptjs";
import ConflictError from "../errors/confilct-error";

export const userSchema = Joi.object({
  name: Joi.string().min(2).max(30).optional().default("Ё-мое"),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { error, value } = userSchema.validate(req.body);

  if (error) {
    const message = error.details.map((d) => d.message).join(", ");
    return next(new BadRequestError(message));
  }

  try {
    const { name, email, password } = value;
    const hash = await bcrypt.hash(password, 10);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(
        new ConflictError("Пользователь с такой почтой уже существует"),
      );
    }

    const user = await User.create({
      name: name || "Ё-мое",
      email,
      password: hash,
    });

    const payload = { _id: user._id };
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET!, {
      expiresIn: "10m",
    });
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: "7d",
    });

    await User.updateOne(
      { _id: user._id },
      { $push: { tokens: { token: refreshToken } } },
    );

    res.cookie("refreshToken", refreshToken, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(201).json({
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
      },
      accessToken,
    });
  } catch (err: any) {
    if (err.code === 11000) {
      return next(
        new ConflictError("Пользователь с такой почтой уже существует"),
      );
    }
    return next(new BadRequestError("Ошибка регистрации"));
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { email, password } = req.body;

  try {
    const user = await User.findUserByCredentials(email, password);
    const payload = { _id: user._id };

    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET!, {
      expiresIn: "10m",
    });

    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: "7d",
    });

    await User.updateOne(
      { _id: user._id },
      { $push: { tokens: { token: refreshToken } } },
    );

    res.cookie("refreshToken", refreshToken, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.send({
      user: { _id: user._id },
      accessToken,
    });
  } catch (err) {
    return next(new authError("Ошибка авторизации"));
  }
};

export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return next(new authError("Refresh токен не найден"));
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET!,
    ) as {
      _id: string;
    };

    if (!decoded?._id) {
      return next(new authError("Неверный токен"));
    }

    const foundUser = await User.findById(decoded._id);

    if (
      !foundUser ||
      !foundUser.tokens.some((tokenObj) => tokenObj.token === refreshToken)
    ) {
      return next(new authError("Токен недействителен"));
    }

    const payload = { _id: foundUser._id };
    const newAccessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET!, {
      expiresIn: "10m",
    });
    const newRefreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: "7d",
    });

    foundUser.tokens = foundUser.tokens.filter(
      (tokenObj) => tokenObj.token !== refreshToken,
    );
    foundUser.tokens.push({ token: newRefreshToken });
    await foundUser.save();

    res.cookie("refreshToken", newRefreshToken, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.send({
      user: { _id: foundUser._id, email: foundUser.email },
      accessToken: newAccessToken,
    });
  } catch (err: any) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return next(new authError("Токен просрочен или невалиден"));
    }
    return next(new ServerError("Ошибка сервера"));
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  return User.findById((req as any).user?._id)
    .select("-password -tokens")
    .then((user) => {
      if (!user) {
        next(new authError("Пользователь не найден"));
      }
      res.status(200).send({ data: user });
    })
    .catch((err) => {
      if (err.name === "CastError") {
        return next(new BadRequestError("Неверный ID"));
      }
      return next(new ServerError("Ошибка сервера"));
    });
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return next(new authError("Токен не найден"));
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET!,
    ) as { _id: string };

    if (!decoded?._id) {
      return next(new authError("Неверный токен"));
    }

    const updatedUser = await User.findByIdAndUpdate(
      decoded._id,
      { $pull: { tokens: { token: refreshToken } } },
      { new: true },
    );

    if (!updatedUser) {
      return next(new BadRequestError("Пользователь не найден"));
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "strict",
    });

    res.status(200).send({ success: true });
  } catch (err) {
    return next(new ServerError("Ошибка сервера"));
  }
};
