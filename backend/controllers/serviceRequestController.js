
import mongoose from "mongoose";
import Professional from "../models/Professional.js";
import ServiceRequest from "../models/ServiceRequest.js";

export async function createRequest(req, res) {
  const { professionalId, description, serviceAddress, preferredDate } = req.body || {};

  if (!mongoose.isValidObjectId(professionalId) || !String(description || "").trim() || !String(serviceAddress || "").trim()) {
    return res.status(400).json({ message: "Provide a professional, description and address" });
  }

  const date = new Date(preferredDate);

  if (!Number.isFinite(date.getTime()) || date.getTime() < Date.now() - 86400000) {
    return res.status(400).json({ message: "Choose a valid future date" });
  }

  try {
    const profile = await Professional.findOne({ _id: professionalId, active: true });

    if (!profile) return res.status(404).json({ message: "Professional not found" });

    const item = await ServiceRequest.create({
      customer: req.user._id,
      professional: profile._id,
      description: String(description).trim(),
      serviceAddress: String(serviceAddress).trim(),
      preferredDate: date
    });

    res.status(201).json(item);
  } catch {
    res.status(500).json({ message: "Could not create request" });
  }
}

export async function myRequests(req, res) {
  try {
    const items = await ServiceRequest.find({ customer: req.user._id })
      .populate({ path: "professional", populate: { path: "user", select: "name" } })
      .sort({ createdAt: -1 });

    res.json(items);
  } catch {
    res.status(500).json({ message: "Could not load requests" });
  }
}

export async function cancelRequest(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid request ID" });
  }

  const item = await ServiceRequest.findOneAndUpdate(
    { _id: req.params.id, customer: req.user._id, status: "pending" },
    { status: "cancelled" },
    { new: true }
  );

  if (!item) return res.status(404).json({ message: "Pending request not found" });

  return res.json(item);
}

