
const mongoose = require("mongoose");
const Provider = require("../models/Provider");
const User = require("../models/User");

// CREATE OR UPDATE PROVIDER PROFILE
const saveProviderProfile = async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid or missing user authentication"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found"
            });
        }

        const userRole = String(user.role || "").trim().toLowerCase();

        if (userRole !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only service providers can create a profile"
            });
        }

        const {
            name,
            phone,
            service,
            experience,
            price,
            description,
            address,
            skills,
            available,
            image,
            gallery
        } = req.body;

        // Required field validation
        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100 ||
            typeof phone !== "string" ||
            !/^\d{10}$/.test(phone.trim()) ||
            typeof service !== "string" ||
            !service.trim() ||
            service.trim().length > 100 ||
            typeof address !== "string" ||
            !address.trim() ||
            address.trim().length > 200 ||
            price === undefined ||
            price === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // Price validation
        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid price"
            });
        }

        if (skills !== undefined && !Array.isArray(skills)) {
            return res.status(400).json({
                success: false,
                message: "Skills must be an array"
            });
        }

        if (gallery !== undefined && !Array.isArray(gallery)) {
            return res.status(400).json({
                success: false,
                message: "Gallery must be an array"
            });
        }

        if (
            (skills && (skills.length > 20 || skills.some((skill) =>
                typeof skill !== "string" || skill.length > 100
            ))) ||
            (gallery && (gallery.length > 5 || gallery.some((image) =>
                typeof image !== "string" || image.length > 3000000
            ))) ||
            (image !== undefined &&
                (typeof image !== "string" || image.length > 3000000)) ||
            (available !== undefined && typeof available !== "boolean") ||
            (description !== undefined &&
                (typeof description !== "string" || description.length > 2000)) ||
            (experience !== undefined &&
                (typeof experience !== "string" || experience.length > 100))
        ) {
            return res.status(400).json({
                success: false,
                message: "One or more profile fields are invalid"
            });
        }

        const profileData = {
            userId: user._id,
            name: name.trim(),
            phone: phone.trim(),
            service: service.trim(),
            experience: experience || "Beginner",
            price: numericPrice,
            description: description || "",
            address: address.trim(),
            skills: skills || [],
            available: available ?? true,
            image: image || "",
            gallery: gallery || []
        };

        const provider = await Provider.findOneAndUpdate(
            { userId: user._id },
            { $set: profileData },
            {
                returnDocument: "after",
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Provider profile saved successfully",
            provider
        });

    } catch (error) {
        console.error("Save Provider Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to save provider profile"
        });
    }
};


// GET ALL PROVIDERS
const getAllProviders = async (req, res) => {
    try {
        const providers = await Provider.find({})
            .select("-userId -gallery")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: providers.length,
            providers
        });

    } catch (error) {
        console.error("Get Providers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch providers"
        });
    }
};


// GET LOGGED-IN PROVIDER PROFILE
const getMyProviderProfile = async (req, res) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const provider = await Provider.findOne({ userId }).select("-userId");

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            provider
        });

    } catch (error) {
        console.error("Get My Provider Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider profile"
        });
    }
};


// GET PROVIDER BY ID
const getProviderById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID"
            });
        }

        const provider = await Provider.findById(req.params.id).select("-userId");

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        return res.status(200).json({
            success: true,
            provider
        });

    } catch (error) {
        console.error("Get Provider By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch provider"
        });
    }
};


module.exports = {
    saveProviderProfile,
    getAllProviders,
    getMyProviderProfile,
    getProviderById
};
