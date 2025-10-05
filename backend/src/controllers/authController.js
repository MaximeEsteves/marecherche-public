import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";

//  Génère un JWT à partir de l'ID utilisateur
const genToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// helper : crée le transporteur nodemailer depuis les env
function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// Génère un token (publique), stocke son hash en base et envoie l'email.
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email requis." });

    const emailLower = String(email).toLowerCase();
    const user = await User.findOne({ email: emailLower });

    // Générer et sauvegarder le token uniquement si utilisateur trouvé
    if (user) {
      const token = crypto.randomBytes(20).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      const expires = Date.now() + 60 * 60 * 1000; // 1 heure

      user.resetPasswordToken = tokenHash;
      user.resetPasswordExpires = new Date(expires);
      await user.save();

      const resetUrl = `${(process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "")}/auth/reset?token=${encodeURIComponent(token)}&email=${encodeURIComponent(emailLower)}`;

      const transporter = getTransporter();
      const mailOptions = {
        from: process.env.FROM_EMAIL,
        to: emailLower,
        subject: "Réinitialisation de votre mot de passe",
        text: `Bonjour,

Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le lien ci-dessous pour choisir un nouveau mot de passe (valide 1 heure) :

${resetUrl}

Si vous n'avez pas demandé cette réinitialisation, ignorez ce message.

Cordialement,
L'équipe`,
      };

      transporter.sendMail(mailOptions).catch((err) => {
        console.error("forgotPassword sendMail error:", err);
      });
    }

    // Toujours répondre OK (évite l'énumération d'email)
    return res.json({ ok: true, message: "Si un compte existe, un email de réinitialisation a été envoyé." });
  } catch (err) {
    console.error("forgotPassword error:", err);
    return res.status(500).json({ error: "Erreur serveur" });
  }
};

// Vérifie token, met à jour le mot de passe, efface le token, renvoie JWT
export const resetPassword = async (req, res) => {
  try {
    const { token, email, newPassword } = req.body;
    if (!token || !email || !newPassword) {
      return res.status(400).json({ error: "token, email et newPassword requis." });
    }
    if (newPassword.length < 6) return res.status(400).json({ error: "Mot de passe trop court (>= 6)." });

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const emailLower = String(email).toLowerCase();

    const user = await User.findOne({
      email: emailLower,
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ error: "Token invalide ou expiré." });

    // update password
    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    // option : renvoyer JWT pour connexion automatique
    const jwtToken = genToken(user);

    return res.json({
      ok: true,
      message: "Mot de passe réinitialisé avec succès.",
      token: jwtToken,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (err) {
    console.error("resetPassword error:", err);
    return res.status(500).json({ error: "Erreur serveur" });
  }
};


// [EXPORT] Inscription classique (email + mot de passe)
export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Un compte existe déjà avec cet email." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });

    const token = genToken(user)

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (err) {
    console.error("Erreur inscription:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// [EXPORT] Connexion classique (email + mot de passe)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Email ou mot de passe invalide." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Email ou mot de passe invalide." });
    }

    const token = genToken(user)

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (err) {
    console.error("Erreur connexion:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// [EXPORT] Callback après connexion OAuth Google
export const oauthCallback = async (req, res) => {
  try {
    const user = req.user;
    const token = genToken(user);

    const redirectUrl = `${process.env.CLIENT_URL}/auth/success?token=${token}`;
    return res.redirect(redirectUrl);

  } catch (err) {
    return res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};
