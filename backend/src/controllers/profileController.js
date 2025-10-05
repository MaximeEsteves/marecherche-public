// backend/src/controllers/profileController.js
import User from "../models/User.js";

// Récupère le profil de l'utilisateur connecté
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
    res.json(user);
  } catch (error) {
    console.error("Erreur getProfile:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Met à jour le profil de l'utilisateur connecté
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });

    if (req.file) {
      user.resume = `/uploads/${req.file.filename}`;
    }

    if (req.body.firstName) user.firstName = req.body.firstName;
    if (req.body.lastName) user.lastName = req.body.lastName;
    if (req.body.email) user.email = req.body.email;

    if (req.body.jobTitles) {
      user.jobTitles = Array.isArray(req.body.jobTitles)
        ? req.body.jobTitles
        : JSON.parse(req.body.jobTitles);
    }

    if (req.body.contrat) {
      user.contrat = Array.isArray(req.body.contrat)
        ? req.body.contrat
        : JSON.parse(req.body.contrat);
    }

    if (req.body.selectedModel !== undefined) {
      user.selectedModel = parseInt(req.body.selectedModel, 10);
    }

    if (req.body.selectedModelText !== undefined) {
      user.selectedModelText = req.body.selectedModelText;
    }

    await user.save();
    res.json({ ok: true, user });
  } catch (err) {
    console.error("PUT /api/profile error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
};
