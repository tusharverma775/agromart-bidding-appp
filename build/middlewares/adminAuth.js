"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
const admin_1 = __importDefault(require("../models/admin"));
dotenv_1.default.config();
// Expanded feature map to include more routes
const featureMap = {
    "/sendInvitationToSubAdmin": "create-SubAdmin",
    "/createPasswordSubAdmin": "create-password-SubAdmin",
    "/resetPasswordAdmins": "reset-password-Admin",
    "/changePasswordAdmins": "change-password",
};
const adminAuth = async (req, res, next) => {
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
        if (!decoded || !decoded.admin_id) {
            res.status(401).json({ message: "Invalid token payload" });
            return;
        }
        const admin = await admin_1.default.findByPk(decoded.admin_id);
        if (!admin) {
            res.status(401).json({ message: "Admin not found" });
            return;
        }
        const requestedFeature = featureMap[req.path];
        const roles = admin.role || [];
        const assignedFeatures = admin.assignedFeatures || [];
        // Super admin (role 0) always has full access
        if (roles.includes(0)) {
            req.admin = admin;
            return next();
        }
        // For sub-admins (role 1)
        if (roles.includes(1)) {
            // Special handling for routes requiring invitation acceptance and password creation
            const invitationDependentRoutes = [
                "/createPasswordSubAdmin",
                "/resetPasswordAdmins",
                "/changePasswordAdmins",
                "/addProfileDetailsAdmin",
                "/uploadProfilePicAdmin",
                "/getProfilePicAdmin",
                "/removeProfilePicAdmin",
                "/updateProfileDetailsAdmin",
                "/getAdminProfile",
            ];
            if (invitationDependentRoutes.includes(req.path)) {
                // Check if invitation is accepted and profile is not fully updated
                if (!admin.isInvitationAccepted || !admin.password) {
                    req.admin = admin;
                    return next();
                }
                req.admin = admin;
                return next();
            }
            // Regular feature permission check
            if (!requestedFeature) {
                res.status(403).json({ message: "Feature not recognized" });
                return;
            }
            if (!assignedFeatures.includes(requestedFeature)) {
                res
                    .status(403)
                    .json({ message: "You do not have permission for this feature" });
                return;
            }
        }
        req.admin = admin;
        next();
    }
    catch (error) {
        console.error("Admin authorization error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.adminAuth = adminAuth;
