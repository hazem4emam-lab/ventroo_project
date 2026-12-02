import mongoose from "mongoose";
import Professional from "../models/Professional.js";
import ServiceRequest from "../models/ServiceRequest.js";
export async function incomingRequests(req, res) {
  try {
    const profile = await Professional.findOne({ user: req.user._id, active: true });
    if (!profile) return res.status(404).json({ message: "Professional profile not found" });
    const items = await ServiceRequest.find({ professional: profile._id }).populate("customer", "name email").sort({ createdAt: -1 });
    return res.json(items);
  } catch { return res.status(500).json({ message: "Could not load incoming requests" }); }
}
export async function changeRequestStatus(req, res) {
  const next = req.body?.status;
  if (!mongoose.isValidObjectId(req.params.id) || !["accepted", "rejected", "completed"].includes(next)) return res.status(400).json({ message: "Invalid request or status" });
  try {
    const profile = await Professional.findOne({ user: req.user._id, active: true });
    if (!profile) return res.status(404).json({ message: "Professional profile not found" });
    const allowedPrevious = next === "completed" ? "accepted" : "pending";
    // Atomic conditional update prevents invalid status transitions.
    const item = await ServiceRequest.findOneAndUpdate({ _id: req.params.id, professional: profile._id, status: allowedPrevious }, { status: next }, { new: true });
    if (!item) return res.status(409).json({ message: "Request is not in the required status or not assigned to you" });
    return res.json(item);
  } catch { return res.status(500).json({ message: "Could not update request" }); }
}
