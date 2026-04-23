import { config } from "@api/configs/config";
import jwt from "jsonwebtoken";

const JWT_SECRET = config.jwt.secret;
const JWT_EXPIRE_IN = config.jwt.signOptions.expiresIn;

export const signToken = (payload: object) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRE_IN });

export const verifyToken = (token: string) => jwt.verify(token, JWT_SECRET);
