// backend/server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import passport from "passport";
import path from "path";

// Configuration des variables d'environnement
dotenv.config();

// Config Google OAuth
import configurePassport from "./config/authGoogle.js";
configurePassport();

// Import des routes
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import citiesRoutes from "./routes/cities.js";
import entreprisesRoutes from "./routes/entreprises.js";
import postulerRoute from "./routes/postuler.js";
import dataContactsRouter from "./routes/dataContact.js";

// Initialisation Express
const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares globaux
app.use(express.json());
app.use(cookieParser());
app.use(cors()); // ⚠️ Ajuste en prod pour restreindre le domaine autorisé
app.use(passport.initialize());

// 📂 Dossier statique (CV / uploads)
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Routes API
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/cities", citiesRoutes);
app.use("/api/entreprises", entreprisesRoutes);
app.use("/api/postuler", postulerRoute);
app.use("/api/dataContacts", dataContactsRouter);

// Connexion MongoDB + lancement serveur
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connecté");
    app.listen(PORT, () =>
      console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ Erreur de connexion MongoDB :", err);
  });
