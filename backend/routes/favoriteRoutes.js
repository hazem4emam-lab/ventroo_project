import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import {
  listFavorites,
  addFavorite,
  removeFavorite,
} from "../controllers/favoriteController.js";

const router = Router();
router.use(protect, requireRole("customer"));

router.get("/", listFavorites);
router.post("/", addFavorite);
router.delete("/:professionalId", removeFavorite);

export default router;
