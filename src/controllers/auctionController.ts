import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import Admin, { AdminAttributes } from "../models/admin";
import Commodity, { CommodityAttributes } from "../models/commodity";
import ListAuction, { ListAuctionAttributes } from "../models/listauction";
import Customer, { CustomerAttributes } from "../models/customer";
import Auction, { CustomerAuctionAttributes } from "../models/customerauction";
import Bid, { BidAttributes } from "../models/bid";
import { ValidationError, Op } from "sequelize";

import { sendMail } from "../helpers/sendMail";
import path from "path";
import dotenv from "dotenv";
dotenv.config();


export const addAuctionByCustomer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).json({ error: "Unauthorized: No token provided" });
      return;
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      customer_id: number;
    };
    const customerId = decoded.customer_id;
    const customer = await Customer.findOne({
      where: { customer_id: customerId },
    });

    if (!customer) {
      res.status(404).json({ error: "Customer not found." });
      return;
    }
    const {
      drop_down_value,
      quantity,
      quantity_unit,
      base_price,
      base_price_unit,
      currency,
      grade,
      quality_type,
      video_url,
    } = req.body;

    const requiredFields = [
      "drop_down_value",
      "quantity",
      "quantity_unit",
      "base_price",
      "base_price_unit",
      "currency",
      "grade",
      "quality_type",
    ];

    for (const field of requiredFields) {
      if (!req.body[field]) {
        res.status(400).json({ error: `${field} is required` });
        return;
      }
    }

    if (isNaN(Number(quantity)) || Number(quantity) <= 0) {
      res.status(400).json({ error: "Quantity must be a positive number" });
      return;
    }

    if (isNaN(Number(base_price)) || Number(base_price) <= 0) {
      res.status(400).json({ error: "Base price must be a positive number" });
      return;
    }

    const commodity = await Commodity.findOne({
      where: { drop_down_value: drop_down_value },
    });

    if (!commodity) {
      res.status(404).json({ error: "Commodity not found" });
      return;
    }

    let imageUrls: string[] = [];
    if (req.files && Array.isArray(req.files)) {
      const baseUrl = process.env.BASE_URL || "http://localhost:4000";
      imageUrls = (req.files as Express.Multer.File[]).map((file) =>
        `${baseUrl}/image/${file.filename}`.replace(/\\/g, "/")
      );
    }

    const customerAuction = await Auction.create({
      commodity_id: commodity.commodity_id,
      customer_id: customerId,
      commodity_name: commodity.commodity_name,
      quantity: Number(quantity),
      quantity_unit,
      base_price: Number(base_price),
      base_price_unit,
      currency,
      grade,
      video_url: video_url || null,
      images: imageUrls.length > 0 ? imageUrls : null,
      quality_type,
      isApproved: false,
      isRejected: false,
    });

    res.status(201).json({
      message: "Auction created successfully",
      auction: customerAuction,
    });
  } catch (error) {
    console.error("Error in addAuctionByCustomer:", error);

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ error: "Invalid token" });
      return;
    }

    if (error instanceof Error && error.name === "SequelizeValidationError") {
      res.status(400).json({
        error: "Validation failed",
        details: error.message,
      });
      return;
    }

    res.status(500).json({
      error: "Failed to add Auction By Customer",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getMyAuctions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({ message: "Authorization header is missing." });
      return;
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      res.status(401).json({ message: "Token is missing or expired." });
      return;
    }

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      res.status(401).json({ message: "Token is invalid or expired." });
      return;
    }

    const customerId = decoded.customer_id;
    const customer = await Customer.findOne({ where: { customer_id: customerId } });

    if (!customer) {
      res.status(404).json({ message: "Customer not found." });
      return;
    }

    const auctions = await Auction.findAll({
      where: { customer_id: customerId },
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      message: "Auctions retrieved successfully.",
      auctions,
    });
  } catch (error) {
    console.error("Error in getMyAuctions:", error);
    res.status(500).json({
      error: "Failed to retrieve auctions.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};


export const removeAuction = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).json({ error: "Unauthorized: No token provided" });
      return;
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      customer_id: number;
    };
    const customerId = decoded.customer_id;

    const { auctionId } = req.params;
    const auction = await Auction.findOne({
      where: { customer_id: customerId, customer_auction_id: auctionId },
    });

    if (!auction) {
      res.status(404).json({ error: "Auction not found." });
      return;
    }

    await auction.destroy();

    res.status(200).json({
      message: "Auction removed successfully.",
    });
  } catch (error) {
    console.error("Error in removeAuction:", error);
    res.status(500).json({
      error: "Failed to remove auction.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllNewAuctionsForApproval = async (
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
    const admin = await Admin.findOne({ where: { admin_id: adminId } });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const pendingAuctions = await Auction.findAll({
      where: { isApproved: false, isRejected: false },
    });

    return res.status(200).json({
      message: "Pending auctions fetched successfully.",
      data: pendingAuctions,
    });
  } catch (error) {
    console.error("Error in getAllNewAuctionsForApproval:", error);
    return res.status(500).json({
      error: "Failed to fetch pending auctions.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};



export const approveOrRejectAuctionByAdmin = async (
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
    const admin = await Admin.findOne({ where: { admin_id: adminId } });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const { customer_auction_id } = req.params;

    const { isApproved, approvalOrRejectionReason } = req.body;

    if (!customer_auction_id) {
      return res
        .status(400)
        .json({ message: "Please provide customer auction id" });
    }

    if (typeof isApproved !== "boolean") {
      return res.status(400).json({
        message: "isApproved must be a boolean value (true or false).",
      });
    }

    if (
      !approvalOrRejectionReason ||
      approvalOrRejectionReason.trim().length === 0
    ) {
      return res.status(400).json({
        message: "approvalOrRejectionReason is required.",
      });
    }

    const auction = await Auction.findByPk(Number(customer_auction_id));

    if (!auction) {
      return res.status(404).json({ message: "Auction not found." });
    }

    auction.isApproved = isApproved;
    auction.isRejected = !isApproved;
    auction.approvalOrRejectionReason = approvalOrRejectionReason;
    auction.approvedOrRejectedAt = new Date();

    await auction.save();

    return res.status(200).json({
      message: `Auction ${isApproved ? "approved" : "rejected"} successfully.`,
      data: auction,
    });
  } catch (error) {
    console.error("Error in approveOrRejectAuctionByAdmin:", error);
    return res.status(500).json({
      error: "Failed to update auction status.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllApprovedAuctions = async (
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

    const admin = await Admin.findOne({ where: { admin_id: adminId } });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const auctions = await Auction.findAll({
      where: { isApproved: true },
      attributes: [
        "customer_auction_id",
        "commodity_id",
        "customer_id",
        "commodity_name",
        "quantity",
        "quantity_unit",
        "base_price",
        "base_price_unit",
        "currency",
        "grade",
        "video_url",
        "images",
        "quality_type",
        "isApproved",
        "approvalOrRejectionReason",
        "approvedOrRejectedAt",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!auctions || auctions.length === 0) {
      return res.status(404).json({ message: "No approved auctions found." });
    }

    return res.status(200).json({
      message: "Approved auctions retrieved successfully.",
      data: auctions,
    });
  } catch (error) {
    console.error("Error fetching approved auctions:", error);
    return res.status(500).json({
      error: "Failed to fetch approved auctions.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllRejectedAuctions = async (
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

    const admin = await Admin.findOne({ where: { admin_id: adminId } });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const auctions = await Auction.findAll({
      where: { isRejected: true },
      attributes: [
        "customer_auction_id",
        "commodity_id",
        "customer_id",
        "commodity_name",
        "quantity",
        "quantity_unit",
        "base_price",
        "base_price_unit",
        "currency",
        "grade",
        "video_url",
        "images",
        "quality_type",
        "isRejected",
        "approvalOrRejectionReason",
        "approvedOrRejectedAt",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!auctions || auctions.length === 0) {
      return res.status(404).json({ message: "No rejected auctions found." });
    }

    return res.status(200).json({
      message: "Rejected auctions retrieved successfully.",
      data: auctions,
    });
  } catch (error) {
    console.error("Error fetching rejected auctions:", error);
    return res.status(500).json({
      error: "Failed to fetch rejected auctions.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const listAuction = async (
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

    const admin = await Admin.findOne({ where: { admin_id: adminId } });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const customer_auction_id = parseInt(req.params.customer_auction_id, 10);

    const { time_slot_start, time_slot_end } = req.body;

    if (!customer_auction_id) {
      return res
        .status(400)
        .json({ message: "Customer auction ID is required." });
    }

    if (!time_slot_start || !time_slot_end) {
      return res
        .status(400)
        .json({ message: "Time slot start and end are required." });
    }

    // Validate time slots
    const startTime = new Date(time_slot_start);
    const endTime = new Date(time_slot_end);

    if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
      return res.status(400).json({ message: "Invalid date format." });
    }

    if (startTime >= endTime) {
      return res
        .status(400)
        .json({ message: "Start time must be before end time." });
    }

    const customerAuction = await Auction.findOne({
      where: {
        customer_auction_id,
        isApproved: true,
      },
    });

    if (!customerAuction) {
      return res
        .status(404)
        .json({ message: "Approved Customer Auction not found." });
    }

    const currentTime = new Date();
    const isLive = currentTime >= startTime && currentTime <= endTime;
    const isCompleted = currentTime > endTime;

    const [listAuction, created] = await ListAuction.findOrCreate({
      where: { customer_auction_id },
      defaults: {
        customer_auction_id,
        time_slot_start: startTime,
        time_slot_end: endTime,
        isLive,
        isCompleted,
      },
    });

    await listAuction.update({
      time_slot_start: startTime,
      time_slot_end: endTime,
      isLive,
      isCompleted,
    });

    return res.status(created ? 201 : 200).json({
      message: created
        ? "Auction time slot created"
        : "Auction time slot updated",
      data: listAuction,
    });
  } catch (error) {
    console.error("Error in listAuction:", error);
    return res.status(500).json({
      error: "Failed to process auction listing.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllListedAuctions = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const whereConditions: any = {
      "$customerAuction.isApproved$": true,
    };

    if (status) {
      const currentTime = new Date();
      switch (status) {
        case "upcoming":
          whereConditions.time_slot_start = {
            [Op.gt]: currentTime,
          };
          break;
        case "live":
          whereConditions.isLive = true;
          break;
        case "completed":
          whereConditions.isCompleted = true;
          break;
        default:
          return res.status(400).json({ message: "Invalid status filter." });
      }
    }

    const { count, rows: auctions } = await ListAuction.findAndCountAll({
      where: whereConditions,
      include: [
        {
          model: Auction,
          as: "customerAuction",
          include: [
            {
              model: Customer,
              as: "customer",
              attributes: [
                "customer_id",
                "first_name",
                "last_name",
                "city",
                "state",
                "company_name",
              ],
            },
            { model: Commodity, as: "commodities" },
          ],
        },
      ],
      order: [["time_slot_start", "ASC"]],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit),
    });

    const enrichedAuctions = auctions.map((auction) => {
      const currentTime = new Date();
      let auctionStatus: string;

      if (currentTime < auction.time_slot_start) {
        auctionStatus = "upcoming";
      } else if (
        currentTime >= auction.time_slot_start &&
        currentTime <= auction.time_slot_end
      ) {
        auctionStatus = "live";
      } else {
        auctionStatus = "completed";
      }

      return {
        ...auction.toJSON(),
        auctionStatus,
      };
    });

    return res.status(200).json({
      message: "Listed auctions retrieved successfully",
      data: {
        auctions: enrichedAuctions,
        totalAuctions: count,
        currentPage: Number(page),
        totalPages: Math.ceil(count / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error in getAllListedAuctions:", error);
    return res.status(500).json({
      error: "Failed to retrieve listed auctions.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const makeABid = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res
        .status(401)
        .json({ message: "Authentication token is required" });
    }

    const customer = await Customer.findOne({
      where: { token: token },
      attributes: ["customer_id"],
    });

    if (!customer) {
      return res.status(401).json({ message: "Invalid authentication token" });
    }

    const list_auction_id = parseInt(req.params.list_auction_id, 10);

    const { bid_amount } = req.body;

    if (!list_auction_id || !bid_amount) {
      return res
        .status(400)
        .json({ message: "List auction ID and bid amount are required" });
    }

    const listAuction = await ListAuction.findOne({
      where: { listAuction_id: list_auction_id },
      include: [
        {
          model: Auction,
          as: "customerAuction",
          attributes: ["customer_id", "base_price"],
        },
      ],
    });

    if (!listAuction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    const customerAuction = await Auction.findOne({
      where: { customer_auction_id: listAuction.customer_auction_id },
    });

    if (!customerAuction) {
      return res
        .status(404)
        .json({ message: "Customer auction details not found" });
    }

    if (customerAuction.customer_id === customer.customer_id) {
      return res
        .status(403)
        .json({ message: "You cannot bid on your own auction" });
    }

    const currentTime = new Date();
    if (
      currentTime < listAuction.time_slot_start ||
      currentTime > listAuction.time_slot_end
    ) {
      return res.status(400).json({ message: "Auction is not currently live" });
    }

    const numBidAmount = Number(bid_amount);
    const basePrice = Number(customerAuction.base_price);

    if (numBidAmount <= basePrice) {
      return res.status(400).json({
        message: `Bid amount must be greater than base price of ${basePrice}`,
      });
    }

    const currentHighestBid = await Bid.findOne({
      where: {
        list_auction_id,
        status: "ACTIVE",
      },
      order: [["bid_amount", "DESC"]],
    });

    if (currentHighestBid && numBidAmount > currentHighestBid.bid_amount) {
      await Bid.update(
        { status: "OUTBID", is_highest_bid: false },
        {
          where: { bid_id: currentHighestBid.bid_id },
        }
      );
    }

    const newBid = await Bid.create({
      list_auction_id,
      customer_id: customer.customer_id,
      bid_amount: numBidAmount,
      status: "ACTIVE",
      is_highest_bid: true,
    });

    return res.status(201).json({
      message: "Bid placed successfully",
      data: newBid,
    });
  } catch (error) {
    console.error("Error in makeABid:", error);
    return res.status(500).json({
      message: "Failed to place bid",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllBids = async (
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

    const admin = await Admin.findOne({ where: { admin_id: adminId } });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const list_auction_id = parseInt(req.params.list_auction_id, 10);

    if (!list_auction_id) {
      return res.status(400).json({ message: "List auction ID is required" });
    }
    const { status, page = 1, limit = 10 } = req.query;

    const whereConditions: any = {};

    if (list_auction_id) {
      whereConditions.list_auction_id = list_auction_id;
    }

    if (status) {
      whereConditions.status = status;
    }

    const { count, rows: bids } = await Bid.findAndCountAll({
      where: whereConditions,
      include: [
        {
          model: Customer,
          as: "customer",
        },
        {
          model: ListAuction,
          as: "listAuction",
          include: [
            {
              model: Auction,
              as: "customerAuction",
              attributes: ["commodity_name", "quantity", "base_price"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit),
    });

    return res.status(200).json({
      message: "Bids retrieved successfully",
      data: {
        bids,
        totalBids: count,
        currentPage: Number(page),
        totalPages: Math.ceil(count / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error in getAllBids:", error);
    return res.status(500).json({
      message: "Failed to retrieve bids",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};


export const getHighestBid = async (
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

    const admin = await Admin.findOne({ where: { admin_id: adminId } });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    const list_auction_id = parseInt(req.params.list_auction_id, 10);
    if (!list_auction_id) {
      return res.status(400).json({ message: "List auction ID is required." });
    }

    const highestBid = await Bid.findOne({
      where: { list_auction_id },
      include: [
        {
          model: ListAuction,
          as: "listAuction",
        },
        {
          model: Customer,
          as: "customer",
          attributes: ["customer_id", "first_name", "last_name","email", "phoneNumber"],
        },
      ],
      order: [["bid_amount", "DESC"]],
    });

    if (!highestBid) {
      return res.status(201).json({
        message: "No bids found for the specified list auction ID.",
        data: highestBid,
      });
    }

    return res.status(200).json({
      message: "Highest bid retrieved successfully.",
      data: highestBid,
    });
  } catch (error) {
    console.error("Error in getHighestBid:", error);
    return res.status(500).json({
      message: "Failed to retrieve the highest bid.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getListedAuctionsByListAuctionId = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { listAuction_id } = req.params;

    if (!listAuction_id) {
      return res.status(400).json({ message: "listAuction_id is required." });
    }

    const auction = await ListAuction.findOne({
      where: { listAuction_id },
      include: [
        {
          model: Auction,
          as: "customerAuction",
          include: [
            {
              model: Customer,
              as: "customer",
              attributes: [
                "customer_id",
                "first_name",
                "last_name",
                "city",
                "state",
                "company_name",
              ],
            },
            { model: Commodity, as: "commodities" },
          ],
        },
      ],
    });

    if (!auction) {
      return res.status(404).json({ message: "Auction not found." });
    }

    const currentTime = new Date();
    let auctionStatus: string;

    if (currentTime < auction.time_slot_start) {
      auctionStatus = "upcoming";
    } else if (
      currentTime >= auction.time_slot_start &&
      currentTime <= auction.time_slot_end
    ) {
      auctionStatus = "live";
    } else {
      auctionStatus = "completed";
    }

    const enrichedAuction = {
      ...auction.toJSON(),
      auctionStatus,
    };

    return res.status(200).json({
      message: "Auction details retrieved successfully.",
      data: enrichedAuction,
    });
  } catch (error) {
    console.error("Error in getListedAuctionsByListAuctionId:", error);
    return res.status(500).json({
      error: "Failed to retrieve auction details.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
