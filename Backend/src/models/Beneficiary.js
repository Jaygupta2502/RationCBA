import mongoose from "mongoose";

const schema = new mongoose.Schema({
  rationCardNumber: String,
  name: String,
  aadhaarNumber: String,
  mobileNumber: String,
  state: String,
  city: String,
  region: String
});

export default mongoose.model("Beneficiary", schema);