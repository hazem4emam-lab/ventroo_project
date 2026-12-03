// Use case: Reviews & ratings — implemented by Anas Ahmed Seheri

import { useEffect, useState } from "react";
const BASE = "http://localhost:3000/api";
function Reviews() {
  const [requests, setRequests] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ serviceRequestId: "", rating: 5, comment: "" });
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const token = sessionStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };
  async function refresh() {
    try {
      const [a, b] = await Promise.all([fetch(`${BASE}/service-requests/mine`, { headers }), fetch(`${BASE}/reviews/mine`, { headers })]);
      const [r, v] = await Promise.all([a.json(), b.json()]); if (!a.ok || !b.ok) throw Error(v.message || "Could not load reviews");
      setRequests(r.filter(x => x.status === "completed")); setReviews(v);
    } catch (err) { setNotice(err.message); }
  }
  useEffect(() => { if (token) refresh(); }, [token]);
  async function save(e) {
    e.preventDefault();
    try {
      const response = await fetch(editing ? `${BASE}/reviews/${editing}` : `${BASE}/reviews`, { method: editing ? "PUT" : "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json(); if (!response.ok) throw Error(data.message);
      setNotice("Review saved"); setEditing(null); setForm({ serviceRequestId: "", rating: 5, comment: "" }); await refresh();
    } catch (err) { setNotice(err.message); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this review?")) return;
    try { const response = await fetch(`${BASE}/reviews/${id}`, { method: "DELETE", headers }); const data = await response.json(); if (!response.ok) throw Error(data.message); setNotice("Review deleted"); await refresh(); }
    catch (err) { setNotice(err.message); }
  }
  return <main><h2>Reviews and Ratings</h2><form onSubmit={save}>
    {!editing && <label>Completed Request<select value={form.serviceRequestId} required onChange={e => setForm({ ...form, serviceRequestId: e.target.value })}><option value="">Choose a completed request</option>{requests.filter(r => !reviews.some(v => v.serviceRequest === r._id)).map(r => <option key={r._id} value={r._id}>{r.description} ({r._id.slice(-6)})</option>)}</select></label>}
    <label>Rating<select value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })}>{[1,2,3,4,5].map(x => <option key={x} value={x}>{x} star{x > 1 ? "s" : ""}</option>)}</select></label>
    <label>Comment<textarea value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })}/></label>
    <button type="submit">{editing ? "Update Review" : "Submit Review"}</button>{editing && <button type="button" onClick={() => { setEditing(null); setForm({ serviceRequestId: "", rating: 5, comment: "" }); }}>Cancel Edit</button>}
  </form>{notice && <p role="status">{notice}</p>}<h3>My Reviews</h3>{reviews.map(r => <article key={r._id}><p>{"⭐".repeat(r.rating)} — {r.comment}</p><button onClick={() => { setEditing(r._id); setForm({ serviceRequestId: r.serviceRequest, rating: r.rating, comment: r.comment }); }}>Edit</button>{" "}<button onClick={() => remove(r._id)}>Delete</button></article>)}</main>;
}
export default Reviews;
