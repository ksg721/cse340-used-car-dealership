import { validationResult } from "express-validator";
import {
  getServiceRequestById,
  getServiceRequestsByUserId,
  getAllServiceRequests,
  createServiceRequest,
  updateServiceRequest,
  getServiceRequestHistory,
  createServiceRequestHistory,
} from "../../models/forms/service-request.js";
import {
  getAllVehicles,
  getVehicleById,
} from "../../models/inventory/inventory.js";

// Display the service-request form
const showServiceRequestForm = async (req, res, next) => {
  try {
    const vehicles = await getAllVehicles();

    res.render("forms/service-request/form", {
      title: "Request Service",
      vehicles,
    });
  } catch (error) {
    next(error);
  }
};

// Save a new service request
const submitServiceRequest = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    return res.redirect("/account/service-requests/new");
  }

  try {
    const vehicleId = Number(req.body.vehicleId);
    const vehicle = await getVehicleById(vehicleId);

    if (!vehicle) {
      req.flash("error", "The selected vehicle could not be found.");
      return res.redirect("/account/service-requests/new");
    }

    const serviceRequest = await createServiceRequest({
      userId: req.session.user.userId,
      vehicleId,
      serviceType: req.body.serviceType.trim(),
      description: req.body.description.trim(),
    });

    await createServiceRequestHistory({
      serviceRequestId: serviceRequest.serviceRequestId,
      changedByUserId: req.session.user.userId,
      oldStatus: null,
      newStatus: "Submitted",
      note: "Service request was submitted.",
    });

    req.flash("success", "Your service request was submitted.");
    res.redirect("/account/service-requests");
  } catch (error) {
    next(error);
  }
};

// Display the logged-in user's service requests
const showUserServiceRequests = async (req, res, next) => {
  try {
    const serviceRequests = await getServiceRequestsByUserId(
      req.session.user.userId,
    );

    res.render("forms/service-request/history", {
      title: "My Service Requests",
      serviceRequests,
    });
  } catch (error) {
    next(error);
  }
};

// Display one service request and its status history
const showUserServiceRequest = async (req, res, next) => {
  try {
    const serviceRequestId = Number(req.params.serviceRequestId);

    if (!Number.isInteger(serviceRequestId) || serviceRequestId <= 0) {
      const error = new Error("Invalid service request.");
      error.status = 404;
      return next(error);
    }

    const serviceRequest = await getServiceRequestById(serviceRequestId);

    // Users may view only requests that belong to their own account.
    if (
      !serviceRequest ||
      serviceRequest.userId !== req.session.user.userId
    ) {
      const error = new Error("Service request not found.");
      error.status = 404;
      return next(error);
    }

    const history = await getServiceRequestHistory(serviceRequestId);

    res.render("forms/service-request/detail", {
      title: "Service Request Details",
      serviceRequest,
      history,
    });
  } catch (error) {
    next(error);
  }
};

// Display all service requests for employees and owners
const showEmployeeServiceRequests = async (req, res, next) => {
  try {
    const serviceRequests = await getAllServiceRequests();

    res.render("forms/service-request/employee", {
      title: "Service Requests",
      serviceRequests,
    });
  } catch (error) {
    next(error);
  }
};

// Update a service request as an employee or owner
const updateEmployeeServiceRequest = async (req, res, next) => {
  const errors = validationResult(req);
  const serviceRequestId = Number(req.params.serviceRequestId);

  if (!Number.isInteger(serviceRequestId) || serviceRequestId <= 0) {
    const error = new Error("Invalid service request.");
    error.status = 404;
    return next(error);
  }

  if (!errors.isEmpty()) {
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    return res.redirect("/dashboard/employee/service-requests");
  }

  try {
    const existingRequest = await getServiceRequestById(serviceRequestId);

    if (!existingRequest) {
      const error = new Error("Service request not found.");
      error.status = 404;
      return next(error);
    }

    const status = req.body.status;
    const employeeNotes = req.body.employeeNotes?.trim() || null;

    const updatedRequest = await updateServiceRequest(
      serviceRequestId,
      status,
      employeeNotes,
    );

    // Keep a history record only when the status actually changes.
    if (existingRequest.status !== status) {
      await createServiceRequestHistory({
        serviceRequestId,
        changedByUserId: req.session.user.userId,
        oldStatus: existingRequest.status,
        newStatus: status,
        note: employeeNotes,
      });
    }

    // A successful update returns the changed row from the database.
    if (updatedRequest) {
      req.flash("success", "The service request was updated.");
    }

    res.redirect("/dashboard/employee/service-requests");
  } catch (error) {
    next(error);
  }
};

export {
  showServiceRequestForm,
  submitServiceRequest,
  showUserServiceRequests,
  showUserServiceRequest,
  showEmployeeServiceRequests,
  updateEmployeeServiceRequest,
};
