// Use case: Reviews & ratings — implemented by Anas Ahmed Seheri

import mongoose from "mongoose";
import Review from "../models/Review.js";
import ServiceRequest from "../models/ServiceRequest.js";
export async function listProfessionalReviews(req, res) {
  if (!mongoose.isValidObjectId(req.params.professionalId)) return res.status(400).json({ message: "Invalid professional ID" });
  try {
    const items = await Review.find({ professional: req.params.professionalId }).populate("customer", "name").sort({ createdAt: -1 });
    return res.json(items);
  } catch { return res.status(500).json({ message: "Could not load reviews" }); }
}
export async function myReviews(req, res) {
  try { res.json(await Review.find({ customer: req.user._id }).sort({ createdAt: -1 })); }
  catch { res.status(500).json({ message: "Could not load reviews" }); }
}
export async function createReview(req, res) {
  const { serviceRequestId, rating, comment } = req.body || {};
  if (!mongoose.isValidObjectId(serviceRequestId) || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) return res.status(400).json({ message: "Valid completed request and rating 1–5 required" });
  try {
    const request = await ServiceRequest.findOne({ _id: serviceRequestId, customer: req.user._id, status: "completed" });
    if (!request) return res.status(403).json({ message: "You can only review your own completed request" });
    const item = await Review.create({ customer: req.user._id, professional: request.professional, serviceRequest: request._id, rating: Number(rating), comment: String(comment || "") });
    return res.status(201).json(item);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Request already reviewed" });
    return res.status(500).json({ message: "Could not create review" });
  }
}
export async function updateReview(req, res) {
  const { rating, comment } = req.body || {};
  if (!mongoose.isValidObjectId(req.params.id) || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) return res.status(400).json({ message: "Valid review ID and rating 1–5 required" });
  const item = await Review.findOneAndUpdate({ _id: req.params.id, customer: req.user._id }, { $set: { rating: Number(rating), comment: String(comment || "") } }, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: "Review not found" });
  return res.json(item);
}
export async function deleteReview(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid review ID" });
  const item = await Review.findOneAndDelete({ _id: req.params.id, customer: req.user._id });
  if (!item) return res.status(404).json({ message: "Review not found" });
  return res.json({ message: "Review deleted" });
}
