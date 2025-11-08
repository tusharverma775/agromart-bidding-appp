"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePinCustomer = exports.resetPinCustomer = exports.forgotPinCustomer = exports.getProfileDetailsCustomer = exports.removeProfilePicCustomer = exports.getProfilePicCustomer = exports.uploadProfilePicCustomer = exports.completeProfileDetails = exports.verifyCustomerPin = exports.logInCustomer = exports.addCustomerDetails = exports.verifyEmailOTP = exports.addEmail = exports.verifyOTP = exports.sendOTPToCustomer = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const axios_1 = __importDefault(require("axios"));
const customer_1 = __importDefault(require("../models/customer"));
const sendMail_1 = require("../helpers/sendMail");
const path_1 = __importDefault(require("path"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const OTP_VALIDITY_DURATION = 5 * 60 * 1000;
const RESEND_OTP_INTERVAL = 1 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const generateToken = (customer_id) => {
    return jsonwebtoken_1.default.sign({ customer_id }, process.env.JWT_SECRET, {
        expiresIn: "360h", // 15 days
    });
};
const sendOTPToCustomer = async (req, res) => {
    const { phoneNumber } = req.body;
    const currentTime = Date.now();
    const apiKey = process.env.SMS_API_KEY;
    const specialPhoneNumber = process.env.SPECIAL_PHONE_NUMBER;
    const specialOtp = process.env.SPECIAL_OTP;
    try {
        let customer = await customer_1.default.findOne({ where: { phoneNumber } });
        // Check if the account is blocked
        if (customer && customer.isBlocked) {
            res.status(403).json({
                error: "Your account has been blocked. Please contact support.",
            });
            return;
        }
        // Handle resend OTP interval
        if (customer) {
            const otpCreatedAt = customer.otpCreatedAt
                ? customer.otpCreatedAt.getTime()
                : 0;
            if (currentTime - otpCreatedAt < RESEND_OTP_INTERVAL) {
                res
                    .status(400)
                    .json({ error: "Please wait before requesting a new OTP." });
                return;
            }
        }
        // Generate the OTP code
        const otpCode = phoneNumber === specialPhoneNumber
            ? specialOtp
            : Math.floor(100000 + Math.random() * 900000).toString();
        // Prepare customer data
        const customerData = {
            phoneNumber: phoneNumber.toString(),
            otp: otpCode,
            otpCreatedAt: new Date(),
            isBlocked: false,
            isNumberVerified: false,
            failedAttempts: 0,
            isEmailVerified: false,
            isProfileCompleted: false,
            isActive: true,
        };
        // Handle special phone number case
        if (phoneNumber === specialPhoneNumber) {
            if (customer) {
                // Update existing special number's OTP and timestamp
                customer.otp = specialOtp;
                customer.otpCreatedAt = new Date();
                await customer.save();
                res.json({
                    message: "Special OTP updated successfully for the existing special number.",
                    customer_id: customer.customer_id,
                });
                return;
            }
            else {
                // Create a new record for the special number
                customer = await customer_1.default.create(customerData);
                res.json({
                    message: "Special OTP created successfully for the special phone number.",
                    customer_id: customer.customer_id,
                });
                return;
            }
        }
        // Handle general case for new or existing customers
        if (!customer) {
            customer = await customer_1.default.create(customerData);
        }
        else {
            customer.otp = otpCode;
            customer.otpCreatedAt = new Date();
            await customer.save();
        }
        // Send SMS only for non-special numbers
        if (phoneNumber !== specialPhoneNumber) {
            const response = await axios_1.default.get("https://www.fast2sms.com/dev/bulkV2", {
                params: {
                    authorization: apiKey,
                    route: "dlt",
                    sender_id: "AURCRZ",
                    message: 170719,
                    variables_values: otpCode,
                    numbers: phoneNumber,
                    flash: "0",
                },
            });
            console.log(response.data);
        }
        // Respond with success
        res.json({
            message: "OTP sent successfully.",
            customer_id: customer.customer_id,
        });
    }
    catch (error) {
        console.error("Error sending OTP:", error);
        res
            .status(500)
            .json({ error: "Failed to send OTP. Please try again later." });
    }
};
exports.sendOTPToCustomer = sendOTPToCustomer;
const verifyOTP = async (req, res) => {
    const { customer_id } = req.params;
    const { otp } = req.body;
    const currentTime = Date.now();
    const specialPhoneNumber = process.env.SPECIAL_PHONE_NUMBER;
    const specialOtp = process.env.SPECIAL_OTP;
    try {
        const customer = await customer_1.default.findOne({ where: { customer_id } });
        if (!customer) {
            res.status(404).json({ error: "Customer not found." });
            return;
        }
        const otpCreatedAt = customer.otpCreatedAt
            ? customer.otpCreatedAt.getTime()
            : 0;
        if (currentTime - otpCreatedAt > OTP_VALIDITY_DURATION) {
            res
                .status(400)
                .json({ error: "OTP has expired. Please request a new one." });
            return;
        }
        if (customer.phoneNumber === specialPhoneNumber && otp === specialOtp) {
            // Bypass validation
        }
        else if (customer.otp !== otp) {
            res.status(400).json({ error: "Invalid OTP. Please try again." });
            return;
        }
        customer.isNumberVerified = true;
        customer.otp = undefined;
        customer.otpCreatedAt = undefined;
        const token = generateToken(customer ? customer.customer_id : 0);
        customer.token = token;
        await customer.save();
        res.json({
            message: "OTP verified successfully.",
            token: customer.token,
        });
    }
    catch (error) {
        console.error("Error verifying OTP:", error);
        res
            .status(500)
            .json({ error: "Failed to verify OTP. Please try again later." });
    }
};
exports.verifyOTP = verifyOTP;
const addEmail = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token)
            throw new Error("Unauthorized");
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const customerId = decoded.customer_id;
        const customer = await customer_1.default.findOne({
            where: { customer_id: customerId },
        });
        if (!customer) {
            res.status(404).json({ error: "Customer not found." });
            return;
        }
        if (customer.failedAttempts >= MAX_FAILED_ATTEMPTS) {
            res
                .status(403)
                .json({ error: "Too many failed attempts. Access blocked." });
            return;
        }
        const { email } = req.body;
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        console.log("Generated OTP for Email:", otp);
        const mailSubject = "OTP for Email Verification";
        const content = `<p>Your OTP for email verification is: ${otp}</p>`;
        await (0, sendMail_1.sendMail)(email, mailSubject, content);
        await customer.update({
            email,
            otp,
            otpCreatedAt: new Date(),
        });
        res.status(200).json({ message: "OTP sent to email successfully." });
    }
    catch (error) {
        console.error("Error in addEmail:", error);
        res.status(500).json({ error: "Failed to process email request." });
    }
};
exports.addEmail = addEmail;
const verifyEmailOTP = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token)
            throw new Error("Unauthorized");
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const customerId = decoded.customer_id;
        const { otp } = req.body;
        const currentTime = Date.now();
        const customer = await customer_1.default.findOne({
            where: { customer_id: customerId },
        });
        if (!customer) {
            res.status(404).json({ error: "Customer not found." });
            return;
        }
        if (customer.failedAttempts >= MAX_FAILED_ATTEMPTS) {
            res
                .status(403)
                .json({ error: "Too many failed attempts. Access blocked." });
            return;
        }
        if (currentTime - (customer.otpCreatedAt?.getTime() || 0) >
            OTP_VALIDITY_DURATION) {
            await customer.update({ failedAttempts: customer.failedAttempts + 1 });
            res
                .status(400)
                .json({ error: "OTP has expired. Please request a new one." });
            return;
        }
        if (customer.otp !== otp) {
            await customer.update({ failedAttempts: customer.failedAttempts + 1 });
            res.status(400).json({ error: "Invalid OTP. Please try again." });
            return;
        }
        await customer.update({
            isEmailVerified: true,
            otp: null,
            otpCreatedAt: null,
            failedAttempts: 0,
        });
        res.json({ message: "Email verified successfully." });
    }
    catch (error) {
        console.error("Error in verifyEmailOTP:", error);
        res.status(500).json({ error: "Failed to verify OTP. Please try again." });
    }
};
exports.verifyEmailOTP = verifyEmailOTP;
const addCustomerDetails = async (req, res) => {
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
        const { role, aggregator_code, first_name, last_name, gender, city, state, land_number, pin, company_name, } = req.body;
        if (!role || !Array.isArray(role) || role.length === 0) {
            res.status(400).json({ error: "Invalid role specified" });
            return;
        }
        if (pin) {
            if (!/^\d{4,6}$/.test(pin)) {
                res.status(400).json({ error: "PIN must be 4-6 digits" });
                return;
            }
            const hashedPin = await bcrypt_1.default.hash(pin, 10);
            req.body.pin = hashedPin;
        }
        const requiredFieldsMap = {
            1: ["first_name", "last_name", "gender", "city", "state", "pin"], // Farmer
            2: ["first_name", "last_name", "gender", "city", "state", "pin"], // Individual Trader
            3: ["first_name", "last_name", "company_name", "city", "state", "pin"], // Company
            4: [
                "first_name",
                "last_name",
                "gender",
                "company_name",
                "city",
                "state",
                "pin",
            ], // Retailer
        };
        const roleNameMap = {
            1: "Farmer",
            2: "Individual Trader",
            3: "Company",
            4: "Retailer",
        };
        const currentRole = role[0];
        if (!roleNameMap[currentRole]) {
            res.status(400).json({ error: "Invalid role specified" });
            return;
        }
        const requiredFields = requiredFieldsMap[currentRole] || [];
        for (const field of requiredFields) {
            if (!req.body[field]) {
                res.status(400).json({
                    error: `${field.replace("_", " ").toUpperCase()} is required for ${roleNameMap[currentRole]}`,
                });
                return;
            }
        }
        if ((currentRole === 1 || currentRole === 2 || currentRole === 4) &&
            gender &&
            !["Male", "Female", "Other"].includes(gender)) {
            res
                .status(400)
                .json({ error: "Invalid gender. Must be Male, Female, or Other" });
            return;
        }
        const updateData = {
            role,
            aggregator_code: aggregator_code || null,
            first_name,
            last_name,
            city,
            state,
            pin: req.body.pin,
            isProfileCompleted: false,
            isActive: true,
        };
        switch (currentRole) {
            case 1:
                updateData.gender = gender;
                updateData.land_number = land_number || null;
                break;
            case 2:
                updateData.gender = gender;
                break;
            case 3:
                updateData.company_name = company_name;
                break;
            case 4:
                updateData.gender = gender;
                updateData.company_name = company_name;
                break;
        }
        await customer.update(updateData);
        const updatedCustomer = await customer_1.default.findOne({
            where: { customer_id: customerId },
            attributes: { exclude: ["otp", "pin", "token"] },
        });
        res.status(200).json({
            message: `${roleNameMap[currentRole]} details added successfully`,
            roleName: roleNameMap[currentRole],
            customer: updatedCustomer,
        });
    }
    catch (error) {
        console.error("Error in addCustomerDetails:", error);
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            res.status(401).json({ error: "Invalid token" });
            return;
        }
        res.status(500).json({
            error: "Failed to add customer details",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.addCustomerDetails = addCustomerDetails;
const logInCustomer = async (req, res) => {
    try {
        const { phoneNumber } = req.body;
        if (!phoneNumber) {
            res.status(400).json({ error: "Phone number is required" });
            return;
        }
        const customer = await customer_1.default.findOne({
            where: { phoneNumber },
        });
        if (!customer) {
            res.status(404).json({ error: "Customer not found" });
            return;
        }
        if (customer.isBlocked) {
            res.status(403).json({
                error: "Your account has been blocked. Please contact support.",
            });
            return;
        }
        if (!customer.isProfileCompleted ||
            !customer.isEmailVerified ||
            !customer.isNumberVerified) {
            res.status(403).json({
                error: "Profile is incomplete or not verified",
                details: {
                    isProfileCompleted: customer.isProfileCompleted,
                    isEmailVerified: customer.isEmailVerified,
                    isNumberVerified: customer.isNumberVerified,
                },
            });
            return;
        }
        const tempToken = jsonwebtoken_1.default.sign({
            customer_id: customer.customer_id,
            phoneNumber: customer.phoneNumber,
        }, process.env.JWT_SECRET, { expiresIn: "5m" });
        res.status(200).json({
            message: "Proceed to PIN verification",
            temp_token: tempToken,
        });
    }
    catch (error) {
        console.error("Error in logInCustomer:", error);
        res.status(500).json({
            error: "Login failed",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.logInCustomer = logInCustomer;
const verifyCustomerPin = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            res.status(401).json({ error: "Authorization header is missing" });
            return;
        }
        const tempToken = authHeader.split(" ")[1];
        const { pin } = req.body;
        if (!pin) {
            res.status(400).json({ error: "PIN is required" });
            return;
        }
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(tempToken, process.env.JWT_SECRET);
        }
        catch (error) {
            res.status(401).json({ error: "Invalid or expired token" });
            return;
        }
        const customerId = decoded.customer_id;
        const customer = await customer_1.default.findOne({
            where: { customer_id: customerId },
        });
        if (!customer) {
            res.status(404).json({ error: "Customer not found" });
            return;
        }
        const isPinValid = await bcrypt_1.default.compare(pin, customer.pin || "");
        if (!isPinValid) {
            res.status(401).json({ error: "Invalid PIN" });
            return;
        }
        const accessToken = jsonwebtoken_1.default.sign({
            customer_id: customer.customer_id,
            phoneNumber: customer.phoneNumber,
        }, process.env.JWT_SECRET, { expiresIn: "30d" });
        res.status(200).json({
            message: "Login successful",
            access_token: accessToken,
            customer: {
                customer_id: customer.customer_id,
                phoneNumber: customer.phoneNumber,
            },
        });
    }
    catch (error) {
        console.error("Error in verifyCustomerPin:", error);
        res.status(500).json({
            error: "PIN verification failed",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.verifyCustomerPin = verifyCustomerPin;
var CustomerRole;
(function (CustomerRole) {
    CustomerRole[CustomerRole["Farmer"] = 1] = "Farmer";
    CustomerRole[CustomerRole["IndividualTrader"] = 2] = "IndividualTrader";
    CustomerRole[CustomerRole["Company"] = 3] = "Company";
    CustomerRole[CustomerRole["Retailer"] = 4] = "Retailer";
})(CustomerRole || (CustomerRole = {}));
// Simplified role requirements
const ROLE_REQUIREMENTS = {
    [CustomerRole.Farmer]: [
        "bankAccountNumber",
        "ifscCode",
        "bankBranch",
        "bankName",
        "pinCode",
        "taluka",
        "district",
        "address",
        "aadharCard",
        "panNumber",
    ],
    [CustomerRole.IndividualTrader]: [
        "bankAccountNumber",
        "ifscCode",
        "bankBranch",
        "bankName",
        "pinCode",
        "taluka",
        "district",
        "address",
        "aadharCard",
        "panNumber",
    ],
    [CustomerRole.Company]: [
        "gst",
        "bankAccountNumber",
        "ifscCode",
        "bankBranch",
        "bankName",
        "pinCode",
        "taluka",
        "district",
        "address",
        "aadharCard",
        "panNumber",
    ],
    [CustomerRole.Retailer]: [
        "gst",
        "panNumber",
        "address",
        "pinCode",
        "district",
        "taluka",
    ],
};
// Simplified validation utility function
function validateProfileFields(role, body) {
    const requiredFields = ROLE_REQUIREMENTS[role];
    if (!requiredFields) {
        return "Invalid customer role";
    }
    for (const field of requiredFields) {
        if (!body[field]) {
            return `${field.replace(/([A-Z])/g, " $1").toUpperCase()} is required`;
        }
    }
    return null;
}
const completeProfileDetails = async (req, res) => {
    try {
        // Extract token from Authorization header
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            res.status(401).json({ error: "Unauthorized: No token provided" });
            return;
        }
        // Verify JWT token
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        }
        catch (tokenError) {
            res.status(401).json({ error: "Invalid authentication token" });
            return;
        }
        // Find customer by ID
        const customer = await customer_1.default.findOne({
            where: { customer_id: decoded.customer_id },
        });
        if (!customer) {
            res.status(404).json({ error: "Customer not found" });
            return;
        }
        // Validate customer role
        if (!Array.isArray(customer.role) || customer.role.length === 0) {
            res.status(400).json({ error: "Invalid or missing role for customer" });
            return;
        }
        const role = customer.role[0];
        console.log("role", role);
        // Validate required fields based on role
        // const validationError = validateProfileFields(role, req.body);
        // if (validationError) {
        //   res.status(400).json({ error: validationError });
        //   return;
        // }
        // Destructure request body
        const { bankAccountNumber, ifscCode, bankBranch, bankName, pinCode, taluka, district, address, aadharCard, panNumber, gst, preferredProducts, } = req.body;
        // Prepare update data with null coalescing
        const updateData = {
            bankAccountNumber: bankAccountNumber ?? null,
            ifscCode: ifscCode ?? null,
            bankBranch: bankBranch ?? null,
            bankName: bankName ?? null,
            pinCode: pinCode ?? null,
            taluka: taluka ?? null,
            district: district ?? null,
            address: address ?? null,
            aadharCard: aadharCard ?? null,
            panNumber: panNumber ?? null,
            gst: gst ?? null,
            preferredProducts: preferredProducts ?? [],
            isProfileCompleted: true,
        };
        // Update customer profile
        await customer.update(updateData);
        // Fetch updated customer details
        const updatedCustomer = await customer_1.default.findOne({
            where: { customer_id: decoded.customer_id },
            attributes: { exclude: ["otp", "token"] },
        });
        // Send successful response
        res.status(200).json({
            message: "Profile details updated successfully",
            customer: updatedCustomer,
        });
    }
    catch (error) {
        // Handle any unexpected errors
        console.error("Error in completeProfileDetails:", error);
        res.status(500).json({
            error: "Failed to update customer details",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.completeProfileDetails = completeProfileDetails;
const uploadProfilePicCustomer = async (req, res) => {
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
        if (!req.file) {
            res.status(400).json({ error: "No image uploaded." });
            return;
        }
        const profileImagePath = path_1.default.join("image", req.file.filename);
        const baseUrl = process.env.BASE_URL || "http://localhost:4000";
        const completeProfileImage = `${baseUrl}/${profileImagePath.replace(/\\/g, "/")}`;
        customer.profileImage = completeProfileImage;
        console.log("completeProfileImage", completeProfileImage);
        await customer.save();
        res.status(200).json({
            message: "Profile picture uploaded successfully.",
            profileImage: completeProfileImage,
        });
    }
    catch (error) {
        console.error("Error in uploadProfilePicCustomer:", error);
        res.status(500).json({
            error: "Failed to upload customer profile picture.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.uploadProfilePicCustomer = uploadProfilePicCustomer;
const getProfilePicCustomer = async (req, res) => {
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
        if (!customer.profileImage) {
            res.status(404).json({ error: "Profile picture not found." });
            return;
        }
        res.status(200).json({
            message: "Profile picture retrieved successfully.",
            profileImage: customer.profileImage,
        });
    }
    catch (error) {
        console.error("Error in getProfilePicCustomer:", error);
        res.status(500).json({
            error: "Failed to retrieve customer profile picture.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getProfilePicCustomer = getProfilePicCustomer;
const removeProfilePicCustomer = async (req, res) => {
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
        if (!customer.profileImage) {
            res.status(404).json({ error: "Profile picture not found." });
            return;
        }
        customer.profileImage = null;
        await customer.save();
        res.status(200).json({
            message: "Profile picture removed successfully.",
        });
    }
    catch (error) {
        console.error("Error in removeProfilePicCustomer:", error);
        res.status(500).json({
            error: "Failed to remove customer profile picture.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.removeProfilePicCustomer = removeProfilePicCustomer;
const getProfileDetailsCustomer = async (req, res) => {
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
            attributes: {
                exclude: [
                    "pin",
                    "otp",
                    "otpCreatedAt",
                    "token",
                    "deletedAt",
                    "isBlocked",
                    "blockedAt",
                ], // Excluded confidential and unnecessary details
            },
        });
        if (!customer) {
            res.status(404).json({ error: "Customer not found." });
            return;
        }
        res.status(200).json({
            message: "Customer profile retrieved successfully.",
            customer,
        });
    }
    catch (error) {
        console.error("Error in getProfileDetailsCustomer:", error);
        res.status(500).json({
            error: "Failed to retrieve customer profile.",
            details: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getProfileDetailsCustomer = getProfileDetailsCustomer;
const forgotPinCustomer = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required." });
        }
        const customer = await customer_1.default.findOne({ where: { email } });
        if (!customer) {
            return res.status(404).json({ message: "Customer not found." });
        }
        const forgotPinToken = jsonwebtoken_1.default.sign({ customer_id: customer.customer_id }, process.env.JWT_SECRET || "fallback_secret", { expiresIn: "10m" });
        const resetLink = `${process.env.FRONTEND_URL}/reset-pin?token=${forgotPinToken}`;
        const mailContent = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px; background-color: #f9f9f9;">
        <div style="text-align: center; padding-bottom: 20px;">
          <h1 style="color: #0066cc;">AgroMart</h1>
          <h3 style="color: #333;">Reset PIN</h3>
        </div>
        <p style="font-size: 16px; margin-bottom: 20px;">Hello,</p>
        <p style="font-size: 16px; margin-bottom: 20px;">
          You have requested to reset your PIN. Click 
          <a href="${resetLink}" style="color: #0066cc; text-decoration: none;"><strong>here</strong></a> 
          to reset your PIN. This link will expire in 10 minutes.
        </p>
        <p style="font-size: 16px; margin-bottom: 20px;">If you did not request this, please ignore this email.</p>
        <div style="text-align: center; padding-top: 20px; border-top: 1px solid #eaeaea; margin-top: 20px;">
          <p style="font-size: 14px; color: #999;">You are receiving this email on behalf of AgroMart.</p>
          <p style="font-size: 14px; color: #999;">&copy; 2024 AgroMart. All rights reserved.</p>
        </div>
      </div>
    `;
        await (0, sendMail_1.sendMail)(customer.email, "PIN Reset Request", mailContent);
        return res.status(200).json({
            message: "PIN reset email sent successfully.",
            token: forgotPinToken,
        });
    }
    catch (error) {
        console.error("Forgot PIN Error:", error);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.forgotPinCustomer = forgotPinCustomer;
const resetPinCustomer = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ message: "Authorization header is missing." });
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
        const customerId = decoded.customer_id;
        const customer = await customer_1.default.findOne({ where: { customer_id: customerId } });
        if (!customer) {
            return res.status(404).json({ message: "Customer not found." });
        }
        const { pin } = req.body;
        if (!pin) {
            return res.status(400).json({ message: "PIN is required." });
        }
        const hashedPin = await bcrypt_1.default.hash(pin, 10);
        customer.pin = hashedPin;
        await customer.save();
        return res.status(200).json({ message: "PIN reset successfully." });
    }
    catch (error) {
        console.error("Reset PIN Error:", error);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.resetPinCustomer = resetPinCustomer;
const changePinCustomer = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ message: "Authorization header is missing." });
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
        const customerId = decoded.customer_id;
        const customer = await customer_1.default.findOne({ where: { customer_id: customerId } });
        if (!customer) {
            return res.status(404).json({ message: "Customer not found." });
        }
        const { oldPin, newPin } = req.body;
        if (!oldPin || !newPin) {
            return res.status(400).json({
                message: "Both old and new PINs are required.",
            });
        }
        const pinMatch = await bcrypt_1.default.compare(oldPin, customer.pin || "");
        if (!pinMatch) {
            return res.status(401).json({ message: "Incorrect old PIN." });
        }
        if (oldPin === newPin) {
            return res.status(400).json({ message: "New PIN cannot be the same as old PIN." });
        }
        const hashedNewPin = await bcrypt_1.default.hash(newPin, 10);
        customer.pin = hashedNewPin;
        await customer.save();
        return res.status(200).json({ message: "PIN changed successfully." });
    }
    catch (error) {
        console.error("Change PIN Error:", error);
        return res.status(500).json({
            message: "An internal server error occurred.",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.changePinCustomer = changePinCustomer;
