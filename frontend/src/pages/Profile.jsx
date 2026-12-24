import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto max-w-2xl rounded-3xl bg-white p-7 shadow-sm sm:p-10">
        <Link to="/home" className="text-sm font-semibold text-blue-600">← Customer home</Link>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-2 text-slate-500">Your customer account details.</p>

        <dl className="mt-8 divide-y divide-slate-100 rounded-2xl border border-slate-100">
          {[
            ["Name", user?.name],
            ["Email", user?.email],
            ["Phone", user?.phone],
            ["Account type", user?.role],
            ["Address", user?.address?.address],
            ["City", user?.address?.city],
            ["State", user?.address?.state],
            ["Country", user?.address?.country],
          ].map(([label, value]) => (
            <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-3">
              <dt className="text-sm font-medium text-slate-500">{label}</dt>
              <dd className="text-sm font-semibold capitalize text-slate-900 sm:col-span-2">
                {value || "Not provided"}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/bookings" className="rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700">
            Booking history
          </Link>
          <button onClick={handleLogout} className="rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
            Logout
          </button>
        </div>
      </section>
    </main>
  );
};

export default Profile;
