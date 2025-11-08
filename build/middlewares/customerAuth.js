"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAuthorize = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
const models_1 = __importDefault(require("../models"));
dotenv_1.default.config();
const isAuthorize = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(422).json({ message: "Please provide a valid token" });
            return;
        }
        const token = authHeader.split(" ")[1];
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "");
        }
        catch (err) {
            const error = err;
            const message = error.name === "TokenExpiredError"
                ? "Token has expired"
                : "Invalid token";
            res.status(401).json({ message });
            return;
        }
        if (!decoded || !decoded.customer_id) {
            res.status(401).json({ message: "Invalid token payload" });
            return;
        }
        const customer = await models_1.default.models.Customer.findByPk(decoded.customer_id);
        if (!customer) {
            res.status(401).json({ message: "Customer not found" });
            return;
        }
        req.customer = customer;
        next();
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
        return;
    }
};
exports.isAuthorize = isAuthorize;
