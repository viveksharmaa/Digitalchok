import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [reviewingId, setReviewingId] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/bookings/my-bookings");
      setBookings(response.data.bookings || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to load your booking history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => fetchBookings());
  }, [fetchBookings]);

  const cancelBooking = async (bookingId) => {
    setError("");

    try {
      await axiosInstance.patch(`/bookings/${bookingId}/status`, {
        status: "cancelled",
      });
      await fetchBookings();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to cancel this booking."
      );
    }
  };

  const updateReviewDraft = (bookingId, field, value) => {
    setReviewDrafts((current) => ({
      ...current,
      [bookingId]: {
        rating: current[bookingId]?.rating || 5,
        comment: current[bookingId]?.comment || "",
        [field]: value,
      },
    }));
  };

  const submitReview = async (bookingId) => {
    const draft = reviewDrafts[bookingId] || { rating: 5, comment: "" };
    setReviewingId(bookingId);
    setError("");

    try {
      await axiosInstance.post("/reviews", {
        bookingId,
        rating: Number(draft.rating),
        comment: draft.comment,
      });
      await fetchBookings();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to submit your review."
      );
    } finally {
      setReviewingId("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/home" className="text-sm font-semibold text-blue-600">← Customer home</Link>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">My bookings</h1>
            <p className="mt-1 text-slate-500">Track your current requests and booking history.</p>
          </div>
          <Link to="/profile" className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700">
            My Profile
          </Link>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="rounded-2xl bg-white p-8 text-center text-slate-500">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            <p className="font-semibold text-slate-800">No bookings yet</p>
            <Link to="/providers" className="mt-3 inline-block font-semibold text-blue-600">Find a professional</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <article key={booking._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{booking.service}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Professional: {booking.providerId?.name || "Unavailable"}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {new Date(booking.bookingDate).toLocaleDateString("en-IN")} at {booking.bookingTime}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{booking.address}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold capitalize text-blue-700">
                      {booking.status}
                    </span>
                    <p className="mt-2 font-bold text-slate-900">₹{booking.price}</p>
                  </div>
                </div>
                {["pending", "confirmed"].includes(booking.status) && (
                  <button
                    type="button"
                    onClick={() => cancelBooking(booking._id)}
                    className="mt-4 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    Cancel booking
                  </button>
                )}
                {booking.status === "completed" && !booking.reviewed && (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      submitReview(booking._id);
                    }}
                    className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[120px_1fr_auto]"
                  >
                    <label className="text-sm font-medium text-slate-700">
                      Rating
                      <select
                        value={reviewDrafts[booking._id]?.rating || 5}
                        onChange={(event) => updateReviewDraft(booking._id, "rating", event.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-200 p-2"
                      >
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <option key={rating} value={rating}>{rating} star{rating === 1 ? "" : "s"}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm font-medium text-slate-700">
                      Feedback
                      <textarea
                        value={reviewDrafts[booking._id]?.comment || ""}
                        onChange={(event) => updateReviewDraft(booking._id, "comment", event.target.value)}
                        maxLength={1000}
                        rows={2}
                        className="mt-1 w-full rounded-lg border border-slate-200 p-2"
                        placeholder="Share your experience (optional)"
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={reviewingId === booking._id}
                      className="self-end rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
                    >
                      {reviewingId === booking._id ? "Sending..." : "Submit review"}
                    </button>
                  </form>
                )}
                {booking.reviewed && booking.status === "completed" && (
                  <p className="mt-4 text-sm font-medium text-green-700">Review submitted</p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default MyBookings;
