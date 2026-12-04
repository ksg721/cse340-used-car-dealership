import {
  getFilteredVehicles,
  getVehicleById,
  getInventoryFilterOptions,
} from "../../models/inventory/inventory.js";
import { getAllCategories } from "../../models/inventory/categories.js";
import { getImagesByVehicleId } from "../../models/inventory/vehicle-images.js";
import { getReviewsByVehicleId } from "../../models/forms/review.js";

// Convert a query-string value into a safe positive number for filtering.
const parseFilterNumber = (value) => {
  if (value === undefined || value === "") {
    return null;
  }

  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : null;
};

// Collect and normalize the inventory filter values from the request URL.
const getInventoryFilters = (query) => ({
  make: typeof query.make === "string" ? query.make.trim() : "",
  color: typeof query.color === "string" ? query.color.trim() : "",
  minYear: parseFilterNumber(query.minYear),
  maxYear: parseFilterNumber(query.maxYear),
  minPrice: parseFilterNumber(query.minPrice),
  maxPrice: parseFilterNumber(query.maxPrice),
  minMileage: parseFilterNumber(query.minMileage),
  maxMileage: parseFilterNumber(query.maxMileage),
});

// Display all available vehicles
const inventoryList = async (req, res, next) => {
  try {
    const filters = getInventoryFilters(req.query);
    const filtersActive = Object.values(filters).some(
      (value) => value !== null && value !== "",
    );

    // Inventory results, categories, and filter choices can load together.
    const [vehicles, categories, filterOptions] = await Promise.all([
      getFilteredVehicles(filters),
      getAllCategories(),
      getInventoryFilterOptions(),
    ]);

    res.render("inventory/list", {
      title: "Vehicle Inventory",
      vehicles,
      categories,
      selectedCategoryId: null,
      filters,
      filterOptions,
      filterAction: "/inventory",
      filtersActive,
    });
  } catch (error) {
    next(error);
  }
};

// Display vehicles from one category
const inventoryByCategory = async (req, res, next) => {
  try {
    const categoryId = Number(req.params.categoryId);
    const filters = getInventoryFilters(req.query);
    const filtersActive = Object.values(filters).some(
      (value) => value !== null && value !== "",
    );

    // If category ID is not valid then 404
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      const error = new Error("Invalid category");
      error.status = 404;
      return next(error);
    }

    const [vehicles, categories, filterOptions] = await Promise.all([
      getFilteredVehicles({ ...filters, categoryId }),
      getAllCategories(),
      getInventoryFilterOptions(),
    ]);

    // Match the requested ID to the loaded categories for the page heading.
    const selectedCategory = categories.find(
      (category) => category.categoryId === categoryId,
    );

    // If the category does not exist then 404
    if (!selectedCategory) {
      const error = new Error("Category not found.");
      error.status = 404;
      return next(error);
    }

    res.render("inventory/list", {
      title: `${selectedCategory.name} Inventory`,
      vehicles,
      categories,
      selectedCategoryId: categoryId,
      filters,
      filterOptions,
      filterAction: `/inventory/category/${categoryId}`,
      filtersActive,
    });
  } catch (error) {
    next(error);
  }
};

// Display details for one vehicle
const vehicleDetail = async (req, res, next) => {
  try {
    const vehicleId = Number(req.params.vehicleId);

    // If vehicle ID is not valid then 404
    if (!Number.isInteger(vehicleId) || vehicleId <= 0) {
      const error = new Error("Invalid vehicle");
      error.status = 404;
      return next(error);
    }

    // The detail page needs all three related data sets before it can render.
    const [vehicle, images, reviews] = await Promise.all([
      getVehicleById(vehicleId),
      getImagesByVehicleId(vehicleId),
      getReviewsByVehicleId(vehicleId),
    ]);

    // If selected vehicle does not exist then 404
    if (!vehicle) {
      const error = new Error("Vehicle not found.");
      error.status = 404;
      return next(error);
    }

    res.render("inventory/detail", {
      title: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      vehicle,
      images,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

export { inventoryList, inventoryByCategory, vehicleDetail };
