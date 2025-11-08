"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getListedAuctionsByListAuctionId = exports.getHighestBid = exports.getAllBids = exports.makeABid = exports.getAllListedAuctions = exports.listAuction = exports.getAllRejectedAuctions = exports.getAllApprovedAuctions = exports.approveOrRejectAuctionByAdmin = exports.getAllNewAuctionsForApproval = exports.removeAuction = exports.getMyAuctions = exports.addAuctionByCustomer = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const admin_1 = __importDefault(require("../models/admin"));
const commodity_1 = __importDefault(require("../models/commodity"));
const listauction_1 = __importDefault(require("../models/listauction"));
const customer_1 = __importDefault(require("../models/customer"));
const customerauction_1 = __importDefault(require("../models/customerauction"));
const bid_1 = __importDefault(require("../models/bid"));
const sequelize_1 = require("sequelize");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const addAuctionByCustomer = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Unauthorized: No token provided" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const customerId = decoded.customer_id;
        const customer = await customer_1.default.findOne({
            where: { customer_id: customerId },
        });
        if (!customer) {
            res.status(404).json({ error: "Customer not found." });
            return;
        }
        const { drop_down_value, quantity, quantity_unit, base_price, base_price_unit, currency, grade, quality_type, video_url, } = req.body;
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
        const commodity = await commodity_1.default.findOne({
            where: { drop_down_value: drop_down_value },
        });
        if (!commodity) {
            res.status(404).json({ error: "Commodity not found" });
            return;
        }
        let imageUrls = [];
        if (req.files && Array.isArray(req.files)) {
            const baseUrl = process.env.BASE_URL || "http://localhost:4000";
            imageUrls = req.files.map((file) => `${baseUrl}/image/${file.filename}`.replace(/\\/g, "/"));
        }
        const customerAuction = await customerauction_1.default.create({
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
    }
    catch (error) {
        console.error("Error in addAuctionByCustomer:", error);
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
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
exports.addAuctionByCustomer = addAuctionByCustomer;
const getMyAuctions = async (req, res) => {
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
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            res.status(401).json({ message: "Token is invalid or expired." });
            return;
        }
        const customerId = decoded.customer_id;
        const customer = await customer_1.default.findOne({ where: { customer_id: customerId } });
        if (!customer) {
            res.status(404).json({ message: "Customer not found." });
            return;
        }
        const auctions = await customerauction_1.default.findAll({
            where: { customer_id: customerId },
            order: [["createdAt", "DESC"]],
        });
        res.status(200).json({
            message: "Auctions retrieved successfully.",
            auctions,
        });
    }
    catch (error) {
        console.error("Error in getMyAuctions:", error);
        res.status(500).json({
            error: "Failed to retrieve auctions.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getMyAuctions = getMyAuctions;
const removeAuction = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Unauthorized: No token provided" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const customerId = decoded.customer_id;
        const { auctionId } = req.params;
        const auction = await customerauction_1.default.findOne({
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
    }
    catch (error) {
        console.error("Error in removeAuction:", error);
        res.status(500).json({
            error: "Failed to remove auction.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.removeAuction = removeAuction;
const getAllNewAuctionsForApproval = async (req, res) => {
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
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
        if (!admin) {
            return res.status(404).json({ message: "Admin not found." });
        }
        const pendingAuctions = await customerauction_1.default.findAll({
            where: { isApproved: false, isRejected: false },
        });
        return res.status(200).json({
            message: "Pending auctions fetched successfully.",
            data: pendingAuctions,
        });
    }
    catch (error) {
        console.error("Error in getAllNewAuctionsForApproval:", error);
        return res.status(500).json({
            error: "Failed to fetch pending auctions.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllNewAuctionsForApproval = getAllNewAuctionsForApproval;
const approveOrRejectAuctionByAdmin = async (req, res) => {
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
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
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
        if (!approvalOrRejectionReason ||
            approvalOrRejectionReason.trim().length === 0) {
            return res.status(400).json({
                message: "approvalOrRejectionReason is required.",
            });
        }
        const auction = await customerauction_1.default.findByPk(Number(customer_auction_id));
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
    }
    catch (error) {
        console.error("Error in approveOrRejectAuctionByAdmin:", error);
        return res.status(500).json({
            error: "Failed to update auction status.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.approveOrRejectAuctionByAdmin = approveOrRejectAuctionByAdmin;
const getAllApprovedAuctions = async (req, res) => {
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
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
        if (!admin) {
            return res.status(404).json({ message: "Admin not found." });
        }
        const auctions = await customerauction_1.default.findAll({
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
    }
    catch (error) {
        console.error("Error fetching approved auctions:", error);
        return res.status(500).json({
            error: "Failed to fetch approved auctions.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllApprovedAuctions = getAllApprovedAuctions;
const getAllRejectedAuctions = async (req, res) => {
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
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
        if (!admin) {
            return res.status(404).json({ message: "Admin not found." });
        }
        const auctions = await customerauction_1.default.findAll({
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
    }
    catch (error) {
        console.error("Error fetching rejected auctions:", error);
        return res.status(500).json({
            error: "Failed to fetch rejected auctions.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllRejectedAuctions = getAllRejectedAuctions;
const listAuction = async (req, res) => {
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
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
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
        const customerAuction = await customerauction_1.default.findOne({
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
        const [listAuction, created] = await listauction_1.default.findOrCreate({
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
    }
    catch (error) {
        console.error("Error in listAuction:", error);
        return res.status(500).json({
            error: "Failed to process auction listing.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.listAuction = listAuction;
const getAllListedAuctions = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const whereConditions = {
            "$customerAuction.isApproved$": true,
        };
        if (status) {
            const currentTime = new Date();
            switch (status) {
                case "upcoming":
                    whereConditions.time_slot_start = {
                        [sequelize_1.Op.gt]: currentTime,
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
        const { count, rows: auctions } = await listauction_1.default.findAndCountAll({
            where: whereConditions,
            include: [
                {
                    model: customerauction_1.default,
                    as: "customerAuction",
                    include: [
                        {
                            model: customer_1.default,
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
                        { model: commodity_1.default, as: "commodities" },
                    ],
                },
            ],
            order: [["time_slot_start", "ASC"]],
            limit: Number(limit),
            offset: (Number(page) - 1) * Number(limit),
        });
        const enrichedAuctions = auctions.map((auction) => {
            const currentTime = new Date();
            let auctionStatus;
            if (currentTime < auction.time_slot_start) {
                auctionStatus = "upcoming";
            }
            else if (currentTime >= auction.time_slot_start &&
                currentTime <= auction.time_slot_end) {
                auctionStatus = "live";
            }
            else {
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
    }
    catch (error) {
        console.error("Error in getAllListedAuctions:", error);
        return res.status(500).json({
            error: "Failed to retrieve listed auctions.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllListedAuctions = getAllListedAuctions;
const makeABid = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res
                .status(401)
                .json({ message: "Authentication token is required" });
        }
        const customer = await customer_1.default.findOne({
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
        const listAuction = await listauction_1.default.findOne({
            where: { listAuction_id: list_auction_id },
            include: [
                {
                    model: customerauction_1.default,
                    as: "customerAuction",
                    attributes: ["customer_id", "base_price"],
                },
            ],
        });
        if (!listAuction) {
            return res.status(404).json({ message: "Auction not found" });
        }
        const customerAuction = await customerauction_1.default.findOne({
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
        if (currentTime < listAuction.time_slot_start ||
            currentTime > listAuction.time_slot_end) {
            return res.status(400).json({ message: "Auction is not currently live" });
        }
        const numBidAmount = Number(bid_amount);
        const basePrice = Number(customerAuction.base_price);
        if (numBidAmount <= basePrice) {
            return res.status(400).json({
                message: `Bid amount must be greater than base price of ${basePrice}`,
            });
        }
        const currentHighestBid = await bid_1.default.findOne({
            where: {
                list_auction_id,
                status: "ACTIVE",
            },
            order: [["bid_amount", "DESC"]],
        });
        if (currentHighestBid && numBidAmount > currentHighestBid.bid_amount) {
            await bid_1.default.update({ status: "OUTBID", is_highest_bid: false }, {
                where: { bid_id: currentHighestBid.bid_id },
            });
        }
        const newBid = await bid_1.default.create({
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
    }
    catch (error) {
        console.error("Error in makeABid:", error);
        return res.status(500).json({
            message: "Failed to place bid",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.makeABid = makeABid;
const getAllBids = async (req, res) => {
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
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
        if (!admin) {
            return res.status(404).json({ message: "Admin not found." });
        }
        const list_auction_id = parseInt(req.params.list_auction_id, 10);
        if (!list_auction_id) {
            return res.status(400).json({ message: "List auction ID is required" });
        }
        const { status, page = 1, limit = 10 } = req.query;
        const whereConditions = {};
        if (list_auction_id) {
            whereConditions.list_auction_id = list_auction_id;
        }
        if (status) {
            whereConditions.status = status;
        }
        const { count, rows: bids } = await bid_1.default.findAndCountAll({
            where: whereConditions,
            include: [
                {
                    model: customer_1.default,
                    as: "customer",
                },
                {
                    model: listauction_1.default,
                    as: "listAuction",
                    include: [
                        {
                            model: customerauction_1.default,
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
    }
    catch (error) {
        console.error("Error in getAllBids:", error);
        return res.status(500).json({
            message: "Failed to retrieve bids",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllBids = getAllBids;
const getHighestBid = async (req, res) => {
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
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
        if (!admin) {
            return res.status(404).json({ message: "Admin not found." });
        }
        const list_auction_id = parseInt(req.params.list_auction_id, 10);
        if (!list_auction_id) {
            return res.status(400).json({ message: "List auction ID is required." });
        }
        const highestBid = await bid_1.default.findOne({
            where: { list_auction_id },
            include: [
                {
                    model: listauction_1.default,
                    as: "listAuction",
                },
                {
                    model: customer_1.default,
                    as: "customer",
                    attributes: ["customer_id", "first_name", "last_name", "email", "phoneNumber"],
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
    }
    catch (error) {
        console.error("Error in getHighestBid:", error);
        return res.status(500).json({
            message: "Failed to retrieve the highest bid.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getHighestBid = getHighestBid;
const getListedAuctionsByListAuctionId = async (req, res) => {
    try {
        const { listAuction_id } = req.params;
        if (!listAuction_id) {
            return res.status(400).json({ message: "listAuction_id is required." });
        }
        const auction = await listauction_1.default.findOne({
            where: { listAuction_id },
            include: [
                {
                    model: customerauction_1.default,
                    as: "customerAuction",
                    include: [
                        {
                            model: customer_1.default,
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
                        { model: commodity_1.default, as: "commodities" },
                    ],
                },
            ],
        });
        if (!auction) {
            return res.status(404).json({ message: "Auction not found." });
        }
        const currentTime = new Date();
        let auctionStatus;
        if (currentTime < auction.time_slot_start) {
            auctionStatus = "upcoming";
        }
        else if (currentTime >= auction.time_slot_start &&
            currentTime <= auction.time_slot_end) {
            auctionStatus = "live";
        }
        else {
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
    }
    catch (error) {
        console.error("Error in getListedAuctionsByListAuctionId:", error);
        return res.status(500).json({
            error: "Failed to retrieve auction details.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getListedAuctionsByListAuctionId = getListedAuctionsByListAuctionId;
