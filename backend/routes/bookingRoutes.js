const express = require("express");
const router = express.Router();

const verifyAuth = require("../middleware/auth.middleware");
const authorizeRole = require("../middleware/authorizeRole");

const {
  createBooking,
  getCustomerBookings,
  getProviderBookings,
  updateBookingStatus,
} = require("../controllers/bookingController");

// All booking routes require authentication
router.use(verifyAuth);

// Customer creates booking
router.post("/", authorizeRole("customer"), createBooking);

// Customer gets own bookings
router.get(
  "/my-bookings",
  authorizeRole("customer"),
  getCustomerBookings
);

// Provider gets received bookings
router.get(
  "/provider-bookings",
  authorizeRole("provider"),
  getProviderBookings
);

// Customer / Provider updates booking status
router.patch("/:id/status", updateBookingStatus);

module.exports = router;