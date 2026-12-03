
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:3000/api/professionals";

const initialForm = {
  serviceCategory: "electrician",
  skills: "",
  experienceYears: 0,
  city: "",
  serviceArea: "",
  phone: "",
  description: "",
};

function ProfessionalProfile() {
  const [form, setForm] = useState(initialForm);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load your profile"
          );
        }

        if (data && data._id) {
          setForm({
            serviceCategory: data.serviceCategory,
            skills: (data.skills || []).join(", "),
            experienceYears: data.experienceYears,
            city: data.city,
            serviceArea: data.serviceArea || "",
            phone: data.phone,
            description: data.description || "",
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

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    const profileData = {
      ...form,
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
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

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save profile"
        );
      }

      setSaved(true);
      setMessage("Your profile has been saved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to remove your profile?"
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API}/mine`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to remove profile"
        );
      }

      setSaved(false);
      setMessage("Your profile has been removed from search.");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!token || !user) {
    return (
      <main style={styles.page}>
        <h2>Please log in first</h2>
        <Link to="/login">Go to Login</Link>
      </main>
    );
  }

  if (user.role !== "professional") {
    return (
      <main style={styles.page}>
        <h2>Professional Accounts Only</h2>
        <p>Only professional accounts can manage profiles.</p>
        <Link to="/dashboard">Back to Dashboard</Link>
      </main>
    );
  }

  if (loading) {
    return (
      <main style={styles.page}>
        <p>Loading your profile...</p>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>My Professional Profile</h1>

        <p style={styles.subtitle}>
          Manage the information customers see on Ventro.
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label htmlFor="category">Service Category</label>

          <select
            id="category"
            name="serviceCategory"
            value={form.serviceCategory}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="electrician">Electrician</option>
            <option value="plumber">Plumber</option>
            <option value="carpenter">Carpenter</option>
            <option value="painter">Painter</option>
            <option value="AC technician">AC Technician</option>
          </select>

          <label htmlFor="skills">Skills</label>

          <input
            id="skills"
            name="skills"
            placeholder="Installation, Repair, Maintenance"
            value={form.skills}
            onChange={handleChange}
            style={styles.input}
          />

          <label htmlFor="experience">Years of Experience</label>

          <input
            id="experience"
            name="experienceYears"
            type="number"
            min="0"
            value={form.experienceYears}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <label htmlFor="city">City</label>

          <input
            id="city"
            name="city"
            placeholder="Cairo"
            value={form.city}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <label htmlFor="area">Service Area</label>

          <input
            id="area"
            name="serviceArea"
            placeholder="Heliopolis, Nasr City"
            value={form.serviceArea}
            onChange={handleChange}
            style={styles.input}
          />

          <label htmlFor="phone">Phone Number</label>

          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="01XXXXXXXXX"
            value={form.phone}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <label htmlFor="description">Description</label>

          <textarea
            id="description"
            name="description"
            rows={4}
            placeholder="Describe your professional services"
            value={form.description}
            onChange={handleChange}
            style={styles.input}
          />

          <button
            type="submit"
            disabled={saving}
            style={styles.saveButton}
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {saved && (
          <button
            type="button"
            onClick={handleDelete}
            style={styles.deleteButton}
          >
            Remove Profile
          </button>
        )}

        {message && (
          <p role="status" style={styles.success}>
            {message}
          </p>
        )}

        {error && (
          <p role="alert" style={styles.error}>
            {error}
          </p>
        )}

        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "40px 20px",
    background: "#f4f7fc",
    color: "#172b4d",
  },

  card: {
    maxWidth: "600px",
    margin: "0 auto",
    padding: "35px",
    background: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 5px 20px rgba(0, 0, 0, 0.08)",
  },

  title: {
    color: "#172b4d",
    fontSize: "30px",
    marginBottom: "12px",
  },

  subtitle: {
    color: "#63758c",
    marginBottom: "25px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    textAlign: "left",
  },

  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #d2dbea",
    borderRadius: "8px",
    fontSize: "15px",
    background: "#ffffff",
    color: "#172b4d",
  },

  saveButton: {
    background: "#1769e0",
    color: "#ffffff",
    padding: "13px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginTop: "10px",
  },

  deleteButton: {
    background: "#c62828",
    color: "#ffffff",
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    margin: "20px 0",
  },

  success: {
    color: "#16803c",
    margin: "15px 0",
  },

  error: {
    color: "#c62828",
    margin: "15px 0",
  },
};

export default ProfessionalProfile;
