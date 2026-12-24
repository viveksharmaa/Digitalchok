const express = require("express");
const router = express.Router();

const verifyAuth = require("../middleware/auth.middleware");
const authorizeRole = require("../middleware/authorizeRole");

const {
    saveProviderProfile,
    getAllProviders,
    getMyProviderProfile,
    getProviderById
} = require("../controllers/providerController");

router.get("/", getAllProviders);

router.get(
    "/my-profile",
    verifyAuth,
    authorizeRole("provider"),
    getMyProviderProfile
);

router.post(
    "/save",
    verifyAuth,
    authorizeRole("provider"),
    saveProviderProfile
);

router.get("/:id", getProviderById);

module.exports = router;