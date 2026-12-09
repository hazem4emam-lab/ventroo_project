import { useEffect, useState } from "react";
import "./Reviews.css";

export default function ProfessionalReviews({ professionalId, expandedInitially = false }) {
  const [reviews, setReviews] = useState([]);
  const [expanded, setExpanded] = useState(expandedInitially);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!professionalId) { setLoading(false); return; }
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/reviews/professional/${professionalId}`);
        const body = await response.text();
        let data;
        try { data = JSON.parse(body); }
        catch {
          throw new Error(`Reviews endpoint returned non-JSON data (${response.status}). Check that Vite and Express are running.`);
        }
        if (!response.ok) throw new Error(data.message || `Could not load reviews (${response.status})`);
        if (!cancelled) setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [professionalId]);

  if (!professionalId) return null;
  if (loading) return <p className="vr-muted vr-small">Loading ratings...</p>;
  if (error) return <p className="vr-error vr-small" role="alert">{error}</p>;

  const avg = reviews.length
    ? (reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="vr-public" aria-label="Customer reviews">
      {avg ? (
        <div className="vr-rating-summary">
          <span className="vr-stars" aria-hidden="true">★★★★★</span>
          <strong>{avg} / 5</strong>
          <span className="vr-muted">({reviews.length} {reviews.length === 1 ? "review" : "reviews"})</span>
        </div>
      ) : <p className="vr-muted vr-small">No customer reviews yet.</p>}
      {(expanded ? reviews : reviews.slice(0, 1)).map((review) => (
        <div className="vr-comment" key={review._id}>
          <div className="vr-comment-head">
            <strong>{review.customer?.name || "Customer"}</strong>
            <span className="vr-stars" aria-label={`${review.rating} out of 5 stars`}>
              {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
            </span>
          </div>
          <p>{review.comment}</p>
          {review.createdAt && <time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>}
        </div>
      ))}
      {reviews.length > 1 && (
        <button type="button" className="vr-link-button" onClick={() => setExpanded((current) => !current)}>
          {expanded ? "Show fewer reviews" : `See all ${reviews.length} reviews`}
        </button>
      )}
    </section>
  );
}
