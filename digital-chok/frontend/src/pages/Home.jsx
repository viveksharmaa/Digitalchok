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
  PaintRoller,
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
  Navigation,
  LoaderCircle,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

// Dynamic Service Categories

// ================= SERVICE ICONS =================

const serviceIcons = {
  electrician: Zap,
  plumber: Droplets,
  carpenter: Hammer,
  painter: Paintbrush,
  "ac repair": Wind,
  mechanic: Settings,
  cleaning: BriefcaseBusiness,
  "ro repair": Droplets,
  default: Wrench,
};

function Home() {

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // PROVIDER STATES =================

  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  // OTHER STATES ====================
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [activeCategory, setActiveCategory] =
    useState("All Services");

  const [availability, setAvailability] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [mobileMenu, setMobileMenu] = useState(false);

  // ================= LOCATION STATES =================

  const [location, setLocation] = useState(
    user?.address?.city || ""
  );

  const [gettingLocation, setGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");

  // ================= LIVE CLOCK =================

  const [currentTime, setCurrentTime] = useState(new Date());

  // ================= ADVANCED FILTER STATES =================

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("0");
  const [minExperience, setMinExperience] = useState("0");
  const [verifiedOnly, setVerifiedOnly] = useState(false);


  // ================= DYNAMIC SERVICE CATEGORIES =================

  const categories = useMemo(() => {
    return [
      { name: "All Services", icon: Wrench },

      ...services.map((service) => ({
        name: service.name,
        icon:
          serviceIcons[service.name?.toLowerCase()] ||
          serviceIcons.default,
      })),
    ];
  }, [services]);


  // ================= FETCH PROVIDERS =================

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


  // ================= FETCH ACTIVE SERVICES =================

  const fetchServices = async () => {
    try {
      const response = await axiosInstance.get("/services");

      if (response.data.success) {
        setServices(response.data.services || []);
      } else {
        setServices([]);
      }

    } catch (err) {
      console.error(
        "Services fetching error:",
        err.response?.data || err.message
      );

      setServices([]);
    }
  };


  // ================= INITIAL FETCH =================

  useEffect(() => {
    fetchProviders();
    fetchServices();
  }, []);


  // ================= LIVE CLOCK =================

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);


  // ================= EXACT LOCATION DETECTION =================

  const getCurrentLocation = () => {

    if (!navigator.geolocation) {
      setLocationError(
        "Geolocation is not supported by your browser."
      );
      return;
    }

    setGettingLocation(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(

      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          if (!response.ok) {
            throw new Error("Location lookup failed");
          }

          const data = await response.json();
          const address = data.address || {};

          const detectedLocation =
            address.suburb ||
            address.neighbourhood ||
            address.town ||
            address.city ||
            address.village ||
            address.county ||
            "";

          if (!detectedLocation) {
            throw new Error("Location not found");
          }

          setLocation(detectedLocation);

        } catch (err) {
          console.error("Location error:", err);

          setLocationError(
            "Unable to detect your area. Please enter manually."
          );

        } finally {
          setGettingLocation(false);
        }
      },

      (err) => {
        setGettingLocation(false);

        if (err.code === 1) {
          setLocationError("Please allow location permission.");
        } else if (err.code === 3) {
          setLocationError(
            "Location request timed out. Try again."
          );
        } else {
          setLocationError(
            "Unable to access your current location."
          );
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };


  // ================= SEARCH AND ADVANCED FILTERS =================

  const filteredProviders = useMemo(() => {

    let result = [...providers];

    const search = searchInput.trim().toLowerCase();

    // 1. SEARCH BY NAME, SERVICE AND SKILLS

    if (search) {
      result = result.filter((provider) => {

        const searchableText = [
          provider.name,
          provider.service,
          provider.address,
          provider.description,
          ...(Array.isArray(provider.skills)
            ? provider.skills
            : []),
          provider.experience,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(search);
      });
    }


    // 2. LOCATION FILTER

    const locationSearch = location.trim().toLowerCase();

    if (locationSearch) {
      result = result.filter((provider) => {

        const providerAddress = provider.address || "";

        return (
          typeof providerAddress === "string" &&
          providerAddress.toLowerCase().includes(locationSearch)
        );
      });
    }


    // 3. CATEGORY FILTER

    if (activeCategory !== "All Services") {
      result = result.filter(
        (provider) =>
          provider.service?.toLowerCase() ===
          activeCategory.toLowerCase()
      );
    }


    // 4. AVAILABILITY FILTER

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


    // 5. MINIMUM PRICE FILTER

    if (minPrice !== "") {
      result = result.filter(
        (provider) =>
          Number(provider.price || 0) >= Number(minPrice)
      );
    }


    // 6. MAXIMUM PRICE FILTER

    if (maxPrice !== "") {
      result = result.filter(
        (provider) =>
          Number(provider.price || 0) <= Number(maxPrice)
      );
    }


    // 7. MINIMUM RATING FILTER

    if (Number(minRating) > 0) {
      result = result.filter(
        (provider) =>
          Number(provider.rating || 0) >= Number(minRating)
      );
    }


    // 8. EXPERIENCE FILTER

    if (Number(minExperience) > 0) {
      result = result.filter(
        (provider) =>
          Number(provider.experience || 0) >= Number(minExperience)
      );
    }


    // 9. VERIFIED PROFESSIONAL FILTER

    if (verifiedOnly) {
      result = result.filter(
        (provider) => provider.verified === true
      );
    }


    // 10. SORTING

    if (sortBy === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
    }

    if (sortBy === "price-low") {
      result.sort(
        (a, b) =>
          Number(a.price || 0) -
          Number(b.price || 0)
      );
    }

    if (sortBy === "price-high") {
      result.sort(
        (a, b) =>
          Number(b.price || 0) -
          Number(a.price || 0)
      );
    }

    if (sortBy === "rating") {
      result.sort(
        (a, b) =>
          Number(b.rating || 0) -
          Number(a.rating || 0)
      );
    }

    return result;

  }, [
    providers,
    searchInput,
    location,
    activeCategory,
    availability,
    sortBy,
    minPrice,
    maxPrice,
    minRating,
    minExperience,
    verifiedOnly,
  ]);


  // ================= SEARCH BUTTON =================

  const handleSearch = (e) => {
    e?.preventDefault();

    const professionalsSection = document.getElementById("professionals");

    if (professionalsSection) {
      professionalsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };


  // ================= QUICK SEARCH =================

  const handleQuickSearch = (service) => {
    setSearchInput(service);
    setActiveCategory("All Services");

    setTimeout(() => {
      const professionalsSection = document.getElementById("professionals");

      if (professionalsSection) {
        professionalsSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 100);
  };


  // ================= CLEAR ALL FILTERS =================

  const clearFilters = () => {
    setSearchInput("");
    setLocation("");
    setActiveCategory("All Services");
    setAvailability("all");
    setSortBy("newest");

    setMinPrice("");
    setMaxPrice("");
    setMinRating("0");
    setMinExperience("0");
    setVerifiedOnly(false);

    setLocationError("");

    document
      .getElementById("professionals")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };


  // ================= OPEN PROVIDER PROFILE =================

  const handleProviderClick = (provider) => {

    localStorage.setItem(
      "selectedProvider",
      JSON.stringify(provider)
    );

    navigate("/provider-profile");
  };


  // ================= BOOK PROVIDER =================

  const handleBooking = (provider, e) => {

    e.stopPropagation();

    localStorage.setItem(
      "selectedProvider",
      JSON.stringify(provider)
    );

    navigate("/booking");
  };


  // ================= LOGOUT =================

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
              className="rounded-lg bg-red-500 px-5 py-2.5 font-semibold text-white transition hover:bg-red-300"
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
              className="rounded-lg bg-white px-5 py-2.5 font-semibold text-red-600 transition hover:bg-red-100"
            >
              Logout
            </button>

          </div>
        )}

      </nav>

      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-600 to-indigo-700">

        {/* Background Effects */}
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-400/20 blur-3xl" />

        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">

          <div className="grid items-center gap-12 lg:grid-cols-2">

            {/* LEFT CONTENT */}

            <div>

              {/* Trust Badge */}

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md">

                <CheckCircle size={17} className="text-yellow-300" />

                Trusted Local Service Platform

              </div>

              {/* Heading */}

              <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">

                Smart Solutions for

                <span className="block text-yellow-300">
                  All Your Location-Based Service
                </span>

              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-blue-100 md:text-lg">

                Discover trusted electricians, plumbers, mechanics
                and other professionals for your everyday needs.

              </p>

              {/* Location */}

              <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-white">

                <MapPin size={20} className="text-yellow-300" />

                <span>Your location:</span>

                <span className="font-bold">
                  {location || "All areas"}
                </span>

                <span className="rounded-full bg-green-400/20 px-3 py-1 text-xs text-green-200">
                  Location Based Search
                </span>

              </div>

              {/* ================= SEARCH BOX ================= */}

              <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-3 shadow-2xl sm:p-4">

                <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_1fr_auto]">

                  {/* SERVICE SEARCH */}

                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">

                    <Search
                      size={22}
                      className="shrink-0 text-blue-600"
                    />

                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleSearch();
                        }
                      }}
                      placeholder="Search electrician, plumber, mechanic..."
                      aria-label="Search services or professionals"
                      className="w-full min-w-0 bg-transparent py-4 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    />

                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => setSearchInput("")}
                        className="shrink-0 text-slate-400 transition hover:text-red-500"
                        aria-label="Clear service search"
                      >
                        <X size={18} />
                      </button>
                    )}

                  </div>


                  {/* LOCATION SEARCH */}

                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">

                    <MapPin
                      size={22}
                      className="shrink-0 text-red-500"
                    />

                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleSearch();
                        }
                      }}
                      placeholder="Enter city or locality..."
                      aria-label="Search by location"
                      className="w-full min-w-0 bg-transparent py-4 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    />

                    {location && (
                      <button
                        type="button"
                        onClick={() => setLocation("")}
                        className="shrink-0 text-slate-400 transition hover:text-red-500"
                        aria-label="Clear location"
                      >
                        <X size={18} />
                      </button>
                    )}

                  </div>


                  {/* SEARCH BUTTON */}

                  <button
                    type="button"
                    onClick={handleSearch}
                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-blue-200 transition duration-300 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl active:scale-95"
                  >

                    <Search size={19} />

                    Search Now

                  </button>

                </div>


                {/* CURRENT LOCATION BUTTON */}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">

                  <button
                    type="button"
                    onClick={getCurrentLocation}
                    disabled={gettingLocation}
                    className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                  >

                    {gettingLocation ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Navigation size={17} />
                    )}

                    {gettingLocation
                      ? "Detecting Location..."
                      : "Use My Current Location"}

                  </button>


                  {/* LOCATION ERROR */}

                  {locationError && (
                    <p className="flex items-center gap-1 text-xs font-medium text-red-500">
                      <AlertCircle size={14} />
                      {locationError}
                    </p>
                  )}

                </div>

              </div>

              {/* ================= SEARCH BOX END ================= */}

              {/* QUICK SEARCH */}

              <div className="mt-5 flex flex-wrap items-center gap-2">

                <span className="mr-2 flex items-center gap-2 text-sm font-semibold text-white">
                  <Zap size={17} className="text-yellow-300" />
                  Quick Search:
                </span>

                {(
                  services.filter((service) => service.popular).length > 0
                    ? services.filter((service) => service.popular)
                    : services
                )
                  .slice(0, 5)
                  .map((service) => (

                    <button
                      key={service._id}
                      onClick={() => {
                        setSearchInput(service.name);

                        document
                          .getElementById("professionals")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-medium text-white transition hover:bg-white hover:text-blue-700"
                    >
                      {service.name}
                    </button>

                  ))}

              </div>

            </div>

            {/* RIGHT VISUAL SECTION */}
            <div className="relative hidden lg:block">

              <div className="relative mx-auto flex h-[440px] max-w-md items-center justify-center">

                {/* Background Glow */}
                <div className="absolute h-80 w-80 rounded-full bg-blue-400/20 blur-3xl"></div>

                {/* Main Glass Card */}
                <div className="relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-[35px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-xl">

                  {/* Decorative Circles */}
                  <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full border border-white/10"></div>
                  <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full border border-white/10"></div>

                  {/* Main Icon */}
                  <div className="relative z-10 flex h-64 w-64 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 via-blue-600 to-indigo-700 shadow-[0_20px_60px_rgba(37,99,235,0.4)]">

                    <div className="absolute inset-4 rounded-full border border-white/20"></div>

                    <Wrench
                      size={120}
                      strokeWidth={1.4}
                      className="text-white drop-shadow-lg"
                    />

                  </div>

                  {/* Electrician Card */}
                  <div className="absolute left-5 top-10 animate-bounce rounded-2xl border border-slate-100 bg-white p-4 shadow-xl [animation-duration:4s]">

                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-yellow-100 p-3">
                        <Zap size={25} className="text-yellow-500" />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          Electrician
                        </p>
                        <p className="text-[11px] text-green-600">
                          Available Now
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Plumber Card */}
                  <div className="absolute right-4 top-24 animate-bounce rounded-2xl border border-slate-100 bg-white p-4 shadow-xl [animation-duration:5s]">

                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-blue-100 p-3">
                        <Droplets size={25} className="text-blue-500" />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          Plumber
                        </p>
                        <p className="text-[11px] text-green-600">
                          Verified Expert
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Painter Card */}
                  <div className="absolute bottom-16 left-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">

                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-purple-100 p-3">
                        <PaintRoller size={25} className="text-purple-600" />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          Painter
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Professional Service
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Customer Rating Card */}
                  <div className="absolute bottom-8 right-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">

                    <div className="flex items-center gap-2">
                      <div className="rounded-xl bg-green-100 p-2">
                        <ShieldCheck size={23} className="text-green-600" />
                      </div>

                      <div>
                        <p className="text-lg font-extrabold text-slate-800">
                          4.9/5
                        </p>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={11}
                              fill="#FBBF24"
                              className="text-yellow-400"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Top Badge */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/20 bg-blue-950/80 px-5 py-2 text-xs font-semibold tracking-wide text-white shadow-lg">
                    Trusted Local Professionals
                  </div>

                </div>

              </div>

            </div>



          </div>

          {/* TRUST INDICATORS */}

          <div className="mt-14 grid max-w-3xl grid-cols-3 gap-5 border-t border-white/20 pt-8">

            <div className="text-white">

              <Users size={25} />

              <p className="mt-2 text-2xl font-extrabold">
                {providers.length}+
              </p>

              <p className="text-xs text-blue-100">
                Professionals
              </p>

            </div>

            <div className="text-white">

              <ShieldCheck size={25} />

              <p className="mt-2 text-2xl font-extrabold">
                Trusted
              </p>

              <p className="text-xs text-blue-100">
                Local Services
              </p>

            </div>

            <div className="text-white">

              <Clock size={25} />

              <p className="mt-2 text-2xl font-extrabold">
                Flexible
              </p>

              <p className="text-xs text-blue-100">
                Availability
              </p>

            </div>

          </div>

          {/* LIVE TIME */}

          <div className="mt-8 flex items-center gap-2 text-sm text-blue-100">

            <Clock size={17} />

            {currentTime.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            })}

            <span>IST</span>

          </div>

        </div>

      </section>

      {/* ================= END HERO SECTION ================= */}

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
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          {/* ADVANCED FILTERS */}
          {/* HEADER */}
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
                <SlidersHorizontal size={19} className="text-blue-600" />
                Advanced Filters
              </h2>

              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Refine your search and find the right professional.
              </p>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex w-fit items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 sm:text-sm"
            >
              <RefreshCw size={14} />
              Reset Filters
            </button>

          </div>

          {/* FILTER GRID */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {/* AVAILABILITY */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CheckCircle size={15} className="text-green-600" />
                Availability
              </label>

              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Professionals</option>
                <option value="available">Available Now</option>
                <option value="busy">Currently Busy</option>
              </select>
            </div>

            {/* CATEGORY */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Wrench size={15} className="text-blue-600" />
                Service Category
              </label>

              <select
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {categories.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* MINIMUM PRICE */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <IndianRupee size={15} className="text-green-600" />
                Minimum Price
              </label>

              <input
                type="number"
                min="0"
                placeholder="Min price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* MAXIMUM PRICE */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <IndianRupee size={15} className="text-green-600" />
                Maximum Price
              </label>

              <input
                type="number"
                min="0"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* RATING */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Star size={15} className="text-yellow-500" />
                Customer Rating
              </label>

              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="0">All Ratings</option>
                <option value="3">3+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>

            {/* EXPERIENCE */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <BriefcaseBusiness size={15} className="text-purple-600" />
                Experience
              </label>

              <select
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="0">Any Experience</option>
                <option value="1">1+ Years</option>
                <option value="3">3+ Years</option>
                <option value="5">5+ Years</option>
                <option value="10">10+ Years</option>
              </select>
            </div>

            {/* SORT BY */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <SlidersHorizontal size={15} className="text-blue-600" />
                Sort By
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            {/* VERIFIED PROFESSIONALS */}
            <div className="flex min-h-[72px] items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 transition hover:border-blue-200">

              <input
                type="checkbox"
                id="verifiedOnly"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-4 w-4 shrink-0 cursor-pointer accent-blue-600"
              />

              <label htmlFor="verifiedOnly" className="min-w-0 cursor-pointer">
                <span className="block text-sm font-semibold text-slate-800">
                  Verified Professionals
                </span>

                <span className="text-xs text-slate-500">
                  Only verified providers
                </span>
              </label>

              <ShieldCheck size={22} className="ml-auto shrink-0 text-green-600" />

            </div>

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
      <footer className="mt-12 bg-[#071B45] text-white">

        {/* MAIN FOOTER */}
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">

          {/* BRAND */}
          <div className="lg:col-span-1">
            <a href="/home" className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl shadow-lg">
                🏠
              </div>

              <div>
                <h2 className="text-xl font-extrabold tracking-tight">
                  Digital <span className="text-blue-400">Chok</span>
                </h2>

                <p className="text-[10px] text-slate-300">
                  Local Services Marketplace
                </p>
              </div>
            </a>

            <p className="max-w-xs text-sm leading-6 text-slate-300">
              Connecting you with trusted local professionals for all your
              everyday service needs.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="mb-5 text-base font-bold text-white">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm text-slate-300">
              <li>
                <a href="/home" className="transition hover:text-blue-400">
                  Home
                </a>
              </li>

              <li>
                <a href="/services" className="transition hover:text-blue-400">
                  Services
                </a>
              </li>

              <li>
                <a href="/providers" className="transition hover:text-blue-400">
                  Providers
                </a>
              </li>

              <li>
                <a href="/about" className="transition hover:text-blue-400">
                  About Us
                </a>
              </li>
            </ul>
          </div>

          {/* SUPPORT */}
          <div>
            <h3 className="mb-5 text-base font-bold text-white">
              Support
            </h3>

            <ul className="space-y-3 text-sm text-slate-300">
              <li>
                <a href="/help" className="transition hover:text-blue-400">
                  Help Center
                </a>
              </li>

              <li>
                <a href="/contact" className="transition hover:text-blue-400">
                  Contact Us
                </a>
              </li>

              <li>
                <a href="/terms" className="transition hover:text-blue-400">
                  Terms & Conditions
                </a>
              </li>

              <li>
                <a href="/privacy" className="transition hover:text-blue-400">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* SOCIAL MEDIA */}
          <div>
            <h3 className="mb-5 text-base font-bold text-white">
              Follow Us
            </h3>

            <div className="flex items-center gap-3">

              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-lg font-bold transition hover:-translate-y-1 hover:bg-blue-500"
              >
                f
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 text-lg font-bold transition hover:-translate-y-1"
              >
                ◎
              </a>

              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-sm transition hover:-translate-y-1 hover:bg-red-500"
              >
                ▶
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-600 text-sm font-bold transition hover:-translate-y-1 hover:bg-sky-500"
              >
                in
              </a>

            </div>
          </div>

          {/* NEWSLETTER */}
          <div>
            <h3 className="mb-4 text-base font-bold text-white">
              Subscribe for Updates
            </h3>

            <p className="mb-4 text-sm leading-6 text-slate-300">
              Get the latest services and offers!
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert("Thank you for subscribing!");
                e.target.reset();
              }}
              className="flex overflow-hidden rounded-lg bg-white"
            >
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="min-w-0 flex-1 px-3 py-3 text-xs text-slate-800 outline-none"
              />

              <button
                type="submit"
                className="bg-blue-600 px-4 text-xs font-bold text-white transition hover:bg-blue-700"
              >
                Subscribe
              </button>
            </form>
          </div>

        </div>

        {/* BOTTOM FOOTER */}
        <div className="mx-auto max-w-7xl border-t border-slate-600/50 px-6 py-5">

          <div className="flex flex-col items-center justify-between gap-4 text-center text-xs text-slate-300 md:flex-row">

            {/* COPYRIGHT */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span>
                © 2026 Digital Chok. All rights reserved.
              </span>

              <span className="hidden text-slate-500 md:inline">|</span>

              <span>
                Made with <span className="text-red-500">♥</span> in India
              </span>
            </div>

            {/* LOCATION AND TIME */}
            <div className="flex flex-wrap items-center justify-center gap-5">

              <span className="flex items-center gap-2">
                <MapPin size={15} className="text-white" />
                Bareilly, UP
              </span>

              <span className="flex items-center gap-2">
                <Clock size={15} className="text-white" />
                {currentTime.toLocaleTimeString("en-IN", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </span>

            </div>

          </div>

        </div>

      </footer>
    </div>
  );
}

export default Home;