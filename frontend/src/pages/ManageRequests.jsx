import { useEffect, useState } from "react";
const API = "http://localhost:3000/api/manage-requests";
function ManageRequests() {
  const [requests, setRequests] = useState([]);
  const [notice, setNotice] = useState("");
  const token = sessionStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };
  async function refresh() {
    try {
      const response = await fetch(`${API}/incoming`, { headers });
      const data = await response.json(); if (!response.ok) throw Error(data.message);
      setRequests(data);
    } catch (err) { setNotice(err.message); }
  }
  useEffect(() => { if (token) refresh(); }, [token]);
  async function change(id, status) {
    try {
      const response = await fetch(`${API}/${id}/status`, { method: "PATCH", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const data = await response.json(); if (!response.ok) throw Error(data.message);
      setNotice("Request updated"); await refresh();
    } catch (err) { setNotice(err.message); }
  }
  return <main><h2>Incoming Service Requests</h2><button onClick={refresh}>Refresh</button>{notice && <p role="status">{notice}</p>}
    {requests.length === 0 && <p>No requests yet.</p>}
    {requests.map(r => <article key={r._id}>
      <h3>{r.customer?.name || "Customer"}</h3><p>{r.description}</p><p>{r.serviceAddress} — {r.status}</p>
      {r.status === "pending" && <><button onClick={() => change(r._id, "accepted")}>Accept</button>{" "}<button onClick={() => change(r._id, "rejected")}>Reject</button></>}
      {r.status === "accepted" && <button onClick={() => change(r._id, "completed")}>Mark Completed</button>}
    </article>)}
  </main>;
}
export default ManageRequests;
