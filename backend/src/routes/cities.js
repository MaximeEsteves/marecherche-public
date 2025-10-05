// routes/cities.ts
import express from "express";
import fetch from "node-fetch";

const router = express.Router();

// Autocomplete des villes via API data.geopf.fr Retourne : nom, code INSEE, code postal, coordonnées [lat, lon]
router.get("/autocomplete", async (req, res) => {
  const { q } = req.query;

  if (!q || typeof q !== "string") {
    return res.status(400).json({ error: "Paramètre 'q' requis" });
  }

  try {
    const response = await fetch(
      `https://data.geopf.fr/geocodage/search/?q=${encodeURIComponent(
        q
      )}&type=municipality&limit=5`
    );
    const data = await response.json();
    
 const villes = data.features.map((f) => ({
  nom: f.properties.label,
  code: f.properties.citycode,       // code INSEE
  postcode: f.properties.postcode,   
  coordinates: [f.geometry.coordinates[1], f.geometry.coordinates[0]], // [lat, lon] pour Leaflet
}));


    res.json(villes);
  } catch (err) {
    console.error("Erreur API adresse:", err);
    res.status(500).json({ error: "Erreur lors de la récupération des villes" });
  }
});

export default router;
