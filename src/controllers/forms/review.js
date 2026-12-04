import { validationResult } from "express-validator";
import {
  createReview,
  getReviewById,
  updateUserReview,
  deleteUserReview,
  getPendingReviews,
  approveReview,
  deleteReviewById,
} from "../../models/forms/review.js";
import { getVehicleById } from "../../models/inventory/inventory.js";

// Display the review form
const showReviewForm = async (req, res, next) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      const error = new Error("Invalid vehicle.");
      error.status = 404;
      return next(error);
    }

    const vehicle = await getVehicleById(vehicleId);

    if (!vehicle) {
      const error = new Error("Vehicle not found.");
      error.status = 404;
      return next(error);
    }

    res.render("forms/review/form", {
      title: "Write a Review",
      vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// Save a new review
const submitReview = async (req, res, next) => {
  const errors = validationResult(req);
  const vehicleId = Number(req.params.vehicleId);

  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    const error = new Error("Invalid vehicle.");
    error.status = 404;
    return next(error);
  }

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    return res.redirect(`/inventory/${vehicleId}/reviews/new`);
  }

  try {
    const vehicle = await getVehicleById(vehicleId);

    if (!vehicle) {
      const error = new Error("Vehicle not found.");
      error.status = 404;
      return next(error);
    }

    await createReview({
      userId: req.session.user.userId,
      vehicleId,
      rating: Number(req.body.rating),
      reviewText: req.body.reviewText.trim(),
    });

    req.flash("success", "Your review was submitted for employee approval.");

    res.redirect(`/inventory/${vehicleId}`);
  } catch (error) {
    if (error.code === "23505") {
      req.flash("error", "You have already reviewed this vehicle.");
      return res.redirect(`/inventory/${vehicleId}`);
    }

    next(error);
  }
};

// Display the edit form for the review owner
const showEditReview = async (req, res, next) => {
  try {
    const review = await getReviewById(Number(req.params.reviewId));

    if (!review) {
      const error = new Error("Review not found.");
      error.status = 404;
      return next(error);
    }

    // Prevent users from editing a review that belongs to someone else.
    if (review.userId !== req.session.user.userId) {
      return res.redirect("/");
    }

    res.render("forms/review/edit", {
      title: "Edit Review",
      review,
    });
  } catch (error) {
    next(error);
  }
};

// Update a review belonging to the logged-in user
const updateReview = async (req, res, next) => {
  const errors = validationResult(req);
  const reviewId = Number(req.params.reviewId);

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    return res.redirect(`/reviews/${reviewId}/edit`);
  }

  try {
    const review = await updateUserReview(
      reviewId,
      req.session.user.userId,
      Number(req.body.rating),
      req.body.reviewText.trim(),
    );

    if (!review) {
      return res.redirect("/");
    }

    req.flash("success", "Your review was updated.");
    res.redirect(`/inventory/${review.vehicleId}`);
  } catch (error) {
    next(error);
  }
};

// Delete a review belonging to the logged-in user
const deleteReview = async (req, res, next) => {
  try {
    const review = await getReviewById(Number(req.params.reviewId));

    // The same ownership check protects the delete operation.
    if (!review || review.userId !== req.session.user.userId) {
      return res.redirect("/");
    }

    await deleteUserReview(
      Number(req.params.reviewId),
      req.session.user.userId,
    );

    req.flash("success", "Your review was deleted.");
    res.redirect(`/inventory/${review.vehicleId}`);
  } catch (error) {
    next(error);
  }
};

// Display reviews waiting for employee approval
const showReviewModeration = async (req, res, next) => {
  try {
    const pendingReviews = await getPendingReviews();

    res.render("forms/review/moderation", {
      title: "Review Moderation",
      pendingReviews,
    });
  } catch (error) {
    next(error);
  }
};

// Approve a pending review
const approvePendingReview = async (req, res, next) => {
  try {
    await approveReview(Number(req.params.reviewId));

    req.flash("success", "The review was approved.");
    res.redirect("/dashboard/employee/reviews");
  } catch (error) {
    next(error);
  }
};

// Delete a review through employee moderation
const deleteModeratedReview = async (req, res, next) => {
  try {
    await deleteReviewById(Number(req.params.reviewId));

    req.flash("success", "The review was deleted.");
    res.redirect("/dashboard/employee/reviews");
  } catch (error) {
    next(error);
  }
};

export {
  showReviewForm,
  submitReview,
  showEditReview,
  updateReview,
  deleteReview,
  showReviewModeration,
  approvePendingReview,
  deleteModeratedReview,
};
