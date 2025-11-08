import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import Admin, { AdminAttributes } from "../models/admin";
import Commodity, { CommodityAttributes } from "../models/commodity";
import CommodityType, {
  CommodityTypeAttributes,
} from "../models/commoditytype";
import dotenv from "dotenv";
import { ValidationError, Op } from "sequelize";

dotenv.config();

//AddCommodityType
export const addCommodityType = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;
    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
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

    const existingCommodityType = await CommodityType.findOne({
      where: { commodity_type_name },
    });

    if (existingCommodityType) {
      return res
        .status(409)
        .json({ message: "Commodity type already exists." });
    }

    const newCommodityType = await CommodityType.create({
      commodity_type_name,
      isActive: true,
    });

    return res.status(201).json({
      message: "Commodity type added successfully.",
      data: newCommodityType,
    });
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

//getCommodityType
export const getCommodityType = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const commodityTypes = await CommodityType.findAll({
      attributes: ["commodity_type_id", "commodity_type_name", "isActive"],
    });

    if (!commodityTypes.length) {
      return res.status(404).json({ message: "No commodity types found." });
    }

    return res.status(200).json({
      message: "Commodity types fetched successfully.",
      data: commodityTypes,
    });
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

//updateCommodityType
export const updateCommodityType = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;
    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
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

    const commodityType = await CommodityType.findByPk(commodity_type_id);

    if (!commodityType) {
      return res.status(404).json({ message: "Commodity type not found." });
    }

    if (commodity_type_name) {
      const existingCommodityType = await CommodityType.findOne({
        where: {
          commodity_type_name,
          commodity_type_id: { [Op.ne]: commodity_type_id },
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
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};


//removeCommodityType
export const removeCommodityType = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;
    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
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

    const commodityType = await CommodityType.findByPk(commodity_type_id);

    if (!commodityType) {
      return res.status(404).json({ message: "Commodity type not found." });
    }

    await commodityType.destroy();

    return res
      .status(200)
      .json({ message: "Commodity type removed successfully." });
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

//AddCommodityName

export const addCommodityName = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;

    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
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

    const commodityType = await CommodityType.findByPk(commodity_type_id);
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

    const existingCommodityName = await Commodity.findOne({
      where: {
        commodity_name,
        commodity_type_id,
      },
    });
    if (existingCommodityName) {
      return res.status(409).json({ message: "Commodity already exists." });
    }

    const dropDownValue = `${commodityType.commodity_type_name}-${commodity_name}`;

    const newCommodity = await Commodity.create({
      commodity_type_id: parseInt(commodity_type_id),
      commodity_name,
      commodity_local_name,
      drop_down_value: dropDownValue,
    });

    return res.status(201).json({
      message: "Commodity name added successfully.",
      data: newCommodity,
    });
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};



export const getCommodityNameByCommodityType = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { commodity_type_id } = req.params;

    if (!commodity_type_id) {
      return res
        .status(400)
        .json({ message: "Commodity type ID is required." });
    }

    const commodities = await Commodity.findAll({
      where: { commodity_type_id },
      include: [
        {
          model: CommodityType,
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
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};


export const getAllCommodityName = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const commodities = await Commodity.findAll({
      include: [
        {
          model: CommodityType,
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
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};



export const updateCommodityName = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;

    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
    });
    if (!superAdmin) {
      return res.status(404).json({ message: "Super Admin not found." });
    }
    const { commodity_id } = req.params;

    if (!commodity_id) {
      return res.status(400).json({ message: "Commodity ID is required." });
    }

    const commodity = await Commodity.findByPk(commodity_id);
    if (!commodity) {
      return res.status(404).json({ message: "Commodity not found." });
    }

    const { commodity_name, commodity_local_name } = req.body;

    if (!commodity_name && !commodity_local_name) {
      return res
        .status(400)
        .json({ message: "At least one field to update is required." });
    }

    const commodityType = await CommodityType.findByPk(
      commodity.commodity_type_id
    );

    if (!commodityType) {
      return res
        .status(404)
        .json({ message: "Associated commodity type not found." });
    }

    const updatedCommodity = await commodity.update({
      commodity_name: commodity_name || commodity.commodity_name,
      commodity_local_name:
        commodity_local_name || commodity.commodity_local_name,
      drop_down_value: `${commodityType.commodity_type_name}-${
        commodity_name || commodity.commodity_name
      }`,
    });

    return res.status(200).json({
      message: "Commodity updated successfully.",
      data: updatedCommodity,
    });
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

//removeCommodityName

export const removeCommodityName = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;

    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
    });
    if (!superAdmin) {
      return res.status(404).json({ message: "Super Admin not found." });
    }
    const { commodity_id } = req.params;

    if (!commodity_id) {
      return res.status(400).json({ message: "Commodity ID is required." });
    }

    const commodity = await Commodity.findByPk(commodity_id);
    if (!commodity) {
      return res.status(404).json({ message: "Commodity not found." });
    }

    await commodity.destroy();

    return res.status(200).json({
      message: "Commodity removed successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
