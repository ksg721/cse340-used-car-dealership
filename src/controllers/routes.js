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
import {
  registrationValidation,
  loginValidation,
  contactValidation,
  contactResponseValidation,
  reviewValidation,
  serviceRequestValidation,
  serviceUpdateValidation,
  employeeVehicleValidation,
  categoryValidation,
  ownerVehicleValidation,
  imageValidation,
} from "../middleware/validation.js";
import {
  showContactForm,
  submitContactMessage,
  employeeContactMessages,
  updateEmployeeContactMessage,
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
  contactValidation,
  submitContactMessage,
);

// Allow employees and owners to view contact messages
router.get(
  "/dashboard/employee/contact-messages",
  requireRole("employee", "owner"),
  employeeContactMessages,
);

// Allow employees and owners to respond to contact messages.
router.post(
  "/dashboard/employee/contact-messages/:contactMessageId/update",
  requireRole("employee", "owner"),
  contactResponseValidation,
  updateEmployeeContactMessage,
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
