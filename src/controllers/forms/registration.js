import bcrypt from "bcrypt";
import { createUser, getUserByEmail } from "../../models/users/users.js";
import { validationResult } from "express-validator";

// Display the registration form
const showRegistration = (req, res) => {
  res.render("forms/registration/form", {
    title: "Create an Account",
    errors: [],
    formData: {},
  });
};

// Process a registration form submission
const registerUser = async (req, res, next) => {
  try {
    const validationErrors = validationResult(req);

    if (!validationErrors.isEmpty()) {
      validationErrors.array().forEach((error) => {
        req.flash("error", error.msg);
      });

      return res.redirect("/account/register");
    }

    const firstName = req.body.firstName?.trim();
    const lastName = req.body.lastName?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password || "";

    // Prevent duplicate email addresses
    const existingUser = await getUserByEmail(email);

    if (existingUser) {
      req.flash("error", "An account with that email already exists.");

      return res.redirect("/account/register");
    }

    // Store only a bcrypt password hash
    const passwordHash = await bcrypt.hash(password, 12);

    await createUser({
      firstName,
      lastName,
      email,
      passwordHash,
      role: "user",
    });

    // Send the new user to the Login page
    req.flash(
      "success",
      "Your account was created. Please log in to continue.",
    );

    res.redirect("/account/login");
  } catch (error) {
    next(error);
  }
};

export { showRegistration, registerUser };
