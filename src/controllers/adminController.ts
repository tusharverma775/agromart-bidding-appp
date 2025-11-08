import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import path from "path";
import bcrypt from "bcrypt";
import Admin, { AdminAttributes } from "../models/admin";
import Customer, { CustomerAttributes } from "../models/customer";
import Banner, { BannerAttributes } from "../models/banner";
import { sendMail } from "../helpers/sendMail";
import dotenv from "dotenv";
import { ValidationError, Op } from "sequelize";

dotenv.config();
const generateToken = (admin_id: number): string => {
  return jwt.sign({ admin_id }, process.env.JWT_SECRET!, {
    expiresIn: "360h",
  });
};

export const signUpAdmin = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const existingSuperAdmin = await Admin.findOne({ where: { role: [1] } });
    if (existingSuperAdmin) {
      return res.status(400).json({
        message:
          "A super admin (role [1]) already exists. Only one is allowed.",
      });
    }

    const existingAdmin = await Admin.findOne({ where: { email } });
    if (existingAdmin) {
      return res
        .status(400)
        .json({ message: "Admin with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = await Admin.create({
      email,
      password: hashedPassword,
      role: [0],
      isProfileUpdated: false,
    });

    return res.status(201).json({
      message: "Admin created successfully.",
      admin_id: newAdmin.admin_id,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

export const loginAdmin = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const admin = await Admin.findOne({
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

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Incorrect password.",
      });
    }

    const token = generateToken(admin.admin_id);

    const response: any = {
      message: "Login successful.",
      token,
    };

    const adminRole = Array.isArray(admin.role) ? admin.role : [admin.role];

    if (adminRole.includes(0)) {
      response.role = "Super Admin";
    } else {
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

    await Admin.update({ token }, { where: { admin_id: admin.admin_id } });

    return res.status(200).json(JSON.parse(JSON.stringify(response)));
  } catch (err) {
    console.error("Error in loginAdmin:", err);
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
};

export const sendInvitationToSubAdmin = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({
        message: "Token is invalid or expired.",
      });
    }
    const adminId = decoded.admin_id;
    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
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

    const existingAdmin = await Admin.findOne({
      where: { email },
    });

    if (existingAdmin) {
      return res.status(400).json({
        message: "Email is already in use.",
      });
    }

    const newSubAdmin = await Admin.create({
      email,
      role: [1],
      isInvitationSent: true,
      isInvitationAccepted: false,
      isProfileUpdated: false,
      assignedFeatures: features,
    });

    const invitationToken = jwt.sign(
      { admin_id: newSubAdmin.admin_id },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "2d" }
    );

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

    await sendMail(email, "Admin Invitation", mailContent);

    return res.status(200).json({
      message: "Invitation sent successfully.",
      token: invitationToken,
    });
  } catch (error) {
    console.error("Send Invitation Error:", error);

    if (error instanceof ValidationError) {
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


const validateFeatures = (features: any[]): boolean => {
  return features.every(feature => typeof feature === 'string' || typeof feature === 'number');
};

export const createPasswordSubAdmin = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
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

    const hashedPassword = await bcrypt.hash(password, 10);

    const [updatedCount] = await Admin.update(
      {
        password: hashedPassword,
        isInvitationAccepted: true,
      },
      {
        where: { admin_id: decoded.admin_id },
      }
    );

    if (updatedCount === 0) {
      return res.status(404).json({
        message: "Admin not found.",
      });
    }

    return res.status(200).json({
      message: "Password set successfully.",
    });
  } catch (error) {
    console.error("Create Password Error:", error);

    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const forgetPasswordAdmins = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    const admin = await Admin.findOne({ where: { email } });

    if (!admin) {
      return res.status(404).json({
        message: "Sub admin not found.",
      });
    }

    const forgotPasswordToken = jwt.sign(
      { admin_id: admin.admin_id },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "10m" }
    );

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

    await sendMail(admin.email, "Password Reset Request", mailContent);

    return res.status(200).json({
      message: "Password reset email sent successfully.",
      token: forgotPasswordToken,
    });
  } catch (error) {
    console.error("Send Forgot Password Error:", error);

    if (error instanceof ValidationError) {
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

export const resetPasswordAdmins = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({
        message: "Token is invalid or expired.",
      });
    }

    const adminId = decoded.admin_id;
    const admin = await Admin.findOne({ where: { admin_id: adminId } });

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

    const hashedPassword = await bcrypt.hash(password, 10);

    admin.password = hashedPassword;
    await admin.save();

    return res.status(200).json({
      message: "Password reset successfully.You can now LogIn",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    if (error instanceof ValidationError) {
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

export const changePasswordAdmins = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({
        message: "Token is invalid or expired.",
      });
    }

    const adminId = decoded.admin_id;
    const admin = await Admin.findOne({ where: { admin_id: adminId } });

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

    const passwordMatch = await bcrypt.compare(
      oldPassword,
      admin.password || ""
    );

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

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await Admin.update(
      { password: hashedNewPassword },
      { where: { admin_id: adminId } }
    );

    return res.status(200).json({
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change Password Error:", error);

    if (error instanceof ValidationError) {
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

export const addProfileDetailsAdmin = async (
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
          message:
            "Invalid phone number. It must contain only numbers and be 10-15 digits long.",
        });
      }
    }

    await Admin.update(
      {
        firstName,
        lastName,
        phoneNumber,
      },
      { where: { admin_id: adminId } }
    );

    return res
      .status(200)
      .json({ message: "Profile details updated successfully." });
  } catch (error) {
    console.error("Error in addProfileDetailsAdmin:", error);

    if (error instanceof ValidationError) {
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

export const updateProfileDetailsAdmin = async (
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

    const { firstName, lastName, phoneNumber } = req.body;
    const updatedFields: { [key: string]: any } = {};

    if (firstName) updatedFields.firstName = firstName;
    if (lastName) updatedFields.lastName = lastName;

    if (phoneNumber) {
      const phoneRegex = /^[0-9]{10,15}$/;
      if (!phoneRegex.test(phoneNumber)) {
        return res.status(400).json({
          message:
            "Invalid phone number. It must contain only numbers and be 10-15 digits long.",
        });
      }
      updatedFields.phoneNumber = phoneNumber;
    }

    if (Object.keys(updatedFields).length === 0) {
      return res.status(400).json({ message: "No fields to update." });
    }

    await Admin.update(updatedFields, { where: { admin_id: adminId } });

    return res.status(200).json({
      message: "Profile details updated successfully.",
      updatedFields,
    });
  } catch (error) {
    console.error("Error in updateProfileDetailsAdmin:", error);

    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllAdminDetails = async (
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
      where: {
        admin_id: adminId,
        role: {
          [Op.contains]: [0],
        },
      },
    });

    if (!superAdmin) {
      return res
        .status(403)
        .json({ message: "Unauthorized. Super Admin access required." });
    }

    const admins = await Admin.findAll({
      where: {
        [Op.not]: {
          role: {
            [Op.contains]: [0],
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
  } catch (error) {
    console.error("Error fetching admin details:", error);
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAdminProfile = async (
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

    const adminProfile = await Admin.findOne({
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
  } catch (error) {
    console.error("Error fetching admin profile:", error);
    return res.status(500).json({
      message: "An internal server error occurred.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const uploadProfilePicAdmin = async (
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

    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded." });
    }

    const profileImagePath = path.join("image", req.file.filename);
    const baseUrl = process.env.BASE_URL || "http://localhost:4000";
    const completeProfileImage = `${baseUrl}/${profileImagePath.replace(
      /\\/g,
      "/"
    )}`;

    admin.profileImage = completeProfileImage;
    await admin.save();

    return res.status(200).json({
      message: "Profile picture uploaded successfully.",
      profileImage: completeProfileImage,
    });
  } catch (error) {
    console.error("Error in uploadProfilePicAdmin:", error);
    return res.status(500).json({
      message: "Failed to upload admin profile picture.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};


export const getProfilePicAdmin = async (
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

    if (!admin.profileImage) {
      return res.status(404).json({ message: "No profile picture found." });
    }

    return res.status(200).json({
      message: "Profile picture retrieved successfully.",
      profileImage: admin.profileImage,
    });
  } catch (error) {
    console.error("Error in getProfilePicAdmin:", error);
    return res.status(500).json({
      message: "Failed to retrieve admin profile picture.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const removeProfilePicAdmin = async (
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

    if (!admin.profileImage) {
      return res.status(404).json({ message: "No profile picture to remove." });
    }

    admin.profileImage = null;
    await admin.save();

    return res
      .status(200)
      .json({ message: "Profile picture removed successfully." });
  } catch (error) {
    console.error("Error in removeProfilePicAdmin:", error);
    return res.status(500).json({
      message: "Failed to remove admin profile picture.",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllCustomerProfiles = async (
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

    // Fetch all customers, excluding sensitive fields
    const customers = await Customer.findAll({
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
  } catch (error) {
    console.error("Error in getAllCustomerProfiles:", error);
    return res.status(500).json({
      error: "Failed to retrieve customer profiles.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const blockCustomer = async (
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

    // Verify if the admin is a super admin (role 0)
    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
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

    const customer = await Customer.findByPk(customer_id);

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
  } catch (error) {
    console.error("Error in blockCustomer:", error);
    return res.status(500).json({
      error: "Failed to block customer.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const unblockCustomer = async (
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

    // Verify if the admin is a super admin (role 0)
    const superAdmin = await Admin.findOne({
      where: { admin_id: adminId, role: { [Op.contains]: [0] } },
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

    const customer = await Customer.findByPk(customer_id);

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
  } catch (error) {
    console.error("Error in unblockCustomer:", error);
    return res.status(500).json({
      error: "Failed to unblock customer.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllBlockedCustomers = async (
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

    const blockedCustomers = await Customer.findAll({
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
  } catch (error) {
    console.error("Error in getAllBlockedCustomers:", error);
    return res.status(500).json({
      error: "Failed to retrieve blocked customers.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const addBannersOnHomePage = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    if (!req.file) {
      return res.status(400).json({ message: "Banner image is required." });
    }

    const { title, description } = req.body;
    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required." });
    }

    const bannerImagePath = path.join("image", req.file.filename);
    const baseUrl = process.env.BASE_URL || "http://localhost:4000";
    const completeBannerImage = `${baseUrl}/${bannerImagePath.replace(
      /\\/g,
      "/"
    )}`;

    const newBanner = await Banner.create({
      banner_image: completeBannerImage,
      title,
      description,
      admin_id: adminId,
    });

    return res.status(201).json({
      message: "Banner created successfully",
      banner: newBanner,
    });
  } catch (error) {
    console.error("Error in addBannersOnHomePage:", error);
    return res.status(500).json({
      message: "Failed to create banner",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getBanner = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const bannerId = parseInt(req.params.bannerId);

    if (isNaN(bannerId) || bannerId <= 0) {
      return res.status(400).json({ message: "Invalid banner ID" });
    }

    const banner = await Banner.findOne({
      where: { banner_id: bannerId },
      include: [
        {
          model: Admin,
          as: "admin",
          attributes: ["admin_id", "firstName", "email"],
        },
      ],
    });

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    return res.status(200).json({ banner });
  } catch (error) {
    console.error("Error in getBanner:", error);
    return res.status(500).json({
      message: "Failed to fetch banner",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const getAllBanners = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const banners = await Banner.findAll({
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
          model: Admin,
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
  } catch (error) {
    console.error("Error in getAllBanners:", error);
    return res.status(500).json({
      message: "Failed to fetch banners",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const updateBanner = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;
    const bannerId = parseInt(req.params.bannerId);
    const banner = await Banner.findOne({ where: { banner_id: bannerId } });

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    if (banner.admin_id !== adminId) {
      return res
        .status(403)
        .json({ message: "Unauthorized to update this banner" });
    }

    const updates: Partial<BannerAttributes> = {};

    if (req.body.title) updates.title = req.body.title;

    if (req.body.description) updates.description = req.body.description;

    if (req.file) {
      const bannerImagePath = path.join("image", req.file.filename);
      const baseUrl = process.env.BASE_URL || "http://localhost:4000";
      updates.banner_image = `${baseUrl}/${bannerImagePath.replace(
        /\\/g,
        "/"
      )}`;
    }

    await Banner.update(updates, {
      where: { banner_id: bannerId },
    });

    const updatedBanner = await Banner.findOne({
      where: { banner_id: bannerId },
    });

    return res.status(200).json({
      message: "Banner updated successfully",
      banner: updatedBanner,
    });
  } catch (error) {
    console.error("Error in updateBanner:", error);
    return res.status(500).json({
      message: "Failed to update banner",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

export const deleteBanner = async (
  req: Request,
  res: Response
): Promise<Response> => {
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

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    } catch (err) {
      return res.status(401).json({ message: "Token is invalid or expired." });
    }

    const adminId = decoded.admin_id;
    const bannerId = parseInt(req.params.bannerId);
    const banner = await Banner.findOne({ where: { banner_id: bannerId } });

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    if (banner.admin_id !== adminId) {
      return res
        .status(403)
        .json({ message: "Unauthorized to delete this banner" });
    }

    await Banner.destroy({
      where: { banner_id: bannerId },
    });

    return res.status(200).json({
      message: "Banner deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteBanner:", error);
    return res.status(500).json({
      message: "Failed to delete banner",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
