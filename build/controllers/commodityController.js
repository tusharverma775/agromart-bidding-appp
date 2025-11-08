"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeCommodityName = exports.updateCommodityName = exports.getAllCommodityName = exports.getCommodityNameByCommodityType = exports.addCommodityName = exports.removeCommodityType = exports.updateCommodityType = exports.getCommodityType = exports.addCommodityType = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const admin_1 = __importDefault(require("../models/admin"));
const commodity_1 = __importDefault(require("../models/commodity"));
const commoditytype_1 = __importDefault(require("../models/commoditytype"));
const dotenv_1 = __importDefault(require("dotenv"));
const sequelize_1 = require("sequelize");
dotenv_1.default.config();
//AddCommodityType
const addCommodityType = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res
                .status(401)
                .json({ message: "Authorization header is missing." });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "Token is missing or expired." });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res.status(404).json({ message: "Super Admin Not Found." });
        }
        const { commodity_type_name } = req.body;
        if (!commodity_type_name) {
            return res
                .status(400)
                .json({ message: "Commodity type name is required." });
        }
        const existingCommodityType = await commoditytype_1.default.findOne({
            where: { commodity_type_name },
        });
        if (existingCommodityType) {
            return res
                .status(409)
                .json({ message: "Commodity type already exists." });
        }
        const newCommodityType = await commoditytype_1.default.create({
            commodity_type_name,
            isActive: true,
        });
        return res.status(201).json({
            message: "Commodity type added successfully.",
            data: newCommodityType,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.addCommodityType = addCommodityType;
//getCommodityType
const getCommodityType = async (req, res) => {
    try {
        const commodityTypes = await commoditytype_1.default.findAll({
            attributes: ["commodity_type_id", "commodity_type_name", "isActive"],
        });
        if (!commodityTypes.length) {
            return res.status(404).json({ message: "No commodity types found." });
        }
        return res.status(200).json({
            message: "Commodity types fetched successfully.",
            data: commodityTypes,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getCommodityType = getCommodityType;
//updateCommodityType
const updateCommodityType = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res
                .status(401)
                .json({ message: "Authorization header is missing." });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "Token is missing or expired." });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res.status(404).json({ message: "Super Admin Not Found." });
        }
        const { commodity_type_id } = req.params;
        const { commodity_type_name, isActive } = req.body;
        if (!commodity_type_id) {
            return res
                .status(400)
                .json({ message: "Commodity type ID is required." });
        }
        const commodityType = await commoditytype_1.default.findByPk(commodity_type_id);
        if (!commodityType) {
            return res.status(404).json({ message: "Commodity type not found." });
        }
        if (commodity_type_name) {
            const existingCommodityType = await commoditytype_1.default.findOne({
                where: {
                    commodity_type_name,
                    commodity_type_id: { [sequelize_1.Op.ne]: commodity_type_id },
                },
            });
            if (existingCommodityType) {
                return res
                    .status(409)
                    .json({ message: "Commodity type name already exists." });
            }
            commodityType.commodity_type_name = commodity_type_name;
        }
        if (typeof isActive !== "undefined") {
            commodityType.isActive = isActive;
        }
        await commodityType.save();
        return res.status(200).json({
            message: "Commodity type updated successfully.",
            data: commodityType,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.updateCommodityType = updateCommodityType;
//removeCommodityType
const removeCommodityType = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res
                .status(401)
                .json({ message: "Authorization header is missing." });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "Token is missing or expired." });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res.status(404).json({ message: "Super Admin Not Found." });
        }
        const { commodity_type_id } = req.params;
        if (!commodity_type_id) {
            return res
                .status(400)
                .json({ message: "Commodity type ID is required." });
        }
        const commodityType = await commoditytype_1.default.findByPk(commodity_type_id);
        if (!commodityType) {
            return res.status(404).json({ message: "Commodity type not found." });
        }
        await commodityType.destroy();
        return res
            .status(200)
            .json({ message: "Commodity type removed successfully." });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.removeCommodityType = removeCommodityType;
//AddCommodityName
const addCommodityName = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res
                .status(401)
                .json({ message: "Authorization header is missing." });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "Token is missing or expired." });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res.status(404).json({ message: "Super Admin not found." });
        }
        const { commodity_type_id } = req.params;
        if (!commodity_type_id) {
            return res
                .status(400)
                .json({ message: "Commodity type ID is required." });
        }
        const commodityType = await commoditytype_1.default.findByPk(commodity_type_id);
        if (!commodityType) {
            return res.status(404).json({ message: "Commodity type not found." });
        }
        const { commodity_name, commodity_local_name } = req.body;
        if (!commodity_name) {
            return res.status(400).json({ message: "Commodity name is required." });
        }
        if (!commodity_local_name) {
            return res
                .status(400)
                .json({ message: "Commodity local name is required." });
        }
        const existingCommodityName = await commodity_1.default.findOne({
            where: {
                commodity_name,
                commodity_type_id,
            },
        });
        if (existingCommodityName) {
            return res.status(409).json({ message: "Commodity already exists." });
        }
        const dropDownValue = `${commodityType.commodity_type_name}-${commodity_name}`;
        const newCommodity = await commodity_1.default.create({
            commodity_type_id: parseInt(commodity_type_id),
            commodity_name,
            commodity_local_name,
            drop_down_value: dropDownValue,
        });
        return res.status(201).json({
            message: "Commodity name added successfully.",
            data: newCommodity,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.addCommodityName = addCommodityName;
const getCommodityNameByCommodityType = async (req, res) => {
    try {
        const { commodity_type_id } = req.params;
        if (!commodity_type_id) {
            return res
                .status(400)
                .json({ message: "Commodity type ID is required." });
        }
        const commodities = await commodity_1.default.findAll({
            where: { commodity_type_id },
            include: [
                {
                    model: commoditytype_1.default,
                    as: "commodityType",
                    attributes: ["commodity_type_name"],
                },
            ],
        });
        if (commodities.length === 0) {
            return res
                .status(404)
                .json({ message: "No commodities found for the given type." });
        }
        return res.status(200).json({
            message: "Commodities retrieved successfully.",
            data: commodities,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getCommodityNameByCommodityType = getCommodityNameByCommodityType;
const getAllCommodityName = async (req, res) => {
    try {
        const commodities = await commodity_1.default.findAll({
            include: [
                {
                    model: commoditytype_1.default,
                    as: "commodityType",
                    attributes: ["commodity_type_id", "commodity_type_name", "isActive"],
                },
            ],
            attributes: [
                "commodity_id",
                "commodity_name",
                "commodity_local_name",
                "drop_down_value",
                "createdAt",
            ],
            order: [["createdAt", "DESC"]],
        });
        if (commodities.length === 0) {
            return res.status(404).json({ message: "No commodities found." });
        }
        return res.status(200).json({
            message: "All commodities retrieved successfully.",
            data: commodities,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllCommodityName = getAllCommodityName;
const updateCommodityName = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res
                .status(401)
                .json({ message: "Authorization header is missing." });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "Token is missing or expired." });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res.status(404).json({ message: "Super Admin not found." });
        }
        const { commodity_id } = req.params;
        if (!commodity_id) {
            return res.status(400).json({ message: "Commodity ID is required." });
        }
        const commodity = await commodity_1.default.findByPk(commodity_id);
        if (!commodity) {
            return res.status(404).json({ message: "Commodity not found." });
        }
        const { commodity_name, commodity_local_name } = req.body;
        if (!commodity_name && !commodity_local_name) {
            return res
                .status(400)
                .json({ message: "At least one field to update is required." });
        }
        const commodityType = await commoditytype_1.default.findByPk(commodity.commodity_type_id);
        if (!commodityType) {
            return res
                .status(404)
                .json({ message: "Associated commodity type not found." });
        }
        const updatedCommodity = await commodity.update({
            commodity_name: commodity_name || commodity.commodity_name,
            commodity_local_name: commodity_local_name || commodity.commodity_local_name,
            drop_down_value: `${commodityType.commodity_type_name}-${commodity_name || commodity.commodity_name}`,
        });
        return res.status(200).json({
            message: "Commodity updated successfully.",
            data: updatedCommodity,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.updateCommodityName = updateCommodityName;
//removeCommodityName
const removeCommodityName = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res
                .status(401)
                .json({ message: "Authorization header is missing." });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({ message: "Token is missing or expired." });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res.status(404).json({ message: "Super Admin not found." });
        }
        const { commodity_id } = req.params;
        if (!commodity_id) {
            return res.status(400).json({ message: "Commodity ID is required." });
        }
        const commodity = await commodity_1.default.findByPk(commodity_id);
        if (!commodity) {
            return res.status(404).json({ message: "Commodity not found." });
        }
        await commodity.destroy();
        return res.status(200).json({
            message: "Commodity removed successfully.",
        });
    }
    catch (error) {
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.removeCommodityName = removeCommodityName;
