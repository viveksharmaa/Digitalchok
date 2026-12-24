import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const ProviderReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/reviews/mine");
      setReviews(response.data.reviews || []);
      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to load your reviews."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => fetchReviews());
  }, [fetchReviews]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-4xl">
        <Link to="/provider-dashboard" className="text-sm font-semibold text-blue-600">← Provider dashboard</Link>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">My Reviews</h1>
        <p className="mt-1 text-slate-500">Feedback submitted after completed bookings.</p>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-600">No customer reviews yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {reviews.map((review) => (
              <article key={review._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">{review.customerId?.name || "Customer"}</p>
                  <p className="font-bold text-amber-600">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-slate-700">{review.comment || "No written comment."}</p>
                <p className="mt-3 text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString("en-IN")}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default ProviderReviews;
