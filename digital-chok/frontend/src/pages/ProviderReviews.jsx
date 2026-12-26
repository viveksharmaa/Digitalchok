import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  Search,
  RefreshCw,
  MessageSquare,
  TrendingUp,
  Award,
  Filter,
  CalendarDays,
  X,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";

const ProviderReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // FETCH REVIEWS
  const fetchReviews = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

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
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // REVIEW STATISTICS
  const stats = useMemo(() => {
    const total = reviews.length;

    const average = total
      ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / total
      : 0;

    const fiveStar = reviews.filter(
      (review) => Number(review.rating) === 5
    ).length;

    return {
      total,
      average: average.toFixed(1),
      fiveStar,
    };
  }, [reviews]);

  // RATING DISTRIBUTION
  const ratingDistribution = useMemo(() => {
    return [5, 4, 3, 2, 1].map((rating) => {
      const count = reviews.filter(
        (review) => Number(review.rating) === rating
      ).length;

      return {
        rating,
        count,
        percentage: reviews.length
          ? (count / reviews.length) * 100
          : 0,
      };
    });
  }, [reviews]);

  // SEARCH, FILTER AND SORT
  const filteredReviews = useMemo(() => {
    let result = [...reviews];

    if (searchInput.trim()) {
      const search = searchInput.toLowerCase().trim();

      result = result.filter((review) => {
        const customerName = review.customerId?.name || "Customer";
        const comment = review.comment || "";

        return (
          customerName.toLowerCase().includes(search) ||
          comment.toLowerCase().includes(search)
        );
      });
    }

    if (ratingFilter !== "all") {
      result = result.filter(
        (review) => Number(review.rating) === Number(ratingFilter)
      );
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime() || 0;
      const dateB = new Date(b.createdAt).getTime() || 0;

      switch (sortBy) {
        case "oldest":
          return dateA - dateB;

        case "highest":
          return Number(b.rating) - Number(a.rating);

        case "lowest":
          return Number(a.rating) - Number(b.rating);

        default:
          return dateB - dateA;
      }
    });

    return result;
  }, [reviews, searchInput, ratingFilter, sortBy]);

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearchInput("");
    setRatingFilter("all");
    setSortBy("newest");
  };

  const hasActiveFilters =
    searchInput.trim() !== "" || ratingFilter !== "all";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <section className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <Link
              to="/provider-dashboard"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
            >
              <ArrowLeft size={17} />
              Provider Dashboard
            </Link>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
              My Reviews
            </h1>

            <p className="mt-2 text-sm text-slate-500 md:text-base">
              Track customer feedback and improve your service quality.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchReviews(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Reviews"}
          </button>

        </div>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={() => fetchReviews()}
              className="font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {loading ? (

          /* LOADING */
          <div className="space-y-5">

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-2xl bg-white shadow-sm"
                />
              ))}
            </div>

            <div className="h-64 animate-pulse rounded-2xl bg-white shadow-sm" />

          </div>

        ) : (

          <>

            {/* STATISTICS */}
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

              {/* TOTAL REVIEWS */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Total Reviews
                    </p>

                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {stats.total}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <MessageSquare size={25} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Customer feedback received
                </p>

              </div>

              {/* AVERAGE RATING */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Average Rating
                    </p>

                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {stats.average}
                      <span className="ml-1 text-base text-slate-400">
                        / 5
                      </span>
                    </h2>
                  </div>

                  <div className="rounded-xl bg-amber-50 p-3 text-amber-500">
                    <Star size={25} fill="currentColor" />
                  </div>
                </div>

                <p className="mt-3 flex items-center gap-1 text-xs text-slate-400">
                  <TrendingUp size={14} />
                  Average customer satisfaction
                </p>

              </div>

              {/* FIVE STAR */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      5-Star Reviews
                    </p>

                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                      {stats.fiveStar}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-green-50 p-3 text-green-600">
                    <Award size={25} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Excellent customer feedback
                </p>

              </div>

            </div>

            {/* RATING OVERVIEW */}
            <div className="mb-8 grid grid-cols-1 gap-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:grid-cols-2 md:p-8">

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Rating Overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Understand how customers rate your services.
                </p>

                <div className="mt-6 flex items-center gap-4">

                  <h3 className="text-5xl font-extrabold text-slate-900">
                    {stats.average}
                  </h3>

                  <div>
                    <div className="flex gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={19}
                          fill={
                            star <= Math.round(Number(stats.average))
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </div>

                    <p className="mt-1 text-xs text-slate-400">
                      Based on {stats.total} reviews
                    </p>
                  </div>

                </div>
              </div>

              {/* RATING BARS */}
              <div className="space-y-3">

                {ratingDistribution.map((item) => (

                  <div
                    key={item.rating}
                    className="flex items-center gap-3"
                  >

                    <span className="w-8 text-sm font-semibold text-slate-600">
                      {item.rating}
                      <Star
                        size={12}
                        fill="currentColor"
                        className="ml-1 inline text-amber-400"
                      />
                    </span>

                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">

                      <div
                        className="h-full rounded-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${item.percentage}%` }}
                      />

                    </div>

                    <span className="w-8 text-right text-xs font-semibold text-slate-500">
                      {item.count}
                    </span>

                  </div>

                ))}

              </div>

            </div>

            {/* SEARCH AND FILTERS */}
            <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

              <div className="mb-5 flex items-center gap-2">
                <Filter size={19} className="text-blue-600" />

                <h2 className="font-bold text-slate-900">
                  Search & Filter Reviews
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                {/* SEARCH */}
                <div className="relative">

                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search customer or comment..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                </div>

                {/* RATING FILTER */}
                <select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="all">All Ratings</option>
                  <option value="5">5 Star Reviews</option>
                  <option value="4">4 Star Reviews</option>
                  <option value="3">3 Star Reviews</option>
                  <option value="2">2 Star Reviews</option>
                  <option value="1">1 Star Reviews</option>
                </select>

                {/* SORT */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </select>

              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-red-500 hover:text-red-700"
                >
                  <X size={15} />
                  Clear Filters
                </button>
              )}

            </div>

            {/* REVIEW LIST HEADER */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-xl font-bold text-slate-900">
                Customer Feedback
              </h2>

              <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
                {filteredReviews.length} Reviews Found
              </span>

            </div>

            {/* EMPTY STATE */}
            {filteredReviews.length === 0 ? (

              <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <MessageSquare size={30} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  {reviews.length === 0
                    ? "No Customer Reviews Yet"
                    : "No Matching Reviews Found"}
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                  {reviews.length === 0
                    ? "Once customers complete their bookings and submit feedback, their reviews will appear here."
                    : "Try changing your search keyword or rating filter."}
                </p>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                  >
                    Clear Filters
                  </button>
                )}

              </div>

            ) : (

              /* REVIEWS */
              <div className="space-y-4">

                {filteredReviews.map((review) => (

                  <article
                    key={review._id}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-blue-100 hover:shadow-md sm:p-6"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-extrabold text-blue-700">
                          {(review.customerId?.name || "C")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-900">
                            {review.customerId?.name || "Customer"}
                          </h3>

                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                            <CalendarDays size={13} />
                            {formatDate(review.createdAt)}
                          </p>
                        </div>

                      </div>

                      {/* RATING */}
                      <div className="rounded-xl bg-amber-50 px-3 py-2">

                        <div className="flex items-center gap-1">

                          <span className="font-extrabold text-amber-700">
                            {Number(review.rating) || 0}.0
                          </span>

                          <Star
                            size={16}
                            fill="currentColor"
                            className="text-amber-500"
                          />

                        </div>

                        <div className="mt-1 flex gap-0.5 text-amber-400">

                          {[1, 2, 3, 4, 5].map((star) => (

                            <Star
                              key={star}
                              size={12}
                              fill={
                                star <= Number(review.rating)
                                  ? "currentColor"
                                  : "none"
                              }
                            />

                          ))}

                        </div>

                      </div>

                    </div>

                    {/* COMMENT */}
                    <div className="mt-5 border-t border-slate-100 pt-4">

                      <p className="text-sm leading-7 text-slate-600">
                        {review.comment || "No written comment provided by the customer."}
                      </p>

                    </div>

                  </article>

                ))}

              </div>

            )}

          </>

        )}

      </section>

    </main>
  );
};

export default ProviderReviews;