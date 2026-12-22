const express = require("express");
const verifyAuth = require("../middleware/auth.middleware");
const authorizeRole = require("../middleware/authorizeRole");
const {
  createReview,
  getProviderReviews,
  getMyProviderReviews,
} = require("../controllers/reviewController");

const router = express.Router();

router.use(verifyAuth);
router.post("/", authorizeRole("customer"), createReview);
router.get("/mine", authorizeRole("provider"), getMyProviderReviews);
router.get("/provider/:providerId", getProviderReviews);

module.exports = router;
