import express from "express";
import Beneficiary from "../models/Beneficiary.js";

const router = express.Router();

// GET all
router.get("/", async (req, res) => {
  const data = await Beneficiary.find();
  res.json(data);
});

// ADD
router.post("/", async (req, res) => {
  const b = new Beneficiary(req.body);
  await b.save();
  res.json(b);
});

// UPDATE
router.put("/:id", async (req, res) => {
  const updated = await Beneficiary.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

// DELETE
router.delete("/:id", async (req, res) => {
  await Beneficiary.findByIdAndDelete(req.params.id);
  res.json({ msg: "Deleted" });
});

export default router;