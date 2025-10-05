// backend/src/models/User.js
import mongoose from "mongoose";

const AppliedCompanySchema = new mongoose.Schema(
  {
    companyName: { type: String, default: "" },
    siteWeb: { type: String, default: "" },
    siren: { type: String, default: "" },
    adresse: { type: String, default: "" },
    jobTitle: { type: String, default: "" },
    appliedAt: { type: Date, default: Date.now },
  },
  { _id: false } // pas besoin d'_id unique pour chaque candidature
);

const userSchema = new mongoose.Schema(
  {
    // Identité
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    googleId: { type: String },

    // Profil professionnel
    jobTitles: [{ type: String, maxlength: 50 }],
    contrat: [
      {
        type: String,
        enum: ["Stage", "Alternance", "CDI", "CDD", "Intérim", "Contrat Pro"],
      },
    ],
    resume: { type: String },

    // Modèles de candidature
    selectedModel: { type: Number, default: null },
    selectedModelText: { type: String, default: "" },

    // Réinitialisation de mot de passe
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },

    // Historique des candidatures
    appliedCompanies: { type: [AppliedCompanySchema], default: [] },

    // Limites quotidiennes
    dailyAppliedCount: { type: Number, default: 0 },
    dailyAppliedReset: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);

