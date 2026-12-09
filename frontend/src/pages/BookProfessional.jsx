import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./Booking.css";

const BASE = "http://localhost:3000/api";
function todayLocal() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
}

function BookProfessional() {
  const { professionalId } = useParams();
  const navigate = useNavigate();
  const [professional, setProfessional] = useState(null);
  const [form, setForm] = useState({ description: "", serviceAddress: "", preferredDate: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch(`${BASE}/professionals/${professionalId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Professional not found");
        if (active) setProfessional(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [professionalId]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${BASE}/service-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ professionalId, ...form }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Booking could not be created");
      navigate("/bookings", { replace: true, state: { notice: "Booking created! Waiting for the professional to respond." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="browse-page">
      <header className="sub-header"><Link to="/dashboard" className="site-logo">🔧 Ventro</Link><Link to="/professionals">← Explore Experts</Link></header>
      <main className="ventro-book-page">
        {loading ? <p>Loading professional...</p> : error && !professional ? <p role="alert" className="error-message">{error}</p> : (
          <section className="ventro-book-panel">
            <div className="ventro-book-heading">
              <div className="ventro-book-avatar">
                {professional?.profileImage ? <img src={professional.profileImage} alt={professional.user?.name || "Professional"} /> : <span aria-hidden="true">👤</span>}
              </div>
              <div>
                <span className="section-eyebrow">SERVICE BOOKING</span>
                <h1>Book {professional?.user?.name || "this professional"}</h1>
                <p>{professional?.serviceCategory} · {professional?.city}</p>
              </div>
            </div>
            <form onSubmit={submit} className="ventro-book-form">
              <label htmlFor="service-description">What work do you need?</label>
              <textarea id="service-description" required maxLength={1000} rows={4}
                placeholder="Example: Fix a leaking kitchen sink and inspect the pipes"
                value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
              <label htmlFor="service-address">Service address</label>
              <input id="service-address" required maxLength={300} placeholder="Your street, building and area"
                value={form.serviceAddress} onChange={e=>setForm({...form,serviceAddress:e.target.value})}/>
              <label htmlFor="preferred-date">Preferred date</label>
              <input id="preferred-date" type="date" required min={todayLocal()}
                value={form.preferredDate} onChange={e=>setForm({...form,preferredDate:e.target.value})}/>
              <p className="ventro-book-note">Submitting creates a pending request. The professional must accept it first.</p>
              {error && <p role="alert" className="error-message">{error}</p>}
              <button className="ventro-book-button" type="submit" disabled={saving}>{saving ? "Booking..." : "Confirm Booking"}</button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
export default BookProfessional;
