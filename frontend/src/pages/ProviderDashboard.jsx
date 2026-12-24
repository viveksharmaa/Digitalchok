import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

function ProviderDashboard() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [profile, setProfile] = useState(null);
    const [available, setAvailable] = useState(true);

    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch profile and bookings from MongoDB
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError("");

                const [profileResponse, bookingsResponse] =
                    await Promise.all([
                        axiosInstance.get("/providers/my-profile"),
                        axiosInstance.get("/bookings/provider-bookings")
                    ]);

                const savedProfile = profileResponse.data.provider;

                setProfile(savedProfile);
                setAvailable(savedProfile?.available ?? true);

                setBookings(bookingsResponse.data.bookings || []);

            } catch (error) {
                console.error(
                    "Dashboard error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 404) {
                    setProfile(null);
                } else {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load dashboard."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Booking statistics
    const completed = bookings.filter(
        (booking) => booking.status === "completed"
    ).length;

    const pending = bookings.filter(
        (booking) => booking.status === "pending"
    ).length;

    const confirmed = bookings.filter(
        (booking) => booking.status === "confirmed"
    ).length;

    const earnings = bookings
        .filter((booking) => booking.status === "completed")
        .reduce(
            (total, booking) => total + Number(booking.price || 0),
            0
        );

    const stats = [
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: "📋",
            color: "bg-blue-50 text-blue-600"
        },
        {
            title: "Pending Requests",
            value: pending,
            icon: "⏳",
            color: "bg-orange-50 text-orange-600"
        },
        {
            title: "Confirmed Jobs",
            value: confirmed,
            icon: "🤝",
            color: "bg-indigo-50 text-indigo-600"
        },
        {
            title: "Completed Jobs",
            value: completed,
            icon: "✅",
            color: "bg-green-50 text-green-600"
        },
        {
            title: "Total Earnings",
            value: `₹${earnings}`,
            icon: "💰",
            color: "bg-purple-50 text-purple-600"
        },
        {
            title: "My Reviews",
            value: profile
                ? `${Number(profile.rating || 0).toFixed(1)} / 5 · ${profile.reviews || 0} reviews`
                : "No profile",
            icon: "⭐",
            color: "bg-yellow-50 text-yellow-700"
        }
    ];

    // Update availability
    const updateAvailability = async () => {
        try {
            const updated = !available;

            const response = await axiosInstance.post(
                "/providers/save",
                {
                    ...profile,
                    available: updated
                }
            );

            if (response.data.success) {
                setAvailable(updated);
                setProfile(response.data.provider);

                alert("Availability updated successfully!");
            }

        } catch (error) {
            console.error(
                "Availability error:",
                error.response?.data || error.message
            );

            alert("Unable to update availability.");
        }
    };

    // Preview profile
    const openPreview = () => {
        if (!profile?._id) return;

        localStorage.setItem(
            "selectedProvider",
            JSON.stringify(profile)
        );

        navigate("/provider-profile", {
            state: { providerId: profile._id }
        });
    };

    // Logout
    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    // Format date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // Loading
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>

                    <p className="mt-3 text-gray-500">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    // Error
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-5">
                <div className="bg-white p-8 rounded-2xl text-center">
                    <h2 className="text-xl font-bold text-red-600">
                        Something went wrong
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        {error}
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="mt-5 bg-blue-600 text-white px-5 py-3 rounded-xl"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    // No profile
    if (!profile) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5">
                <div className="bg-white rounded-2xl p-8 text-center max-w-md w-full shadow-sm">

                    <div className="text-6xl">👨‍🔧</div>

                    <h2 className="text-xl font-bold mt-4">
                        Create Your Provider Profile
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                        Complete your professional profile to start receiving bookings.
                    </p>

                    <button
                        onClick={() => navigate("/provider-profile-form")}
                        className="mt-6 w-full bg-blue-600 text-white py-3 rounded-xl font-semibold"
                    >
                        Create Profile →
                    </button>

                    <button
                        onClick={() => navigate("/provider-reviews")}
                        className="bg-white border border-gray-100 rounded-2xl p-5 text-left hover:shadow-md transition"
                    >
                        <span className="text-3xl">⭐</span>

                        <h3 className="font-bold mt-3">
                            My Reviews
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">
                            Read customer feedback
                        </p>
                    </button>

                    <button
                        onClick={handleLogout}
                        className="mt-4 text-sm text-red-500 font-semibold"
                    >
                        Logout
                    </button>

                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-10">

            {/* HEADER */}
            <header className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">

                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            Digital Chok
                        </h1>

                        <p className="text-xs text-gray-500">
                            Provider Dashboard
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="text-sm text-red-500 font-semibold"
                    >
                        Logout
                    </button>

                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7">

                {/* WELCOME */}
                <section className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Welcome, {profile.name} 👋
                        </h2>

                        <p className="text-sm text-gray-500 mt-2">
                            Manage your services and customer bookings.
                        </p>
                    </div>

                    <button
                        onClick={updateAvailability}
                        className={`px-5 py-3 rounded-xl text-sm font-semibold ${
                            available
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-600"
                        }`}
                    >
                        ● {available ? "Available for Work" : "Currently Busy"}
                    </button>

                </section>

                {/* PROFILE CARD */}
                <section className="mt-7 bg-white border border-gray-100 rounded-2xl p-5 sm:p-6">

                    <div className="flex flex-col sm:flex-row sm:items-center gap-5">

                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-blue-50 flex items-center justify-center shrink-0">
                            {profile.image ? (
                                <img
                                    src={profile.image}
                                    alt={profile.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-4xl">👤</span>
                            )}
                        </div>

                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-gray-900">
                                {profile.name}
                            </h3>

                            <p className="text-sm text-blue-600 mt-1">
                                {profile.service}
                            </p>

                            <p className="text-sm text-gray-500 mt-1">
                                {profile.experience || "Experience not added"}
                            </p>

                            <p className="text-sm text-gray-500 mt-1">
                                📍 {profile.address}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">

                            <button
                                onClick={() => navigate("/provider-profile-form")}
                                className="px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-semibold"
                            >
                                Edit Profile
                            </button>

                            <button
                                onClick={openPreview}
                                className="px-4 py-3 bg-blue-50 text-blue-700 rounded-xl text-sm font-semibold"
                            >
                                Preview
                            </button>

                        </div>

                    </div>

                </section>

                {/* STATISTICS */}
                <section className="mt-8">

                    <h2 className="text-lg font-bold text-gray-900">
                        Your Work Overview
                    </h2>

                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-5">

                        {stats.map((stat) => (
                            <div
                                key={stat.title}
                                className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-5"
                            >
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${stat.color}`}>
                                    {stat.icon}
                                </div>

                                <h3 className="text-2xl font-bold text-gray-900 mt-4">
                                    {stat.value}
                                </h3>

                                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                    {stat.title}
                                </p>
                            </div>
                        ))}

                    </div>

                </section>

                {/* QUICK ACTIONS */}
                <section className="mt-9">

                    <h2 className="text-lg font-bold text-gray-900">
                        Manage Your Work
                    </h2>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5">

                        <button
                            onClick={() => navigate("/provider-bookings")}
                            className="bg-white border border-gray-100 rounded-2xl p-5 text-left hover:shadow-md transition"
                        >
                            <span className="text-3xl">📋</span>

                            <h3 className="font-bold mt-3">
                                My Bookings
                            </h3>

                            <p className="text-xs text-gray-500 mt-1">
                                Manage customer requests
                            </p>
                        </button>

                        <button
                            onClick={() => navigate("/provider-profile-form")}
                            className="bg-white border border-gray-100 rounded-2xl p-5 text-left hover:shadow-md transition"
                        >
                            <span className="text-3xl">👤</span>

                            <h3 className="font-bold mt-3">
                                My Profile
                            </h3>

                            <p className="text-xs text-gray-500 mt-1">
                                Update personal details
                            </p>
                        </button>

                        <button
                            onClick={openPreview}
                            className="bg-white border border-gray-100 rounded-2xl p-5 text-left hover:shadow-md transition"
                        >
                            <span className="text-3xl">👁️</span>

                            <h3 className="font-bold mt-3">
                                Public Profile
                            </h3>

                            <p className="text-xs text-gray-500 mt-1">
                                See customer view
                            </p>
                        </button>

                    </div>

                </section>

                {/* RECENT BOOKINGS */}
                <section className="mt-9 bg-white border border-gray-100 rounded-2xl p-5">

                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-900">
                            Recent Bookings
                        </h2>

                        <button
                            onClick={() => navigate("/provider-bookings")}
                            className="text-sm text-blue-600 font-semibold"
                        >
                            View All →
                        </button>
                    </div>

                    {bookings.length > 0 ? (

                        <div className="mt-5 space-y-4">

                            {bookings.slice(0, 5).map((booking) => (

                                <div
                                    key={booking._id}
                                    className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-gray-100 pb-4"
                                >

                                    <div>
                                        <h3 className="font-semibold text-gray-900">
                                            {booking.customerName}
                                        </h3>

                                        <p className="text-sm text-blue-600 mt-1">
                                            {booking.service}
                                        </p>

                                        <p className="text-xs text-gray-500 mt-1">
                                            📅 {formatDate(booking.bookingDate)}
                                            {" · "}
                                            {booking.bookingTime}
                                        </p>

                                        <p className="text-xs text-gray-500 mt-1">
                                            📍 {booking.address}
                                        </p>
                                    </div>

                                    <div className="sm:text-right">

                                        <p className="font-bold text-gray-900">
                                            ₹{booking.price}
                                        </p>

                                        <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                                            booking.status === "pending"
                                                ? "bg-orange-100 text-orange-700"
                                                : booking.status === "confirmed"
                                                ? "bg-blue-100 text-blue-700"
                                                : booking.status === "completed"
                                                ? "bg-green-100 text-green-700"
                                                : "bg-red-100 text-red-700"
                                        }`}>
                                            {booking.status}
                                        </span>

                                    </div>

                                </div>

                            ))}

                        </div>

                    ) : (

                        <div className="text-center py-10">

                            <span className="text-4xl">📅</span>

                            <h3 className="font-semibold text-gray-800 mt-3">
                                No bookings yet
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                Your customer requests will appear here.
                            </p>

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default ProviderDashboard;