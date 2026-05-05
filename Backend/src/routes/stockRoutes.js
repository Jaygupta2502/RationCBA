import express from "express";
import Stock from "../models/Stock.js";

const router = express.Router();

// GET all stock
router.get("/", async (req, res) => {
  const data = await Stock.find();
  res.json(data);
});

// UPDATE stock
router.put("/:commodity", async (req, res) => {
  const { quantity } = req.body;

  const updated = await Stock.findOneAndUpdate(
    { commodity: req.params.commodity },
    { quantity },
    {
      new: true,
      upsert: true   // 🔥 THIS IS THE KEY FIX
    }
  );

  res.json(updated);
});

export default router;