import { body } from "express-validator";

// Validate registration forms.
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

  // Compare the confirmation field with the original password.
  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords must match."),
];

// Validate login forms.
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

// Validate contact forms.
const contactValidation = [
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
];

// Validate employee responses to contact messages.
const contactResponseValidation = [
  body("status")
    .isIn(["Received", "Replied", "Closed"])
    .withMessage("A valid contact-message status is required."),

  body("response")
    .trim()
    .notEmpty()
    .withMessage("A response is required.")
    .isLength({ min: 10, max: 2000 })
    .withMessage("The response must be between 10 and 2,000 characters."),
];

// Validate review forms.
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

// Validate service-request forms.
const serviceRequestValidation = [
  body("vehicleId")
    .isInt({ min: 1 })
    .withMessage("Please select a vehicle."),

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

  // Employee notes may be omitted, but cannot exceed the database limit.
  body("employeeNotes")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Employee notes must be 2,000 characters or fewer."),
];

// Validate employee and owner vehicle forms.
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

export {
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
};
