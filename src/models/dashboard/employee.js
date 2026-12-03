import db from "../db.js";

// Retrieve employee dashboard totals
const getEmployeeDashboardStats = async () => {
  const sql = `
        SELECT
            (SELECT COUNT(*) FROM vehicles) AS "vehicleCount",
            (SELECT COUNT(*)
             FROM vehicles
             WHERE is_available = TRUE) AS "availableVehicleCount",
            (SELECT COUNT(*)
             FROM reviews
             WHERE is_approved = FALSE) AS "pendingReviewCount",
            (SELECT COUNT(*)
             FROM service_requests
             WHERE status = 'Submitted') AS "submittedRequestCount",
            (SELECT COUNT(*)
             FROM service_requests
             WHERE status = 'In Progress') AS "inProgressRequestCount",
            (SELECT COUNT(*)
             FROM contact_messages
             WHERE status = 'Received') AS "unreadContactCount";
    `;

  const result = await db.query(sql);

  return result.rows[0];
};

// Retrieve all vehicles for employee management
const getEmployeeVehicles = async () => {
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

// Update employee-editable vehicle fields
const updateEmployeeVehicle = async (
  vehicleId,
  price,
  description,
  isAvailable,
) => {
  const sql = `
        UPDATE vehicles
        SET
            price = $1,
            description = $2,
            is_available = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE vehicle_id = $4
        RETURNING
            vehicle_id AS "vehicleId",
            price,
            description,
            is_available AS "isAvailable";
    `;

  const result = await db.query(sql, [
    price,
    description,
    isAvailable,
    vehicleId,
  ]);

  return result.rows[0] || null;
};

export {
  getEmployeeDashboardStats,
  getEmployeeVehicles,
  updateEmployeeVehicle,
};
