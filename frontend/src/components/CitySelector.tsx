// src/components/CitySelector.tsx
interface City {
  nom: string;
  code: string;
  postcode?: string;
  coordinates: [number, number];
}

interface Props {
  ville: string;
  setVille: (value: string) => void;
  villeCode: string;
  setVilleCode: (value: string) => void;
  villeCenter: [number, number] | null;
  setVilleCenter: (value: [number, number] | null) => void;
  citySuggestions: City[];
  setCityQuery: (query: string) => void;
  loadingCities: boolean;
}

export default function CitySelector({
  ville,
  setVille,
  setVilleCode,
  setVilleCenter,
  citySuggestions,
  setCityQuery,
  loadingCities,
}: Props) {
  return (
    <div className="relative flex-1 min-w-[250px] sm:min-w-[200px]">
      <input
        type="text"
        placeholder="Ville"
        value={ville}
        onChange={(e) => {
          setVille(e.target.value);
          setVilleCode("");
          setCityQuery(e.target.value);
        }}
        className="w-full rounded-full border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none shadow-sm text-sm sm:text-base"
      />

      {loadingCities && (
        <p className="text-xs sm:text-sm text-gray-500 mt-1">Chargement villes...</p>
      )}

      {citySuggestions.length > 0 && (
        <ul className="absolute top-full mt-1 w-full max-h-40 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          {citySuggestions.map((v) => (
            <li
              key={v.code}
              className="px-3 py-2 hover:bg-indigo-50 cursor-pointer text-sm sm:text-base"
              onClick={() => {
                setVille(v.nom);
                setVilleCode(v.code);
                setVilleCenter(v.coordinates);
                setCityQuery("");
              }}
            >
              {v.nom} {v.postcode}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
