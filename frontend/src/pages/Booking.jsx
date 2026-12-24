
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  CalendarDays,
  Clock,
  MapPin,
  User,
  Phone,
  IndianRupee,
  FileText,
  CheckCircle,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  Wrench,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";

function Booking() {
  const navigate = useNavigate();
  const location = useLocation();

  const [provider, setProvider] = useState(null);

  const [form, setForm] = useState({
    bookingDate: "",
    bookingTime: "",
    address: "",
    instructions: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);

  // Load selected provider
  useEffect(() => {
    try {
      const storedProvider = localStorage.getItem("selectedProvider");

      const selectedProvider =
        location.state?.provider ||
        (storedProvider ? JSON.parse(storedProvider) : null);

      if (selectedProvider?._id) {
        setProvider(selectedProvider);
      } else {
        setError("Please select a provider before booking.");
      }
    } catch (err) {
      console.error("Provider loading error:", err);
      setError("Unable to load provider details.");
    }
  }, [location.state]);

  // Get today's date
  const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Handle booking
  const handleBooking = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!provider?._id) {
      setError("Please select a valid provider.");
      return;
    }

    if (
      !form.bookingDate ||
      !form.bookingTime ||
      !form.address.trim()
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (form.bookingDate < getTodayDate()) {
      setError("Please select a valid booking date.");
      return;
    }

    if (!provider.service || provider.price == null) {
      setError(
        "Provider service or price is missing. Please select another provider."
      );
      return;
    }

    setLoading(true);

    try {
      // Customer details, customerId and price are
      // handled securely by the backend.
      const bookingPayload = {
        providerId: provider._id,
        bookingDate: form.bookingDate,
        bookingTime: form.bookingTime,
        address: form.address.trim(),
        instructions: form.instructions.trim(),
      };

      console.log("Booking payload:", bookingPayload);

      const response = await axiosInstance.post(
        "/bookings",
        bookingPayload
      );

      if (!response.data?.booking) {
        throw new Error("Invalid booking response from server.");
      }

      setBookingDetails(response.data.booking);
      setSuccess(true);

    } catch (err) {
      console.error("Booking Error:", err);

      console.log(
        "Backend response:",
        err.response?.data
      );

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Booking failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // Booking success screen
  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
        <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl p-8 text-center">

          <div className="w-20 h-20 bg-green-100 flex items-center justify-center rounded-full mx-auto mb-6">
            <CheckCircle size={45} className="text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Booking Successful!
          </h1>

          <p className="text-slate-500 mb-7">
            Your service booking has been submitted successfully.
            The provider will review your request.
          </p>

          <div className="bg-slate-50 rounded-2xl p-5 text-left space-y-4 mb-7">

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Provider</span>
              <span className="font-semibold">
                {provider?.name}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Service</span>
              <span className="font-semibold">
                {bookingDetails?.service || provider?.service}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Amount</span>
              <span className="font-bold text-green-600">
                ₹{bookingDetails?.price ?? provider?.price}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Status</span>
              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                {bookingDetails?.status}
              </span>
            </div>

          </div>

          <button
            onClick={() => navigate("/home")}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
          >
            Back to Home
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 px-5 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg"
            >
              <ArrowLeft size={21} />
            </button>

            <div>
              <h1 className="text-xl font-bold text-blue-700">
                Digital Chok
              </h1>

              <p className="text-xs text-slate-500">
                Service Booking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
            <ShieldCheck size={19} />
            Secure Booking
          </div>

        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* Heading */}
        <div className="mb-9">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
            Book Your Service
          </h2>

          <p className="text-slate-500 mt-2">
            Fill in your details and schedule your service.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Booking Form */}
          <div className="lg:col-span-2">

            <form
              onSubmit={handleBooking}
              className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8"
            >

              <h3 className="text-xl font-bold text-slate-900 mb-7">
                Booking Information
              </h3>

              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    <CalendarDays size={17} className="inline mr-2" />
                    Booking Date *
                  </label>

                  <input
                    type="date"
                    name="bookingDate"
                    min={getTodayDate()}
                    value={form.bookingDate}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    <Clock size={17} className="inline mr-2" />
                    Booking Time *
                  </label>

                  <select
                    name="bookingTime"
                    value={form.bookingTime}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Time</option>
                    <option value="09:00">09:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="13:00">01:00 PM</option>
                    <option value="14:00">02:00 PM</option>
                    <option value="15:00">03:00 PM</option>
                    <option value="16:00">04:00 PM</option>
                    <option value="17:00">05:00 PM</option>
                    <option value="18:00">06:00 PM</option>
                  </select>
                </div>

              </div>

              {/* Address */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  <MapPin size={17} className="inline mr-2" />
                  Service Address *
                </label>

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  minLength={5}
                  rows="3"
                  placeholder="Enter complete service address..."
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Instructions */}
              <div className="mb-7">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  <FileText size={17} className="inline mr-2" />
                  Additional Instructions
                </label>

                <textarea
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe your problem or special requirements..."
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6 text-sm">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !provider}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Processing Booking...
                  </>
                ) : (
                  <>
                    Confirm Booking
                    <CheckCircle size={20} />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-400 mt-4">
                Your booking request will be sent to the selected provider.
              </p>

            </form>
          </div>

          {/* Provider Summary */}
          <div>
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sticky top-6">

              <h3 className="text-xl font-bold text-slate-900 mb-6">
                Booking Summary
              </h3>

              {provider ? (
                <>
                  <div className="mb-6">
                    {provider.image ? (
                      <img
                        src={provider.image}
                        alt={provider.name}
                        className="w-full h-48 object-cover rounded-2xl"
                      />
                    ) : (
                      <div className="w-full h-48 bg-blue-50 rounded-2xl flex items-center justify-center">
                        <User size={65} className="text-blue-400" />
                      </div>
                    )}
                  </div>

                  <h4 className="text-xl font-bold text-slate-900">
                    {provider.name}
                  </h4>

                  <p className="text-blue-600 font-medium mt-1">
                    {provider.service}
                  </p>

                  <div className="border-t border-slate-200 my-5 pt-5 space-y-4">

                    <div className="flex items-center gap-3 text-slate-600">
                      <Wrench size={19} className="text-blue-500" />
                      <span className="text-sm">
                        {provider.experience || "Experience not specified"} years experience
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-slate-600">
                      <MapPin size={19} className="text-blue-500" />
                      <span className="text-sm">
                        {provider.address || "Address not available"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-slate-600">
                      <Phone size={19} className="text-blue-500" />
                      <span className="text-sm">
                        {provider.phone || "Phone not available"}
                      </span>
                    </div>

                  </div>

                  <div className="border-t border-slate-200 pt-5">
                    <div className="flex items-center justify-between">

                      <span className="text-slate-600 font-medium">
                        Service Price
                      </span>

                      <span className="text-2xl font-bold text-blue-700 flex items-center">
                        <IndianRupee size={21} />
                        {provider.price}
                      </span>

                    </div>

                    <p className="text-xs text-slate-400 mt-2">
                      Final charges may be confirmed with the provider.
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-center py-10 text-slate-500">
                  Loading provider details...
                </div>
              )}

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default Booking;
