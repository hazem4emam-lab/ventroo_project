import mongoose from "mongoose";
import Favorite from "../models/Favorite.js";
import Professional from "../models/Professional.js";

// GET /api/favorites — only the logged-in customer's saved workers.
export async function listFavorites(req, res) {
  try {
    const items = await Favorite.find({ customer: req.user._id })
      .populate({
        path: "professional",
        populate: { path: "user", select: "name" },
      })
      .sort({ createdAt: -1 });

    // Hidden/deleted profiles should not be advertised as available workers.
    return res.status(200).json(
      items.filter((item) => item.professional && item.professional.active)
    );
  } catch (error) {
    console.error("List favorites error:", error.message);
    return res.status(500).json({ message: "Could not load saved workers" });
  }
}

// POST /api/favorites { professionalId }
export async function addFavorite(req, res) {
  const { professionalId } = req.body || {};
  if (!mongoose.isValidObjectId(professionalId)) {
    return res.status(400).json({ message: "Invalid professional ID" });
  }

  try {
    const professional = await Professional.findOne({
      _id: professionalId,
      active: true,
    });
    if (!professional) {
      return res.status(404).json({ message: "Professional not found" });
    }

    const existing = await Favorite.findOne({
      customer: req.user._id,
      professional: professionalId,
    });
    if (existing) {
      return res.status(200).json({ message: "Already saved", favorite: existing });
    }

    const favorite = await Favorite.create({
      customer: req.user._id,
      professional: professionalId,
    });
    return res.status(201).json({ message: "Worker saved", favorite });
  } catch (error) {
    // Handle two simultaneous clicks racing against the unique MongoDB index.
    if (error.code === 11000) {
      return res.status(200).json({ message: "Already saved" });
    }
    console.error("Save favorite error:", error.message);
    return res.status(500).json({ message: "Could not save worker" });
  }
}

// DELETE /api/favorites/:professionalId
export async function removeFavorite(req, res) {
  if (!mongoose.isValidObjectId(req.params.professionalId)) {
    return res.status(400).json({ message: "Invalid professional ID" });
  }

  try {
    const deleted = await Favorite.findOneAndDelete({
      customer: req.user._id,
      professional: req.params.professionalId,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Saved worker not found" });
    }
    return res.status(200).json({ message: "Worker removed from favourites" });
  } catch (error) {
    console.error("Remove favorite error:", error.message);
    return res.status(500).json({ message: "Could not remove saved worker" });
  }
}
