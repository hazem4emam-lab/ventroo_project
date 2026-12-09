import { useEffect, useState } from "react";
import "../Favorites.css";

const API = "/api/favorites";

async function readJson(response) {
  const type = response.headers.get("content-type") || "";
  if (!type.includes("json")) {
    throw new Error(`Favorites API returned HTML (${response.status}). Check backend/server.js and Vite proxy.`);
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Favorites request failed");
  return data;
}

export default function SaveFavoriteButton({ professionalId }) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    let active = true;
    async function loadSaved() {
      try {
        const response = await fetch(API, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await readJson(response);
        if (active) {
          setSaved(data.some((fav) => fav.professional?._id === professionalId));
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    if (token && professionalId) loadSaved();
    else setLoading(false);
    return () => { active = false; };
  }, [professionalId, token]);

  async function toggle() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(saved ? `${API}/${professionalId}` : API, {
        method: saved ? "DELETE" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        ...(!saved ? { body: JSON.stringify({ professionalId }) } : {}),
      });
      await readJson(response);
      setSaved((wasSaved) => !wasSaved);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fav-save-widget">
      <button
        type="button"
        className={`fav-save-button ${saved ? "is-saved" : ""}`}
        onClick={toggle}
        disabled={!token || loading || busy}
        aria-pressed={saved}
      >
        {busy ? "Saving..." : loading ? "Loading..." : saved ? "♥ Saved · Remove" : "♡ Save Worker"}
      </button>
      {error && <p className="fav-error" role="alert">{error}</p>}
    </div>
  );
}
