import mongoose from "mongoose";
import Professional from "../models/Professional.js";

const categories = [
  "electrician", "plumber", "carpenter", "painter", "AC technician",
];
const MAX_IMAGE_BYTES = 1_000_000;

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function validProfileImage(value) {
  if (value === "") return true; // User chose to remove the image.
  if (typeof value !== "string") return false;

  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return false;

  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) return false;

  // A MIME label alone isn't proof of an image; check common file signatures.
  if (match[1] === "jpeg") {
    return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (match[1] === "png") {
    return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  return bytes.length > 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";
}

function validateProfile(body) {
  if (!body || typeof body !== "object") return null;
  const {
    serviceCategory, skills, experienceYears, description,
    city, serviceArea, phone, profileImage,
  } = body;

  if (
    !categories.includes(serviceCategory) ||
    !Array.isArray(skills) ||
    experienceYears === "" || experienceYears === undefined || experienceYears === null ||
    !Number.isFinite(Number(experienceYears)) || Number(experienceYears) < 0 ||
    !String(city || "").trim() || !String(phone || "").trim() ||
    (profileImage !== undefined && !validProfileImage(profileImage))
  ) {
    return null;
  }

  const data = {
    serviceCategory,
    skills: skills.map((skill) => String(skill).trim()).filter(Boolean),
    experienceYears: Number(experienceYears),
    description: String(description || "").trim(),
    city: String(city).trim(),
    serviceArea: String(serviceArea || "").trim(),
    phone: String(phone).trim(),
  };

  // Don't overwrite an existing photo when an older client doesn't send it.
  if (profileImage !== undefined) data.profileImage = profileImage;
  return data;
}

export async function listProfessionals(req, res) {
  try {
    const query = { active: true };
    if (req.query.category) query.serviceCategory = String(req.query.category);
    if (req.query.city) {
      query.city = new RegExp(escapeRegExp(String(req.query.city).trim()), "i");
    }
    const professionals = await Professional.find(query)
      .populate("user", "name")
      .sort({ createdAt: -1 });
    return res.status(200).json(professionals);
  } catch (error) {
    console.error("List professionals error:", error.message);
    return res.status(500).json({ message: "Could not load professionals" });
  }
}

export async function getProfessional(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid professional ID" });
    }
    const professional = await Professional.findOne({
      _id: req.params.id,
      active: true,
    }).populate("user", "name");
    if (!professional) return res.status(404).json({ message: "Professional not found" });
    return res.status(200).json(professional);
  } catch (error) {
    console.error("Get professional error:", error.message);
    return res.status(500).json({ message: "Could not load professional" });
  }
}

export async function myProfile(req, res) {
  try {
    const professional = await Professional.findOne({ user: req.user._id });
    return res.status(200).json(professional);
  } catch (error) {
    console.error("My profile error:", error.message);
    return res.status(500).json({ message: "Could not load your profile" });
  }
}

export async function saveProfile(req, res) {
  const profileData = validateProfile(req.body);
  if (!profileData) {
    return res.status(400).json({
      message: "Enter valid profile details. Photos must be JPG, PNG or WebP under 1 MB.",
    });
  }
  try {
    const professional = await Professional.findOneAndUpdate(
      { user: req.user._id },
      { $set: { ...profileData, active: true } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return res.status(200).json({
      message: "Professional profile saved successfully",
      professional,
    });
  } catch (error) {
    console.error("Save profile error:", error.message);
    return res.status(500).json({ message: "Could not save professional profile" });
  }
}

export async function removeProfile(req, res) {
  try {
    const professional = await Professional.findOneAndUpdate(
      { user: req.user._id },
      { $set: { active: false } },
      { new: true }
    );
    if (!professional) {
      return res.status(404).json({ message: "Professional profile not found" });
    }
    return res.status(200).json({ message: "Profile removed from public search" });
  } catch (error) {
    console.error("Remove profile error:", error.message);
    return res.status(500).json({ message: "Could not remove professional profile" });
  }
}
