// backend/scripts/importDatacontact.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import DataContact from "./src/models/DataContact.js";

const MONGO_URI = process.env.MONGO_URI;

async function main() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log("Connected to MongoDB");

  // Exemple d'entrées à ajouter — modifie comme tu veux
  const samples = [
    {
      siren: "00000000",
      siteWeb: "https://maximeesteves.vercel.app",
      email: "votre_mail_test@gmail.com",
    },
  ];

  for (const s of samples) {
    // upsert par siren si existant
    if (s.siren) {
      await DataContact.findOneAndUpdate(
        { siren: String(s.siren).trim() },
        { $set: s },
        { upsert: true, new: true }
      );
      console.log("Upserted DataContact for siren:", s.siren);
    } else if (s.name) {
      // fallback par nom
      await DataContact.findOneAndUpdate(
        { nameNormalized: (s.name || "").toLowerCase().trim() },
        { $set: s },
        { upsert: true, new: true }
      );
      console.log("Upserted DataContact for name:", s.name);
    }
  }

  await mongoose.disconnect();
  console.log("Disconnected.");
}

main().catch((err) => {
  console.error("Import error:", err);
  process.exit(1);
});
