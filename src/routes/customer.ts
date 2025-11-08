import { Router, Request, Response, NextFunction } from "express";
import {
  sendOTPToCustomer,
  verifyOTP,
  addEmail,
  verifyEmailOTP,
  addCustomerDetails,
  completeProfileDetails,
  logInCustomer,
  verifyCustomerPin,
  uploadProfilePicCustomer,
  getProfilePicCustomer,
  removeProfilePicCustomer,
  forgotPinCustomer,
  resetPinCustomer,
  changePinCustomer,
  getProfileDetailsCustomer
} from "../controllers/customerController";

import {
  addAuctionByCustomer,
  getMyAuctions,
  removeAuction,
  makeABid,
  getListedAuctionsByListAuctionId
} from "../controllers/auctionController";

import { isAuthorize } from "../middlewares/customerAuth";
import { upload } from "../helpers/multer";

const router = Router();

const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
};

router.post("/send-otp", asyncHandler(sendOTPToCustomer));

router.post("/verify-otp/:customer_id", asyncHandler(verifyOTP));

router.post("/addEmail", isAuthorize, asyncHandler(addEmail));

router.post("/verifyEmailOTP", isAuthorize, asyncHandler(verifyEmailOTP));

router.put(
  "/addCustomerDetails",
  isAuthorize,
  asyncHandler(addCustomerDetails)
);

router.put(
  "/completeProfileDetails",
  isAuthorize,
  asyncHandler(completeProfileDetails)
);

router.get(
  "/getProfileDetailsCustomer",
  isAuthorize,
  asyncHandler(getProfileDetailsCustomer)
);

router.post("/logInCustomer", asyncHandler(logInCustomer));

router.post("/verifyCustomerPin", isAuthorize, asyncHandler(verifyCustomerPin));

router.post(
  "/uploadProfilePicCustomer",
  isAuthorize,
  upload.single("image"),
  asyncHandler(uploadProfilePicCustomer)
);

router.get(
  "/getProfilePicCustomer",
  isAuthorize,
  asyncHandler(getProfilePicCustomer)
);

router.delete(
  "/removeProfilePicCustomer",
  isAuthorize,
  asyncHandler(removeProfilePicCustomer)
);

router.post(
  "/addAuctionByCustomer",
  isAuthorize,
  upload.array("images", 5), // Allow up to 5 images
  asyncHandler(addAuctionByCustomer)
);

router.get("/getMyAuctions", isAuthorize, asyncHandler(getMyAuctions));

router.delete(
  "/removeAuction/:auctionId",
  isAuthorize,
  asyncHandler(removeAuction)
);

router.post(
  "/makeABid/:list_auction_id",
  isAuthorize,
  asyncHandler(makeABid)
);

router.post(
  "/forgotPinCustomer",
  asyncHandler(forgotPinCustomer)
);

router.patch(
  "/resetPinCustomer",
  isAuthorize,
  asyncHandler(resetPinCustomer)
);

router.patch(
  "/changePinCustomer",
  isAuthorize,
  asyncHandler(changePinCustomer)
);

router.get(
  "/getListedAuctionsByListAuctionId/:listAuction_id",
  asyncHandler(getListedAuctionsByListAuctionId)
);





export default router;
