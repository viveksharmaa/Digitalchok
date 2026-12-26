import { Navigate, Route, Routes } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Location from "./pages/Location";
import Home from "./pages/Home";
import Services from "./pages/Services";
import ProviderList from "./pages/ProviderList";
import ProviderProfile from "./pages/ProviderProfile";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import ProviderProfileForm from "./pages/ProviderProfileForm";
import ProviderDashboard from "./pages/ProviderDashboard";
import ProviderBookings from "./pages/ProviderBookings";
import ProviderReviews from "./pages/ProviderReviews";
import Profile from "./pages/Profile";
import AdminServices from "./pages/AdminServices";

import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

const RoleHome = () => {
  const { user, checkingAuth } = useAuth();

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm font-medium text-slate-600">
          Restoring your session...
        </p>
      </div>
    );
  }

  if (!user) return <LandingPage />;

  if (user.role === "admin") {
    return <Navigate to="/admin/services" replace />;
  }

  if (user.role === "provider") {
    return <Navigate to="/provider-dashboard" replace />;
  }

  return <Navigate to="/home" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/location" element={<Location />} />

      {/* CUSTOMER ROUTES */}
      <Route element={<ProtectedRoute roles={["customer"]} />}>
        <Route path="/home" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/providers" element={<ProviderList />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* PROVIDER ROUTES */}
      <Route element={<ProtectedRoute roles={["provider"]} />}>
        <Route path="/provider-dashboard" element={<ProviderDashboard />} />
        <Route path="/provider-bookings" element={<ProviderBookings />} />
        <Route path="/provider-reviews" element={<ProviderReviews />} />
        <Route path="/provider-profile-form" element={<ProviderProfileForm />} />
      </Route>

      {/* SHARED ROUTES */}
      <Route element={<ProtectedRoute roles={["customer", "provider"]} />}>
        <Route path="/provider-profile" element={<ProviderProfile />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/admin/services" element={<AdminServices />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;