import { validationResult } from "express-validator";
import {
  createContactMessage,
  getAllContactMessages,
  updateContactMessage,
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

// Display contact messages for employees and owners
const employeeContactMessages = async (req, res, next) => {
  try {
    const contactMessages = await getAllContactMessages();

    res.render("forms/contact/responses", {
      title: "Contact Messages",
      contactMessages,
    });
  } catch (error) {
    next(error);
  }
};

// Process an employee response to a contact message.
const updateEmployeeContactMessage = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    return res.redirect("/dashboard/employee/contact-messages");
  }

  const contactMessageId = Number(req.params.contactMessageId);

  // Reject invalid contact-message IDs before querying the database.
  if (!Number.isInteger(contactMessageId) || contactMessageId <= 0) {
    const error = new Error("Invalid contact message.");
    error.status = 404;
    return next(error);
  }

  try {
    const { status, response } = req.body;

    const updatedMessage = await updateContactMessage(
      contactMessageId,
      status,
      response.trim(),
    );

    // Display a 404 page when the message does not exist.
    if (!updatedMessage) {
      const error = new Error("Contact message not found.");
      error.status = 404;
      return next(error);
    }

    req.flash("success", "Contact message updated successfully.");

    res.redirect("/dashboard/employee/contact-messages");
  } catch (error) {
    next(error);
  }
};

export {
  showContactForm,
  submitContactMessage,
  employeeContactMessages,
  updateEmployeeContactMessage,
};
