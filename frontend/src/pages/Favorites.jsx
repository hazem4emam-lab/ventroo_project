import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../Favorites.css";

const API = "/api/favorites";

async function readJson(response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("json")) {
    throw new Error(`Favorites API returned HTML (${response.status}). Check backend route and Vite proxy.`);
  }
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || "Saved workers request failed");
  return body;
}

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    let active = true;
    async function loadFavorites() {
      try {
        const response = await fetch(API, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await readJson(response);
        if (active) {
          setFavorites(data);
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFavorites();
    return () => { active = false; };
  }, [token]);

  async function remove(professionalId) {
    setRemoving(professionalId);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API}/${professionalId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      await readJson(response);
      setFavorites((items) => items.filter((f) => f.professional?._id !== professionalId));
      setNotice("Worker removed from your saved list.");
    } catch (err) {
      setError(err.message);
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="fav-page">
      <header className="sub-header">
        <Link to="/dashboard" className="site-logo">🔧 Ventro</Link>
        <Link to="/dashboard">← Dashboard</Link>
      </header>
      <main className="fav-main">
        <span className="section-eyebrow">VENTRO CUSTOMER HUB</span>
        <h1>My Saved Workers</h1>
        <p className="fav-lede">Your favourite professionals, saved in one place.</p>
        <Link className="fav-browse-link" to="/professionals">+ Explore more professionals</Link>

        {error && <p className="fav-error" role="alert">{error}</p>}
        {notice && <p className="fav-notice" role="status">{notice}</p>}
        {loading && <p role="status">Loading saved workers...</p>}

        {!loading && !error && favorites.length === 0 && (
          <section className="fav-empty">
            <span aria-hidden="true">♡</span>
            <h2>No saved workers yet</h2>
            <p>Open Explore Experts and click Save Worker to add your favourites.</p>
            <Link to="/professionals">Explore Experts →</Link>
          </section>
        )}

        <div className="fav-grid">
          {favorites.map((favorite) => {
            const professional = favorite.professional;
            if (!professional) return null;
            const photo = professional.profileImage || professional.profilePicture || professional.photoUrl;
            return (
              <article className="fav-worker-card" key={favorite._id}>
                <div className="fav-worker-top">
                  <div className="fav-avatar">
                    {photo ? <img src={photo} alt={`Profile of ${professional.user?.name || "professional"}`} /> : <span aria-hidden="true">👷</span>}
                  </div>
                  <div>
                    <h2>{professional.user?.name || "Professional"}</h2>
                    <p className="fav-category">{professional.serviceCategory}</p>
                    <p>{professional.city}{professional.serviceArea ? ` · ${professional.serviceArea}` : ""}</p>
                  </div>
                </div>
                <p>{professional.experienceYears} years of experience</p>
                {professional.description && <p className="fav-description">{professional.description}</p>}
                <button
                  type="button"
                  className="fav-remove"
                  disabled={removing === professional._id}
                  onClick={() => remove(professional._id)}
                >
                  {removing === professional._id ? "Removing..." : "♥ Remove from Saved"}
                </button>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
