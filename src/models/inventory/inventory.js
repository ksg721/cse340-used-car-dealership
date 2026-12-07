import db from "../db.js";

// Retrieve featured vehicles for the home page
const getFeaturedVehicles = async () => {
  const sql = `
        SELECT
            v.vehicle_id AS "vehicleId",
            v.category_id AS "categoryId",
            c.name AS "categoryName",
            v.year,
            v.make,
            v.model,
            v.price,
            v.mileage,
            v.color,
            v.description,
            v.is_available AS "isAvailable",
            v.is_featured AS "isFeatured",
            (
                SELECT vi.image_url
                FROM vehicle_images vi
                WHERE vi.vehicle_id = v.vehicle_id
                ORDER BY vi.display_order, vi.image_id
                LIMIT 1
            ) AS "imageUrl"
        FROM vehicles v
        JOIN categories c
            ON c.category_id = v.category_id
        WHERE v.is_featured = TRUE
          AND v.is_available = TRUE
        ORDER BY v.created_at DESC;
    `;

  const result = await db.query(sql);
  return result.rows;
};

// Retrieve available vehicles using optional inventory filters
const getFilteredVehicles = async (filters = {}) => {
  const conditions = ["v.is_available = TRUE"];
  const parameters = [];

  const addParameter = (condition, value) => {
    parameters.push(value);
    conditions.push(condition.replace("?", `$${parameters.length}`));
  };

  if (filters.categoryId) {
    addParameter("v.category_id = ?", filters.categoryId);
  }

  if (filters.make) {
    addParameter("v.make = ?", filters.make);
  }

  if (filters.color) {
    addParameter("v.color = ?", filters.color);
  }

  if (filters.minYear) {
    addParameter("v.year >= ?", filters.minYear);
  }

  if (filters.maxYear) {
    addParameter("v.year <= ?", filters.maxYear);
  }

  if (filters.minPrice) {
    addParameter("v.price >= ?", filters.minPrice);
  }

  if (filters.maxPrice) {
    addParameter("v.price <= ?", filters.maxPrice);
  }

  if (filters.minMileage) {
    addParameter("v.mileage >= ?", filters.minMileage);
  }

  if (filters.maxMileage) {
    addParameter("v.mileage <= ?", filters.maxMileage);
  }

  const sql = `
        SELECT
            v.vehicle_id AS "vehicleId",
            v.category_id AS "categoryId",
            c.name AS "categoryName",
            v.year,
            v.make,
            v.model,
            v.price,
            v.mileage,
            v.color,
            v.description,
            v.is_available AS "isAvailable",
            v.is_featured AS "isFeatured",
            (
                SELECT vi.image_url
                FROM vehicle_images vi
                WHERE vi.vehicle_id = v.vehicle_id
                ORDER BY vi.display_order, vi.image_id
                LIMIT 1
            ) AS "imageUrl"
        FROM vehicles v
        JOIN categories c
            ON c.category_id = v.category_id
        WHERE ${conditions.join("\n          AND ")}
        ORDER BY v.created_at DESC;
    `;

  const result = await db.query(sql, parameters);
  return result.rows;
};

// Retrieve all available vehicles
const getAllVehicles = async () => getFilteredVehicles();

// Retrieve distinct values used by the inventory filter controls
const getInventoryFilterOptions = async () => {
  const sql = `
        SELECT
            ARRAY_AGG(DISTINCT make ORDER BY make) AS makes,
            ARRAY_AGG(DISTINCT color ORDER BY color) FILTER (WHERE color IS NOT NULL) AS colors
        FROM vehicles
        WHERE is_available = TRUE;
    `;

  const result = await db.query(sql);
  return {
    makes: result.rows[0].makes || [],
    colors: result.rows[0].colors || [],
  };
};

// Retrieve all vehicles for owner management
const getAllVehiclesForManagement = async () => {
  const sql = `
        SELECT
            v.vehicle_id AS "vehicleId",
            v.category_id AS "categoryId",
            c.name AS "categoryName",
            v.year,
            v.make,
            v.model,
            v.price,
            v.mileage,
            v.color,
            v.description,
            v.is_available AS "isAvailable",
            v.is_featured AS "isFeatured"
        FROM vehicles v
        JOIN categories c
            ON c.category_id = v.category_id
        ORDER BY v.created_at DESC;
    `;

  const result = await db.query(sql);
  return result.rows;
};

// Retrieve available vehicles by category
const getVehiclesByCategory = async (categoryId) =>
  getFilteredVehicles({ categoryId });

// Retrieve one vehicle by its ID
const getVehicleById = async (vehicleId) => {
  const sql = `
        SELECT
            v.vehicle_id AS "vehicleId",
            v.category_id AS "categoryId",
            c.name AS "categoryName",
            v.year,
            v.make,
            v.model,
            v.price,
            v.mileage,
            v.color,
            v.description,
            v.is_available AS "isAvailable",
            v.is_featured AS "isFeatured"
        FROM vehicles v
        JOIN categories c
            ON c.category_id = v.category_id
        WHERE v.vehicle_id = $1;
    `;

  const result = await db.query(sql, [vehicleId]);
  return result.rows[0] || null;
};

// Add a new vehicle to the inventory
const createVehicle = async (vehicle) => {
  const sql = `
        INSERT INTO vehicles (
            category_id,
            year,
            make,
            model,
            price,
            mileage,
            color,
            description,
            is_available,
            is_featured
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING
            vehicle_id AS "vehicleId",
            category_id AS "categoryId",
            year,
            make,
            model,
            price,
            mileage,
            color,
            description,
            is_available AS "isAvailable",
            is_featured AS "isFeatured";
    `;

  const parameters = [
    vehicle.categoryId,
    vehicle.year,
    vehicle.make,
    vehicle.model,
    vehicle.price,
    vehicle.mileage,
    vehicle.color,
    vehicle.description,
    vehicle.isAvailable,
    vehicle.isFeatured,
  ];

  const result = await db.query(sql, parameters);
  return result.rows[0];
};

// Update an existing vehicle
const updateVehicle = async (vehicleId, vehicle) => {
  const sql = `
        UPDATE vehicles
        SET
            category_id = $1,
            year = $2,
            make = $3,
            model = $4,
            price = $5,
            mileage = $6,
            color = $7,
            description = $8,
            is_available = $9,
            is_featured = $10,
            updated_at = CURRENT_TIMESTAMP
        WHERE vehicle_id = $11
        RETURNING
            vehicle_id AS "vehicleId",
            category_id AS "categoryId",
            year,
            make,
            model,
            price,
            mileage,
            color,
            description,
            is_available AS "isAvailable",
            is_featured AS "isFeatured";
    `;

  const parameters = [
    vehicle.categoryId,
    vehicle.year,
    vehicle.make,
    vehicle.model,
    vehicle.price,
    vehicle.mileage,
    vehicle.color,
    vehicle.description,
    vehicle.isAvailable,
    vehicle.isFeatured,
    vehicleId,
  ];

  const result = await db.query(sql, parameters);
  return result.rows[0] || null;
};

// Delete a vehicle by its ID
const deleteVehicle = async (vehicleId) => {
  const sql = `
        DELETE FROM vehicles
        WHERE vehicle_id = $1
        RETURNING vehicle_id AS "vehicleId";
    `;

  const result = await db.query(sql, [vehicleId]);
  return result.rows[0] || null;
};

export {
  getFeaturedVehicles,
  getFilteredVehicles,
  getAllVehicles,
  getInventoryFilterOptions,
  getAllVehiclesForManagement,
  getVehiclesByCategory,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
