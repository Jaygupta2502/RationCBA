import express from "express";
import Distribution from "../models/Distribution.js";

const router = express.Router();

// GET
router.get("/", async (req, res) => {
  const data = await Distribution.find();
  res.json(data);
});

// POST
router.post("/", async (req, res) => {
  const dist = new Distribution(req.body);
  await dist.save();
  res.json(dist);
});

export default router;