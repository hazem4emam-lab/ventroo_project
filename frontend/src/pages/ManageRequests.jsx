import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Booking.css";
const API = "http://localhost:3000/api/manage-requests";
function ManageRequests() {
  const [requests, setRequests] = useState([]);
  const [loading,setLoading] = useState(true);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  const [busyId,setBusyId] = useState("");
  const token = sessionStorage.getItem("token");
  const refresh = useCallback(async()=>{
    setLoading(true);setError("");
    try {
      const response = await fetch(`${API}/incoming`, { headers:{ Authorization:`Bearer ${token}` }});
      const data = await response.json();
      if(!response.ok) throw Error(data.message || "Could not load requests");
      setRequests(Array.isArray(data) ? data : []);
    } catch(e){setError(e.message);} finally{setLoading(false);}
  },[token]);
  useEffect(()=>{refresh();},[refresh]);
  async function change(id,status){
    setBusyId(id);setError("");setNotice("");
    try{
      const response = await fetch(`${API}/${id}/status`,{
        method:"PATCH", headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
        body:JSON.stringify({status}),
      });
      const data = await response.json();
      if(!response.ok)throw Error(data.message || "Could not update request");
      setNotice(`Request marked ${status}.`);
      await refresh();
    }catch(e){setError(e.message);}finally{setBusyId("");}
  }
  return <div className="browse-page">
    <header className="sub-header"><Link className="site-logo" to="/dashboard">🔧 Ventro</Link><Link to="/dashboard">← Dashboard</Link></header>
    <main className="ventro-book-page">
      <span className="section-eyebrow">PROFESSIONAL HUB</span>
      <h1>Incoming Requests & Jobs</h1>
      <p className="ventro-book-lead">Accept, reject or complete service bookings sent by customers.</p>
      <div className="ventro-book-toolbar"><button type="button" onClick={refresh}>Refresh requests</button></div>
      {notice && <p role="status" className="ventro-book-notice">{notice}</p>}
      {error && <p role="alert" className="error-message">{error}</p>}
      {loading?<p>Loading requests...</p>: requests.length===0 ? <p className="ventro-book-empty">No requests received yet. Customers can book you from Explore Experts.</p>:
      <div className="ventro-book-list">{requests.map(item=><article className="ventro-book-request" key={item._id}>
        <div className="ventro-book-row"><h2>{item.customer?.name || "Customer"}</h2><span className={`ventro-status status-${item.status}`}>{item.status}</span></div>
        <p><strong>Job:</strong> {item.description}</p>
        <p><strong>Address:</strong> {item.serviceAddress}</p>
        <p><strong>Preferred date:</strong> {new Date(item.preferredDate).toLocaleDateString()}</p>
        <div className="ventro-book-toolbar">
          {item.status === "pending" && <>
            <button type="button" disabled={busyId===item._id} onClick={()=>change(item._id,"accepted")}>Accept</button>
            <button type="button" className="ventro-danger-outline" disabled={busyId===item._id} onClick={()=>change(item._id,"rejected")}>Reject</button>
          </>}
          {item.status === "accepted" && <button type="button" disabled={busyId===item._id} onClick={()=>change(item._id,"completed")}>Mark Completed</button>}
        </div>
      </article>)}</div>}
    </main>
  </div>;
}
export default ManageRequests;
