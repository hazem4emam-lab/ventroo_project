// Reviews and ratings — your project's sixth use case.
import mongoose from "mongoose";
import Review from "../models/Review.js";
import ServiceRequest from "../models/ServiceRequest.js";

function validRating(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 5;
}

export async function listProfessionalReviews(req, res) {
  if (!mongoose.isValidObjectId(req.params.professionalId)) {
    return res.status(400).json({ message: "Invalid professional ID" });
  }
  try {
    const items = await Review.find({ professional: req.params.professionalId })
      .populate("customer", "name")
      .sort({ createdAt: -1 });
    return res.status(200).json(items);
  } catch (error) {
    console.error("List reviews:", error.message);
    return res.status(500).json({ message: "Could not load professional reviews" });
  }
}

export async function myReviews(req, res) {
  try {
    const items = await Review.find({ customer: req.user._id })
      .populate({ path: "professional", populate: { path: "user", select: "name" } })
      .sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    console.error("My reviews:", error.message);
    return res.status(500).json({ message: "Could not load your reviews" });
  }
}

export async function createReview(req, res) {
  const { serviceRequestId, rating, comment } = req.body || {};
  if (!mongoose.isValidObjectId(serviceRequestId) || !validRating(rating)) {
    return res.status(400).json({ message: "Choose a completed booking and a rating from 1 to 5" });
  }
  const cleanComment = String(comment || "").trim();
  if (!cleanComment || cleanComment.length > 1000) {
    return res.status(400).json({ message: "Review text must be between 1 and 1000 characters" });
  }
  try {
    const request = await ServiceRequest.findOne({
      _id: serviceRequestId,
      customer: req.user._id,
      status: "completed",
    });
    if (!request) {
      return res.status(403).json({ message: "You may only review your own completed bookings" });
    }
    const item = await Review.create({
      customer: req.user._id,
      professional: request.professional,
      serviceRequest: request._id,
      rating: Number(rating),
      comment: cleanComment,
    });
    return res.status(201).json(item);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This booking has already been reviewed" });
    console.error("Create review:", error.message);
    return res.status(500).json({ message: "Could not create your review" });
  }
}

export async function updateReview(req, res) {
  const { rating, comment } = req.body || {};
  if (!mongoose.isValidObjectId(req.params.id) || !validRating(rating)) {
    return res.status(400).json({ message: "Valid review ID and rating 1–5 required" });
  }
  const cleanComment = String(comment || "").trim();
  if (!cleanComment || cleanComment.length > 1000) {
    return res.status(400).json({ message: "Review text must be between 1 and 1000 characters" });
  }
  try {
    const item = await Review.findOneAndUpdate(
      { _id: req.params.id, customer: req.user._id },
      { $set: { rating: Number(rating), comment: cleanComment } },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: "Review not found" });
    return res.json(item);
  } catch (error) {
    console.error("Update review:", error.message);
    return res.status(500).json({ message: "Could not update your review" });
  }
}

export async function deleteReview(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid review ID" });
  }
  try {
    const item = await Review.findOneAndDelete({
      _id: req.params.id,
      customer: req.user._id,
    });
    if (!item) return res.status(404).json({ message: "Review not found" });
    return res.json({ message: "Review deleted" });
  } catch (error) {
    console.error("Delete review:", error.message);
    return res.status(500).json({ message: "Could not delete your review" });
  }
}
