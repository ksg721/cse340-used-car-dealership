import bcrypt from "bcrypt";
import { validationResult } from "express-validator";
import { getUserByEmail } from "../../models/users/users.js";

// Display the Login form
const showLogin = (req, res) => {
  const message = null;

  res.render("forms/login/form", {
    title: "Log In",
    errors: [],
    message,
  });
};

// Process a Login form submission
const loginUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    // Send all validation failures back through the login form at once.
    if (!errors.isEmpty()) {
      errors.array().forEach((error) => {
        req.flash("error", error.msg);
      });

      return res.redirect("/account/login");
    }

    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password || "";

    if (!email || !password) {
      req.flash("error", "Email and password are required.");
      return res.redirect("/account/login");
    }

    const user = await getUserByEmail(email);

    // Use one generic error for invalid credentials
    if (!user) {
      req.flash("error", "Email or password is incorrect.");
      return res.redirect("/account/login");
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    // Do not reveal whether the email or password was the invalid credential.
    if (!passwordMatches) {
      req.flash("error", "Email or password is incorrect.");
      return res.redirect("/account/login");
    }

    // Regenerate the session after successful authentication
    req.session.regenerate((sessionError) => {
      if (sessionError) {
        return next(sessionError);
      }

      // Store only safe user information in the session
      req.session.user = {
        userId: user.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      };

      req.session.save((saveError) => {
        if (saveError) {
          return next(saveError);
        }

        req.flash("success", `Welcome, ${user.firstName}!`);
        res.redirect("/");
      });
    });
  } catch (error) {
    next(error);
  }
};

// Log the current user out
const logoutUser = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("connect.sid");
    res.redirect("/");
  });
};

export { showLogin, loginUser, logoutUser };
