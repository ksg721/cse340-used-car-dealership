import { Router } from "express";
import { homePage, accountPage } from "./index.js";
import {
  inventoryList,
  inventoryByCategory,
  vehicleDetail,
} from "./inventory/inventory.js";
import { showRegistration, registerUser } from "./forms/registration.js";
import { showLogin, loginUser, logoutUser } from "./forms/login.js";
import { requireLogin, requireRole } from "../middleware/auth.js";
import {
  employeeDashboard,
  updateEmployeeVehicleInformation,
} from "./dashboard/employee.js";
import {
  ownerDashboard,
  createOwnerCategory,
  updateOwnerCategory,
  deleteOwnerCategory,
  createOwnerVehicle,
  updateOwnerVehicle,
  deleteOwnerVehicle,
  createOwnerVehicleImage,
  deleteOwnerVehicleImage,
  updateOwnerUserRole,
} from "./dashboard/owner.js";
import { body } from "express-validator";
import {
  showContactForm,
  submitContactMessage,
  employeeContactMessages,
} from "./forms/contact.js";
import {
  showReviewForm,
  submitReview,
  showEditReview,
  updateReview,
  deleteReview,
  showReviewModeration,
  approvePendingReview,
  deleteModeratedReview,
} from "./forms/review.js";
import {
  showServiceRequestForm,
  submitServiceRequest,
  showUserServiceRequests,
  showUserServiceRequest,
  showEmployeeServiceRequests,
  updateEmployeeServiceRequest,
} from "./forms/service-request.js";

// Create a new router instance
const router = Router();

const registrationValidation = [
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required.")
    .isLength({ max: 100 })
    .withMessage("First name must be 100 characters or fewer."),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required.")
    .isLength({ max: 100 })
    .withMessage("Last name must be 100 characters or fewer."),

  body("email")
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage("A valid email address is required.")
    .isLength({ max: 255 })
    .withMessage("Email must be 255 characters or fewer."),

  body("password")
    .isLength({ min: 8, max: 100 })
    .withMessage("Password must be between 8 and 100 characters."),

  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords must match."),
];

const loginValidation = [
  body("email")
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage("A valid email address is required."),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ max: 100 })
    .withMessage("Password must be 100 characters or fewer."),
];

// Load inventory styles for inventory routes.
router.use("/inventory", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/inventory.css">');

  next();
});

// Load account styles for login and registration routes.
router.use("/account", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/account.css">');

  next();
});

// Load contact styles for contact routes.
router.use("/contact", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/contact.css">');

  next();
});

// Load contact styles for employee contact messages.
router.use("/dashboard/employee/contact-messages", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/contact.css">');

  next();
});

// Load review styles for review routes.
router.use("/reviews", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/review.css">');

  next();
});

router.use("/inventory", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/review.css">');

  next();
});

// Load review styles for employee moderation.
router.use("/dashboard/employee/reviews", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/review.css">');

  next();
});

// Load service-request styles for user and employee pages.
router.use("/account/service-requests", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/service-request.css">');

  next();
});

router.use("/dashboard/employee/service-requests", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/service-request.css">');

  next();
});

router.use("/dashboard/employee", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/dashboard.css">');

  next();
});

// Load owner styles for owner dashboard pages.
router.use("/dashboard/owner", (req, res, next) => {
  res.addStyle('<link rel="stylesheet" href="/css/owner.css">');

  next();
});

// Load home page styles for the home route.
router.get(
  "/",
  (req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/home.css">');

    next();
  },
  homePage,
);

// Public inventory routes
router.get("/inventory", inventoryList);
router.get("/inventory/category/:categoryId", inventoryByCategory);
router.get("/inventory/:vehicleId", vehicleDetail);

// Public contact routes
router.get("/contact", showContactForm);

router.post(
  "/contact",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required.")
      .isLength({ max: 150 })
      .withMessage("Name must be 150 characters or fewer."),

    body("email")
      .trim()
      .normalizeEmail()
      .isEmail()
      .withMessage("A valid email address is required.")
      .isLength({ max: 255 })
      .withMessage("Email must be 255 characters or fewer."),

    body("subject")
      .trim()
      .notEmpty()
      .withMessage("Subject is required.")
      .isLength({ min: 2, max: 255 })
      .withMessage("Subject must be between 2 and 255 characters."),

    body("message")
      .trim()
      .notEmpty()
      .withMessage("Message is required.")
      .isLength({ min: 10, max: 2000 })
      .withMessage("Message must be between 10 and 2000 characters."),
  ],
  submitContactMessage,
);

// Allow employees and owners to view contact messages
router.get(
  "/dashboard/employee/contact-messages",
  requireRole("employee", "owner"),
  employeeContactMessages,
);

// Account routes
router.get("/account/register", showRegistration);
router.post("/account/register", registrationValidation, registerUser);
router.get("/account/login", showLogin);
router.post("/account/login", loginValidation, loginUser);
router.post("/account/logout", logoutUser);

// Require authentication for the account page
router.get("/account/profile", requireLogin, accountPage);

// Allow employees and owners to access the employee dashboard.
router.get(
  "/dashboard/employee",
  requireRole("employee", "owner"),
  employeeDashboard,
);

// Allow only owners to access the owner dashboard.
router.get("/dashboard/owner", requireRole("owner"), ownerDashboard);

const reviewValidation = [
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5."),

  body("reviewText")
    .trim()
    .notEmpty()
    .withMessage("Review text is required.")
    .isLength({ min: 10, max: 2000 })
    .withMessage("Review text must be between 10 and 2,000 characters."),
];

const serviceRequestValidation = [
  body("vehicleId").isInt({ min: 1 }).withMessage("Please select a vehicle."),

  body("serviceType")
    .trim()
    .notEmpty()
    .withMessage("Service type is required.")
    .isLength({ min: 2, max: 100 })
    .withMessage("Service type must be between 2 and 100 characters."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required.")
    .isLength({ min: 10, max: 2000 })
    .withMessage("Description must be between 10 and 2,000 characters."),
];

const serviceUpdateValidation = [
  body("status")
    .isIn(["Submitted", "In Progress", "Completed"])
    .withMessage("A valid service-request status is required."),

  body("employeeNotes")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Employee notes must be 2,000 characters or fewer."),
];

const employeeVehicleValidation = [
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be zero or greater."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required.")
    .isLength({ max: 2000 })
    .withMessage("Description must be 2,000 characters or fewer."),

  body("isAvailable")
    .isBoolean()
    .withMessage("Availability must be true or false."),
];

const categoryValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required.")
    .isLength({ min: 2, max: 100 })
    .withMessage("Category name must be between 2 and 100 characters."),

  body("description")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Category description must be 1,000 characters or fewer."),
];

const ownerVehicleValidation = [
  body("categoryId")
    .isInt({ min: 1 })
    .withMessage("A valid category is required."),

  body("year")
    .isInt({ min: 1886 })
    .withMessage("Vehicle year must be valid."),

  body("make")
    .trim()
    .notEmpty()
    .withMessage("Vehicle make is required.")
    .isLength({ max: 100 })
    .withMessage("Vehicle make must be 100 characters or fewer."),

  body("model")
    .trim()
    .notEmpty()
    .withMessage("Vehicle model is required.")
    .isLength({ max: 100 })
    .withMessage("Vehicle model must be 100 characters or fewer."),

  body("price")
    .isFloat({ min: 0 })
    .withMessage("Vehicle price must be zero or greater."),

  body("mileage")
    .isInt({ min: 0 })
    .withMessage("Vehicle mileage must be zero or greater."),

  body("color")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 50 })
    .withMessage("Vehicle color must be 50 characters or fewer."),

  body("description")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Vehicle description must be 2,000 characters or fewer."),

  body("isAvailable")
    .isBoolean()
    .withMessage("Availability must be true or false."),

  body("isFeatured")
    .isBoolean()
    .withMessage("Featured status must be true or false."),
];

const imageValidation = [
  body("imageUrl")
    .trim()
    .notEmpty()
    .withMessage("Image URL is required."),

  body("altText")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Alt text must be 255 characters or fewer."),

  body("displayOrder")
    .isInt({ min: 1 })
    .withMessage("Display order must be at least 1."),
];

// Owner category-management routes.
router.post(
  "/dashboard/owner/categories",
  requireRole("owner"),
  categoryValidation,
  createOwnerCategory,
);

router.post(
  "/dashboard/owner/categories/:categoryId/update",
  requireRole("owner"),
  categoryValidation,
  updateOwnerCategory,
);

router.post(
  "/dashboard/owner/categories/:categoryId/delete",
  requireRole("owner"),
  deleteOwnerCategory,
);

// Owner vehicle-management routes.
router.post(
  "/dashboard/owner/vehicles",
  requireRole("owner"),
  ownerVehicleValidation,
  createOwnerVehicle,
);

router.post(
  "/dashboard/owner/vehicles/:vehicleId/update",
  requireRole("owner"),
  ownerVehicleValidation,
  updateOwnerVehicle,
);

router.post(
  "/dashboard/owner/vehicles/:vehicleId/delete",
  requireRole("owner"),
  deleteOwnerVehicle,
);

// Owner vehicle-image routes.
router.post(
  "/dashboard/owner/vehicles/:vehicleId/images",
  requireRole("owner"),
  imageValidation,
  createOwnerVehicleImage,
);

router.post(
  "/dashboard/owner/images/:imageId/delete",
  requireRole("owner"),
  deleteOwnerVehicleImage,
);

// Owner user-management route.
router.post(
  "/dashboard/owner/users/:userId/role",
  requireRole("owner"),
  updateOwnerUserRole,
);

router.post(
  "/dashboard/employee/vehicles/:vehicleId/update",
  requireRole("employee", "owner"),
  employeeVehicleValidation,
  updateEmployeeVehicleInformation,
);

// Service-request routes for logged-in users.
router.get(
  "/account/service-requests/new",
  requireLogin,
  showServiceRequestForm,
);

router.post(
  "/account/service-requests",
  requireLogin,
  serviceRequestValidation,
  submitServiceRequest,
);

router.get("/account/service-requests", requireLogin, showUserServiceRequests);

router.get(
  "/account/service-requests/:serviceRequestId",
  requireLogin,
  showUserServiceRequest,
);

// Service-request routes for employees and owners.
router.get(
  "/dashboard/employee/service-requests",
  requireRole("employee", "owner"),
  showEmployeeServiceRequests,
);

router.post(
  "/dashboard/employee/service-requests/:serviceRequestId/update",
  requireRole("employee", "owner"),
  serviceUpdateValidation,
  updateEmployeeServiceRequest,
);

// Review routes for logged-in users.
router.get("/inventory/:vehicleId/reviews/new", requireLogin, showReviewForm);

router.post(
  "/inventory/:vehicleId/reviews",
  requireLogin,
  reviewValidation,
  submitReview,
);

router.get("/reviews/:reviewId/edit", requireLogin, showEditReview);

router.post(
  "/reviews/:reviewId/edit",
  requireLogin,
  reviewValidation,
  updateReview,
);

router.post("/reviews/:reviewId/delete", requireLogin, deleteReview);

// Employee review moderation routes.
router.get(
  "/dashboard/employee/reviews",
  requireRole("employee", "owner"),
  showReviewModeration,
);

router.post(
  "/dashboard/employee/reviews/:reviewId/approve",
  requireRole("employee", "owner"),
  approvePendingReview,
);

router.post(
  "/dashboard/employee/reviews/:reviewId/delete",
  requireRole("employee", "owner"),
  deleteModeratedReview,
);

export default router;
