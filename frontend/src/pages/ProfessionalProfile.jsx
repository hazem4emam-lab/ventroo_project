import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./ProfessionalPhotos.css";

const API = "http://localhost:3000/api/professionals";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const initialForm = {
  serviceCategory: "electrician",
  skills: "",
  experienceYears: 0,
  city: "",
  serviceArea: "",
  phone: "",
  description: "",
  profileImage: "",
};

function ProfessionalProfile() {
  const [form, setForm] = useState(initialForm);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [readingImage, setReadingImage] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");
  let user = null;
  try {
    user = JSON.parse(sessionStorage.getItem("user"));
  } catch {
    user = null;
  }

  useEffect(() => {
    async function loadProfile() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(`${API}/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load your profile");
        if (data && data._id) {
          setForm({
            serviceCategory: data.serviceCategory || "electrician",
            skills: (data.skills || []).join(", "),
            experienceYears: data.experienceYears ?? 0,
            city: data.city || "",
            serviceArea: data.serviceArea || "",
            phone: data.phone || "",
            description: data.description || "",
            profileImage: data.profileImage || "",
          });
          setSaved(data.active === true);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [token]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage("");
    setError("");
    event.target.value = "";

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG or WebP photo.");
      return;
    }
    if (file.size > 8_000_000) {
      setError("Please select a picture under 8 MB. Large photos are automatically optimized.");
      return;
    }

    setReadingImage(true);
    try {
      const inputData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Cannot read that image."));
        reader.readAsDataURL(file);
      });
      if (typeof inputData !== "string") throw new Error("Cannot read the picture.");

      // Automatically resize large photos so Express and MongoDB accept them.
      let output = inputData;
      if (file.size > 900_000) {
        const img = await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error("Cannot open that image."));
          image.src = inputData;
        });
        const scale = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Photo processing is unavailable in this browser.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        output = canvas.toDataURL("image/jpeg", 0.78);
      }
      if (output.length > 1_300_000) {
        throw new Error("Photo remains too large. Please choose another JPG, PNG or WebP.");
      }
      setForm((previous) => ({ ...previous, profileImage: output }));
      setMessage("Picture selected. Click Save Profile to upload it to Ventro.");
    } catch (error) {
      setError(error.message || "Could not prepare the picture.");
    } finally {
      setReadingImage(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    if (readingImage) return;
    setSaving(true);

    const profileData = {
      ...form,
      skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      experienceYears: Number(form.experienceYears),
    };

    try {
      const response = await fetch(`${API}/mine`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to save profile");
      // Detect the common case where the frontend was updated but backend was not.
      if (profileData.profileImage && !data.professional?.profileImage) {
        throw new Error("Profile details saved, but the backend did not store your photo. Update the backend files and restart npm start.");
      }
      setSaved(true);
      setMessage("Profile and photo saved successfully. Your photo will appear in Explore Experts.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Remove your profile from public search?")) return;
    setMessage("");
    setError("");
    try {
      const response = await fetch(`${API}/mine`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not remove profile");
      setSaved(false);
      setMessage("Your profile has been removed from public search.");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!token || !user) {
    return <main className="ventro-profile-page"><h2>Please log in first</h2><Link to="/login">Go to Login</Link></main>;
  }
  if (user.role !== "professional") {
    return <main className="ventro-profile-page"><h2>Professional Accounts Only</h2><Link to="/dashboard">Back to Dashboard</Link></main>;
  }
  if (loading) {
    return <main className="ventro-profile-page"><p>Loading your profile...</p></main>;
  }

  return (
    <main className="ventro-profile-page">
      <div className="ventro-profile-panel">
        <Link to="/dashboard" className="ventro-profile-back">← Back to Dashboard</Link>
        <h1>My Professional Profile</h1>
        <p className="ventro-profile-subtitle">Customers will see this information when browsing Ventro.</p>

        <form onSubmit={handleSubmit} className="ventro-profile-form">
          <section className="ventro-photo-section" aria-label="Profile picture">
            <div className="ventro-photo-frame">
              {form.profileImage ? (
                <img src={form.profileImage} alt="Your profile preview" className="ventro-photo" />
              ) : (
                <span className="ventro-photo-placeholder" aria-label="No profile photo">👤</span>
              )}
            </div>
            <div className="ventro-photo-controls">
              <h2>Profile Picture</h2>
              <p>Choose a clear JPG, PNG or WebP. Images under 8 MB are optimized automatically.</p>
              <label htmlFor="profile-photo" className="ventro-photo-label">Upload photo</label>
              <input
                id="profile-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="ventro-photo-file"
                disabled={saving || readingImage}
              />
              {form.profileImage && (
                <button type="button" className="ventro-photo-remove" onClick={() => setForm((previous) => ({ ...previous, profileImage: "" }))}>
                  Remove photo
                </button>
              )}
              {readingImage && <p role="status">Preparing photo...</p>}
            </div>
          </section>

          <label htmlFor="category">Service Category</label>
          <select id="category" name="serviceCategory" value={form.serviceCategory} onChange={handleChange} required>
            <option value="electrician">Electrician</option>
            <option value="plumber">Plumber</option>
            <option value="carpenter">Carpenter</option>
            <option value="painter">Painter</option>
            <option value="AC technician">AC Technician</option>
          </select>

          <label htmlFor="skills">Skills</label>
          <input id="skills" name="skills" placeholder="Installation, Repair, Maintenance" value={form.skills} onChange={handleChange} />

          <label htmlFor="experience">Years of Experience</label>
          <input id="experience" name="experienceYears" type="number" min="0" value={form.experienceYears} onChange={handleChange} required />

          <label htmlFor="city">City</label>
          <input id="city" name="city" placeholder="Cairo" value={form.city} onChange={handleChange} required />

          <label htmlFor="area">Service Area</label>
          <input id="area" name="serviceArea" placeholder="Heliopolis, Nasr City" value={form.serviceArea} onChange={handleChange} />

          <label htmlFor="phone">Phone Number</label>
          <input id="phone" name="phone" type="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={handleChange} required />

          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={4} placeholder="Describe your professional services" value={form.description} onChange={handleChange} />

          <button type="submit" className="ventro-profile-save" disabled={saving || readingImage}>
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {saved && <button type="button" onClick={handleDelete} className="ventro-profile-delete">Remove Profile from Search</button>}
        {message && <p role="status" className="ventro-profile-success">{message}</p>}
        {error && <p role="alert" className="ventro-profile-error">{error}</p>}
      </div>
    </main>
  );
}

export default ProfessionalProfile;
