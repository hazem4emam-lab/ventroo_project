import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./ProfessionalPhotos.css";
import "./Booking.css";
import ProfessionalReviews from "./ProfessionalReviews.jsx";
import SaveFavoriteButton from "../components/SaveFavoriteButton.jsx";

const API = "http://localhost:3000/api/professionals";

function BrowseProfessionals() {
  const [professionals, setProfessionals] = useState([]);
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProfessionals(filters = {}) {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (filters.category) params.set("category", filters.category);
      if (filters.city) params.set("city", filters.city);
      const url = params.toString() ? `${API}?${params.toString()}` : API;
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load professionals");
      setProfessionals(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setProfessionals([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadProfessionals(); }, []);

  function search(event) {
    event.preventDefault();
    loadProfessionals({ category, city: city.trim() });
  }

  return (
    <div className="browse-page">
      <header className="sub-header">
        <Link to="/dashboard" className="site-logo">🔧 Ventro</Link>
        <Link to="/dashboard">← Dashboard</Link>
      </header>
      <main className="browse-content">
        <span className="section-eyebrow">FIND THE RIGHT PROFESSIONAL</span>
        <h1>Explore trusted home services</h1>
        <p>Browse professional profiles created by real Ventro users.</p>

        <form className="search-form" onSubmit={search}>
          <label htmlFor="category-filter">Service</label>
          <select id="category-filter" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All services</option>
            <option value="electrician">Electricians</option>
            <option value="plumber">Plumbers</option>
            <option value="carpenter">Carpenters</option>
            <option value="painter">Painters</option>
            <option value="AC technician">AC Technicians</option>
          </select>
          <label htmlFor="city-filter">City</label>
          <input id="city-filter" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Cairo" />
          <button type="submit" disabled={loading}>Search</button>
        </form>

        {loading && <p role="status">Loading professionals...</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        {!loading && !error && professionals.length === 0 && (
          <p className="empty-state">No professionals found yet. Try another city or category.</p>
        )}
        <div className="professionals-grid">
          {professionals.map((professional) => (
            <article className="professional-card" key={professional._id}>
              <div className="ventro-professional-heading">
                <div className="ventro-browse-avatar">
                  {professional.profileImage ? (
                    <img
                      src={professional.profileImage}
                      alt={`${professional.user?.name || "Professional"} profile`}
                      className="ventro-browse-photo"
                      loading="lazy"
                    />
                  ) : (
                    <span className="ventro-browse-fallback" aria-hidden="true">👤</span>
                  )}
                </div>
                <div>
                  <h2>{professional.user?.name || "Professional"}</h2>
                  <p className="professional-category">{professional.serviceCategory}</p>
                </div>
              </div>
              <p>📍 {professional.city}{professional.serviceArea ? ` · ${professional.serviceArea}` : ""}</p>
              <p>🕒 {professional.experienceYears} years of experience</p>
              {professional.skills?.length > 0 && <p>Skills: {professional.skills.join(", ")}</p>}
              {professional.description && <p>{professional.description}</p>}
              {professional.phone && <p>Contact: {professional.phone}</p>}
              <ProfessionalReviews professionalId={professional._id} />
              <SaveFavoriteButton professionalId={professional._id} />
              <div className="ventro-book-actions">
                <Link to={`/book/${professional._id}`} className="ventro-book-button">
                  Book Now →
                </Link>
                <span className="ventro-book-hint">Select a date and describe your job</span>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

export default BrowseProfessionals;
