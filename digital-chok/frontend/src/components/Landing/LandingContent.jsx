import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowRight,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  CheckCircle,
  Menu,
  X,
  Wrench,
  Zap,
  Hammer,
  Paintbrush,
  Wind,
  Sparkles,
  Car,
  Droplets,
  Home,
  User,
  CalendarCheck,
  BriefcaseBusiness,
  LocateFixed,
  Users,
  Settings,
  Scissors,
} from "lucide-react";

const LandingContent = () => {
  const navigate = useNavigate();

  const [searchService, setSearchService] = useState("");
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  // POPULAR SERVICES
  const services = [
    { name: "Electrician", icon: Zap, color: "bg-yellow-50 text-yellow-600" },
    { name: "Plumber", icon: Wrench, color: "bg-blue-50 text-blue-600" },
    { name: "Carpenter", icon: Hammer, color: "bg-orange-50 text-orange-600" },
    { name: "Painter", icon: Paintbrush, color: "bg-pink-50 text-pink-600" },
    { name: "AC Repair", icon: Wind, color: "bg-cyan-50 text-cyan-600" },
    { name: "Cleaning", icon: Sparkles, color: "bg-green-50 text-green-600" },
    { name: "Mechanic", icon: Car, color: "bg-purple-50 text-purple-600" },
    { name: "RO Repair", icon: Droplets, color: "bg-sky-50 text-sky-600" },
    { name: "Appliance Repair", icon: Settings, color: "bg-indigo-50 text-indigo-600" },
    { name: "Hair Salon", icon: Scissors, color: "bg-rose-50 text-rose-600" },
    { name: "Home Services", icon: Home, color: "bg-amber-50 text-amber-600" },
  ];

  // HOW IT WORKS
  const steps = [
    {
      number: "01",
      title: "Select Your Role",
      description:
        "Choose whether you want to find a professional or provide a service.",
      icon: Users,
    },
    {
      number: "02",
      title: "Choose Service",
      description:
        "Select your required service and find professionals near your location.",
      icon: Search,
    },
    {
      number: "03",
      title: "Book Service",
      description:
        "Select your preferred provider and submit your booking request.",
      icon: CalendarCheck,
    },
    {
      number: "04",
      title: "Service Completed",
      description:
        "Get your work completed and share your experience with us.",
      icon: CheckCircle,
    },
  ];

  // GET CURRENT LOCATION
  const getCurrentLocation = () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location access.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setCoordinates({ latitude, longitude });

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          if (!response.ok) {
            throw new Error("Unable to find your address.");
          }

          const data = await response.json();
          const address = data.display_name || `${latitude}, ${longitude}`;

          setLocation(address);
        } catch (error) {
          setLocation(`${latitude}, ${longitude}`);
          setLocationError(
            "Exact coordinates captured. Address could not be fetched."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === 1) {
          setLocationError(
            "Please allow location permission in your browser."
          );
        } else if (error.code === 2) {
          setLocationError("Your current location is unavailable.");
        } else {
          setLocationError(
            "Location request timed out. Please try again."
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

  // SEARCH PROVIDERS
  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchService.trim()) {
      alert("Please select a service first.");
      return;
    }

    if (!location.trim()) {
      alert("Please enter your location or use current location.");
      return;
    }

    const params = new URLSearchParams();

    params.set("service", searchService.trim());
    params.set("location", location.trim());

    if (coordinates) {
      params.set("lat", coordinates.latitude);
      params.set("lng", coordinates.longitude);
    }

    navigate(`/providers?${params.toString()}`);
  };

  // CLICK ON SERVICE
  const handleServiceClick = (service) => {
    navigate(`/providers?service=${encodeURIComponent(service)}`);
  };

  return (
    <main className="overflow-hidden bg-white text-slate-800">
      {/* HERO SECTION */}
      <section
        id="home"
        className=" relative bg-gradient-to-br from-blue-50 via-white to-sky-100"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24 lg:px-8">

          {/* LEFT CONTENT */}
          <div className="relative z-10">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm">
              <MapPin size={17} />
              Your Trusted Local Service Marketplace
            </div>

            <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-slate-900 drop-shadow-xl md:text-6xl lg:text-7xl">
              Smart Solutions for
              <span className="block text-blue-600 drop-shadow-xl">All Your Location-Based</span>
              <span className="block text-blue-600 drop-shadow-xl">Service</span>
            </h1>

            <div className="mt-7 h-1.5 w-20 rounded-full bg-blue-500" />

            <p className="mt-7 max-w-lg text-lg leading-8 text-slate-600 md:text-xl">
              Trusted local professionals for your home. Fast, easy and reliable.
            </p>

            {/* CTA BUTTONS */}
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Explore Services
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/signup?role=provider"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-6 py-3.5 font-bold text-blue-700 transition hover:bg-blue-50"
              >
                Become a Provider
                <BriefcaseBusiness size={19} />
              </Link>
            </div>

            {/* FEATURE CARDS */}
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { icon: Search, title: "Browse", sub: "Services" },
                { icon: CalendarCheck, title: "Easy", sub: "Booking" },
                { icon: ShieldCheck, title: "Trusted", sub: "Professionals" },
                { icon: MapPin, title: "Exact", sub: "Location" },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white bg-white/90 p-4 text-center shadow-md transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <Icon size={32} className="mx-auto text-blue-600" />

                    <p className="mt-3 font-bold text-slate-900">
                      {item.title}
                    </p>

                    <p className="text-sm text-slate-600">{item.sub}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT SIDE VISUAL */}
          <div className="relative">
            <div className="rounded-[2rem] border border-blue-100 bg-white p-5 shadow-2xl shadow-blue-100 md:p-7">

              {/* PREVIEW NAVBAR */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-2 font-extrabold text-slate-900">
                  <Home className="text-blue-600" />
                  Digital Chok
                </div>

                <div className="hidden items-center gap-5 text-xs font-semibold text-slate-500 sm:flex">
                  <span>Home</span>
                  <span>Services</span>
                  <span>How It Works</span>
                </div>
              </div>

              {/* PREVIEW HERO */}
              <div className="grid items-center gap-5 py-7 sm:grid-cols-2">
                <div>
                  <h2 className="text-2xl font-extrabold leading-tight text-slate-900 md:text-3xl">
                    Professional care for your home,
                    <span className="text-blue-600">
                      {" "}just a click away.
                    </span>
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Find the right professional for your everyday needs.
                  </p>
                </div>

                <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-sky-50 p-5">
                  <div className="relative flex h-40 w-full items-center justify-center">
                    <Home
                      size={115}
                      strokeWidth={1.3}
                      className="text-blue-500"
                    />

                    <Wrench
                      size={35}
                      className="absolute bottom-2 right-4 text-blue-700"
                    />

                    <Sparkles
                      size={25}
                      className="absolute left-5 top-3 text-yellow-500"
                    />
                  </div>
                </div>
              </div>

              {/* MINI SEARCH */}
              <form
                onSubmit={handleSearch}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-3 shadow-sm"
              >
                <div className="grid gap-3 sm:grid-cols-2">

                  <div className="flex items-center gap-3 rounded-xl bg-white px-3 py-3">
                    <Search size={20} className="shrink-0 text-blue-600" />

                    <input
                      type="text"
                      value={searchService}
                      onChange={(e) => setSearchService(e.target.value)}
                      placeholder="What service do you need?"
                      list="service-options"
                      className="w-full min-w-0 bg-transparent text-sm outline-none"
                    />

                    <datalist id="service-options">
                      {services.map((service) => (
                        <option key={service.name} value={service.name} />
                      ))}
                    </datalist>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-3">
                    <MapPin size={20} className="shrink-0 text-blue-600" />

                    <input
                      type="text"
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        setCoordinates(null);
                      }}
                      placeholder="Enter your exact location"
                      className="w-full min-w-0 bg-transparent text-sm outline-none"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={getCurrentLocation}
                  disabled={locationLoading}
                  className="mt-3 flex items-center gap-2 px-2 text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-50"
                >
                  <LocateFixed size={17} />

                  {locationLoading
                    ? "Detecting your location..."
                    : "Use My Current Location"}
                </button>

                {locationError && (
                  <p className="mt-2 px-2 text-xs text-red-500">
                    {locationError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-bold text-white transition hover:bg-blue-700"
                >
                  Search Professionals
                  <ArrowRight size={18} />
                </button>
              </form>

              {/* TRUST POINTS */}
              <div className="mt-5 flex flex-wrap justify-between gap-3 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1">
                  <ShieldCheck size={16} className="text-blue-600" />
                  Trusted Professionals
                </span>

                <span className="flex items-center gap-1">
                  <MapPin size={16} className="text-blue-600" />
                  Location Based
                </span>

                <span className="flex items-center gap-1">
                  <Star size={16} className="text-yellow-500" />
                  Customer Reviews
                </span>
              </div>

              {/* POPULAR SERVICES PREVIEW */}
              <div className="mt-8">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-extrabold text-slate-900">
                    Popular Services
                  </h3>

                  <a
                    href="#services"
                    className="text-sm font-semibold text-blue-600"
                  >
                    View All
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {services.slice(0, 5).map((service) => {
                    const Icon = service.icon;

                    return (
                      <button
                        key={service.name}
                        type="button"
                        onClick={() => handleServiceClick(service.name)}
                        className="rounded-xl border border-slate-100 bg-white p-3 text-center shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
                      >
                        <div
                          className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl ${service.color}`}
                        >
                          <Icon size={23} />
                        </div>

                        <p className="mt-2 text-xs font-bold text-slate-700">
                          {service.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* FLOATING TRUST CARD */}
            <div className="absolute -right-3 top-20 hidden w-44 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl lg:block">
              <ShieldCheck size={27} className="text-blue-600" />

              <h3 className="mt-2 font-bold text-slate-900">
                Trusted Professionals
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Explore detailed provider profiles.
              </p>
            </div>

            {/* FLOATING RATING CARD */}
            <div className="absolute -bottom-7 -left-8 hidden w-48 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl lg:block">
              <div className="flex items-center gap-2">
                <Star
                  className="fill-yellow-400 text-yellow-400"
                  size={22}
                />

                <span className="font-extrabold text-slate-900">
                  Customer Ratings
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Make informed choices with customer feedback.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LOCATION FEATURES */}
      <section className="bg-white py-12">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 md:grid-cols-3 lg:px-8">
          {[
            {
              icon: ShieldCheck,
              title: "Trusted Professionals",
              description:
                "Explore detailed profiles and professional information.",
            },
            {
              icon: MapPin,
              title: "Location-Based Services",
              description:
                "Discover professionals who serve your locality.",
            },
            {
              icon: Star,
              title: "Customer Ratings",
              description:
                "Use customer feedback to make informed decisions.",
            },
          ].map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex items-center gap-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Icon size={29} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* POPULAR SERVICES */}
      <section
        id="services"
        className="scroll-mt-24 bg-slate-50 py-20"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
                Explore Our Services
              </p>

              <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
                Popular Services
              </h2>

              <p className="mt-3 text-slate-500">
                Find the right professional for every home service need.
              </p>
            </div>

            <Link
              to="/services"
              className="inline-flex items-center gap-2 font-bold text-blue-600"
            >
              View All Services
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <button
                  key={service.name}
                  type="button"
                  onClick={() => handleServiceClick(service.name)}
                  className="group rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl"
                >
                  <div
                    className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${service.color} transition group-hover:scale-110`}
                  >
                    <Icon size={31} />
                  </div>

                  <h3 className="mt-5 font-bold text-slate-900">
                    {service.name}
                  </h3>

                  <p className="mt-2 text-xs font-medium text-blue-600">
                    Explore Providers
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="scroll-mt-24 bg-white py-20"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Simple Process
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              How Digital Chok Works
            </h2>

            <p className="mt-4 leading-7 text-slate-500">
              From finding a professional to completing your service,
              everything is simple.
            </p>
          </div>

          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-extrabold text-blue-100">
                      {step.number}
                    </span>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Icon size={28} />
                    </div>
                  </div>

                  <h3 className="mt-7 text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>

                  {index !== 3 && (
                    <ArrowRight className="absolute -right-5 top-1/2 hidden text-blue-300 lg:block" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link
              to="/signup?role=customer"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white hover:bg-blue-700"
            >
              <User size={19} />
              Join as Customer
            </Link>

            <Link
              to="/signup?role=provider"
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-6 py-3.5 font-bold text-blue-600 hover:bg-blue-50"
            >
              <BriefcaseBusiness size={19} />
              Join as Provider
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 lg:px-8">
          <div>
            <h2 className="text-2xl font-extrabold">
              Digital <span className="text-blue-400">Chok</span>
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
              Your trusted platform to discover skilled local
              professionals and connect with service providers
              for your everyday needs.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Quick Links</h3>

            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <Link to="/" className="hover:text-blue-400">
                Home
              </Link>

              <a href="#services" className="hover:text-blue-400">
                Services
              </a>

              <a href="#how-it-works" className="hover:text-blue-400">
                How It Works
              </a>

              <Link to="/login" className="hover:text-blue-400">
                Login
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold">Join Digital Chok</h3>

            <p className="mt-4 text-sm leading-7 text-slate-400">
              Find local professionals or grow your service business
              by joining our platform.
            </p>

            <Link
              to="/signup"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold hover:bg-blue-700"
            >
              Get Started
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-800 py-5 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} Digital Chok. All Rights Reserved.
        </div>
      </footer>
    </main>
  );
};

export default LandingContent;