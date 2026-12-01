import { validationResult } from "express-validator";
import {
  createContactMessage,
  getAllContactMessages,
} from "../../models/forms/contact.js";

// Display the contact form
const showContactForm = (req, res) => {
  res.render("forms/contact/form", {
    title: "Contact Us",
  });
};

// Process a contact form submission
const submitContactMessage = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });
    return res.redirect("/contact");
  }

  try {
    const { name, email, subject, message } = req.body;

    await createContactMessage({
      name,
      email,
      subject,
      message,
    });

    req.flash("success", "Thank you for contacting us. We will respond soon.");

    res.redirect("/contact");
  } catch (error) {
    next(error);
  }
};

// Retrieve contact messages for employees
const employeeContactMessages = async (req, res, next) => {
  try {
    const getAllContactMessages = await getAllContactMessages();

    res.render("forms/contact/response", {
      title: "Contact Message",
      contactMessages,
    });
  } catch (error) {
    next(error);
  }
};

export { showContactForm, submitContactMessage, employeeContactMessages };
