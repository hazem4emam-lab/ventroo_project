import { useEffect, useState } from "react";
const BASE = "http://localhost:3000/api";
function Favorites() {
  const [professionals, setProfessionals] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [notice, setNotice] = useState("");
  const token = sessionStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };
  async function refresh() {
    try {
      const [pro, fav] = await Promise.all([fetch(`${BASE}/professionals`), fetch(`${BASE}/favorites`, { headers })]);
      const [p, f] = await Promise.all([pro.json(), fav.json()]);
      if (!pro.ok || !fav.ok) throw Error(f.message || "Cannot load favorites");
      setProfessionals(p); setFavorites(f);
    } catch (err) { setNotice(err.message); }
  }
  useEffect(() => { if (token) refresh(); }, [token]);
  async function toggle(professionalId, isSaved) {
    try {
      const response = await fetch(`${BASE}/favorites${isSaved ? `/${professionalId}` : ""}`, { method: isSaved ? "DELETE" : "POST", headers: { ...headers, "Content-Type": "application/json" }, ...(!isSaved ? { body: JSON.stringify({ professionalId }) } : {}) });
      const data = await response.json(); if (!response.ok) throw Error(data.message);
      await refresh(); setNotice(isSaved ? "Removed from favorites" : "Added to favorites");
    } catch (err) { setNotice(err.message); }
  }
  return <main><h2>Browse and Save Professionals</h2>{notice && <p role="status">{notice}</p>}
    {professionals.length === 0 && <p>No professionals found yet.</p>}
    {professionals.map(p => { const saved = favorites.some(f => f.professional?._id === p._id); return <article key={p._id}>
      <h3>{p.user?.name || "Professional"}</h3><p>{p.serviceCategory} • {p.city} • {p.experienceYears} years</p>
      <button onClick={() => toggle(p._id, saved)}>{saved ? "Remove from favorites" : "Save favorite"}</button>
    </article>; })}
    <h3>My Favorites ({favorites.length})</h3>{favorites.map(f => <p key={f._id}>{f.professional?.user?.name || "Professional"} — {f.professional?.serviceCategory}</p>)}
  </main>;
}
export default Favorites;
