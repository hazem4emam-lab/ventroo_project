import mongoose from "mongoose";

const professionalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  serviceCategory: {
    type: String,
    enum: ["electrician", "plumber", "carpenter", "painter", "AC technician"],
    required: true,
  },
  skills: [{ type: String }],
  experienceYears: { type: Number, min: 0, required: true },
  description: { type: String, default: "" },
  city: { type: String, required: true },
  serviceArea: { type: String, default: "" },
  phone: { type: String, required: true },
  // For the course demo, the image is stored as a small base64 data URL.
  // For production, upload to object storage and store only a URL.
  profileImage: { type: String, default: "" },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model("Professional", professionalSchema);
