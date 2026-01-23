import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import authError from "../errors/auth-error";

interface SessionRequest extends Request {
  user?: string | JwtPayload;
}

const extractBearerToken = (header: string) => {
  return header.replace("Bearer ", "");
};

export default (req: SessionRequest, res: Response, next: NextFunction) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(new authError("Необходима авторизация"));
  }

  const token = extractBearerToken(authorization);

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET!,
    ) as JwtPayload;

    if (!payload._id) {
      return next(new authError("Неверный формат токена"));
    }

    req.user = payload;
    next();
  } catch (error) {
    return next(new authError("Неверный или истекший токен"));
  }
};
