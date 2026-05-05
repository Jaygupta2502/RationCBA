import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import dotenv from "dotenv";
import User from "./src/models/User.js";
import bcrypt from "bcryptjs";

dotenv.config();

const createAdmin = async () => {
  try {
    const admin = await User.findOne({ role: "admin" });

    if (!admin) {
      const hashed = await bcrypt.hash("admin123", 10);

      await User.create({
        username: "admin",
        password: hashed,
        role: "admin"
      });

      console.log("✅ Default Admin Created (admin / admin123)");
    } else {
      console.log("ℹ️ Admin already exists");
    }
  } catch (error) {
    console.error("Error creating admin:", error);
  }
};

connectDB().then(() => {
  createAdmin();
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));