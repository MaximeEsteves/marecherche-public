// backend/src/routes/entreprises.js
import express from "express";
import axios from "axios";
import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import DataContact from "../models/DataContact.js";
import dotenv from "dotenv";
dotenv.config();

const __dirname = path.resolve();

const nafList = JSON.parse(fs.readFileSync(path.join(__dirname, "/src/data/naf.json"), "utf-8"));
const nafLibelles = {};
nafList.values.forEach((item) => {
  nafLibelles[item.code] = item.libelle;
});

const router = express.Router();
function calculerDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function getUserFromReq(req) {
  try {
    const auth = req.headers.authorization;
    if (!auth) return null;
    const token = auth.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub || payload.id || payload._id).lean();
    return user;
  } catch {
    return null;
  }
}

router.get("/", async (req, res) => {
  const { activite, lat, lon, radius, insee } = req.query;
  const rayonKm = parseInt(radius, 10);

  if (!activite || !lat || !lon || !insee) {
    return res.status(400).json({
      error: "Les paramètres 'activite', 'lat', 'lon' et 'insee' sont requis.",
    });
  }

  try {
    let allCandidates = [];
    let page = 1;
    const perPage = 25;

    while (true) {
      const resp = await axios.get(process.env.API_RECHERCHE_ENTREPRISE, {
        params: {
          activite_principale: activite,
          commune: insee,
          per_page: perPage,
          page,
        },
      });
      const results = resp.data?.results || [];
      if (!results.length) break;
      allCandidates.push(...results);
      page += 1;
      if (page > 50) break;
    }

    const actifs = allCandidates.filter(
      (e) =>
        e.siege &&
        e.siege.etat_administratif === "A" &&
        e.siege.latitude &&
        e.siege.longitude
    );

    const entreprises = actifs
      .map((e) => {
        const distanceKm = calculerDistance(
          parseFloat(lat),
          parseFloat(lon),
          parseFloat(e.siege.latitude),
          parseFloat(e.siege.longitude)
        );
        return { ...e, distanceKm };
      })
      .filter((e) => e.distanceKm <= rayonKm)
      .map((np) => ({
        siren: np.siren,
        siret: np.siege?.siret || null,
        nom: np.nom_complet || "N/A",
        adresse: [
          np.siege?.numero_voie,
          np.siege?.type_voie,
          np.siege?.libelle_voie,
          np.siege?.complement_adresse,
        ].filter(Boolean).join(" "),
        codePostal: np.siege?.code_postal || "",
        ville: np.siege?.libelle_commune || "",
        codeNAF: np.activite_principale || "",
        activite: nafLibelles[np.activite_principale] || "",
        latitude: np.siege.latitude,
        longitude: np.siege.longitude,
        distance: Number(np.distanceKm).toFixed(2),
        // **ne pas inclure siteWeb/email ici**
        siteWeb: undefined,
        email: undefined,
      }));

    entreprises.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

    // lookup datacontact pour savoir si contact existe (mais ne pas transmettre le contact)
    const sirens = entreprises.map((e) => String(e.siren || "").trim()).filter(Boolean);
    let dataContacts = [];
    if (sirens.length > 0) {
      dataContacts = await DataContact.find({ siren: { $in: sirens } }).lean().catch(() => []);
    }
    const hasContactSet = new Set(dataContacts.map((d) => String(d.siren || "").trim()));

    const user = await getUserFromReq(req);
    const COOLDOWN_MS = 48 * 60 * 60 * 1000;

    const entreprisesFinal = entreprises.map((ent) => {
      const contactFound = hasContactSet.has(String(ent.siren).trim());

      let alreadyApplied = false;
      let lastAppliedAt = null;
      let cooldownRemaining = 0;

      if (user?.appliedCompanies) {
        const match = user.appliedCompanies.find(
          (a) => String(a.siren).trim() === String(ent.siren).trim()
        );
        if (match) {
          alreadyApplied = true;
          lastAppliedAt = match.appliedAt;
          const since = Date.now() - new Date(match.appliedAt).getTime();
          const remaining = COOLDOWN_MS - since;
          cooldownRemaining = remaining > 0 ? remaining : 0;
        }
      }

      return {
        ...ent,
        contactFound,
        alreadyApplied,
        lastAppliedAt,
        cooldownRemaining,
      };
    });

    return res.json(entreprisesFinal);
  } catch (err) {
    console.error("Erreur récupération entreprises :", err?.response?.data || err?.message || err);
    return res.status(500).json({ error: "Erreur lors de la récupération des entreprises." });
  }
});

router.get("/:siren/visit-site", async (req, res) => {
  try {
    const { siren } = req.params;
    const doc = await DataContact.findOne({ siren }).lean();

    if (!doc || !doc.siteWeb) {
      return res.status(404).json({ error: "Site non trouvé" });
    }

    // Sécurité basique pour éviter open redirect
    if (!/^https?:\/\//i.test(doc.siteWeb)) {
      return res.status(400).json({ error: "URL invalide" });
    }

    // renvoyer uniquement l'URL dans JSON
    return res.json({ url: doc.siteWeb });
  } catch (err) {
    console.error("visit-site err:", err);
    return res.status(500).json({ error: "Erreur serveur" });
  }
});


export default router;
