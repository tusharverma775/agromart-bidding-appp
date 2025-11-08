import { Request, Response, NextFunction } from "express";
import jwt, { VerifyErrors } from "jsonwebtoken";
import dotenv from "dotenv";
import db from "../models";

dotenv.config();

interface DecodedToken {
  customer_id: number;
  iat?: number;
  exp?: number;
}

declare global {
  namespace Express {
    interface Request {
      customer?: typeof db.models.Customer.prototype;
    }
  }
}

export const isAuthorize = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(422).json({ message: "Please provide a valid token" });
      return;
    }

    const token = authHeader.split(" ")[1];

    let decoded: DecodedToken;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "") as DecodedToken;
    } catch (err) {
      const error = err as VerifyErrors;
      const message =
        error.name === "TokenExpiredError"
          ? "Token has expired"
          : "Invalid token";
      res.status(401).json({ message });
      return;
    }

    if (!decoded || !decoded.customer_id) {
      res.status(401).json({ message: "Invalid token payload" });
      return;
    }

    const customer = await db.models.Customer.findByPk(decoded.customer_id);
    if (!customer) {
      res.status(401).json({ message: "Customer not found" });
      return;
    }

    req.customer = customer;
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};
