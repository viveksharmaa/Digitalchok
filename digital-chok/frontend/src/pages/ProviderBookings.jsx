import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const ProviderBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/bookings/provider-bookings");
      setBookings(response.data.bookings || []);
      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to load booking requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => fetchBookings());
  }, [fetchBookings]);

  const updateStatus = async (bookingId, status) => {
    setUpdatingId(bookingId);
    setError("");

    try {
      await axiosInstance.patch(`/bookings/${bookingId}/status`, { status });
      await fetchBookings();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to update this booking."
      );
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/provider-dashboard" className="text-sm font-semibold text-blue-600">← Provider dashboard</Link>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Customer booking requests</h1>
          </div>
          <Link to="/provider-reviews" className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700">
            My Reviews
          </Link>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="rounded-2xl bg-white p-8 text-center text-slate-500">Loading requests...</p>
        ) : bookings.length === 0 ? (
          <p className="rounded-2xl bg-white p-8 text-center text-slate-600">No customer bookings yet.</p>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <article key={booking._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{booking.service}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Customer: {booking.customerId?.name || booking.customerName}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {booking.customerId?.phone || booking.customerPhone}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {new Date(booking.bookingDate).toLocaleDateString("en-IN")} at {booking.bookingTime}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{booking.address}</p>
                    {booking.instructions && (
                      <p className="mt-2 text-sm text-slate-500">Notes: {booking.instructions}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold capitalize text-blue-700">
                      {booking.status}
                    </span>
                    <p className="mt-2 font-bold text-slate-900">₹{booking.price}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {booking.status === "pending" && (
                    <>
                      <button
                        disabled={updatingId === booking._id}
                        onClick={() => updateStatus(booking._id, "confirmed")}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                      >
                        Accept
                      </button>
                      <button
                        disabled={updatingId === booking._id}
                        onClick={() => updateStatus(booking._id, "rejected")}
                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {booking.status === "confirmed" && (
                    <button
                      disabled={updatingId === booking._id}
                      onClick={() => updateStatus(booking._id, "completed")}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                      Mark complete
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default ProviderBookings;
