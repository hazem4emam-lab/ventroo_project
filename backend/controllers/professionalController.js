
import mongoose from "mongoose";
import Professional from "../models/Professional.js";

const categories = [
  "electrician",
  "plumber",
  "carpenter",
  "painter",
  "AC technician",
];

function validateProfile(body) {
  const {
    serviceCategory,
    skills,
    experienceYears,
    description,
    city,
    serviceArea,
    phone,
  } = body || {};

  if (
    !categories.includes(serviceCategory) ||
    !Array.isArray(skills) ||
    experienceYears === "" ||
    experienceYears === undefined ||
    experienceYears === null ||
    !Number.isFinite(Number(experienceYears)) ||
    Number(experienceYears) < 0 ||
    !String(city || "").trim() ||
    !String(phone || "").trim()
  ) {
    return null;
  }

  return {
    serviceCategory,
    skills: skills
      .map((skill) => String(skill).trim())
      .filter(Boolean),
    experienceYears: Number(experienceYears),
    description: String(description || "").trim(),
    city: String(city).trim(),
    serviceArea: String(serviceArea || "").trim(),
    phone: String(phone).trim(),
  };
}

// Display all active professionals
export async function listProfessionals(req, res) {
  try {
    const query = { active: true };

    if (req.query.category) {
      query.serviceCategory = req.query.category;
    }

    if (req.query.city) {
      const city = String(req.query.city).trim();

      const safeCity = city.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.city = new RegExp(safeCity, "i");
    }

    const professionals = await Professional.find(query)
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json(professionals);
  } catch (error) {
    console.error("List professionals error:", error.message);

    return res.status(500).json({
      message: "Could not load professionals",
    });
  }
}

// Display one professional
export async function getProfessional(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid professional ID",
      });
    }

    const professional = await Professional.findOne({
      _id: req.params.id,
      active: true,
    }).populate("user", "name");

    if (!professional) {
      return res.status(404).json({
        message: "Professional not found",
      });
    }

    return res.status(200).json(professional);
  } catch (error) {
    console.error("Get professional error:", error.message);

    return res.status(500).json({
      message: "Could not load professional",
    });
  }
}

// Display logged-in professional's profile
export async function myProfile(req, res) {
  try {
    const professional = await Professional.findOne({
      user: req.user._id,
    });

    return res.status(200).json(professional);
  } catch (error) {
    console.error("My profile error:", error.message);

    return res.status(500).json({
      message: "Could not load your profile",
    });
  }
}

// Create or update professional profile
export async function saveProfile(req, res) {
  const profileData = validateProfile(req.body);

  if (!profileData) {
    return res.status(400).json({
      message: "Please fill all required fields correctly",
    });
  }

  try {
    const professional = await Professional.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          ...profileData,
          active: true,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      message: "Professional profile saved successfully",
      professional,
    });
  } catch (error) {
    console.error("Save profile error:", error.message);

    return res.status(500).json({
      message: "Could not save professional profile",
    });
  }
}

// Hide professional profile from public search
export async function removeProfile(req, res) {
  try {
    const professional = await Professional.findOneAndUpdate(
      { user: req.user._id },
      { $set: { active: false } },
      { new: true }
    );

    if (!professional) {
      return res.status(404).json({
        message: "Professional profile not found",
      });
    }

    return res.status(200).json({
      message: "Profile removed from public search",
    });
  } catch (error) {
    console.error("Remove profile error:", error.message);

    return res.status(500).json({
      message: "Could not remove professional profile",
    });
  }
}
