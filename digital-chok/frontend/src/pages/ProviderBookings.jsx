import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const formatDate = (date) => {
  if (!date) return "Date not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return `₹${amount.toLocaleString("en-IN")}`;
};

const getCustomerName = (booking) =>
  booking.customerId?.name || booking.customerName || "Customer";

const getCustomerPhone = (booking) =>
  booking.customerId?.phone || booking.customerPhone || "Phone unavailable";

const ProviderBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  // FETCH PROVIDER BOOKINGS
  const fetchBookings = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setRefreshing(true);
      }

      setError("");

      const response = await axiosInstance.get(
        "/bookings/provider-bookings"
      );

      setBookings(response.data.bookings || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load booking requests. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // BOOKING STATISTICS
  const statistics = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === "pending").length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      completed: bookings.filter((b) => b.status === "completed").length,
      rejected: bookings.filter((b) => b.status === "rejected").length,
    };
  }, [bookings]);

  // SEARCH + FILTER + SORT
  const filteredBookings = useMemo(() => {
    let result = [...bookings];

    if (activeFilter !== "all") {
      result = result.filter(
        (booking) => booking.status === activeFilter
      );
    }

    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((booking) => {
        const customerName = getCustomerName(booking).toLowerCase();
        const customerPhone = getCustomerPhone(booking).toLowerCase();
        const service = (booking.service || "").toLowerCase();
        const address = (booking.address || "").toLowerCase();

        return (
          customerName.includes(searchValue) ||
          customerPhone.includes(searchValue) ||
          service.includes(searchValue) ||
          address.includes(searchValue)
        );
      });
    }

    result.sort((a, b) => {
      const dateA = new Date(a.bookingDate).getTime() || 0;
      const dateB = new Date(b.bookingDate).getTime() || 0;

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

    return result;
  }, [bookings, activeFilter, search, sortOrder]);

  // UPDATE BOOKING STATUS
  const updateStatus = async (bookingId, status) => {
    const messages = {
      confirmed: "Are you sure you want to accept this booking?",
      rejected: "Are you sure you want to reject this booking?",
      completed: "Mark this booking as completed?",
    };

    if (!window.confirm(messages[status])) {
      return;
    }

    setUpdatingId(bookingId);
    setError("");
    setSuccess("");

    try {
      await axiosInstance.patch(
        `/bookings/${bookingId}/status`,
        { status }
      );

      const successMessages = {
        confirmed: "Booking accepted successfully.",
        rejected: "Booking rejected successfully.",
        completed: "Booking marked as completed.",
      };

      setSuccess(successMessages[status]);

      await fetchBookings();

    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update this booking. Please try again."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // STAT CARD
  const StatCard = ({ title, count, icon, color, filter }) => (
    <button
      onClick={() => setActiveFilter(filter)}
      className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
        activeFilter === filter
          ? "border-blue-400 ring-2 ring-blue-100"
          : "border-slate-100"
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
            {count}
          </h3>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${color}`}>
          {icon}
        </div>
      </div>
    </button>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <Link
              to="/provider-dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              ← Provider Dashboard
            </Link>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Booking Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage customer requests, track bookings and update service status.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={() => fetchBookings(true)}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className={refreshing ? "animate-spin" : ""}>
                ↻
              </span>
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <Link
              to="/provider-reviews"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              ★ My Reviews
            </Link>

          </div>
        </header>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
          >
            <span>✓ {success}</span>

            <button
              onClick={() => setSuccess("")}
              className="text-lg"
              aria-label="Close success message"
            >
              ×
            </button>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
          >
            <span>{error}</span>

            <button
              onClick={() => setError("")}
              className="text-lg"
              aria-label="Close error message"
            >
              ×
            </button>
          </div>
        )}

        {/* STATISTICS */}
        {!loading && (
          <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">

            <StatCard
              title="Total Bookings"
              count={statistics.total}
              icon="📋"
              color="bg-slate-100"
              filter="all"
            />

            <StatCard
              title="Pending"
              count={statistics.pending}
              icon="⏳"
              color="bg-amber-50"
              filter="pending"
            />

            <StatCard
              title="Confirmed"
              count={statistics.confirmed}
              icon="✓"
              color="bg-blue-50"
              filter="confirmed"
            />

            <StatCard
              title="Completed"
              count={statistics.completed}
              icon="🏆"
              color="bg-green-50"
              filter="completed"
            />

            <StatCard
              title="Rejected"
              count={statistics.rejected}
              icon="✕"
              color="bg-red-50"
              filter="rejected"
            />

          </section>
        )}

        {/* SEARCH AND FILTER */}
        {!loading && (
          <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

              {/* SEARCH */}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Search Bookings
                </label>

                <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-slate-50 px-4 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
                  <span className="text-lg text-slate-400">
                    🔍
                  </span>

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search customer, phone, service or address..."
                    className="h-full w-full bg-transparent px-3 text-sm text-slate-700 outline-none"
                  />

                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              {/* SORT */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Sort Bookings
                </label>

                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

            </div>

            {/* FILTER BUTTONS */}
            <div className="mt-5 flex flex-wrap gap-2">

              {[
                ["all", "All Bookings"],
                ["pending", "Pending"],
                ["confirmed", "Confirmed"],
                ["completed", "Completed"],
                ["rejected", "Rejected"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setActiveFilter(value)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    activeFilter === value
                      ? "bg-blue-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {label}
                </button>
              ))}

            </div>

          </section>
        )}

        {/* BOOKING LIST */}
        <section>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {activeFilter === "all"
                ? "All Customer Requests"
                : `${activeFilter.charAt(0).toUpperCase()}${activeFilter.slice(1)} Bookings`}
            </h2>

            {!loading && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                {filteredBookings.length} Results
              </span>
            )}
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6"
                >
                  <div className="h-5 w-40 rounded bg-slate-200" />
                  <div className="mt-4 h-4 w-64 rounded bg-slate-100" />
                  <div className="mt-3 h-4 w-48 rounded bg-slate-100" />
                  <div className="mt-5 h-9 w-28 rounded bg-slate-100" />
                </div>
              ))}
            </div>

          ) : filteredBookings.length === 0 ? (

            /* EMPTY STATE */
            <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-4xl">
                📋
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                {search
                  ? "No matching bookings found"
                  : activeFilter === "all"
                    ? "No bookings yet"
                    : `No ${activeFilter} bookings`}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {search
                  ? "Try another customer name, phone number or service."
                  : "When customers book your services, their requests will appear here."}
              </p>

              {(search || activeFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("all");
                  }}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Show All Bookings
                </button>
              )}

            </div>

          ) : (

            /* BOOKING CARDS */
            <div className="space-y-5">

              {filteredBookings.map((booking) => {

                const isUpdating = updatingId === booking._id;

                return (
                  <article
                    key={booking._id}
                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                  >

                    {/* CARD HEADER */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                          🔧
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-900">
                            {booking.service || "Service Booking"}
                          </h3>

                          <p className="mt-1 text-xs text-slate-400">
                            Booking ID: {booking._id}
                          </p>
                        </div>

                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-block rounded-full border px-3 py-1 text-xs font-bold capitalize ${
                            statusStyles[booking.status] ||
                            "border-slate-200 bg-slate-50 text-slate-600"
                          }`}
                        >
                          {booking.status || "Unknown"}
                        </span>

                        <p className="mt-2 text-lg font-extrabold text-slate-900">
                          {formatPrice(booking.price)}
                        </p>
                      </div>

                    </div>

                    {/* CARD BODY */}
                    <div className="grid grid-cols-1 gap-6 px-5 py-5 sm:px-6 md:grid-cols-2">

                      {/* CUSTOMER DETAILS */}
                      <div>
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                          Customer Information
                        </h4>

                        <div className="space-y-4">

                          <div className="flex items-start gap-3">
                            <span className="text-lg">👤</span>
                            <div>
                              <p className="text-xs text-slate-400">
                                Customer Name
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {getCustomerName(booking)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <span className="text-lg">📞</span>
                            <div>
                              <p className="text-xs text-slate-400">
                                Phone Number
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {getCustomerPhone(booking)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <span className="text-lg">📍</span>
                            <div>
                              <p className="text-xs text-slate-400">
                                Service Address
                              </p>
                              <p className="mt-1 text-sm font-semibold leading-6 text-slate-800">
                                {booking.address || "Address not provided"}
                              </p>
                            </div>
                          </div>

                        </div>
                      </div>

                      {/* APPOINTMENT DETAILS */}
                      <div>
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                          Appointment Details
                        </h4>

                        <div className="space-y-4">

                          <div className="flex items-start gap-3">
                            <span className="text-lg">📅</span>
                            <div>
                              <p className="text-xs text-slate-400">
                                Booking Date
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {formatDate(booking.bookingDate)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <span className="text-lg">🕒</span>
                            <div>
                              <p className="text-xs text-slate-400">
                                Booking Time
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-800">
                                {booking.bookingTime || "Time not provided"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <span className="text-lg">📝</span>
                            <div>
                              <p className="text-xs text-slate-400">
                                Customer Instructions
                              </p>
                              <p className="mt-1 text-sm leading-6 text-slate-700">
                                {booking.instructions || "No additional instructions"}
                              </p>
                            </div>
                          </div>

                        </div>
                      </div>

                    </div>

                    {/* CARD FOOTER / ACTIONS */}
                    <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">

                      <p className="text-xs text-slate-500">
                        Manage this customer's booking request.
                      </p>

                      <div className="flex flex-wrap gap-2">

                        {booking.status === "pending" && (
                          <>
                            <button
                              disabled={isUpdating}
                              onClick={() =>
                                updateStatus(booking._id, "confirmed")
                              }
                              className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isUpdating ? "Updating..." : "✓ Accept Booking"}
                            </button>

                            <button
                              disabled={isUpdating}
                              onClick={() =>
                                updateStatus(booking._id, "rejected")
                              }
                              className="rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              ✕ Reject
                            </button>
                          </>
                        )}

                        {booking.status === "confirmed" && (
                          <button
                            disabled={isUpdating}
                            onClick={() =>
                              updateStatus(booking._id, "completed")
                            }
                            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isUpdating
                              ? "Updating..."
                              : "✓ Mark as Completed"}
                          </button>
                        )}

                        {booking.status === "completed" && (
                          <span className="rounded-xl bg-green-50 px-4 py-2.5 text-sm font-bold text-green-700">
                            ✓ Service Completed
                          </span>
                        )}

                        {booking.status === "rejected" && (
                          <span className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700">
                            ✕ Booking Rejected
                          </span>
                        )}

                      </div>

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>

        {/* BOTTOM INFORMATION */}
        {!loading && bookings.length > 0 && (
          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-5">

            <div className="flex items-start gap-3">
              <span className="text-2xl">💡</span>

              <div>
                <h3 className="font-bold text-slate-900">
                  Booking Management Tip
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Accept pending requests to confirm appointments. After
                  completing the service, mark the booking as completed
                  to keep your booking records updated.
                </p>
              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
};

export default ProviderBookings;