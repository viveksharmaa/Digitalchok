import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, UserRound } from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  address: "",
  city: "",
  state: "",
  country: "India",
};

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState("customer");
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await axiosInstance.post("/auth/signup", {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role,
        address: {
          address: form.address,
          city: form.city,
          state: form.state,
          country: form.country,
        },
      });

      const response = await login(form.email, form.password);
      navigate(
        response.user.role === "provider" ? "/provider-dashboard" : "/home",
        { replace: true }
      );
    } catch (signupError) {
      setError(
        signupError.response?.data?.message ||
        "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-2xl rounded-3xl border border-slate-100 bg-white p-7 shadow-xl sm:p-10">
        <Link to="/" className="mb-6 block text-center text-2xl font-bold text-slate-900">
          Digital <span className="text-blue-600">Chok</span>
        </Link>
        <h1 className="text-center text-3xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-2 text-center text-slate-500">Choose how you want to use Digital Chok.</p>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {[
            { value: "customer", label: "Customer", Icon: UserRound },
            { value: "provider", label: "Service Provider", Icon: BriefcaseBusiness },
          ].map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              aria-pressed={role === value}
              className={`flex items-center justify-center gap-3 rounded-xl border p-4 font-semibold transition ${
                role === value
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-200 text-slate-600 hover:border-blue-300"
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Full name
            <input className={`${fieldClass} mt-1`} name="name" value={form.name} onChange={handleChange} autoComplete="name" maxLength={100} required />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Email
            <input className={`${fieldClass} mt-1`} type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" maxLength={254} required />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Phone
            <input className={`${fieldClass} mt-1`} type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" pattern="[+]?[0-9 ()-]{7,24}" maxLength={24} required />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Password
            <input className={`${fieldClass} mt-1`} type="password" name="password" value={form.password} onChange={handleChange} autoComplete="new-password" minLength={8} maxLength={72} required />
          </label>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Street address
            <input className={`${fieldClass} mt-1`} name="address" value={form.address} onChange={handleChange} autoComplete="street-address" maxLength={200} required />
          </label>
          <label className="text-sm font-medium text-slate-700">
            City
            <input className={`${fieldClass} mt-1`} name="city" value={form.city} onChange={handleChange} autoComplete="address-level2" maxLength={100} required />
          </label>
          <label className="text-sm font-medium text-slate-700">
            State
            <input className={`${fieldClass} mt-1`} name="state" value={form.state} onChange={handleChange} autoComplete="address-level1" maxLength={100} required />
          </label>
          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Country
            <input className={`${fieldClass} mt-1`} name="country" value={form.country} onChange={handleChange} autoComplete="country-name" maxLength={100} required />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
          >
            {loading ? "Creating account..." : `Create ${role === "provider" ? "provider" : "customer"} account`}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="font-semibold text-blue-600">Log in</Link>
        </p>
      </section>
    </main>
  );
};

export default Signup;
