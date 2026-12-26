const express = require("express");
const router = express.Router();

const verifyAuth = require("../middleware/auth.middleware");
const authorizeRole = require("../middleware/authorizeRole");

const {
    getAllServices,
    getAllServicesAdmin,
    getServiceById,
    createService,
    updateService,
    deleteService,
    toggleServiceStatus,
} = require("../controllers/serviceController");

// ========================================
// PUBLIC ROUTES
// ========================================

// Get all active services
router.get("/", getAllServices);


// ========================================
// ADMIN ONLY ROUTES
// ========================================

// Get all services (Active + Inactive)
router.get(
    "/admin/all",
    verifyAuth,
    authorizeRole("admin"),
    getAllServicesAdmin
);

// Get single service by ID
router.get(
    "/:id",
    verifyAuth,
    authorizeRole("admin"),
    getServiceById
);

// Add new service
router.post(
    "/",
    verifyAuth,
    authorizeRole("admin"),
    createService
);

// Update service
router.put(
    "/:id",
    verifyAuth,
    authorizeRole("admin"),
    updateService
);

// Delete service
router.delete(
    "/:id",
    verifyAuth,
    authorizeRole("admin"),
    deleteService
);

// Activate / Deactivate service
router.patch(
    "/:id/status",
    verifyAuth,
    authorizeRole("admin"),
    toggleServiceStatus
);

module.exports = router;