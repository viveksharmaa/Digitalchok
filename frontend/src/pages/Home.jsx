import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  MapPin,
  User,
  Menu,
  X,
  Wrench,
  Zap,
  Hammer,
  Paintbrush,
  Wind,
  Droplets,
  Settings,
  Star,
  SlidersHorizontal,
  ArrowRight,
  RefreshCw,
  Clock,
  ShieldCheck,
  IndianRupee,
  Users,
  CheckCircle,
  AlertCircle,
  BriefcaseBusiness,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const categories = [
  { name: "All Services", icon: Wrench },
  { name: "Electrician", icon: Zap },
  { name: "Plumber", icon: Droplets },
  { name: "Carpenter", icon: Hammer },
  { name: "Painter", icon: Paintbrush },
  { name: "AC Repair", icon: Wind },
  { name: "Mechanic", icon: Settings },
  { name: "Cleaning", icon: BriefcaseBusiness },
  { name: "RO Repair", icon: Droplets },
];

function Home() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Services");
  const [availability, setAvailability] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [mobileMenu, setMobileMenu] = useState(false);

  const [location, setLocation] = useState(
    user?.address?.city || ""
  );

  // FETCH PROVIDERS FROM MONGODB
  const fetchProviders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/providers");

      if (response.data.success) {
        setProviders(response.data.providers || []);
      } else {
        setProviders([]);
      }

    } catch (err) {
      console.error(
        "Provider fetching error:",
        err.response?.data || err.message
      );

      setError("Unable to load professionals. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => fetchProviders());
  }, []);

  // SEARCH AND FILTER
  const filteredProviders = useMemo(() => {
    let result = [...providers];

    const search = searchInput.trim().toLowerCase();

    if (search) {
      result = result.filter((provider) => {
        const searchableText = [
          provider.name,
          provider.service,
          provider.address,
          provider.description,
          ...(provider.skills || []),
          provider.experience,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(search);
      });
    }

    const locationSearch = location.trim().toLowerCase();

    if (locationSearch) {
      result = result.filter((provider) =>
        typeof provider.address === "string" &&
        provider.address.toLowerCase().includes(locationSearch)
      );
    }

    if (activeCategory !== "All Services") {
      result = result.filter(
        (provider) =>
          provider.service?.toLowerCase() ===
          activeCategory.toLowerCase()
      );
    }

    if (availability === "available") {
      result = result.filter(
        (provider) => provider.available === true
      );
    }

    if (availability === "busy") {
      result = result.filter(
        (provider) => provider.available === false
      );
    }

    if (sortBy === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
    }

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    }

    if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    }

    if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [
    providers,
    searchInput,
    location,
    activeCategory,
    availability,
    sortBy,
  ]);

  // OPEN PROVIDER PROFILE
  const handleProviderClick = (provider) => {
    localStorage.setItem(
      "selectedProvider",
      JSON.stringify(provider)
    );

    navigate("/provider-profile");
  };

  // BOOK PROVIDER
  const handleBooking = (provider, e) => {
    e.stopPropagation();

    localStorage.setItem(
      "selectedProvider",
      JSON.stringify(provider)
    );

    navigate("/booking");
  };

  // LOGOUT
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">

          {/* LOGO */}
          <div
            className="flex cursor-pointer items-center gap-2"
            onClick={() => navigate("/home")}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Wrench size={24} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Digital <span className="text-blue-600">Chok</span>
              </h1>

              <p className="text-xs text-slate-500">
                Local Services Marketplace
              </p>
            </div>
          </div>

          {/* DESKTOP NAV */}
          <div className="hidden items-center gap-7 md:flex">

            <button
              onClick={() => navigate("/home")}
              className="font-semibold text-blue-600"
            >
              Home
            </button>

            <button
              onClick={() => navigate("/services")}
              className="text-slate-600 hover:text-blue-600"
            >
              Services
            </button>

            <button
              onClick={() => navigate("/providers")}
              className="text-slate-600 hover:text-blue-600"
            >
              Professionals
            </button>

            <button
              onClick={() => navigate("/bookings")}
              className="text-slate-600 hover:text-blue-600"
            >
              My Bookings
            </button>

            <button
              onClick={() => navigate("/profile")}
              className="flex items-center gap-2 rounded-full border px-4 py-2 hover:bg-slate-50"
            >
              <User size={17} />
              My Profile
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
            >
              Logout
            </button>

          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>

        </div>

        {/* MOBILE MENU */}
        {mobileMenu && (
          <div className="border-t bg-white p-4 md:hidden">

            <button
              onClick={() => navigate("/home")}
              className="block w-full py-3 text-left"
            >
              Home
            </button>

            <button
              onClick={() => navigate("/services")}
              className="block w-full py-3 text-left"
            >
              Services
            </button>

            <button
              onClick={() => navigate("/providers")}
              className="block w-full py-3 text-left"
            >
              Professionals
            </button>

            <button
              onClick={() => navigate("/bookings")}
              className="block w-full py-3 text-left"
            >
              My Bookings
            </button>

            <button
              onClick={() => navigate("/profile")}
              className="block w-full py-3 text-left"
            >
              My Profile
            </button>

            <button
              onClick={handleLogout}
              className="mt-2 w-full rounded-lg bg-blue-600 py-3 text-white"
            >
              Logout
            </button>

          </div>
        )}

      </nav>

      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700">

        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">

          <div className="max-w-3xl">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm text-white">
              <CheckCircle size={16} />
              Trusted Local Service Platform
            </div>

            <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">
              Find the Right
              <span className="block text-yellow-300">
                Professional Near You
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-blue-100 md:text-lg">
              Discover trusted electricians, plumbers, mechanics
              and other professionals for your everyday needs.
            </p>

            {/* LOCATION */}
            <div className="mt-8 flex items-center gap-2 text-sm text-white">
              <MapPin size={19} />

              <span>Your location:</span>

              <span className="font-bold">{location || "All areas"}</span>

            </div>

            {/* SEARCH BOX */}
            <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row">

              <div className="flex flex-1 items-center gap-3 px-3">

                <Search className="text-blue-600" size={23} />

                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search electrician, plumber, name..."
                  className="w-full bg-transparent py-3 text-sm text-slate-800 outline-none"
                />

              </div>

              <div className="flex flex-1 items-center gap-3 border-t border-slate-100 px-3 sm:border-l sm:border-t-0">
                <MapPin className="text-blue-600" size={21} />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City or locality"
                  aria-label="Search by location"
                  className="w-full bg-transparent py-3 text-sm text-slate-800 outline-none"
                />
              </div>

              <button
                onClick={() =>
                  document.getElementById("professionals")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
                className="rounded-xl bg-blue-600 px-8 py-4 font-bold text-white hover:bg-blue-700"
              >
                Search Professionals
              </button>

            </div>

          </div>

          {/* TRUST INDICATORS */}
          <div className="mt-12 grid max-w-2xl grid-cols-3 gap-5">

            <div className="text-white">
              <Users size={24} />
              <p className="mt-2 text-2xl font-bold">
                {providers.length}+
              </p>
              <p className="text-xs text-blue-100">
                Professionals
              </p>
            </div>

            <div className="text-white">
              <ShieldCheck size={24} />
              <p className="mt-2 text-2xl font-bold">
                Trusted
              </p>
              <p className="text-xs text-blue-100">
                Local Services
              </p>
            </div>

            <div className="text-white">
              <Clock size={24} />
              <p className="mt-2 text-2xl font-bold">
                Flexible
              </p>
              <p className="text-xs text-blue-100">
                Availability
              </p>
            </div>

          </div>

        </div>

      </section>

      {/* CATEGORY SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">

        <div className="mb-7 flex items-center justify-between">

          <div>
            <p className="text-sm font-semibold text-blue-600">
              EXPLORE SERVICES
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 md:text-3xl">
              What Service Do You Need?
            </h2>
          </div>

          <button
            onClick={() => navigate("/services")}
            className="hidden items-center gap-2 font-semibold text-blue-600 sm:flex"
          >
            View All <ArrowRight size={18} />
          </button>

        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">

          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                key={category.name}
                onClick={() => {
                  setActiveCategory(category.name);
                  document.getElementById("professionals")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className={`rounded-2xl border p-4 text-center transition hover:-translate-y-1 hover:shadow-lg ${activeCategory === category.name
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 bg-white"
                  }`}
              >

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <Icon size={23} />
                </div>

                <p className="mt-3 text-xs font-bold text-slate-700">
                  {category.name}
                </p>

              </button>
            );
          })}

        </div>

      </section>

      {/* PROVIDERS SECTION */}
      <section
        id="professionals"
        className="mx-auto max-w-7xl px-4 py-12 lg:px-8"
      >

        {/* SECTION HEADING */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">

          <div>
            <p className="text-sm font-semibold text-blue-600">
              DISCOVER PROFESSIONALS
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 md:text-3xl">
              Available Professionals
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Find the right professional for your needs.
            </p>
          </div>

          <button
            onClick={fetchProviders}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* FILTERS */}
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">

          {/* AVAILABILITY */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700">
              <SlidersHorizontal size={16} />
              Availability
            </label>

            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 outline-none focus:border-blue-500"
            >
              <option value="all">All Professionals</option>
              <option value="available">Available Now</option>
              <option value="busy">Currently Busy</option>
            </select>
          </div>

          {/* CATEGORY */}
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Service Category
            </label>

            <select
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 outline-none focus:border-blue-500"
            >
              {categories.map((category) => (
                <option
                  key={category.name}
                  value={category.name}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* SORT */}
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Sort By
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 outline-none focus:border-blue-500"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

        </div>

        {/* RESULT COUNT */}
        <div className="mb-5 flex items-center justify-between">

          <p className="text-sm text-slate-600">
            Showing{" "}
            <span className="font-bold text-slate-900">
              {filteredProviders.length}
            </span>{" "}
            professionals
          </p>

          {(searchInput || location || activeCategory !== "All Services") && (
            <button
              onClick={() => {
                setSearchInput("");
                setLocation("");
                setActiveCategory("All Services");
                setAvailability("all");
              }}
              className="text-sm font-semibold text-blue-600"
            >
              Clear Filters
            </button>
          )}

        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

            <div className="flex items-center gap-2">
              <AlertCircle size={20} />
              <p className="text-sm">{error}</p>
            </div>

            <button
              onClick={fetchProviders}
              className="font-bold underline"
            >
              Retry
            </button>

          </div>
        )}

        {/* LOADING */}
        {loading ? (

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border bg-white p-5"
              >
                <div className="h-48 rounded-xl bg-slate-200" />
                <div className="mt-5 h-5 w-2/3 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-1/2 rounded bg-slate-200" />
                <div className="mt-6 h-10 rounded bg-slate-200" />
              </div>
            ))}

          </div>

        ) : filteredProviders.length === 0 ? (

          /* NO RESULTS */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <Search size={30} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No matching provider found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              We couldn't find a professional matching your search.
              Try another name, service or location.
            </p>

            <button
              onClick={() => {
                setSearchInput("");
                setLocation("");
                setActiveCategory("All Services");
                setAvailability("all");
              }}
              className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700"
            >
              View All Professionals
            </button>

          </div>

        ) : (

          /* PROVIDER CARDS */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {filteredProviders.map((provider) => (

              <div
                key={provider._id}
                onClick={() => handleProviderClick(provider)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >

                {/* IMAGE */}
                <div className="relative h-56 overflow-hidden bg-slate-100">

                  {provider.image ? (

                    <img
                      src={provider.image}
                      alt={provider.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                  ) : (

                    <div className="flex h-full items-center justify-center text-slate-400">
                      <User size={65} />
                    </div>

                  )}

                  {/* AVAILABILITY */}
                  <div
                    className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${provider.available
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                      }`}
                  >
                    {provider.available ? "Available Now" : "Currently Busy"}
                  </div>

                  {/* VERIFIED */}
                  {provider.verified && (
                    <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-blue-600">
                      <ShieldCheck size={15} />
                      Verified
                    </div>
                  )}

                </div>

                {/* DETAILS */}
                <div className="p-5">

                  <div className="flex items-start justify-between gap-3">

                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {provider.name}
                      </h3>

                      <p className="mt-1 text-sm font-semibold text-blue-600">
                        {provider.service}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 rounded-lg bg-yellow-50 px-2 py-1 text-sm font-bold text-yellow-700">
                      <Star size={15} fill="currentColor" />
                      {Number(provider.rating || 0).toFixed(1)}
                    </div>

                  </div>

                  <div className="mt-4 space-y-3 text-sm text-slate-500">

                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-blue-600" />
                      <span>{provider.address || "Location not provided"}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <BriefcaseBusiness size={16} className="text-blue-600" />
                      <span>
                        {provider.experience || "Beginner"} years experience
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Star size={16} className="text-yellow-500" />
                      <span>{provider.reviews || 0} customer reviews</span>
                    </div>

                  </div>

                  {/* SKILLS */}
                  {provider.skills?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">

                      {provider.skills.slice(0, 3).map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                        >
                          {skill}
                        </span>
                      ))}

                    </div>
                  )}

                  {/* PRICE AND BUTTON */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                    <div>
                      <p className="text-xs text-slate-400">
                        Starting Price
                      </p>

                      <p className="flex items-center text-xl font-extrabold text-slate-900">
                        <IndianRupee size={18} />
                        {provider.price}
                      </p>
                    </div>

                    <button
                      onClick={(event) => handleBooking(provider, event)}
                      className="bg-blue-600 text-white px-5 py-3 rounded-xl"
                    >
                      Book Now
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

      {/* CTA SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">

        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-600 p-8 md:p-12">

          <div className="flex flex-col items-center justify-between gap-8 md:flex-row">

            <div className="max-w-xl text-white">

              <p className="font-semibold text-blue-200">
                NEED PROFESSIONAL HELP?
              </p>

              <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                Quality Service,
                <br />
                Right at Your Doorstep.
              </h2>

              <p className="mt-4 text-sm leading-7 text-blue-100">
                Find the right local professional and book your
                service easily through Digital Chok.
              </p>

            </div>

            <button
              onClick={() => navigate("/providers")}
              className="flex shrink-0 items-center gap-3 rounded-xl bg-white px-7 py-4 font-extrabold text-blue-700 hover:bg-blue-50"
            >
              Explore Professionals
              <ArrowRight size={20} />
            </button>

          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center md:flex-row md:px-8">

          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Digital <span className="text-blue-600">Chok</span>
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your trusted local service marketplace.
            </p>
          </div>

          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} Digital Chok. All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  );
}

export default Home;