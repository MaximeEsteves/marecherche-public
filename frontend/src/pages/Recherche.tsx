// src/pages/Recherche.tsx
import { useState, useEffect } from "react";
import "leaflet/dist/leaflet.css";
import { useCityAutocomplete } from "../hooks/useCityAutocomplete";
import EntrepriseCard from "../components/Map";
import JobSelector from "../components/JobSelector";
import CitySelector from "../components/CitySelector";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getEntreprises } from "../lib/api";

interface JobSuggestion {
  code: string;
  libelle: string;
}

interface Entreprise {
  nom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  latitude: number;
  longitude: number;
  siren: string;
  siteWeb?: string;
  email?: string;
  alreadyApplied?: boolean;
  lastAppliedAt?: string;
  cooldownRemaining?: number;
}

export default function RechercheEntreprises() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [radius, setRadius] = useState<number>(5);

  const { suggestions: citySuggestions, loading: loadingCities, setQuery: setCityQuery } =
    useCityAutocomplete();

  const [selectedMetier, setSelectedMetier] = useState<JobSuggestion | null>(null);
  const [activite, setActivite] = useState<string>("");

  const [ville, setVille] = useState<string>("");
  const [villeCode, setVilleCode] = useState<string>(""); // Code INSEE
  const [villeCenter, setVilleCenter] = useState<[number, number] | null>(null);

  const [entreprises, setEntreprises] = useState<Entreprise[]>([]);

  const DISPLAY_BATCH = 5;
  const [visibleCount, setVisibleCount] = useState<number>(DISPLAY_BATCH);
  const [progress, setProgress] = useState<number>(0);

  const handleSearch = async () => {
    if (!selectedMetier || !villeCenter || !villeCode) return;

    setLoading(true);
    setVisibleCount(DISPLAY_BATCH);
    setEntreprises([]);

    try {
      const [lat, lon] = villeCenter;

      const data: Entreprise[] = await getEntreprises({
        activite: selectedMetier.code,
        lat,
        lon,
        radius,
        insee: villeCode,
      });

      // backend renvoie déjà siteWeb, email, alreadyApplied etc.
      setEntreprises(data || []);
    } catch (err) {
      console.error("Erreur fetch entreprises :", err);
      setEntreprises([]);
    } finally {
      setLoading(false);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoadMore = async () => {
    setVisibleCount((prev) => Math.min(prev + DISPLAY_BATCH, entreprises.length));
  };

  useEffect(() => {
    if (loading) {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress((prev) => (prev >= 95 ? prev : prev + Math.floor(Math.random() * 5) + 1));
      }, 300);
      return () => clearInterval(interval);
    } else {
      setProgress(100);
    }
  }, [loading]);

  useEffect(() => {
    if (isAuthenticated === false) navigate("/auth");
  }, [isAuthenticated, navigate]);

  if (isAuthenticated === null) return <p>Chargement...</p>;

  return (
    <div className="px-6 py-8 h-auto mx-auto">
      {/* Dégradé haut */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-40 transform-gpu overflow-hidden blur-3xl sm:-top-80"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
          className="relative left-[calc(50%-11rem)] aspect-1155/678 w-144.5 -translate-x-1/2 rotate-30 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-288.75"
        />
      </div>

      <div className="px-2 py-8 w-[100%] sm:px-6 sm:w-[80%] min-h-screen mx-auto">
        {loading && (
          <div className="fixed inset-0 bg-gray-900 flex items-center justify-center z-5000">
            <div className="bg-white p-6 rounded-2xl shadow-xl text-center w-96 animate-fadeIn">
              <p className="text-lg font-semibold mb-4 text-gray-800">Recherche en cours...</p>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-4 rounded-full transition-all duration-500 ease-in-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm mt-3 text-gray-600">{progress}%</p>
            </div>
          </div>
        )}

        {/* Formulaire */}
        <div className="flex flex-wrap gap-4 mb-8 items-start">
          <div className="relative flex-1 min-w-[250px]">
            <JobSelector
              selectedJob={selectedMetier}
              setSelectedJob={setSelectedMetier}
              activite={activite}
              setActivite={setActivite}
            />
          </div>

          <CitySelector
            ville={ville}
            setVille={setVille}
            villeCode={villeCode}
            setVilleCode={setVilleCode}
            villeCenter={villeCenter}
            setVilleCenter={setVilleCenter}
            citySuggestions={citySuggestions}
            setCityQuery={setCityQuery}
            loadingCities={loadingCities}
          />

          <div className="z-1">
            <select
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value))}
              className="rounded-full border border-gray-300 px-4 py-2 shadow-sm focus:ring-2 focus:ring-indigo-400"
            >
              <option value={5}>5 km</option>
              <option value={10}>10 km</option>
              <option value={20}>20 km</option>
            </select>
          </div>

          <button
            onClick={handleSearch}
            disabled={loading}
            className=" cursor-pointer rounded-full z-1 bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-2 text-white font-semibold shadow-md transition-transform hover:scale-105 disabled:opacity-80"
          >
            {entreprises.length > 0 ? "Nouvelle recherche" : "Rechercher"}
          </button>
        </div>

        {/* Résultats */}
        <div>
          <p className="text-gray-700 font-medium mb-4">
            Nombre d'entreprises : {entreprises.length}
          </p>
          {entreprises.length > 0 ? (
            <EntrepriseCard
              entreprises={entreprises}
              visibleCount={visibleCount}
              onLoadMore={handleLoadMore}
            />
          ) : (
            <p className="text-gray-500 italic">Aucune entreprise trouvée.</p>
          )}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
          className="relative left-[calc(50%+3rem)] aspect-1155/678 w-144.5 -translate-x-1/2 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-288.75"
        />
      </div>
    </div>
  );
}
