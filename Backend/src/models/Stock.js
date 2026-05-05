import mongoose from "mongoose";

const schema = new mongoose.Schema({
  commodity: String,
  quantity: Number,
  unit: String
});

export default mongoose.model("Stock", schema);