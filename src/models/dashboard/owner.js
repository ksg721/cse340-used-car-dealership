import { getAllUsers } from "../users/users.js";
import { getAllCategories } from "../inventory/categories.js";
import { getAllVehiclesForManagement } from "../inventory/inventory.js";
import { getImagesByVehicleId } from "../inventory/vehicle-images.js";
import { getRecentActivity } from "../activity/activity.js";

// Retrieve the data needed for the owner dashboard
const getOwnerDashboardData = async () => {
  // Independent dashboard queries can run at the same time.
  const [users, categories, vehicles, activity] = await Promise.all([
    getAllUsers(),
    getAllCategories(),
    getAllVehiclesForManagement(),
    getRecentActivity(),
  ]);

  // Add each vehicle's images before sending the combined dashboard data.
  const vehiclesWithImages = await Promise.all(
    vehicles.map(async (vehicle) => ({
      ...vehicle,
      images: await getImagesByVehicleId(vehicle.vehicleId),
    })),
  );

  return {
    users,
    categories,
    vehicles: vehiclesWithImages,
    activity,
  };
};

export { getOwnerDashboardData };
