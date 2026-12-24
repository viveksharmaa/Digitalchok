const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Provider = require("../models/Provider");
const Review = require("../models/Review");

const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment = "" } = req.body;
    const numericRating = Number(rating);

    if (
      !mongoose.Types.ObjectId.isValid(bookingId) ||
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5 ||
      typeof comment !== "string" ||
      comment.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid booking, a 1-5 star rating, and a comment up to 1000 characters",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      customerId: req.user.userId,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Completed booking not found",
      });
    }

    if (booking.status !== "completed") {
      return res.status(409).json({
        success: false,
        message: "You can review a booking only after it is completed",
      });
    }

    const provider = await Provider.findById(booking.providerId);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    let review;

    try {
      review = await Review.create({
        bookingId: booking._id,
        customerId: req.user.userId,
        providerId: provider._id,
        rating: numericRating,
        comment: comment.trim(),
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "This booking has already been reviewed",
        });
      }

      throw error;
    }

    try {
      const aggregateUpdate = await Provider.updateOne(
        { _id: provider._id },
        [
          {
            $set: {
              reviews: { $add: [{ $ifNull: ["$reviews", 0] }, 1] },
              rating: {
                $divide: [
                  {
                    $add: [
                      {
                        $multiply: [
                          { $ifNull: ["$rating", 0] },
                          { $ifNull: ["$reviews", 0] },
                        ],
                      },
                      numericRating,
                    ],
                  },
                  { $add: [{ $ifNull: ["$reviews", 0] }, 1] },
                ],
              },
            },
          },
        ]
      );
      if (aggregateUpdate.matchedCount !== 1) {
        throw new Error("Provider no longer exists");
      }
    } catch (error) {
      await Review.deleteOne({ _id: review._id });
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    console.error("Create Review Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit review",
    });
  }
};

const listReviews = async (res, providerId) => {
  if (!mongoose.Types.ObjectId.isValid(providerId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid provider ID",
    });
  }

  const provider = await Provider.findById(providerId).select("_id");

  if (!provider) {
    return res.status(404).json({
      success: false,
      message: "Provider not found",
    });
  }

  const reviews = await Review.find({ providerId: provider._id })
    .populate("customerId", "name")
    .sort({ createdAt: -1 })
    .limit(100);

  return res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
};

const getProviderReviews = async (req, res) => {
  try {
    return await listReviews(res, req.params.providerId);
  } catch (error) {
    console.error("Get Provider Reviews Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

const getMyProviderReviews = async (req, res) => {
  try {
    const provider = await Provider.findOne({ userId: req.user.userId }).select("_id");

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

    return await listReviews(res, provider._id.toString());
  } catch (error) {
    console.error("Get My Reviews Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

module.exports = {
  createReview,
  getProviderReviews,
  getMyProviderReviews,
};
