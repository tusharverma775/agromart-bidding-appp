"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminAuth_1 = require("../middlewares/adminAuth");
const adminController_1 = require("../controllers/adminController");
const commodityController_1 = require("../controllers/commodityController");
const auctionController_1 = require("../controllers/auctionController");
const multer_1 = require("../helpers/multer");
const router = (0, express_1.Router)();
const asyncHandler = (fn) => {
    return async (req, res, next) => {
        try {
            return await fn(req, res, next);
        }
        catch (error) {
            next(error);
        }
    };
};
router.post("/signUpAdmin", asyncHandler(adminController_1.signUpAdmin));
router.post("/loginAdmin", asyncHandler(adminController_1.loginAdmin));
router.post("/sendInvitationToSubAdmin", adminAuth_1.adminAuth, asyncHandler(adminController_1.sendInvitationToSubAdmin));
router.post("/createPasswordSubAdmin", adminAuth_1.adminAuth, asyncHandler(adminController_1.createPasswordSubAdmin));
router.post("/forgetPasswordAdmins", asyncHandler(adminController_1.forgetPasswordAdmins));
router.patch("/resetPasswordAdmins", adminAuth_1.adminAuth, asyncHandler(adminController_1.resetPasswordAdmins));
router.patch("/changePasswordAdmins", adminAuth_1.adminAuth, asyncHandler(adminController_1.changePasswordAdmins));
router.put("/addProfileDetailsAdmin", adminAuth_1.adminAuth, asyncHandler(adminController_1.addProfileDetailsAdmin));
router.put("/updateProfileDetailsAdmin", adminAuth_1.adminAuth, asyncHandler(adminController_1.updateProfileDetailsAdmin));
router.get("/getAllAdminDetails", adminAuth_1.adminAuth, asyncHandler(adminController_1.getAllAdminDetails));
router.get("/getAdminProfile", adminAuth_1.adminAuth, asyncHandler(adminController_1.getAdminProfile));
router.post("/uploadProfilePicAdmin", adminAuth_1.adminAuth, multer_1.upload.single("image"), asyncHandler(adminController_1.uploadProfilePicAdmin));
router.get("/getProfilePicAdmin", adminAuth_1.adminAuth, asyncHandler(adminController_1.getProfilePicAdmin));
router.delete("/removeProfilePicAdmin", adminAuth_1.adminAuth, asyncHandler(adminController_1.removeProfilePicAdmin));
//Commodity
router.post("/addCommodityType", adminAuth_1.adminAuth, asyncHandler(commodityController_1.addCommodityType));
router.get("/getCommodityType", asyncHandler(commodityController_1.getCommodityType));
router.put("/updateCommodityType/:commodity_type_id", adminAuth_1.adminAuth, asyncHandler(commodityController_1.updateCommodityType));
router.delete("/removeCommodityType/:commodity_type_id", adminAuth_1.adminAuth, asyncHandler(commodityController_1.removeCommodityType));
router.post("/addCommodityName/:commodity_type_id", adminAuth_1.adminAuth, asyncHandler(commodityController_1.addCommodityName));
router.get("/getCommodityNameByCommodityType/:commodity_type_id", asyncHandler(commodityController_1.getCommodityNameByCommodityType));
router.get("/getAllCommodityName", asyncHandler(commodityController_1.getAllCommodityName));
router.put("/updateCommodityName/:commodity_id", adminAuth_1.adminAuth, asyncHandler(commodityController_1.updateCommodityName));
router.delete("/removeCommodityName/:commodity_id", adminAuth_1.adminAuth, asyncHandler(commodityController_1.removeCommodityName));
router.get("/getAllCustomerProfiles", adminAuth_1.adminAuth, asyncHandler(adminController_1.getAllCustomerProfiles));
router.put("/blockCustomer/:customer_id", adminAuth_1.adminAuth, asyncHandler(adminController_1.blockCustomer));
router.put("/unblockCustomer/:customer_id", adminAuth_1.adminAuth, asyncHandler(adminController_1.unblockCustomer));
router.get("/getAllBlockedCustomers", adminAuth_1.adminAuth, asyncHandler(adminController_1.getAllBlockedCustomers));
//Auctions
router.get("/getAllNewAuctionsForApproval", adminAuth_1.adminAuth, asyncHandler(auctionController_1.getAllNewAuctionsForApproval));
router.put("/approveOrRejectAuctionByAdmin/:customer_auction_id", adminAuth_1.adminAuth, asyncHandler(auctionController_1.approveOrRejectAuctionByAdmin));
router.get("/getAllApprovedAuctions", adminAuth_1.adminAuth, asyncHandler(auctionController_1.getAllApprovedAuctions));
router.get("/getAllRejectedAuctions", adminAuth_1.adminAuth, asyncHandler(auctionController_1.getAllRejectedAuctions));
router.post("/listAuction/:customer_auction_id", adminAuth_1.adminAuth, asyncHandler(auctionController_1.listAuction));
router.get("/getAllListedAuctions", asyncHandler(auctionController_1.getAllListedAuctions));
router.get("/getAllBids/:list_auction_id", adminAuth_1.adminAuth, asyncHandler(auctionController_1.getAllBids));
router.get("/getHighestBid/:list_auction_id", adminAuth_1.adminAuth, asyncHandler(auctionController_1.getHighestBid));
router.post("/addBannersOnHomePage", adminAuth_1.adminAuth, multer_1.upload.single("image"), asyncHandler(adminController_1.addBannersOnHomePage));
router.put("/updateBanner/:bannerId", adminAuth_1.adminAuth, multer_1.upload.single("image"), asyncHandler(adminController_1.updateBanner));
router.get("/getBanner/:bannerId", asyncHandler(adminController_1.getBanner));
router.get("/getAllBanners", asyncHandler(adminController_1.getAllBanners));
router.delete("/deleteBanner/:bannerId", asyncHandler(adminController_1.deleteBanner));
exports.default = router;
