// backend/src/routes/dataContact.js
import express from "express";
import DataContact from "../models/DataContact.js";
import { body, validationResult } from "express-validator";

const router = express.Router();

// Création ou mise à jour des contact entreprise par siren
router.post(
  "/",
  [
    body("siren").isString().notEmpty(),
    body("email").optional().isString(),
    body("siteWeb").optional().isString(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { siren, email = "", siteWeb = "" } = req.body;

    try {
      const doc = await DataContact.findOneAndUpdate(
        { siren },
        { $set: { email, siteWeb, updatedAt: new Date() } },
        { upsert: true, new: true }
      );
      res.json({ ok: true, testContact: doc });
    } catch (err) {
      console.error("testContacts POST err:", err);
      res.status(500).json({ error: "Erreur serveur" });
    }
  }
);

// Récupérer un contact par siren
router.get("/:siren", async (req, res) => {
  try {
    const doc = await DataContact.findOne({ siren: req.params.siren }).lean();
    if (!doc) return res.status(404).json({ error: "Non trouvé" });
    res.json(doc);
  } catch (err) {
    console.error("testContacts GET err:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Supprimer un contact par siren
router.delete("/:siren", async (req, res) => {
  try {
    await DataContact.deleteOne({ siren: req.params.siren });
    res.json({ ok: true });
  } catch (err) {
    console.error("testContacts DELETE err:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
