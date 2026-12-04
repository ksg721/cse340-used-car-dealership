import { getFeaturedVehicles } from "../models/inventory/inventory.js";

// Display the home page with featured vehicles.
const homePage = async (req, res, next) => {
  try {
    const featuredVehicles = await getFeaturedVehicles();

    res.render("home", {
      title: "Summit Select Autos",
      featuredVehicles,
      currentYear: new Date().getFullYear(),
    });
  } catch (error) {
    next(error);
  }
};

// Display the account page for logged-in users.
const accountPage = (req, res) => {
  res.render("dashboard", {
    title: "My Account",
  });
};

export { homePage, accountPage };
