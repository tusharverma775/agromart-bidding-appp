import { Router } from "express";
import customerRoutes from "./customer";
import adminRoutes from "./admin"

const router = Router();

router.use("/customers", customerRoutes);
router.use("/admin", adminRoutes);

export default router;
