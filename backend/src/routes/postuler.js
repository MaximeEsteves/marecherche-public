// backend/src/routes/postuler.js
import express from "express";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import DataContact from "../models/DataContact.js";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

const postulerLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 6,
  message: { error: "Trop de requêtes, réessayez dans une minute." },
});

const DAILY_LIMIT = Number(7);
const DAILY_RESET_HOURS = Number(24);

async function authenticateJWT(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "Non authentifié" });
  const token = auth.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub || payload.id || payload._id;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token invalide" });
  }
}

function formatUntil(nextResetAt) {
  const now = new Date();
  const deltaMs = Math.max(0, new Date(nextResetAt).getTime() - now.getTime());
  const formattedDate = new Date(nextResetAt).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const totalMinutes = Math.floor(deltaMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const relative = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  return { formattedDate, relative, deltaMs };
}

router.post(
  "/",
  postulerLimiter,
  authenticateJWT,
  [
    body("siren").notEmpty().withMessage("SIREN requis"),
    body("companyName").optional().isString(),
    body("adresse").optional().isString(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { siren, companyName, adresse } = req.body;
    const userId = req.userId;

    try {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: "Utilisateur introuvable" });

      // quota daily
      const now = new Date();
      const lastReset = user.dailyAppliedReset || user.updatedAt || new Date(0);
      const hoursSinceReset = (now.getTime() - new Date(lastReset).getTime()) / (1000 * 60 * 60);
      const shouldReset = hoursSinceReset >= DAILY_RESET_HOURS;

      if (!shouldReset && (user.dailyAppliedCount || 0) >= DAILY_LIMIT) {
        const nextResetAt = new Date((user.dailyAppliedReset || now).getTime() + DAILY_RESET_HOURS * 3600 * 1000);
        const { formattedDate, relative } = formatUntil(nextResetAt);
        return res.status(429).json({
          error: `Limite journalière atteinte (${DAILY_LIMIT}). Vous pourrez envoyer de nouveau le ${formattedDate} (dans ${relative}).`,
          limit: DAILY_LIMIT,
          nextResetAt: nextResetAt.toISOString(),
          nextResetAtHuman: formattedDate,
          nextResetIn: relative,
        });
      }

      // lookup datacontact
      const dc = await DataContact.findOne({ siren: String(siren).trim() }).lean();
      if (!dc || !dc.email) {
        return res.status(404).json({ error: "Contact entreprise non disponible pour ce SIREN." });
      }

      const finalRecipient = dc.email;
      const siteWeb = dc.siteWeb || "";

      // subject & body
      let subject = `Candidature - ${user.firstName} ${user.lastName}`;
      if (user.jobTitles?.length) subject += ` — ${user.jobTitles[0]}`;

      let textBody = (user.selectedModelText || "").trim();
      if (!textBody) {
        const contrats = (user.contrat || []).join(", ");
        textBody = `Bonjour${companyName ? " " + companyName : ""},

        Je vous contacte afin de vous proposer ma candidature.
              
        Nom: ${user.firstName} ${user.lastName}
        Email: ${user.email}
        Poste recherché: ${(user.jobTitles || []).join(", ")}
        Contrats: ${contrats}
              
        Cordialement,
        ${user.firstName} ${user.lastName}
        `;
      } else {
        if (user.email && !/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(textBody)) {
          textBody += `\n\nContact : ${user.email}\n`;
        }
      }

      textBody += `

      ---
      *Email envoyé depuis l'application marecherche.fr*`;

      const attachments = [];
      if (user.resume) {
        const uploadsRoot = path.join(process.cwd(), "uploads");
        const resumePath = path.resolve(path.join(uploadsRoot, path.basename(user.resume)));
        if (fs.existsSync(resumePath)) {
          attachments.push({
            filename: path.basename(resumePath),
            path: resumePath,
          });
        }
      }

      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `${user.firstName} ${user.lastName} <${process.env.FROM_EMAIL}>`,
        replyTo: user.email || undefined,
        to: finalRecipient,
        subject,
        text: textBody,
        attachments,
        headers: {
          "X-Original-SIREN": siren,
          "X-Mailer": "MonApp-Postuler",
        },
      });

      const appliedEntry = {
        companyName: companyName || "",
        siteWeb: siteWeb || "",
        adresse: adresse || "",
        siren: siren || "",
        jobTitle: (user.jobTitles && user.jobTitles[0]) || "",
        appliedAt: new Date(),
      };

      let updatedUser = null;
      if (shouldReset) {
        updatedUser = await User.findByIdAndUpdate(
          userId,
          { $push: { appliedCompanies: appliedEntry }, $set: { dailyAppliedCount: 1, dailyAppliedReset: now } },
          { new: true }
        );
      } else {
        updatedUser = await User.findOneAndUpdate(
          { _id: userId, dailyAppliedCount: { $lt: DAILY_LIMIT } },
          { $push: { appliedCompanies: appliedEntry }, $inc: { dailyAppliedCount: 1 } },
          { new: true }
        );

        if (!updatedUser) {
          const baseReset = user.dailyAppliedReset || now;
          const nextResetAt = new Date(baseReset.getTime() + DAILY_RESET_HOURS * 3600 * 1000);
          const { formattedDate, relative } = formatUntil(nextResetAt);
          return res.status(429).json({
            error: `La limite journalière vient d'être atteinte. Votre email a été envoyé mais n'a pas pu être comptabilisé.`,
            info: `Vous pourrez envoyer de nouveau le ${formattedDate} (dans ${relative}).`,
            limit: DAILY_LIMIT,
            nextResetAt: nextResetAt.toISOString(),
            nextResetAtHuman: formattedDate,
            nextResetIn: relative,
          });
        }
      }

      // Ne pas renvoyer finalRecipient/siteWeb -> simplement confirmer l'envoi et renvoyer quotas
      return res.json({
        ok: true,
        message: "Email envoyé",
        dailyAppliedCount: updatedUser.dailyAppliedCount,
        remainingToday: Math.max(0, DAILY_LIMIT - updatedUser.dailyAppliedCount),
        nextResetAt: new Date(updatedUser.dailyAppliedReset.getTime() + DAILY_RESET_HOURS * 3600 * 1000).toISOString(),
      });
    } catch (err) {
      console.error("POSTULER ERROR:", err);
      return res.status(500).json({ error: "Erreur serveur lors de l'envoi" });
    }
  }
);

export default router;
