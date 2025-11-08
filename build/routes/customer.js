"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const customerController_1 = require("../controllers/customerController");
const auctionController_1 = require("../controllers/auctionController");
const customerAuth_1 = require("../middlewares/customerAuth");
const multer_1 = require("../helpers/multer");
const router = (0, express_1.Router)();
const asyncHandler = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};
router.post("/send-otp", asyncHandler(customerController_1.sendOTPToCustomer));
router.post("/verify-otp/:customer_id", asyncHandler(customerController_1.verifyOTP));
router.post("/addEmail", customerAuth_1.isAuthorize, asyncHandler(customerController_1.addEmail));
router.post("/verifyEmailOTP", customerAuth_1.isAuthorize, asyncHandler(customerController_1.verifyEmailOTP));
router.put("/addCustomerDetails", customerAuth_1.isAuthorize, asyncHandler(customerController_1.addCustomerDetails));
router.put("/completeProfileDetails", customerAuth_1.isAuthorize, asyncHandler(customerController_1.completeProfileDetails));
router.get("/getProfileDetailsCustomer", customerAuth_1.isAuthorize, asyncHandler(customerController_1.getProfileDetailsCustomer));
router.post("/logInCustomer", asyncHandler(customerController_1.logInCustomer));
router.post("/verifyCustomerPin", customerAuth_1.isAuthorize, asyncHandler(customerController_1.verifyCustomerPin));
router.post("/uploadProfilePicCustomer", customerAuth_1.isAuthorize, multer_1.upload.single("image"), asyncHandler(customerController_1.uploadProfilePicCustomer));
router.get("/getProfilePicCustomer", customerAuth_1.isAuthorize, asyncHandler(customerController_1.getProfilePicCustomer));
router.delete("/removeProfilePicCustomer", customerAuth_1.isAuthorize, asyncHandler(customerController_1.removeProfilePicCustomer));
router.post("/addAuctionByCustomer", customerAuth_1.isAuthorize, multer_1.upload.array("images", 5), // Allow up to 5 images
asyncHandler(auctionController_1.addAuctionByCustomer));
router.get("/getMyAuctions", customerAuth_1.isAuthorize, asyncHandler(auctionController_1.getMyAuctions));
router.delete("/removeAuction/:auctionId", customerAuth_1.isAuthorize, asyncHandler(auctionController_1.removeAuction));
router.post("/makeABid/:list_auction_id", customerAuth_1.isAuthorize, asyncHandler(auctionController_1.makeABid));
router.post("/forgotPinCustomer", asyncHandler(customerController_1.forgotPinCustomer));
router.patch("/resetPinCustomer", customerAuth_1.isAuthorize, asyncHandler(customerController_1.resetPinCustomer));
router.patch("/changePinCustomer", customerAuth_1.isAuthorize, asyncHandler(customerController_1.changePinCustomer));
router.get("/getListedAuctionsByListAuctionId/:listAuction_id", asyncHandler(auctionController_1.getListedAuctionsByListAuctionId));
exports.default = router;
