require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function resetPassword() {
  try {
    const email = process.env.PROVIDER_EMAIL?.trim().toLowerCase();
    const newPassword = process.env.PROVIDER_NEW_PASSWORD;

    if (
      !email ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      throw new Error(
        "Set PROVIDER_EMAIL and a PROVIDER_NEW_PASSWORD of 8-72 bytes"
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("Provider account not found");
    }

    if (user.role !== "provider") {
      throw new Error("The requested account is not a provider");
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    console.log("Provider password reset successfully");

  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

resetPassword();