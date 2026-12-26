const mongoose = require("mongoose");
const Service = require("../models/Service");

// GET ALL ACTIVE SERVICES (PUBLIC)
const getAllServices = async (req, res) => {
    try {
        const services = await Service.find({ isActive: true })
            .sort({ popular: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            services,
        });
    } catch (error) {
        console.error("Get services error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch services",
        });
    }
};

// GET ALL SERVICES (ADMIN)
const getAllServicesAdmin = async (req, res) => {
    try {
        const services = await Service.find({})
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: services.length,
            services,
        });
    } catch (error) {
        console.error("Get admin services error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch services",
        });
    }
};

// GET SINGLE SERVICE (ADMIN)
const getServiceById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            service,
        });
    } catch (error) {
        console.error("Get service error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch service",
        });
    }
};

// CREATE NEW SERVICE (ADMIN)
const createService = async (req, res) => {
    try {
        const {
            name,
            icon,
            description,
            color,
            popular,
            isActive,
        } = req.body;

        if (!name?.trim() || !description?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Service name and description are required",
            });
        }

        const existingService = await Service.findOne({
            name: name.trim(),
        });

        if (existingService) {
            return res.status(409).json({
                success: false,
                message: "Service already exists",
            });
        }

        const service = await Service.create({
            name: name.trim(),
            icon,
            description: description.trim(),
            color,
            popular: popular ?? false,
            isActive: isActive ?? true,
        });

        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            service,
        });
    } catch (error) {
        console.error("Create service error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create service",
        });
    }
};

// UPDATE SERVICE (ADMIN)
const updateService = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const {
            name,
            icon,
            description,
            color,
            popular,
            isActive,
        } = req.body;

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Service name cannot be empty",
                });
            }

            const duplicate = await Service.findOne({
                name: name.trim(),
                _id: { $ne: id },
            });

            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: "Another service with this name already exists",
                });
            }

            service.name = name.trim();
        }

        if (icon !== undefined) service.icon = icon;
        if (description !== undefined) {
            service.description = description.trim();
        }
        if (color !== undefined) service.color = color;
        if (popular !== undefined) service.popular = popular;
        if (isActive !== undefined) service.isActive = isActive;

        await service.save();

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service,
        });
    } catch (error) {
        console.error("Update service error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update service",
        });
    }
};

// DELETE SERVICE (ADMIN)
const deleteService = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await Service.findByIdAndDelete(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Service deleted successfully",
        });
    } catch (error) {
        console.error("Delete service error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete service",
        });
    }
};

// TOGGLE SERVICE STATUS (ADMIN)
const toggleServiceStatus = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        service.isActive = !service.isActive;

        await service.save();

        return res.status(200).json({
            success: true,
            message: `Service ${service.isActive ? "activated" : "deactivated"} successfully`,
            service,
        });
    } catch (error) {
        console.error("Toggle service status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update service status",
        });
    }
};

module.exports = {
    getAllServices,
    getAllServicesAdmin,
    getServiceById,
    createService,
    updateService,
    deleteService,
    toggleServiceStatus,
};