// backend/src/routes/profile.js
import express from "express";
import { updateProfile, getProfile } from "../controllers/profileController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getProfile);

// route mise à jour pour accepter le fichier PDF
router.put("/", authMiddleware, upload.single("resume"), updateProfile);

export default router;
