import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  Home,
  LogOut,
  User,
  LayoutDashboard,
  BriefcaseBusiness,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  // LOGOUT
  const handleLogout = async () => {
    try {
      await logout();
      closeMenu();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // DASHBOARD NAVIGATION
  const handleDashboard = () => {
    closeMenu();

    if (user?.role === "provider") {
      navigate("/provider-dashboard");
    } else {
      navigate("/home");
    }
  };

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Services", href: "#services" },
    { name: "How It Works", href: "#how-it-works" },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-lg">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

        {/* LOGO */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
            <Home size={24} />
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Digital <span className="text-blue-600">Chok</span>
          </h1>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-semibold text-slate-700 transition hover:text-blue-600"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* DESKTOP AUTH BUTTONS */}
        <div className="hidden items-center gap-3 md:flex">

          {isAuthenticated ? (
            <>
              <button
                onClick={handleDashboard}
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-semibold text-slate-700 transition hover:text-blue-600"
              >
                {user?.role === "provider" ? (
                  <BriefcaseBusiness size={18} />
                ) : (
                  <LayoutDashboard size={18} />
                )}

                Dashboard
              </button>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 font-semibold text-red-600 transition hover:bg-red-100"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2.5 font-semibold text-slate-700 transition hover:text-blue-600"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-slate-700 md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 shadow-lg md:hidden">

          <div className="flex flex-col gap-5">

            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={closeMenu}
                className="font-medium text-slate-700 transition hover:text-blue-600"
              >
                {link.name}
              </a>
            ))}

            <div className="border-t border-slate-100 pt-4">

              {isAuthenticated ? (
                <div className="flex flex-col gap-4">

                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <User size={18} className="text-blue-600" />
                    {user?.name || "Welcome"}
                  </div>

                  <button
                    onClick={handleDashboard}
                    className="flex items-center gap-2 font-semibold text-blue-600"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 font-semibold text-red-600"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>

                </div>
              ) : (
                <div className="flex flex-col gap-4">

                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="font-semibold text-slate-700"
                  >
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="w-fit rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white"
                  >
                    Sign Up
                  </Link>

                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;