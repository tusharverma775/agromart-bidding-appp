"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBanner = exports.updateBanner = exports.getAllBanners = exports.getBanner = exports.addBannersOnHomePage = exports.getAllBlockedCustomers = exports.unblockCustomer = exports.blockCustomer = exports.getAllCustomerProfiles = exports.removeProfilePicAdmin = exports.getProfilePicAdmin = exports.uploadProfilePicAdmin = exports.getAdminProfile = exports.getAllAdminDetails = exports.updateProfileDetailsAdmin = exports.addProfileDetailsAdmin = exports.changePasswordAdmins = exports.resetPasswordAdmins = exports.forgetPasswordAdmins = exports.createPasswordSubAdmin = exports.sendInvitationToSubAdmin = exports.loginAdmin = exports.signUpAdmin = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const path_1 = __importDefault(require("path"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const admin_1 = __importDefault(require("../models/admin"));
const customer_1 = __importDefault(require("../models/customer"));
const banner_1 = __importDefault(require("../models/banner"));
const sendMail_1 = require("../helpers/sendMail");
const dotenv_1 = __importDefault(require("dotenv"));
const sequelize_1 = require("sequelize");
dotenv_1.default.config();
const generateToken = (admin_id) => {
    return jsonwebtoken_1.default.sign({ admin_id }, process.env.JWT_SECRET, {
        expiresIn: "360h",
    });
};
const signUpAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res
                .status(400)
                .json({ message: "Email and password are required." });
        }
        const existingSuperAdmin = await admin_1.default.findOne({ where: { role: [1] } });
        if (existingSuperAdmin) {
            return res.status(400).json({
                message: "A super admin (role [1]) already exists. Only one is allowed.",
            });
        }
        const existingAdmin = await admin_1.default.findOne({ where: { email } });
        if (existingAdmin) {
            return res
                .status(400)
                .json({ message: "Admin with this email already exists." });
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const newAdmin = await admin_1.default.create({
            email,
            password: hashedPassword,
            role: [0],
            isProfileUpdated: false,
        });
        return res.status(201).json({
            message: "Admin created successfully.",
            admin_id: newAdmin.admin_id,
        });
    }
    catch (error) {
        console.error("Signup error:", error);
        return res.status(500).json({ message: "Internal server error." });
    }
};
exports.signUpAdmin = signUpAdmin;
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required.",
            });
        }
        const admin = await admin_1.default.findOne({
            where: { email },
            attributes: [
                "admin_id",
                "email",
                "password",
                "otp",
                "role",
                "isInvitationAccepted",
                "username",
                "assignedFeatures",
            ],
        });
        if (!admin) {
            return res.status(404).json({
                message: "Admin not found.",
            });
        }
        if (!admin.password) {
            return res.status(401).json({
                message: "Account password is not set.",
            });
        }
        const isPasswordValid = await bcrypt_1.default.compare(password, admin.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Incorrect password.",
            });
        }
        const token = generateToken(admin.admin_id);
        const response = {
            message: "Login successful.",
            token,
        };
        const adminRole = Array.isArray(admin.role) ? admin.role : [admin.role];
        if (adminRole.includes(0)) {
            response.role = "Super Admin";
        }
        else {
            if (!admin.isInvitationAccepted) {
                return res.status(403).json({
                    message: "You are not authorized to log in.",
                });
            }
            const username = admin.username || `AgroMartChamp${admin.admin_id}`;
            response.role = "Sub Admin";
            response.username = username;
            response.assignedFeatures = admin.assignedFeatures || [];
            admin.username = username;
            await admin.save();
        }
        await admin_1.default.update({ token }, { where: { admin_id: admin.admin_id } });
        return res.status(200).json(JSON.parse(JSON.stringify(response)));
    }
    catch (err) {
        console.error("Error in loginAdmin:", err);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: err instanceof Error ? err.message : "Unknown error",
        });
    }
};
exports.loginAdmin = loginAdmin;
const sendInvitationToSubAdmin = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization header is missing.",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Token is missing or expired.",
            });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({
                message: "Token is invalid or expired.",
            });
        }
        const adminId = decoded.admin_id;
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res.status(404).json({ message: "Super Admin Not Found." });
        }
        const { email, features } = req.body;
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: "Invalid email address.",
            });
        }
        if (!Array.isArray(features) || features.length === 0) {
            return res.status(400).json({
                message: "Invalid or empty features array.",
            });
        }
        const existingAdmin = await admin_1.default.findOne({
            where: { email },
        });
        if (existingAdmin) {
            return res.status(400).json({
                message: "Email is already in use.",
            });
        }
        const newSubAdmin = await admin_1.default.create({
            email,
            role: [1],
            isInvitationSent: true,
            isInvitationAccepted: false,
            isProfileUpdated: false,
            assignedFeatures: features,
        });
        const invitationToken = jsonwebtoken_1.default.sign({ admin_id: newSubAdmin.admin_id }, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "2d" });
        // Corrected link formation
        const invitationLink = `${process.env.FRONTEND_URL}/acceptInvite/?token=${invitationToken}`;
        const mailContent = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px; background-color: #f9f9f9;">
        <div style="text-align: center; padding-bottom: 20px;">
          <h1 style="color: #0066cc;">AgroMart</h1>
          <h3 style="color: #333;">Admin Invitation</h3>
        </div>
        <p style="font-size: 16px; margin-bottom: 20px;">Hello,</p>
        <p style="font-size: 16px; margin-bottom: 20px;">
          You have been invited as <strong style="color: #0066cc;">Sub Admin</strong>.
        </p>
        <p style="font-size: 16px; margin-bottom: 20px;">
          Click <a href="${invitationLink}" style="color: #0066cc; text-decoration: none;"><strong>here</strong></a> to set your password.
        </p>
        <p style="font-size: 16px; margin-bottom: 20px;">Welcome to the team!</p>
      </div>
    `;
        const validFeatures = validateFeatures(features);
        if (!validFeatures) {
            return res.status(400).json({
                message: "Invalid feature values provided.",
            });
        }
        await (0, sendMail_1.sendMail)(email, "Admin Invitation", mailContent);
        return res.status(200).json({
            message: "Invitation sent successfully.",
            token: invitationToken,
        });
    }
    catch (error) {
        console.error("Send Invitation Error:", error);
        if (error instanceof sequelize_1.ValidationError) {
            return res.status(400).json({
                message: error.errors.map((e) => e.message).join(", "),
            });
        }
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.sendInvitationToSubAdmin = sendInvitationToSubAdmin;
const validateFeatures = (features) => {
    return features.every(feature => typeof feature === 'string' || typeof feature === 'number');
};
const createPasswordSubAdmin = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization header is missing.",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Token is missing or expired.",
            });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({
                message: "Token is invalid or expired.",
            });
        }
        const { password } = req.body;
        if (!password) {
            return res.status(400).json({
                message: "Password is required.",
            });
        }
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long.",
            });
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const [updatedCount] = await admin_1.default.update({
            password: hashedPassword,
            isInvitationAccepted: true,
        }, {
            where: { admin_id: decoded.admin_id },
        });
        if (updatedCount === 0) {
            return res.status(404).json({
                message: "Admin not found.",
            });
        }
        return res.status(200).json({
            message: "Password set successfully.",
        });
    }
    catch (error) {
        console.error("Create Password Error:", error);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.createPasswordSubAdmin = createPasswordSubAdmin;
const forgetPasswordAdmins = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                message: "Email is required.",
            });
        }
        const admin = await admin_1.default.findOne({ where: { email } });
        if (!admin) {
            return res.status(404).json({
                message: "Sub admin not found.",
            });
        }
        const forgotPasswordToken = jsonwebtoken_1.default.sign({ admin_id: admin.admin_id }, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "10m" });
        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${forgotPasswordToken}`;
        const mailContent = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px; background-color: #f9f9f9;">
        <div style="text-align: center; padding-bottom: 20px;">
          <h1 style="color: #0066cc;">AgroMart</h1>
          <h3 style="color: #333;">Reset Password</h3>
        </div>
        <p style="font-size: 16px; margin-bottom: 20px;">Hello,</p>
        <p style="font-size: 16px; margin-bottom: 20px;">
          You have requested to reset your password. Click 
          <a href="${resetLink}" style="color: #0066cc; text-decoration: none;"><strong>here</strong></a> 
          to reset your password. This link will expire in 10 minutes.
        </p>
        <p style="font-size: 16px; margin-bottom: 20px;">If you did not request this, please ignore this email.</p>
        <div style="text-align: center; padding-top: 20px; border-top: 1px solid #eaeaea; margin-top: 20px;">
          <p style="font-size: 14px; color: #999;">You are receiving this email on behalf of AgroMart.</p>
          <p style="font-size: 14px; color: #999;">&copy; 2024 AgroMart. All rights reserved.</p>
        </div>
      </div>
    `;
        await (0, sendMail_1.sendMail)(admin.email, "Password Reset Request", mailContent);
        return res.status(200).json({
            message: "Password reset email sent successfully.",
            token: forgotPasswordToken,
        });
    }
    catch (error) {
        console.error("Send Forgot Password Error:", error);
        if (error instanceof sequelize_1.ValidationError) {
            return res.status(400).json({
                message: error.errors.map((e) => e.message).join(", "),
            });
        }
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.forgetPasswordAdmins = forgetPasswordAdmins;
const resetPasswordAdmins = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization header is missing.",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Token is missing or expired.",
            });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({
                message: "Token is invalid or expired.",
            });
        }
        const adminId = decoded.admin_id;
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
        if (!admin) {
            return res.status(404).json({
                message: "Sub admin not found.",
            });
        }
        const { password } = req.body;
        if (!password) {
            return res.status(400).json({
                message: "Password is required.",
            });
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        admin.password = hashedPassword;
        await admin.save();
        return res.status(200).json({
            message: "Password reset successfully.You can now LogIn",
        });
    }
    catch (error) {
        console.error("Reset Password Error:", error);
        if (error instanceof sequelize_1.ValidationError) {
            return res.status(400).json({
                message: error.errors.map((e) => e.message).join(", "),
            });
        }
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.resetPasswordAdmins = resetPasswordAdmins;
const changePasswordAdmins = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization header is missing.",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Token is missing or expired.",
            });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({
                message: "Token is invalid or expired.",
            });
        }
        const adminId = decoded.admin_id;
        const admin = await admin_1.default.findOne({ where: { admin_id: adminId } });
        if (!admin) {
            return res.status(404).json({
                message: "Admin not found.",
            });
        }
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                message: "Both old and new passwords are required.",
            });
        }
        const passwordMatch = await bcrypt_1.default.compare(oldPassword, admin.password || "");
        if (!passwordMatch) {
            return res.status(401).json({
                message: "Incorrect old password.",
            });
        }
        if (oldPassword === newPassword) {
            return res.status(400).json({
                message: "New password cannot be the same as old password.",
            });
        }
        const hashedNewPassword = await bcrypt_1.default.hash(newPassword, 10);
        await admin_1.default.update({ password: hashedNewPassword }, { where: { admin_id: adminId } });
        return res.status(200).json({
            message: "Password changed successfully.",
        });
    }
    catch (error) {
        console.error("Change Password Error:", error);
        if (error instanceof sequelize_1.ValidationError) {
            return res.status(400).json({
                message: error.errors.map((e) => e.message).join(", "),
            });
        }
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.changePasswordAdmins = changePasswordAdmins;
const addProfileDetailsAdmin = async (req, res) => {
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
        const { firstName, lastName, phoneNumber } = req.body;
        if (!firstName || !lastName) {
            return res
                .status(400)
                .json({ message: "Both firstName and lastName are required." });
        }
        if (phoneNumber) {
            const phoneRegex = /^[0-9]{10,15}$/;
            if (!phoneRegex.test(phoneNumber)) {
                return res.status(400).json({
                    message: "Invalid phone number. It must contain only numbers and be 10-15 digits long.",
                });
            }
        }
        await admin_1.default.update({
            firstName,
            lastName,
            phoneNumber,
        }, { where: { admin_id: adminId } });
        return res
            .status(200)
            .json({ message: "Profile details updated successfully." });
    }
    catch (error) {
        console.error("Error in addProfileDetailsAdmin:", error);
        if (error instanceof sequelize_1.ValidationError) {
            return res.status(400).json({
                message: error.errors.map((e) => e.message).join(", "),
            });
        }
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.addProfileDetailsAdmin = addProfileDetailsAdmin;
const updateProfileDetailsAdmin = async (req, res) => {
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
        const { firstName, lastName, phoneNumber } = req.body;
        const updatedFields = {};
        if (firstName)
            updatedFields.firstName = firstName;
        if (lastName)
            updatedFields.lastName = lastName;
        if (phoneNumber) {
            const phoneRegex = /^[0-9]{10,15}$/;
            if (!phoneRegex.test(phoneNumber)) {
                return res.status(400).json({
                    message: "Invalid phone number. It must contain only numbers and be 10-15 digits long.",
                });
            }
            updatedFields.phoneNumber = phoneNumber;
        }
        if (Object.keys(updatedFields).length === 0) {
            return res.status(400).json({ message: "No fields to update." });
        }
        await admin_1.default.update(updatedFields, { where: { admin_id: adminId } });
        return res.status(200).json({
            message: "Profile details updated successfully.",
            updatedFields,
        });
    }
    catch (error) {
        console.error("Error in updateProfileDetailsAdmin:", error);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.updateProfileDetailsAdmin = updateProfileDetailsAdmin;
const getAllAdminDetails = async (req, res) => {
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
            where: {
                admin_id: adminId,
                role: {
                    [sequelize_1.Op.contains]: [0],
                },
            },
        });
        if (!superAdmin) {
            return res
                .status(403)
                .json({ message: "Unauthorized. Super Admin access required." });
        }
        const admins = await admin_1.default.findAll({
            where: {
                [sequelize_1.Op.not]: {
                    role: {
                        [sequelize_1.Op.contains]: [0],
                    },
                },
            },
            attributes: {
                exclude: ["password", "otp", "token"],
            },
        });
        if (!admins || admins.length === 0) {
            return res.status(404).json({ message: "No admins found." });
        }
        return res.status(200).json({
            message: "All Admins details fetched successfully.",
            admins,
        });
    }
    catch (error) {
        console.error("Error fetching admin details:", error);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllAdminDetails = getAllAdminDetails;
const getAdminProfile = async (req, res) => {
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
        const adminProfile = await admin_1.default.findOne({
            where: { admin_id: adminId },
            attributes: {
                exclude: ["password", "otp", "token"],
            },
        });
        if (!adminProfile) {
            return res.status(404).json({ message: "Admin profile not found." });
        }
        return res.status(200).json({
            message: "Admin profile fetched successfully.",
            profile: adminProfile,
        });
    }
    catch (error) {
        console.error("Error fetching admin profile:", error);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAdminProfile = getAdminProfile;
const uploadProfilePicAdmin = async (req, res) => {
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
        if (!req.file) {
            return res.status(400).json({ message: "No image uploaded." });
        }
        const profileImagePath = path_1.default.join("image", req.file.filename);
        const baseUrl = process.env.BASE_URL || "http://localhost:4000";
        const completeProfileImage = `${baseUrl}/${profileImagePath.replace(/\\/g, "/")}`;
        admin.profileImage = completeProfileImage;
        await admin.save();
        return res.status(200).json({
            message: "Profile picture uploaded successfully.",
            profileImage: completeProfileImage,
        });
    }
    catch (error) {
        console.error("Error in uploadProfilePicAdmin:", error);
        return res.status(500).json({
            message: "Failed to upload admin profile picture.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.uploadProfilePicAdmin = uploadProfilePicAdmin;
const getProfilePicAdmin = async (req, res) => {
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
        if (!admin.profileImage) {
            return res.status(404).json({ message: "No profile picture found." });
        }
        return res.status(200).json({
            message: "Profile picture retrieved successfully.",
            profileImage: admin.profileImage,
        });
    }
    catch (error) {
        console.error("Error in getProfilePicAdmin:", error);
        return res.status(500).json({
            message: "Failed to retrieve admin profile picture.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getProfilePicAdmin = getProfilePicAdmin;
const removeProfilePicAdmin = async (req, res) => {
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
        if (!admin.profileImage) {
            return res.status(404).json({ message: "No profile picture to remove." });
        }
        admin.profileImage = null;
        await admin.save();
        return res
            .status(200)
            .json({ message: "Profile picture removed successfully." });
    }
    catch (error) {
        console.error("Error in removeProfilePicAdmin:", error);
        return res.status(500).json({
            message: "Failed to remove admin profile picture.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.removeProfilePicAdmin = removeProfilePicAdmin;
const getAllCustomerProfiles = async (req, res) => {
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
        // Fetch all customers, excluding sensitive fields
        const customers = await customer_1.default.findAll({
            attributes: [
                "customer_id",
                "aggregator_code",
                "first_name",
                "last_name",
                "gender",
                "city",
                "state",
                "land_number",
                "pin",
                "company_name",
                "email",
                "phoneNumber",
                "isBlocked",
                "isProfileCompleted",
                "isEmailVerified",
                "isNumberVerified",
                "role",
                "gst",
                "pinCode",
                "taluka",
                "district",
                "address",
                "preferredProducts",
                "profileImage",
                "isActive",
                "createdAt",
                "updatedAt",
            ],
        });
        return res.status(200).json({
            message: "Customer profiles retrieved successfully.",
            data: customers,
        });
    }
    catch (error) {
        console.error("Error in getAllCustomerProfiles:", error);
        return res.status(500).json({
            error: "Failed to retrieve customer profiles.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllCustomerProfiles = getAllCustomerProfiles;
const blockCustomer = async (req, res) => {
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
        // Verify if the admin is a super admin (role 0)
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res
                .status(403)
                .json({ message: "Access denied. Super Admin only." });
        }
        const { customer_id } = req.params;
        if (!customer_id) {
            return res.status(400).json({ message: "Customer ID is required." });
        }
        const customer = await customer_1.default.findByPk(customer_id);
        if (!customer) {
            return res.status(404).json({ message: "Customer not found." });
        }
        if (customer.isBlocked) {
            return res.status(400).json({ message: "Customer is already blocked." });
        }
        customer.isBlocked = true;
        customer.blockedAt = new Date();
        await customer.save();
        return res.status(200).json({
            message: "Customer has been blocked successfully.",
            customer_id: customer.customer_id,
        });
    }
    catch (error) {
        console.error("Error in blockCustomer:", error);
        return res.status(500).json({
            error: "Failed to block customer.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.blockCustomer = blockCustomer;
const unblockCustomer = async (req, res) => {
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
        // Verify if the admin is a super admin (role 0)
        const superAdmin = await admin_1.default.findOne({
            where: { admin_id: adminId, role: { [sequelize_1.Op.contains]: [0] } },
        });
        if (!superAdmin) {
            return res
                .status(403)
                .json({ message: "Access denied. Super Admin only." });
        }
        const { customer_id } = req.params;
        if (!customer_id) {
            return res.status(400).json({ message: "Customer ID is required." });
        }
        const customer = await customer_1.default.findByPk(customer_id);
        if (!customer) {
            return res.status(404).json({ message: "Customer not found." });
        }
        if (!customer.isBlocked) {
            return res.status(400).json({ message: "Customer is not blocked." });
        }
        customer.isBlocked = false;
        customer.blockedAt = null;
        await customer.save();
        return res.status(200).json({
            message: "Customer has been unblocked successfully.",
            customer_id: customer.customer_id,
        });
    }
    catch (error) {
        console.error("Error in unblockCustomer:", error);
        return res.status(500).json({
            error: "Failed to unblock customer.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.unblockCustomer = unblockCustomer;
const getAllBlockedCustomers = async (req, res) => {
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
        const blockedCustomers = await customer_1.default.findAll({
            where: { isBlocked: true },
            attributes: {
                exclude: ["aadharCard", "panNumber", "otp", "otpCreatedAt", "token"],
            },
        });
        if (!blockedCustomers.length) {
            return res.status(404).json({ message: "No blocked customers found." });
        }
        return res.status(200).json({
            message: "Blocked customers retrieved successfully.",
            data: blockedCustomers,
        });
    }
    catch (error) {
        console.error("Error in getAllBlockedCustomers:", error);
        return res.status(500).json({
            error: "Failed to retrieve blocked customers.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllBlockedCustomers = getAllBlockedCustomers;
const addBannersOnHomePage = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization Header is Missing",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Token is missing or expired.",
            });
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
        if (!req.file) {
            return res.status(400).json({ message: "Banner image is required." });
        }
        const { title, description } = req.body;
        if (!title || !description) {
            return res
                .status(400)
                .json({ message: "Title and description are required." });
        }
        const bannerImagePath = path_1.default.join("image", req.file.filename);
        const baseUrl = process.env.BASE_URL || "http://localhost:4000";
        const completeBannerImage = `${baseUrl}/${bannerImagePath.replace(/\\/g, "/")}`;
        const newBanner = await banner_1.default.create({
            banner_image: completeBannerImage,
            title,
            description,
            admin_id: adminId,
        });
        return res.status(201).json({
            message: "Banner created successfully",
            banner: newBanner,
        });
    }
    catch (error) {
        console.error("Error in addBannersOnHomePage:", error);
        return res.status(500).json({
            message: "Failed to create banner",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.addBannersOnHomePage = addBannersOnHomePage;
const getBanner = async (req, res) => {
    try {
        const bannerId = parseInt(req.params.bannerId);
        if (isNaN(bannerId) || bannerId <= 0) {
            return res.status(400).json({ message: "Invalid banner ID" });
        }
        const banner = await banner_1.default.findOne({
            where: { banner_id: bannerId },
            include: [
                {
                    model: admin_1.default,
                    as: "admin",
                    attributes: ["admin_id", "firstName", "email"],
                },
            ],
        });
        if (!banner) {
            return res.status(404).json({ message: "Banner not found" });
        }
        return res.status(200).json({ banner });
    }
    catch (error) {
        console.error("Error in getBanner:", error);
        return res.status(500).json({
            message: "Failed to fetch banner",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getBanner = getBanner;
const getAllBanners = async (req, res) => {
    try {
        const banners = await banner_1.default.findAll({
            attributes: [
                'banner_id',
                'banner_image',
                'title',
                'description',
                'admin_id',
                'createdAt',
                'updatedAt'
            ],
            include: [
                {
                    model: admin_1.default,
                    as: 'admin',
                    attributes: ['admin_id'], // Only include admin_id for now
                }
            ],
            where: {
                deletedAt: null // Explicitly check for non-deleted records
            },
            order: [['createdAt', 'DESC']]
        });
        return res.status(200).json({ banners });
    }
    catch (error) {
        console.error("Error in getAllBanners:", error);
        return res.status(500).json({
            message: "Failed to fetch banners",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllBanners = getAllBanners;
const updateBanner = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization Header is Missing",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Token is missing or expired.",
            });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const bannerId = parseInt(req.params.bannerId);
        const banner = await banner_1.default.findOne({ where: { banner_id: bannerId } });
        if (!banner) {
            return res.status(404).json({ message: "Banner not found" });
        }
        if (banner.admin_id !== adminId) {
            return res
                .status(403)
                .json({ message: "Unauthorized to update this banner" });
        }
        const updates = {};
        if (req.body.title)
            updates.title = req.body.title;
        if (req.body.description)
            updates.description = req.body.description;
        if (req.file) {
            const bannerImagePath = path_1.default.join("image", req.file.filename);
            const baseUrl = process.env.BASE_URL || "http://localhost:4000";
            updates.banner_image = `${baseUrl}/${bannerImagePath.replace(/\\/g, "/")}`;
        }
        await banner_1.default.update(updates, {
            where: { banner_id: bannerId },
        });
        const updatedBanner = await banner_1.default.findOne({
            where: { banner_id: bannerId },
        });
        return res.status(200).json({
            message: "Banner updated successfully",
            banner: updatedBanner,
        });
    }
    catch (error) {
        console.error("Error in updateBanner:", error);
        return res.status(500).json({
            message: "Failed to update banner",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.updateBanner = updateBanner;
const deleteBanner = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
                message: "Authorization Header is Missing",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                message: "Token is missing or expired.",
            });
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
        }
        catch (err) {
            return res.status(401).json({ message: "Token is invalid or expired." });
        }
        const adminId = decoded.admin_id;
        const bannerId = parseInt(req.params.bannerId);
        const banner = await banner_1.default.findOne({ where: { banner_id: bannerId } });
        if (!banner) {
            return res.status(404).json({ message: "Banner not found" });
        }
        if (banner.admin_id !== adminId) {
            return res
                .status(403)
                .json({ message: "Unauthorized to delete this banner" });
        }
        await banner_1.default.destroy({
            where: { banner_id: bannerId },
        });
        return res.status(200).json({
            message: "Banner deleted successfully",
        });
    }
    catch (error) {
        console.error("Error in deleteBanner:", error);
        return res.status(500).json({
            message: "Failed to delete banner",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.deleteBanner = deleteBanner;
