const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const User = require("../models/User");
const Review = require("../models/Review");

// ======================================
// 1. CREATE BOOKING (CUSTOMER)
// ======================================

const createBooking = async (req, res) => {
  try {
    const customerId = req.user.userId;

    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can create bookings",
      });
    }

    const {
      providerId,
      bookingDate,
      bookingTime,
      address,
      instructions,
    } = req.body;

    if (
      typeof providerId !== "string" ||
      typeof bookingDate !== "string" ||
      typeof bookingTime !== "string" ||
      typeof address !== "string" ||
      !address.trim() ||
      address.length > 500 ||
      (instructions !== undefined &&
        (typeof instructions !== "string" || instructions.length > 1000))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid provider, date, time, and address",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID",
      });
    }

    const provider = await Provider.findById(providerId);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    if (!provider.available) {
      return res.status(400).json({
        success: false,
        message: "Provider is currently unavailable",
      });
    }

    const date = new Date(bookingDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date",
      });
    }

    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(bookingTime)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid booking time",
      });
    }

    if (date.getTime() < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({
        success: false,
        message: "Booking date cannot be in the past",
      });
    }

    const customer = await User.findById(customerId);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const booking = await Booking.create({
      customerId,
      providerId: provider._id,
      service: provider.service,
      bookingDate: date,
      bookingTime,
      customerName: customer.name,
      customerPhone: customer.phone,
      address: address.trim(),
      instructions: instructions || "",
      price: provider.price,
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });

  } catch (error) {
    console.error("Create Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create booking",
    });
  }
};


// ======================================
// 2. GET CUSTOMER BOOKINGS
// ======================================

const getCustomerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customerId: req.user.userId,
    })
      .populate("providerId", "name service phone address image rating")
      .sort({ createdAt: -1 });
    const reviewedBookingIds = await Review.find({
      bookingId: { $in: bookings.map((booking) => booking._id) },
    }).distinct("bookingId");
    const reviewedIds = new Set(reviewedBookingIds.map((id) => id.toString()));

    const bookingsWithReviewStatus = bookings.map((booking) => ({
      ...booking.toObject(),
      reviewed: reviewedIds.has(booking._id.toString()),
    }));

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings: bookingsWithReviewStatus,
    });

  } catch (error) {
    console.error("Customer Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
    });
  }
};


// ======================================
// 3. GET PROVIDER BOOKINGS
// ======================================

const getProviderBookings = async (req, res) => {
  try {
    const provider = await Provider.findOne({
      userId: req.user.userId,
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

    const bookings = await Booking.find({
      providerId: provider._id,
    })
      .populate("customerId", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });

  } catch (error) {
    console.error("Provider Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider bookings",
    });
  }
};


// ======================================
// 4. UPDATE BOOKING STATUS
// ======================================

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const allowedStatuses = [
      "confirmed",
      "rejected",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // CUSTOMER CAN CANCEL
    if (req.user.role === "customer") {
      const isOwner =
        booking.customerId.toString() === req.user.userId;

      if (!isOwner) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this booking",
        });
      }

      if (status !== "cancelled") {
        return res.status(403).json({
          success: false,
          message: "Customers can only cancel bookings",
        });
      }

      if (!["pending", "confirmed"].includes(booking.status)) {
        return res.status(400).json({
          success: false,
          message: "This booking cannot be cancelled",
        });
      }
    }

    // PROVIDER CAN ACCEPT, REJECT OR COMPLETE
    else if (req.user.role === "provider") {
      const provider = await Provider.findOne({
        userId: req.user.userId,
      });

      if (
        !provider ||
        booking.providerId.toString() !== provider._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this booking",
        });
      }

      if (status === "confirmed" || status === "rejected") {
        if (booking.status !== "pending") {
          return res.status(400).json({
            success: false,
            message: "Only pending bookings can be accepted or rejected",
          });
        }
      } else if (status === "completed") {
        if (booking.status !== "confirmed") {
          return res.status(400).json({
            success: false,
            message: "Only confirmed bookings can be completed",
          });
        }
      } else {
        return res.status(403).json({
          success: false,
          message: "Providers cannot cancel bookings",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "Unauthorized role",
      });
    }

    const updatedBooking = await Booking.findOneAndUpdate(
      { _id: booking._id, status: booking.status },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!updatedBooking) {
      return res.status(409).json({
        success: false,
        message: "Booking status changed. Refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Booking ${status} successfully`,
      booking: updatedBooking,
    });

  } catch (error) {
    console.error("Update Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update booking",
    });
  }
};


module.exports = {
  createBooking,
  getCustomerBookings,
  getProviderBookings,
  updateBookingStatus,
};