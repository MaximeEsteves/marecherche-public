import mongoose from "mongoose";

const dataContactSchema = new mongoose.Schema({
  siren: { type: String, index: true },
  siteWeb: { type: String },
  email: { type: String },
}, { timestamps: true });

export default mongoose.model("DataContact", dataContactSchema);
