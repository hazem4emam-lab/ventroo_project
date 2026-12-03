import { useEffect, useState } from "react";
const API = "http://localhost:3000/api/professionals";
const empty = { serviceCategory: "electrician", skills: "", experienceYears: 0, description: "", city: "", serviceArea: "", phone: "" };
function ProfessionalProfile() {
  const [form, setForm] = useState(empty);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(false);
  const token = sessionStorage.getItem("token");
  useEffect(() => {
    if (!token) return;
    fetch(`${API}/mine`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(data => { if (data && data._id) { setSaved(data.active); setForm({ ...data, skills: data.skills.join(", ") }); } })
      .catch(() => setNotice("Cannot load profile"));
  }, [token]);
  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function save(e) {
    e.preventDefault();
    try {
      const response = await fetch(`${API}/mine`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...form, skills: form.skills.split(",").map(s => s.trim()).filter(Boolean) }) });
      const data = await response.json(); if (!response.ok) throw Error(data.message);
      setSaved(true); setNotice("Profile saved to MongoDB");
    } catch (error) { setNotice(error.message); }
  }
  async function remove() {
    if (!window.confirm("Hide your professional profile?")) return;
    try {
      const response = await fetch(`${API}/mine`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json(); if (!response.ok) throw Error(data.message);
      setSaved(false); setNotice("Profile hidden from search");
    } catch (error) { setNotice(error.message); }
  }
  return <main><h2>My Professional Profile</h2><form onSubmit={save}>
    <label>Category<select name="serviceCategory" value={form.serviceCategory} onChange={change}>{["electrician", "plumber", "carpenter", "painter", "AC technician"].map(x => <option key={x}>{x}</option>)}</select></label>
    <label>Skills (comma separated)<input name="skills" value={form.skills} onChange={change}/></label>
    <label>Experience years<input type="number" min="0" name="experienceYears" value={form.experienceYears} onChange={change} required/></label>
    <label>City<input name="city" value={form.city} onChange={change} required/></label>
    <label>Service area<input name="serviceArea" value={form.serviceArea} onChange={change}/></label>
    <label>Phone<input name="phone" value={form.phone} onChange={change} required/></label>
    <label>Description<textarea name="description" value={form.description} onChange={change}/></label>
    <button type="submit">Save Profile</button>
  </form>{saved && <button onClick={remove}>Remove Profile</button>}{notice && <p role="status">{notice}</p>}</main>;
}
export default ProfessionalProfile;
