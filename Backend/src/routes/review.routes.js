const express = require("express");
const router  = express.Router();
const auth    = require("../middlewares/auth.middleware");
const { addReview, getReviews } = require("../controllers/review.controller");

// POST /reviews
router.post("/", auth, addReview);

// GET /reviews?serviceId=xxx&page=1&limit=10  (docs style)
router.get("/", getReviews);

// GET /reviews/:serviceId  (legacy, kept for backward compat)
router.get("/:serviceId", getReviews);

module.exports = router;