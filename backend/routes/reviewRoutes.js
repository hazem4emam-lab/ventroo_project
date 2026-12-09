// Reviews and ratings: read public feedback; customer-only changes.
import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  listProfessionalReviews,
  myReviews,
  createReview,
  updateReview,
  deleteReview,
} from "../controllers/reviewController.js";

const router = Router();

router.get("/professional/:professionalId", listProfessionalReviews);
router.use(protect, requireRole("customer"));
router.get("/mine", myReviews);
router.post("/", createReview);
router.put("/:id", updateReview);
router.delete("/:id", deleteReview);

export default router;
