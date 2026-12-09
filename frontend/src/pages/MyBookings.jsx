import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Booking.css";
const API = "http://localhost:3000/api/service-requests";
function MyBookings() {
  const location = useLocation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [error, setError] = useState("");
  const token = sessionStorage.getItem("token");
  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API}/mine`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw Error(data.message || "Could not load bookings");
      setRequests(Array.isArray(data) ? data : []);
    } catch(err) { setError(err.message); } finally { setLoading(false); }
  }, [token]);
  useEffect(()=>{refresh();},[refresh]);
  async function cancel(id) {
    if (!window.confirm("Cancel this pending booking?")) return;
    try {
      const response = await fetch(`${API}/${id}/cancel`, {
        method:"PATCH", headers: {Authorization:`Bearer ${token}`},
      });
      const data = await response.json();
      if(!response.ok) throw Error(data.message || "Could not cancel booking");
      setNotice("Booking cancelled.");
      await refresh();
    } catch(err) {setError(err.message);}
  }
  return <div className="browse-page">
    <header className="sub-header"><Link className="site-logo" to="/dashboard">🔧 Ventro</Link><Link to="/dashboard">← Dashboard</Link></header>
    <main className="ventro-book-page">
      <span className="section-eyebrow">CUSTOMER HUB</span>
      <h1>My Bookings</h1>
      <p className="ventro-book-lead">Track your service requests and see when a worker accepts or completes them.</p>
      <div className="ventro-book-toolbar"><Link className="ventro-book-button" to="/professionals">+ Find a Professional</Link><button onClick={refresh} type="button">Refresh</button></div>
      {notice && <p role="status" className="ventro-book-notice">{notice}</p>}
      {error && <p role="alert" className="error-message">{error}</p>}
      {loading ? <p>Loading bookings...</p> : requests.length===0 ? <p className="ventro-book-empty">You have no bookings yet. Search for an expert and select Book Now.</p> :
      <div className="ventro-book-list">{requests.map(item=><article key={item._id} className="ventro-book-request">
        <div className="ventro-book-row"><h2>{item.professional?.user?.name || "Professional"}</h2><span className={`ventro-status status-${item.status}`}>{item.status}</span></div>
        <p><strong>Service:</strong> {item.professional?.serviceCategory || "Home service"}</p>
        <p><strong>Details:</strong> {item.description}</p>
        <p><strong>Address:</strong> {item.serviceAddress}</p>
        <p><strong>Preferred date:</strong> {new Date(item.preferredDate).toLocaleDateString()}</p>
        {item.status === "pending" && <button type="button" className="ventro-danger-outline" onClick={()=>cancel(item._id)}>Cancel Booking</button>}
      </article>)}</div>}
    </main>
  </div>;
}
export default MyBookings;
