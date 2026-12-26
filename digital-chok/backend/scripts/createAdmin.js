require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    const {
      ADMIN_NAME,
      ADMIN_EMAIL,
      ADMIN_PHONE,
      ADMIN_PASSWORD,
      ADMIN_ADDRESS,
      ADMIN_CITY,
      ADMIN_STATE,
    } = process.env;

    // Validate required environment variables
    if (
      !ADMIN_NAME ||
      !ADMIN_EMAIL ||
      !ADMIN_PHONE ||
      !ADMIN_PASSWORD ||
      !ADMIN_ADDRESS ||
      !ADMIN_CITY ||
      !ADMIN_STATE
    ) {
      throw new Error("Please configure all ADMIN_* variables in backend/.env");
    }

    const email = ADMIN_EMAIL.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Invalid admin email address");
    }

    if (
      ADMIN_PASSWORD.length < 8 ||
      Buffer.byteLength(ADMIN_PASSWORD, "utf8") > 72
    ) {
      throw new Error("Admin password must be at least 8 characters and no more than 72 bytes");
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("This email is already registered. Admin was not created.");
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    await User.create({
      name: ADMIN_NAME.trim(),
      email,
      phone: ADMIN_PHONE.trim(),
      password: hashedPassword,
      role: "admin",
      address: {
        address: ADMIN_ADDRESS.trim(),
        city: ADMIN_CITY.trim(),
        state: ADMIN_STATE.trim(),
        country: "India",
      },
    });

    console.log("Admin account created successfully!");
    console.log("Admin Email:", email);
    console.log("Role: admin");

  } catch (error) {
    console.error("Admin Creation Failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();