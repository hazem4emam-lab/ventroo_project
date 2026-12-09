import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Reviews.css";

const API = "/api";
const blankForm = { serviceRequestId: "", rating: 5, comment: "" };

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  let data;

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `The API returned a non-JSON response (${response.status}) at ${new URL(response.url).pathname}. ` +
      "Make sure the Express backend is running on port 3000 and Vite was restarted."
    );
  }
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export default function Reviews() {
  const [completed, setCompleted] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const token = sessionStorage.getItem("token");

  const refresh = useCallback(async () => {
    if (!token) throw new Error("Please log in first");
    const headers = { Authorization: `Bearer ${token}` };
    const [bookings, myReviews] = await Promise.all([
      requestJson(`${API}/service-requests/mine`, { headers }),
      requestJson(`${API}/reviews/mine`, { headers }),
    ]);
    if (!Array.isArray(bookings) || !Array.isArray(myReviews)) {
      throw new Error("Unexpected API data. Check the backend routes.");
    }
    setCompleted(bookings.filter((item) => item.status === "completed"));
    setReviews(myReviews);
  }, [token]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        await refresh();
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [refresh]);

  const reviewedIds = new Set(reviews.map((item) =>
    typeof item.serviceRequest === "object" ? item.serviceRequest?._id : item.serviceRequest
  ));
  const available = completed.filter((booking) => !reviewedIds.has(booking._id));

  function getWorkerName(booking) {
    return booking?.professional?.user?.name || "Professional";
  }

  function startEdit(review) {
    const bookingId = typeof review.serviceRequest === "object"
      ? review.serviceRequest?._id
      : review.serviceRequest;
    setEditing(review._id);
    setForm({
      serviceRequestId: bookingId || "",
      rating: review.rating,
      comment: review.comment || "",
    });
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setEditing(null);
    setForm(blankForm);
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      await requestJson(
        editing ? `${API}/reviews/${editing}` : `${API}/reviews`,
        {
          method: editing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );
      const wasEditing = Boolean(editing);
      reset();
      await refresh();
      setNotice(wasEditing ? "Review updated successfully." : "Review published and visible on the professional's listing.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this review?")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await requestJson(`${API}/reviews/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (editing === id) reset();
      await refresh();
      setNotice("Review deleted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="vr-page">
      <Link to="/dashboard" className="vr-back">← Back to Dashboard</Link>
      <div className="vr-panel">
        <span className="vr-kicker">VENTRO CUSTOMER HUB</span>
        <h1>My Reviews</h1>
        <p className="vr-muted">
          Review professionals after a booking is marked Completed. One review is allowed per booking.
        </p>
        {loading && <p role="status">Loading bookings and reviews...</p>}
        {error && <p className="vr-error" role="alert">{error}</p>}
        {notice && <p className="vr-notice" role="status">{notice}</p>}
        {!loading && error && (
          <p className="vr-muted">The bookings couldn't be checked, so review availability is unknown. Fix the API error above, then refresh.</p>
        )}

        {!loading && !error && (available.length > 0 || editing) && (
          <form onSubmit={save} className="vr-form">
            <h2>{editing ? "Edit your review" : "Write a review"}</h2>
            {!editing && (
              <label>Completed booking
                <select required value={form.serviceRequestId}
                  onChange={(event) => setForm({ ...form, serviceRequestId: event.target.value })}>
                  <option value="">Select a completed booking</option>
                  {available.map((booking) => (
                    <option key={booking._id} value={booking._id}>
                      {getWorkerName(booking)} — {booking.description}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>Rating
              <select value={form.rating} onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>{"★".repeat(value)} ({value}/5)</option>
                ))}
              </select>
            </label>
            <label>Your review
              <textarea required minLength={1} maxLength={1000} rows={4}
                placeholder="Describe your experience with this professional..."
                value={form.comment} onChange={(event) => setForm({ ...form, comment: event.target.value })} />
            </label>
            <div className="vr-actions">
              <button type="submit" disabled={busy}>{busy ? "Saving..." : editing ? "Save Changes" : "Publish Review"}</button>
              {editing && <button type="button" className="vr-secondary" disabled={busy} onClick={reset}>Cancel</button>}
            </div>
          </form>
        )}

        {!loading && !error && available.length === 0 && !editing && (
          <div className="vr-empty">
            {completed.length === 0 ? (
              <>
                <p>No completed bookings yet. Ask the professional to mark your accepted booking as Completed.</p>
                <Link to="/bookings">View My Bookings →</Link>
              </>
            ) : <p>All your completed bookings have been reviewed. You can edit your reviews below.</p>}
          </div>
        )}

        {!loading && !error && (
          <section className="vr-my-list" aria-label="Your published reviews">
            <h2>Published reviews ({reviews.length})</h2>
            {reviews.length === 0 && <p className="vr-muted">You haven't published a review yet.</p>}
            {reviews.map((review) => {
              const bookingId = typeof review.serviceRequest === "object"
                ? review.serviceRequest?._id : review.serviceRequest;
              const booking = completed.find((item) => item._id === bookingId);
              const worker = review.professional?.user?.name || getWorkerName(booking);
              return (
                <article className="vr-own-review" key={review._id}>
                  <strong>{worker}</strong>
                  <div className="vr-stars" aria-label={`${review.rating} of 5 stars`}>
                    {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </div>
                  <p>{review.comment}</p>
                  <div className="vr-actions">
                    <button type="button" className="vr-secondary" disabled={busy} onClick={() => startEdit(review)}>Edit</button>
                    <button type="button" className="vr-danger" disabled={busy} onClick={() => remove(review._id)}>Delete</button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
