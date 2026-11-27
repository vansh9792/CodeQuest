
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import User from "./src/models/User.js";

const rl = readline.createInterface({ input, output });

async function main() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    const email = (
      await rl.question("Enter your registered email: ")
    ).trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
      console.log("No account found with that email.");
      return;
    }

    const password = await rl.question(
      "Enter your new password (minimum 8 characters): "
    );

    if (password.length < 8) {
      console.log("Password must contain at least 8 characters.");
      return;
    }

    const confirmation = await rl.question("Confirm your new password: ");

    if (password !== confirmation) {
      console.log("Passwords do not match. No changes were made.");
      return;
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();

    console.log("Password reset successful. You can now log in.");
  } finally {
    rl.close();
    await mongoose.disconnect().catch(() => {});
  }
}

main().catch((error) => {
  console.error("Password reset failed:", error.message);
  process.exitCode = 1;
});
