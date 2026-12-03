import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { incomingRequests, changeRequestStatus } from "../controllers/manageRequestsController.js";
const router = Router();
router.use(protect, requireRole("professional"));
router.get("/incoming", incomingRequests);
router.patch("/:id/status", changeRequestStatus);
export default router;
