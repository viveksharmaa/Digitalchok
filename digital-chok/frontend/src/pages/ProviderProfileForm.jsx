import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    User,
    Camera,
    Upload,
    X,
    CheckCircle,
    BriefcaseBusiness,
    MapPin,
    Loader2,
    ImagePlus,
    Trash2,
    Clock,
    IndianRupee,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

function ProviderProfileForm() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [profile, setProfile] = useState({
        name: user?.name || "",
        phone: user?.phone || localStorage.getItem("phone") || "",
        service: "",
        experience: "",
        price: "",
        description: "",
        address: [
            user?.address?.address,
            user?.address?.city,
            user?.address?.state,
        ].filter(Boolean).join(", "),
        skills: [],
        available: true,
        image: "",
        gallery: [],
    });

    const [preview, setPreview] = useState("");
    const [galleryPreview, setGalleryPreview] = useState([]);

    const [isEditing, setIsEditing] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const serviceOptions = [
        "Electrician",
        "Plumber",
        "Carpenter",
        "Painter",
        "Cleaning",
        "AC Repair",
        "Mechanic",
        "RO Repair",
        "Appliance Repair",
        "Other",
    ];

    const skillOptions = [
        "Repair",
        "Installation",
        "Maintenance",
        "Inspection",
        "Emergency Service",
    ];

    // FETCH EXISTING PROFILE

    useEffect(() => {
        const fetchMyProfile = async () => {
            try {
                const response = await axiosInstance.get(
                    "/providers/my-profile"
                );

                const savedProfile = response.data.provider;

                if (savedProfile) {
                    const updatedProfile = {
                        name: savedProfile.name || "",
                        phone: savedProfile.phone || "",
                        service: savedProfile.service || "",
                        experience: savedProfile.experience || "",
                        price: savedProfile.price ?? "",
                        description: savedProfile.description || "",
                        address: savedProfile.address || "",
                        skills: savedProfile.skills || [],
                        available: savedProfile.available ?? true,
                        image: savedProfile.image || "",
                        gallery: savedProfile.gallery || [],
                    };

                    setProfile(updatedProfile);
                    setPreview(updatedProfile.image);
                    setGalleryPreview(updatedProfile.gallery);
                    setIsEditing(true);
                }
            } catch (err) {
                // 404 means provider has not created a profile yet.
                if (err.response?.status !== 404) {
                    console.error(
                        "Profile fetching error:",
                        err.response?.data || err.message
                    );
                }
            } finally {
                setFetching(false);
            }
        };

        fetchMyProfile();
    }, []);

    // HANDLE INPUT CHANGE

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    // READ IMAGE FILE

    const readImage = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(
                new Error("Unable to read image.")
            );

            reader.readAsDataURL(file);
        });
    };

    // PROFILE IMAGE UPLOAD

    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Profile image must be smaller than 2 MB.");
            e.target.value = "";
            return;
        }

        try {
            const image = await readImage(file);

            setPreview(image);

            setProfile((prev) => ({
                ...prev,
                image,
            }));

            setError("");
        } catch {
            setError("Unable to process profile image.");
        }

        e.target.value = "";
    };

    // REMOVE PROFILE IMAGE

    const removeImage = () => {
        setPreview("");

        setProfile((prev) => ({
            ...prev,
            image: "",
        }));
    };

    // SKILLS SELECTION

    const handleSkillChange = (skill) => {
        setProfile((prev) => ({
            ...prev,
            skills: prev.skills.includes(skill)
                ? prev.skills.filter((item) => item !== skill)
                : [...prev.skills, skill],
        }));
    };

    // GALLERY UPLOAD

    const handleGalleryChange = async (e) => {
        const files = Array.from(e.target.files || []);

        if (!files.length) return;

        if (files.length + galleryPreview.length > 5) {
            setError("You can upload a maximum of 5 gallery images.");
            e.target.value = "";
            return;
        }

        const validFiles = [];

        for (const file of files) {
            if (!file.type.startsWith("image/")) {
                setError(`${file.name} is not a valid image.`);
                continue;
            }

            if (file.size > 2 * 1024 * 1024) {
                setError(`${file.name} must be smaller than 2 MB.`);
                continue;
            }

            validFiles.push(file);
        }

        try {
            const images = await Promise.all(
                validFiles.map(readImage)
            );

            setGalleryPreview((prev) => [...prev, ...images]);

            setProfile((prev) => ({
                ...prev,
                gallery: [...prev.gallery, ...images],
            }));

            if (images.length > 0) {
                setError("");
            }
        } catch {
            setError("Unable to process gallery images.");
        }

        e.target.value = "";
    };

    // REMOVE GALLERY IMAGE

    const removeGalleryImage = (index) => {
        setGalleryPreview((prev) =>
            prev.filter((_, i) => i !== index)
        );

        setProfile((prev) => ({
            ...prev,
            gallery: prev.gallery.filter((_, i) => i !== index),
        }));
    };

    // SUBMIT PROFILE

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (saving) return;

        setError("");
        setSuccess("");

        if (
            !profile.name.trim() ||
            !profile.phone.trim() ||
            !profile.service ||
            !profile.price ||
            !profile.address.trim()
        ) {
            setError("Please fill all required fields.");
            return;
        }

        if (!/^\d{10}$/.test(profile.phone.trim())) {
            setError("Enter a valid 10 digit mobile number.");
            return;
        }

        if (
            !Number.isFinite(Number(profile.price)) ||
            Number(profile.price) <= 0
        ) {
            setError("Price must be greater than zero.");
            return;
        }

        if (profile.gallery.length > 5) {
            setError("You can upload a maximum of 5 gallery images.");
            return;
        }

        try {
            setSaving(true);

            const profileData = {
                ...profile,
                name: profile.name.trim(),
                phone: profile.phone.trim(),
                address: profile.address.trim(),
                price: Number(profile.price),
                experience: profile.experience.trim() || "Beginner",
                skills: profile.skills || [],
                gallery: profile.gallery || [],
            };

            const response = await axiosInstance.post(
                "/providers/save",
                profileData
            );

            if (response.data.success) {
                setSuccess(
                    isEditing
                        ? "Profile updated successfully!"
                        : "Provider profile created successfully!"
                );

                setTimeout(() => {
                    navigate("/provider-dashboard");
                }, 1000);
            } else {
                setError(
                    response.data.message || "Unable to save profile."
                );
            }
        } catch (err) {
            console.error(
                "Save profile error:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                "Unable to save provider profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // LOADING SCREEN

    if (fetching) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader2
                        size={38}
                        className="mx-auto animate-spin text-blue-600"
                    />

                    <p className="mt-4 font-semibold text-slate-600">
                        Loading your profile...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-12">

            {/* HEADER */}

            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">

                <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">

                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div>
                        <h1 className="font-bold text-slate-900">
                            {isEditing
                                ? "Edit Your Profile"
                                : "Create Your Profile"}
                        </h1>

                        <p className="text-xs text-slate-500">
                            Build your professional identity
                        </p>
                    </div>

                </div>

            </header>

            <main className="mx-auto max-w-5xl px-4 py-8">

                {/* INTRO */}

                <div className="mb-8">

                    <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
                        <BriefcaseBusiness size={15} />
                        Provider Registration
                    </div>

                    <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        {isEditing
                            ? "Update Your Professional Profile"
                            : "Create Your Professional Profile"}
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                        Add your professional details, services and previous
                        work so customers can discover and trust your services.
                    </p>

                </div>

                {/* ERROR MESSAGE */}

                {error && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                        <X size={18} className="mt-0.5 shrink-0" />
                        {error}
                    </div>
                )}

                {/* SUCCESS MESSAGE */}

                {success && (
                    <div
                        role="status"
                        className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700"
                    >
                        <CheckCircle size={19} />
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* PROFILE PHOTO */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                <User size={22} />
                            </div>

                            <div>
                                <h3 className="font-bold text-slate-900">
                                    Profile Photo
                                </h3>

                                <p className="text-xs text-slate-500">
                                    Upload a clear professional photo.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row">

                            <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50">

                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Profile preview"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <User size={55} className="text-blue-300" />
                                )}

                            </div>

                            <div className="flex flex-wrap justify-center gap-3 sm:justify-start">

                                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">

                                    <Upload size={17} />
                                    Upload Photo

                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />

                                </label>

                                {preview && (
                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                                    >
                                        <Trash2 size={16} />
                                        Remove
                                    </button>
                                )}

                                <p className="w-full text-xs text-slate-400">
                                    JPG, PNG or WEBP · Maximum 2 MB
                                </p>

                            </div>

                        </div>

                    </section>

                    {/* PERSONAL INFORMATION */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

                        <h3 className="text-lg font-bold text-slate-900">
                            Personal Information
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Enter your basic contact details.
                        </p>

                        <div className="mt-6 grid gap-5 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Full Name *
                                </label>

                                <input
                                    name="name"
                                    value={profile.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Mobile Number *
                                </label>

                                <input
                                    type="tel"
                                    name="phone"
                                    value={profile.phone}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/\D/g, "").slice(0, 10);

                                        setProfile((prev) => ({
                                            ...prev,
                                            phone: value,
                                        }));
                                    }}
                                    maxLength={10}
                                    placeholder="10 digit mobile number"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    required
                                />
                            </div>

                        </div>

                    </section>

                    {/* PROFESSIONAL INFORMATION */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                                <BriefcaseBusiness size={22} />
                            </div>

                            <div>
                                <h3 className="font-bold text-slate-900">
                                    Professional Information
                                </h3>

                                <p className="text-xs text-slate-500">
                                    Tell customers about your services.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-5 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Service Category *
                                </label>

                                <select
                                    name="service"
                                    value={profile.service}
                                    onChange={handleChange}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    required
                                >
                                    <option value="">
                                        Select your service
                                    </option>

                                    {serviceOptions.map((service) => (
                                        <option key={service} value={service}>
                                            {service}
                                        </option>
                                    ))}

                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Experience
                                </label>

                                <div className="relative">
                                    <Clock
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        name="experience"
                                        value={profile.experience}
                                        onChange={handleChange}
                                        placeholder="e.g. 5 Years"
                                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Starting Price (₹) *
                                </label>

                                <div className="relative">
                                    <IndianRupee
                                        size={17}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="number"
                                        min="1"
                                        name="price"
                                        value={profile.price}
                                        onChange={handleChange}
                                        placeholder="Enter starting price"
                                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Availability
                                </label>

                                <select
                                    name="available"
                                    value={String(profile.available)}
                                    onChange={(e) =>
                                        setProfile((prev) => ({
                                            ...prev,
                                            available: e.target.value === "true",
                                        }))
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                >
                                    <option value="true">
                                        Available
                                    </option>

                                    <option value="false">
                                        Busy / Unavailable
                                    </option>
                                </select>
                            </div>

                        </div>

                        {/* SKILLS */}

                        <div className="mt-7">

                            <label className="mb-3 block text-sm font-semibold text-slate-700">
                                Your Skills
                            </label>

                            <div className="flex flex-wrap gap-2">

                                {skillOptions.map((skill) => {
                                    const selected = profile.skills.includes(skill);

                                    return (
                                        <button
                                            key={skill}
                                            type="button"
                                            onClick={() => handleSkillChange(skill)}
                                            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                                                selected
                                                    ? "border-blue-600 bg-blue-600 text-white"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                                            }`}
                                        >
                                            {selected ? "✓ " : "+ "}
                                            {skill}
                                        </button>
                                    );
                                })}

                            </div>

                        </div>

                        {/* ABOUT */}

                        <div className="mt-7">

                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                About Your Work
                            </label>

                            <textarea
                                name="description"
                                value={profile.description}
                                onChange={handleChange}
                                rows={4}
                                maxLength={1000}
                                placeholder="Describe your experience, expertise and services..."
                                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <p className="mt-1 text-right text-xs text-slate-400">
                                {profile.description.length}/1000 characters
                            </p>

                        </div>

                    </section>

                    {/* SERVICE LOCATION */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-green-50 p-3 text-green-600">
                                <MapPin size={22} />
                            </div>

                            <div>
                                <h3 className="font-bold text-slate-900">
                                    Service Location
                                </h3>

                                <p className="text-xs text-slate-500">
                                    Where do you provide your services?
                                </p>
                            </div>
                        </div>

                        <textarea
                            name="address"
                            value={profile.address}
                            onChange={handleChange}
                            rows={3}
                            maxLength={300}
                            placeholder="Enter complete address, city and PIN code"
                            className="mt-6 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            required
                        />

                    </section>

                    {/* WORK GALLERY */}

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                                <Camera size={22} />
                            </div>

                            <div>
                                <h3 className="font-bold text-slate-900">
                                    Work Gallery
                                </h3>

                                <p className="text-xs text-slate-500">
                                    Showcase your previous work.
                                </p>
                            </div>
                        </div>

                        <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 p-8 text-center transition hover:bg-blue-100">

                            <ImagePlus size={35} className="text-blue-600" />

                            <span className="mt-3 text-sm font-bold text-blue-700">
                                Upload Work Images
                            </span>

                            <span className="mt-1 text-xs text-slate-500">
                                Maximum 5 images · 2 MB each
                            </span>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleGalleryChange}
                                disabled={galleryPreview.length >= 5}
                                className="hidden"
                            />

                        </label>

                        {galleryPreview.length > 0 && (

                            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">

                                {galleryPreview.map((image, index) => (

                                    <div
                                        key={`${index}-${image.slice(0, 30)}`}
                                        className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200"
                                    >

                                        <img
                                            src={image}
                                            alt={`Work sample ${index + 1}`}
                                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removeGalleryImage(index)}
                                            aria-label={`Remove image ${index + 1}`}
                                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-50"
                                        >
                                            <X size={17} />
                                        </button>

                                    </div>

                                ))}

                            </div>

                        )}

                        <p className="mt-4 text-xs font-medium text-slate-400">
                            {galleryPreview.length} / 5 images uploaded
                        </p>

                    </section>

                    {/* SUBMIT BUTTONS */}

                    <div className="flex flex-col gap-3 sm:flex-row">

                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            disabled={saving}
                            className="flex-1 rounded-xl border border-slate-200 bg-white py-4 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >

                            {saving ? (
                                <>
                                    <Loader2 size={19} className="animate-spin" />
                                    Saving Profile...
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={19} />

                                    {isEditing
                                        ? "Save Changes"
                                        : "Create Provider Profile"}
                                </>
                            )}

                        </button>

                    </div>

                </form>

            </main>

        </div>
    );
}

export default ProviderProfileForm;