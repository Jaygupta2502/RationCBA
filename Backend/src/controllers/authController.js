import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  const { username, password, role } = req.body;
  console.log("BODY:", req.body);
  const user = await User.findOne({ username, role });
  if (!user) return res.status(400).json({ msg: "User not found" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);

  res.json({ token, role: user.role });
};

export const register = async (req, res) => {
  try {
    console.log("REGISTER BODY:", req.body); // DEBUG

    const { username, password, role } = req.body;

    if (!username || !password || !role) {
      return res.status(400).json({ msg: "All fields required" });
    }

    // check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists" });
    }

    // hash password
    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      username: username.trim(),
      password: hashed,
      role: role.trim()
    });

    await user.save();

    console.log("USER SAVED:", user); // DEBUG

    res.json({ msg: "User registered successfully" });

  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ msg: "Server error" });
  }
};