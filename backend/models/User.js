import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false, // Do not include password hashes in ordinary queries.
    },
    role: {
      type: String,
      enum: ["customer", "professional"],
      default: "customer",
    },
  },
  { timestamps: true }
);

// Defense in depth: never serialize a password hash to JSON.
userSchema.set("toJSON", {
  transform(_doc, object) {
    delete object.password;
    return object;
  },
});

export default mongoose.model("User", userSchema);
