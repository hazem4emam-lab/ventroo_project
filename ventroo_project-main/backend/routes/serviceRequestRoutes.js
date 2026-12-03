
import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  createRequest,
  myRequests,
  cancelRequest
} from "../controllers/serviceRequestController.js";

const router = Router();

router.use(protect, requireRole("customer"));

router.get("/mine", myRequests);
router.post("/", createRequest);
router.patch("/:id/cancel", cancelRequest);

export default router;
