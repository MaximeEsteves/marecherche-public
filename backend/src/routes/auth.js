// routes/auth.js
import express from "express";
import passport from "passport";
import { register, login, oauthCallback, forgotPassword, resetPassword } from "../controllers/authController.js";

const router = express.Router();

// ─────────────────────────────────────────────
// [EXPORT DEFAULT] Routes d'authentification
// ─────────────────────────────────────────────

// Inscription classique
router.post("/register", register);

// Connexion classique
router.post("/login", login);

// Démarrage OAuth Google
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

// Callback OAuth Google
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/auth/failure`,
  }),
  oauthCallback
);

// mot de passe oublié / reset
router.post("/forgot", forgotPassword);
router.post("/reset", resetPassword);

export default router;
