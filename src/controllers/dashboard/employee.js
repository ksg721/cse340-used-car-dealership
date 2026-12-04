import { validationResult } from "express-validator";
import {
  getEmployeeDashboardStats,
  getEmployeeVehicles,
  updateEmployeeVehicle,
} from "../../models/dashboard/employee.js";

// Display the employee dashboard
const employeeDashboard = async (req, res, next) => {
  try {
    const [stats, vehicles] = await Promise.all([
      getEmployeeDashboardStats(),
      getEmployeeVehicles(),
    ]);

    res.render("dashboard/employee", {
      title: "Employee Dashboard",
      stats,
      vehicles,
    });
  } catch (error) {
    next(error);
  }
};

// Update employee-editable vehicle information
const updateEmployeeVehicleInformation = async (req, res, next) => {
  const errors = validationResult(req);
  const vehicleId = Number(req.params.vehicleId);

  // Reject invalid route parameters before querying the database.
  if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
    const error = new Error("Invalid vehicle.");
    error.status = 404;
    return next(error);
  }

  if (!errors.isEmpty()) {
    // Return validation messages through flash storage so the dashboard can display them.
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    return res.redirect("/dashboard/employee");
  }

  try {
    const updatedVehicle = await updateEmployeeVehicle(
      vehicleId,
      Number(req.body.price),
      req.body.description.trim(),
      req.body.isAvailable === "true",
    );

    if (!updatedVehicle) {
      const error = new Error("Vehicle not found.");
      error.status = 404;
      return next(error);
    }

    req.flash("success", "Vehicle information was updated.");

    res.redirect("/dashboard/employee");
  } catch (error) {
    next(error);
  }
};

export { employeeDashboard, updateEmployeeVehicleInformation };
