import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { motion, AnimatePresence } from "framer-motion";
import "leaflet/dist/leaflet.css";
import ApplyButton from "./ApplyButton";
import { getVisitSiteUrl } from "../lib/api";
import { GlobeAltIcon, MapPinIcon, ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";

interface Entreprise {
  nom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  latitude: number | null;
  longitude: number | null;
  codeNAF?: string;
  activite?: string;
  distance?: string;
  siren?: string;
  alreadyApplied?: boolean;
}

interface Props {
  entreprises: Entreprise[];
  visibleCount: number;
  onLoadMore?: () => Promise<void> | void;
}

const EntrepriseCardPremium: React.FC<Props> = ({ entreprises, visibleCount, onLoadMore }) => {
  const [openMapIndex, setOpenMapIndex] = useState<number | null>(null);

const handleVisitSite = async (siren?: string | null) => {
  if (!siren) {
    alert("Site non disponible pour cette entreprise.");
    return;
  }
  try {
    // PHASE TEST : siren = "00000000"; à supprimer quand la BDD est valide avec de vrai information.
    siren = "00000000";
    const { url } = await getVisitSiteUrl(siren);
    window.open(url, "_blank");
  } catch (err) {
    console.error(err);
    alert("Impossible d'ouvrir le site");
  }
};
  return (
    <div className="flex flex-col gap-6">
      {entreprises.slice(0, visibleCount).map((e, idx) => (
        <div
          key={e.siren || idx}
          className="flex flex-col gap-4 p-4 rounded-2xl bg-gradient-to-br from-white to-indigo-50 shadow-md border border-gray-200 transition-transform duration-300 hover:scale-[1.01] sm:flex-row sm:items-center sm:p-6"
        >
          {/* Infos */}
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex flex-wrap gap-2 items-center">
              {e.activite && (
                <span className="px-2 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-medium">
                  {e.activite}
                </span>
              )}
              {e.distance && (
                <span className="px-2 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-medium flex items-center gap-1">
                  <MapPinIcon className="w-4 h-4" /> {e.distance} km
                </span>
              )}
            </div>

            <h2 className="text-lg sm:text-2xl font-bold text-indigo-600">{e.nom}</h2>

            <p className="text-sm text-gray-500">
              <strong>Adresse :</strong> {e.adresse}
            </p>
            <p className="text-sm text-gray-500">
              <strong>Ville :</strong> {e.ville} {e.codePostal}
            </p>
            <div className="flex flex-wrap gap-4 mt-2">
              {/* Bouton postuler */}
              <ApplyButton e={{ ...e, alreadyApplied: e.alreadyApplied }} />

              {/* Bouton visiter le site */}
              <div className="flex items-center gap-1 text-gray-600 text-sm">
                <GlobeAltIcon className="w-5 h-5" />
                {e.siren ? (
                  <button
                    onClick={() => handleVisitSite(e.siren)}
                    className="text-indigo-600 underline hover:text-purple-600 transition-colors"
                  >
                    Visiter le site
                  </button>
                ) : (
                  <button
                    disabled
                    className="text-gray-400 cursor-not-allowed"
                    title="SIREN manquant"
                  >
                    Site indisponible
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Map */}
          {e.latitude != null && e.longitude != null && (
            <div className="w-full sm:w-[400px]">
              {/* Bouton toggle (mobile) */}
              <button
                onClick={() => setOpenMapIndex(openMapIndex === idx ? null : idx)}
                className="mt-3 sm:hidden flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg bg-indigo-500 text-white font-medium shadow hover:bg-indigo-600 transition"
              >
                {openMapIndex === idx ? (
                  <>
                    Masquer la carte <ChevronUpIcon className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Voir la carte <ChevronDownIcon className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Animation mobile */}
              <AnimatePresence>
                {openMapIndex === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "200px", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="overflow-hidden rounded-lg mt-2"
                  >
                    <MapContainer
                      center={[e.latitude, e.longitude]}
                      zoom={16}
                      style={{ width: "100%", height: "200px" }}
                      scrollWheelZoom={false}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[e.latitude, e.longitude]}>
                        <Popup>
                          <div className="flex flex-col gap-1">
                            <span className="font-bold text-indigo-600">{e.nom}</span>
                            <span>{e.adresse}</span>
                            <span>
                              {e.ville} {e.codePostal}
                            </span>
                          </div>
                        </Popup>
                      </Marker>
                    </MapContainer>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Desktop */}
              <div className="hidden sm:block w-full h-48 rounded-lg overflow-hidden shadow">
                <MapContainer
                  center={[e.latitude, e.longitude]}
                  zoom={16}
                  style={{ width: "100%", height: "100%" }}
                  scrollWheelZoom={false}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[e.latitude, e.longitude]}>
                    <Popup>
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-indigo-600">{e.nom}</span>
                        <span>{e.adresse}</span>
                        <span>
                          {e.ville} {e.codePostal}
                        </span>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Bouton Afficher plus */}
      {visibleCount < entreprises.length && (
        <button
          onClick={async () => {
            if (onLoadMore) await onLoadMore();
          }}
          className="self-center mt-4 px-8 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg transition-all duration-200 hover:scale-105 hover:brightness-110"
        >
          Afficher plus
        </button>
      )}
    </div>
  );
};

export default EntrepriseCardPremium;
