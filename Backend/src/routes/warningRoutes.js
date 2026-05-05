import express from "express";

const router = express.Router();

let warnings = [];

router.post("/", (req, res) => {
  warnings.push(req.body);
  res.json({ msg: "Saved" });
});

export default router;