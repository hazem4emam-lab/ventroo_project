import mongoose from "mongoose";
import Professional from "../models/Professional.js";
const categories = ["electrician", "plumber", "carpenter", "painter", "AC technician"];
function fields(body) {
  const { serviceCategory, skills, experienceYears, description, city, serviceArea, phone } = body || {};
  if (!categories.includes(serviceCategory) || !Array.isArray(skills) || !Number.isFinite(Number(experienceYears)) || Number(experienceYears) < 0 || !String(city || "").trim() || !String(phone || "").trim()) return null;
  return { serviceCategory, skills: skills.map(String).map(s => s.trim()).filter(Boolean), experienceYears: Number(experienceYears), description: String(description || ""), city: String(city).trim(), serviceArea: String(serviceArea || ""), phone: String(phone).trim() };
}
export async function listProfessionals(req, res) {
  try {
    const query = { active: true };
    if (req.query.category) query.serviceCategory = req.query.category;
    if (req.query.city) query.city = new RegExp(String(req.query.city).replace(/[.*+?^${}()|[\]\]/g, "\$&"), "i");
    const items = await Professional.find(query).populate("user", "name").sort({ createdAt: -1 });
    res.json(items);
  } catch { res.status(500).json({ message: "Could not load professionals" }); }
}
export async function getProfessional(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid professional ID" });
  const item = await Professional.findOne({ _id: req.params.id, active: true }).populate("user", "name");
  if (!item) return res.status(404).json({ message: "Professional not found" });
  return res.json(item);
}
export async function myProfile(req, res) {
  const item = await Professional.findOne({ user: req.user._id });
  return res.json(item);
}
export async function saveProfile(req, res) {
  const input = fields(req.body);
  if (!input) return res.status(400).json({ message: "Fill the required profile fields correctly" });
  try {
    const item = await Professional.findOneAndUpdate({ user: req.user._id }, { $set: { ...input, active: true } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    return res.json(item);
  } catch { return res.status(500).json({ message: "Could not save professional profile" }); }
}
export async function removeProfile(req, res) {
  // Soft-delete protects historical requests and reviews.
  const item = await Professional.findOneAndUpdate({ user: req.user._id }, { active: false }, { new: true });
  if (!item) return res.status(404).json({ message: "Profile not found" });
  return res.json({ message: "Profile removed from search" });
}
