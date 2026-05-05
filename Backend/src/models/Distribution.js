import mongoose from "mongoose";

const schema = new mongoose.Schema({
  rationCardNumber: String,
  beneficiaryName: String,
  date: String,
  items: Array,
  totalAmount: Number,
  city: String,
  region: String,
  state: String
});

export default mongoose.model("Distribution", schema);