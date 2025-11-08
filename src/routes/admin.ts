import { Router, Request, Response, NextFunction } from "express";
import { adminAuth } from "../middlewares/adminAuth";
import {
  signUpAdmin,
  loginAdmin,
  sendInvitationToSubAdmin,
  createPasswordSubAdmin,
  forgetPasswordAdmins,
  resetPasswordAdmins,
  changePasswordAdmins,
  addProfileDetailsAdmin,
  uploadProfilePicAdmin,
  getProfilePicAdmin,
  removeProfilePicAdmin,
  updateProfileDetailsAdmin,
  getAllAdminDetails,
  getAdminProfile,
  getAllCustomerProfiles,
  blockCustomer,
  unblockCustomer,
  getAllBlockedCustomers,
  addBannersOnHomePage,
  getBanner,
  getAllBanners,
  updateBanner,
  deleteBanner,
} from "../controllers/adminController";

import {
  addCommodityType,
  getCommodityType,
  updateCommodityType,
  removeCommodityType,
  addCommodityName,
  getCommodityNameByCommodityType,
  getAllCommodityName,
  updateCommodityName,
  removeCommodityName,
} from "../controllers/commodityController";

import {
  getAllNewAuctionsForApproval,
  approveOrRejectAuctionByAdmin,
  getAllApprovedAuctions,
  getAllRejectedAuctions,
  listAuction,
  getAllListedAuctions,
  getAllBids,
  getHighestBid
} from "../controllers/auctionController";

import { upload } from "../helpers/multer";

const router = Router();

const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void | any>
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      return await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

router.post("/signUpAdmin", asyncHandler(signUpAdmin));

router.post("/loginAdmin", asyncHandler(loginAdmin));

router.post(
  "/sendInvitationToSubAdmin",
  adminAuth,
  asyncHandler(sendInvitationToSubAdmin)
);

router.post(
  "/createPasswordSubAdmin",
  adminAuth,
  asyncHandler(createPasswordSubAdmin)
);

router.post("/forgetPasswordAdmins", asyncHandler(forgetPasswordAdmins));

router.patch(
  "/resetPasswordAdmins",
  adminAuth,
  asyncHandler(resetPasswordAdmins)
);

router.patch(
  "/changePasswordAdmins",
  adminAuth,
  asyncHandler(changePasswordAdmins)
);

router.put(
  "/addProfileDetailsAdmin",
  adminAuth,
  asyncHandler(addProfileDetailsAdmin)
);

router.put(
  "/updateProfileDetailsAdmin",
  adminAuth,
  asyncHandler(updateProfileDetailsAdmin)
);

router.get("/getAllAdminDetails", adminAuth, asyncHandler(getAllAdminDetails));

router.get("/getAdminProfile", adminAuth, asyncHandler(getAdminProfile));

router.post(
  "/uploadProfilePicAdmin",
  adminAuth,
  upload.single("image"),
  asyncHandler(uploadProfilePicAdmin)
);

router.get("/getProfilePicAdmin", adminAuth, asyncHandler(getProfilePicAdmin));

router.delete(
  "/removeProfilePicAdmin",
  adminAuth,
  asyncHandler(removeProfilePicAdmin)
);

//Commodity
router.post("/addCommodityType", adminAuth, asyncHandler(addCommodityType));

router.get("/getCommodityType", asyncHandler(getCommodityType));

router.put(
  "/updateCommodityType/:commodity_type_id",
  adminAuth,
  asyncHandler(updateCommodityType)
);

router.delete(
  "/removeCommodityType/:commodity_type_id",
  adminAuth,
  asyncHandler(removeCommodityType)
);

router.post(
  "/addCommodityName/:commodity_type_id",
  adminAuth,
  asyncHandler(addCommodityName)
);

router.get(
  "/getCommodityNameByCommodityType/:commodity_type_id",
  asyncHandler(getCommodityNameByCommodityType)
);

router.get("/getAllCommodityName", asyncHandler(getAllCommodityName));

router.put(
  "/updateCommodityName/:commodity_id",
  adminAuth,
  asyncHandler(updateCommodityName)
);

router.delete(
  "/removeCommodityName/:commodity_id",
  adminAuth,
  asyncHandler(removeCommodityName)
);

router.get(
  "/getAllCustomerProfiles",
  adminAuth,
  asyncHandler(getAllCustomerProfiles)
);

router.put(
  "/blockCustomer/:customer_id",
  adminAuth,
  asyncHandler(blockCustomer)
);

router.put(
  "/unblockCustomer/:customer_id",
  adminAuth,
  asyncHandler(unblockCustomer)
);

router.get(
  "/getAllBlockedCustomers",
  adminAuth,
  asyncHandler(getAllBlockedCustomers)
);

//Auctions
router.get(
  "/getAllNewAuctionsForApproval",
  adminAuth,
  asyncHandler(getAllNewAuctionsForApproval)
);

router.put(
  "/approveOrRejectAuctionByAdmin/:customer_auction_id",
  adminAuth,
  asyncHandler(approveOrRejectAuctionByAdmin)
);

router.get(
  "/getAllApprovedAuctions",
  adminAuth,
  asyncHandler(getAllApprovedAuctions)
);

router.get(
  "/getAllRejectedAuctions",
  adminAuth,
  asyncHandler(getAllRejectedAuctions)
);

router.post(
  "/listAuction/:customer_auction_id",
  adminAuth,
  asyncHandler(listAuction)
);

router.get("/getAllListedAuctions", asyncHandler(getAllListedAuctions));

router.get("/getAllBids/:list_auction_id", adminAuth, asyncHandler(getAllBids));

router.get("/getHighestBid/:list_auction_id", adminAuth, asyncHandler(getHighestBid));

router.post(
  "/addBannersOnHomePage",
  adminAuth,
  upload.single("image"),
  asyncHandler(addBannersOnHomePage)
);

router.put(
  "/updateBanner/:bannerId",
  adminAuth,
  upload.single("image"),
  asyncHandler(updateBanner)
);

router.get("/getBanner/:bannerId", asyncHandler(getBanner));

router.get("/getAllBanners", asyncHandler(getAllBanners));

router.delete("/deleteBanner/:bannerId", asyncHandler(deleteBanner));

export default router;
