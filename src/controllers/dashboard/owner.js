import { validationResult } from "express-validator";
import { getOwnerDashboardData } from "../../models/dashboard/owner.js";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../models/inventory/categories.js";
import {
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from "../../models/inventory/inventory.js";
import {
  createVehicleImage,
  deleteVehicleImage,
} from "../../models/inventory/vehicle-images.js";
import { updateUserRole } from "../../models/users/users.js";
import { createActivity } from "../../models/activity/activity.js";

// Display the owner dashboard
const ownerDashboard = async (req, res, next) => {
  try {
    const dashboardData = await getOwnerDashboardData();

    res.render("dashboard/owner", {
      title: "Owner Dashboard",
      ...dashboardData,
    });
  } catch (error) {
    next(error);
  }
};

// Create a category
const createOwnerCategory = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash("error", error.msg));
    return res.redirect("/dashboard/owner");
  }

  try {
    const category = await createCategory(
      req.body.name.trim(),
      req.body.description?.trim() || null,
    );

    await createActivity({
      userId: req.session.user.userId,
      action: "Created category",
      entityType: "category",
      entityId: category.categoryId,
      details: `Created category: ${category.name}`,
    });

    req.flash("success", "Category created successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    if (error.code === "23505") {
      req.flash("error", "A category with that name already exists.");
      return res.redirect("/dashboard/owner");
    }

    next(error);
  }
};

// Update a category
const updateOwnerCategory = async (req, res, next) => {
  const errors = validationResult(req);
  const categoryId = Number(req.params.categoryId);

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    const error = new Error("Invalid category.");
    error.status = 404;
    return next(error);
  }

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash("error", error.msg));
    return res.redirect("/dashboard/owner");
  }

  try {
    const category = await updateCategory(
      categoryId,
      req.body.name.trim(),
      req.body.description?.trim() || null,
    );

    if (!category) {
      const error = new Error("Category not found.");
      error.status = 404;
      return next(error);
    }

    await createActivity({
      userId: req.session.user.userId,
      action: "Updated category",
      entityType: "category",
      entityId: categoryId,
      details: `Updated category: ${category.name}`,
    });

    req.flash("success", "Category updated successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    if (error.code === "23505") {
      req.flash("error", "A category with that name already exists.");
      return res.redirect("/dashboard/owner");
    }

    next(error);
  }
};

// Delete a category
const deleteOwnerCategory = async (req, res, next) => {
  const categoryId = Number(req.params.categoryId);

  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    const error = new Error("Invalid category.");
    error.status = 404;
    return next(error);
  }

  try {
    const category = await deleteCategory(categoryId);

    if (!category) {
      const error = new Error("Category not found.");
      error.status = 404;
      return next(error);
    }

    await createActivity({
      userId: req.session.user.userId,
      action: "Deleted category",
      entityType: "category",
      entityId: categoryId,
      details: "Deleted a vehicle category.",
    });

    req.flash("success", "Category deleted successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    // PostgreSQL code 23503 indicates that vehicles still reference the category.
    if (error.code === "23503") {
      req.flash("error", "Categories assigned to vehicles cannot be deleted.");
      return res.redirect("/dashboard/owner");
    }

    next(error);
  }
};

// Create a vehicle
const createOwnerVehicle = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash("error", error.msg));
    return res.redirect("/dashboard/owner");
  }

  try {
    const vehicle = await createVehicle({
      categoryId: Number(req.body.categoryId),
      year: Number(req.body.year),
      make: req.body.make.trim(),
      model: req.body.model.trim(),
      price: Number(req.body.price),
      mileage: Number(req.body.mileage),
      color: req.body.color?.trim() || null,
      description: req.body.description?.trim() || null,
      isAvailable: req.body.isAvailable === "true",
      isFeatured: req.body.isFeatured === "true",
    });

    await createActivity({
      userId: req.session.user.userId,
      action: "Created vehicle",
      entityType: "vehicle",
      entityId: vehicle.vehicleId,
      details: `Created vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    });

    req.flash("success", "Vehicle created successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    next(error);
  }
};

// Update a vehicle
const updateOwnerVehicle = async (req, res, next) => {
  const errors = validationResult(req);
  const vehicleId = Number(req.params.vehicleId);

  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    const error = new Error("Invalid vehicle.");
    error.status = 404;
    return next(error);
  }

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash("error", error.msg));
    return res.redirect("/dashboard/owner");
  }

  try {
    const vehicle = await updateVehicle(vehicleId, {
      categoryId: Number(req.body.categoryId),
      year: Number(req.body.year),
      make: req.body.make.trim(),
      model: req.body.model.trim(),
      price: Number(req.body.price),
      mileage: Number(req.body.mileage),
      color: req.body.color?.trim() || null,
      description: req.body.description?.trim() || null,
      isAvailable: req.body.isAvailable === "true",
      isFeatured: req.body.isFeatured === "true",
    });

    if (!vehicle) {
      const error = new Error("Vehicle not found.");
      error.status = 404;
      return next(error);
    }

    await createActivity({
      userId: req.session.user.userId,
      action: "Updated vehicle",
      entityType: "vehicle",
      entityId: vehicleId,
      details: `Updated vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    });

    req.flash("success", "Vehicle updated successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    next(error);
  }
};

// Delete a vehicle
const deleteOwnerVehicle = async (req, res, next) => {
  const vehicleId = Number(req.params.vehicleId);

  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    const error = new Error("Invalid vehicle.");
    error.status = 404;
    return next(error);
  }

  try {
    const vehicle = await deleteVehicle(vehicleId);

    if (!vehicle) {
      const error = new Error("Vehicle not found.");
      error.status = 404;
      return next(error);
    }

    await createActivity({
      userId: req.session.user.userId,
      action: "Deleted vehicle",
      entityType: "vehicle",
      entityId: vehicleId,
      details: "Deleted a vehicle from the inventory.",
    });

    req.flash("success", "Vehicle deleted successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    next(error);
  }
};

// Add an image to a vehicle
const createOwnerVehicleImage = async (req, res, next) => {
  const errors = validationResult(req);
  const vehicleId = Number(req.params.vehicleId);

  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    const error = new Error("Invalid vehicle.");
    error.status = 404;
    return next(error);
  }

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash("error", error.msg));
    return res.redirect("/dashboard/owner");
  }

  try {
    const image = await createVehicleImage(
      vehicleId,
      req.body.imageUrl.trim(),
      req.body.altText?.trim() || null,
      Number(req.body.displayOrder),
    );

    await createActivity({
      userId: req.session.user.userId,
      action: "Added vehicle image",
      entityType: "vehicle_image",
      entityId: image.imageId,
      details: "Added an image to a vehicle.",
    });

    req.flash("success", "Vehicle image added successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    next(error);
  }
};

// Delete a vehicle image
const deleteOwnerVehicleImage = async (req, res, next) => {
  const imageId = Number(req.params.imageId);

  if (!Number.isInteger(imageId) || imageId <= 0) {
    const error = new Error("Invalid image.");
    error.status = 404;
    return next(error);
  }

  try {
    const image = await deleteVehicleImage(imageId);

    if (!image) {
      const error = new Error("Image not found.");
      error.status = 404;
      return next(error);
    }

    await createActivity({
      userId: req.session.user.userId,
      action: "Deleted vehicle image",
      entityType: "vehicle_image",
      entityId: imageId,
      details: "Deleted a vehicle image.",
    });

    req.flash("success", "Vehicle image deleted successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    next(error);
  }
};

// Update a user's role
const updateOwnerUserRole = async (req, res, next) => {
  const userId = Number(req.params.userId);
  const allowedRoles = ["owner", "employee", "user"];

  if (!Number.isInteger(userId) || userId <= 0) {
    const error = new Error("Invalid user.");
    error.status = 404;
    return next(error);
  }

  if (!allowedRoles.includes(req.body.role)) {
    req.flash("error", "A valid user role is required.");
    return res.redirect("/dashboard/owner");
  }

  // Do not allow the owner to remove or change their own administrative access.
  if (userId === req.session.user.userId) {
    req.flash("error", "You cannot change your own owner role.");
    return res.redirect("/dashboard/owner");
  }

  try {
    const user = await updateUserRole(userId, req.body.role);

    if (!user) {
      const error = new Error("User not found.");
      error.status = 404;
      return next(error);
    }

    await createActivity({
      userId: req.session.user.userId,
      action: "Updated user role",
      entityType: "user",
      entityId: userId,
      details: `Changed ${user.email} role to ${user.role}.`,
    });

    req.flash("success", "User role updated successfully.");
    res.redirect("/dashboard/owner");
  } catch (error) {
    next(error);
  }
};

export {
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
};
