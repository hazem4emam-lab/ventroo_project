import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProfessionalReviews from "./ProfessionalReviews.jsx";
import "./Reviews.css";

export default function ProfessionalReviewsPage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const token = sessionStorage.getItem("token");
        const response = await fetch("/api/professionals/mine", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const body = await response.text();
        let data;
        try { data = JSON.parse(body); }
        catch { throw new Error(`Professional profile endpoint returned non-JSON data (${response.status}). Check backend.`); }
        if (!response.ok) throw new Error(data.message || "Could not load your professional profile");
        if (!cancelled) setProfile(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  return (
    <main className="vr-page">
      <Link to="/dashboard" className="vr-back">← Back to Dashboard</Link>
      <div className="vr-panel">
        <span className="vr-kicker">VENTRO PROFESSIONAL HUB</span>
        <h1>Customer Reviews</h1>
        <p className="vr-muted">See feedback from customers whose bookings you completed.</p>
        {loading && <p role="status">Loading reviews...</p>}
        {error && <p className="vr-error" role="alert">{error}</p>}
        {!loading && !error && !profile && <p>Create your professional profile first.</p>}
        {profile && <ProfessionalReviews professionalId={profile._id} expandedInitially />}
      </div>
    </main>
  );
}
