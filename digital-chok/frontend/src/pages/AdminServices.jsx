import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { ArrowLeft } from "lucide-react";

const initialForm = {
    name: "",
    icon: "🔧",
    description: "",
    color: "bg-blue-50",
    popular: false,
    isActive: true,
};

function AdminServices() {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(initialForm);

    // FETCH SERVICES
    const fetchServices = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axiosInstance.get(
                "/services/admin/all"
            );

            setServices(response.data.services || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load services."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    // STATISTICS
    const totalServices = services.length;
    const activeServices = services.filter(s => s.isActive).length;
    const inactiveServices = services.filter(s => !s.isActive).length;
    const popularServices = services.filter(s => s.popular).length;

    // SEARCH
    const filteredServices = services.filter(service =>
        service.name.toLowerCase().includes(search.toLowerCase())
    );

    // OPEN ADD MODAL
    const handleAdd = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    // OPEN EDIT MODAL
    const handleEdit = (service) => {
        setEditingId(service._id);

        setForm({
            name: service.name || "",
            icon: service.icon || "🔧",
            description: service.description || "",
            color: service.color || "bg-blue-50",
            popular: Boolean(service.popular),
            isActive: Boolean(service.isActive),
        });

        setError("");
        setShowModal(true);
    };

    // FORM INPUT
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // CREATE / UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (!form.name.trim() || !form.description.trim()) {
                setError("Service name and description are required.");
                return;
            }

            if (editingId) {
                await axiosInstance.put(
                    `/services/${editingId}`,
                    form
                );

                setSuccess("Service updated successfully!");
            } else {
                await axiosInstance.post("/services", form);

                setSuccess("Service created successfully!");
            }

            setShowModal(false);
            setForm(initialForm);

            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE SERVICE
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this service?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await axiosInstance.delete(`/services/${id}`);

            setSuccess("Service deleted successfully!");

            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete service."
            );
        }
    };

    // ACTIVE / INACTIVE
    const handleToggleStatus = async (id) => {
        try {
            setError("");
            setSuccess("");

            await axiosInstance.patch(
                `/services/${id}/status`
            );

            setSuccess("Service status updated!");

            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update service status."
            );
        }
    };

    // POPULAR TOGGLE
    const handlePopular = async (service) => {
        try {
            setError("");
            setSuccess("");

            await axiosInstance.put(
                `/services/${service._id}`,
                {
                    popular: !service.popular,
                }
            );

            setSuccess("Popular status updated!");

            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update popular status."
            );
        }
    };

    return (
        <div className="min-h-screen bg-slate-100">

            {/* HEADER */}
            <header className="bg-slate-900 px-6 py-6 text-white shadow-lg">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">

                    <div>
                        <p className="text-sm font-medium text-blue-300">
                            DIGITAL CHOK ADMIN
                        </p>

                        <h1 className="mt-1 text-3xl font-bold">
                            Admin Dashboard
                        </h1>

                        <p className="mt-2 text-sm text-slate-300">
                            Manage Digital Chok Services
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">

                        <button
                            onClick={() => navigate("/login")}
                            className="flex items-center gap-2 rounded-xl border border-white/30 px-4 py-3 font-semibold text-white transition hover:bg-white/10"
                        >
                            <ArrowLeft size={18} />
                            Back to Login
                        </button>

                        <button
                            onClick={handleAdd}
                            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:bg-blue-700"
                        >
                            + Add New Service
                        </button>

                    </div>

                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 py-8">

                {/* ALERTS */}
                {error && !showModal && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-green-700">
                        {success}

                        <button onClick={() => setSuccess("")}>
                            ✕
                        </button>
                    </div>
                )}

                {/* STATISTICS */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    {[
                        {
                            title: "Total Services",
                            value: totalServices,
                            icon: "📦",
                            color: "text-blue-600",
                        },
                        {
                            title: "Active Services",
                            value: activeServices,
                            icon: "✅",
                            color: "text-green-600",
                        },
                        {
                            title: "Inactive Services",
                            value: inactiveServices,
                            icon: "⏸️",
                            color: "text-red-600",
                        },
                        {
                            title: "Popular Services",
                            value: popularServices,
                            icon: "⭐",
                            color: "text-yellow-600",
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-500">
                                        {item.title}
                                    </p>

                                    <h2 className={`mt-2 text-3xl font-bold ${item.color}`}>
                                        {item.value}
                                    </h2>
                                </div>

                                <span className="text-3xl">
                                    {item.icon}
                                </span>
                            </div>
                        </div>
                    ))}

                </div>

                {/* SERVICES SECTION */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">

                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Manage Services
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Add, update and manage your service categories.
                            </p>
                        </div>

                        <input
                            type="text"
                            placeholder="Search services..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 sm:w-64"
                        />

                    </div>

                    {/* TABLE */}
                    {loading ? (
                        <div className="p-12 text-center text-slate-500">
                            Loading services...
                        </div>
                    ) : filteredServices.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="text-5xl">📦</div>

                            <h3 className="mt-4 text-lg font-bold text-slate-800">
                                No Services Found
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Add your first service to get started.
                            </p>

                            <button
                                onClick={handleAdd}
                                className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                            >
                                + Add Service
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[850px] text-left">

                                <thead className="bg-slate-50 text-sm text-slate-500">
                                    <tr>
                                        <th className="px-6 py-4">Service</th>
                                        <th className="px-6 py-4">Popular</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {filteredServices.map(service => (
                                        <tr
                                            key={service._id}
                                            className="transition hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-4">

                                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${service.color || "bg-blue-50"}`}>
                                                        {service.icon || "🔧"}
                                                    </div>

                                                    <div>
                                                        <h3 className="font-semibold text-slate-900">
                                                            {service.name}
                                                        </h3>

                                                        <p className="mt-1 max-w-xs truncate text-sm text-slate-500">
                                                            {service.description}
                                                        </p>
                                                    </div>

                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <button
                                                    onClick={() => handlePopular(service)}
                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${service.popular
                                                            ? "bg-yellow-100 text-yellow-700"
                                                            : "bg-slate-100 text-slate-500"
                                                        }`}
                                                >
                                                    {service.popular ? "⭐ Popular" : "☆ Normal"}
                                                </button>
                                            </td>

                                            <td className="px-6 py-5">
                                                <button
                                                    onClick={() => handleToggleStatus(service._id)}
                                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${service.isActive
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-red-100 text-red-700"
                                                        }`}
                                                >
                                                    {service.isActive ? "● Active" : "● Inactive"}
                                                </button>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">

                                                    <button
                                                        onClick={() => handleEdit(service)}
                                                        className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(service._id)}
                                                        className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                                                    >
                                                        Delete
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>
                            </table>

                        </div>
                    )}

                </section>

            </main>

            {/* ADD / EDIT MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">

                    <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-slate-200 p-6">

                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingId ? "Edit Service" : "Add New Service"}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Enter your service information.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                className="text-2xl text-slate-400 hover:text-red-500"
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">

                            {error && (
                                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            {/* NAME */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Service Name *
                                </label>

                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Example: Electrician"
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* ICON */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Service Icon (Emoji)
                                </label>

                                <input
                                    name="icon"
                                    value={form.icon}
                                    onChange={handleChange}
                                    placeholder="🔧"
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* DESCRIPTION */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description *
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe this service..."
                                    rows="3"
                                    required
                                    className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* COLOR */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Background Color
                                </label>

                                <select
                                    name="color"
                                    value={form.color}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                                >
                                    <option value="bg-blue-50">Blue</option>
                                    <option value="bg-green-50">Green</option>
                                    <option value="bg-red-50">Red</option>
                                    <option value="bg-yellow-50">Yellow</option>
                                    <option value="bg-purple-50">Purple</option>
                                    <option value="bg-orange-50">Orange</option>
                                    <option value="bg-pink-50">Pink</option>
                                    <option value="bg-slate-100">Slate</option>
                                </select>
                            </div>

                            {/* CHECKBOXES */}
                            <div className="flex flex-wrap gap-6">

                                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        name="popular"
                                        checked={form.popular}
                                        onChange={handleChange}
                                        className="h-4 w-4 accent-blue-600"
                                    />
                                    Mark as Popular
                                </label>

                                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                                    <input
                                        type="checkbox"
                                        name="isActive"
                                        checked={form.isActive}
                                        onChange={handleChange}
                                        className="h-4 w-4 accent-green-600"
                                    />
                                    Active Service
                                </label>

                            </div>

                            {/* BUTTONS */}
                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Service"
                                            : "Create Service"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default AdminServices;