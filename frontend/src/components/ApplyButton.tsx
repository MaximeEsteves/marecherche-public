// ApplyButton.tsx
import { useState, useEffect } from "react";
import { EnvelopeIcon } from "@heroicons/react/24/outline";
import { postulerEntreprise, notifyQuotaRefresh } from "../lib/api"; 

type Entreprise = {
  email?: string | null;
  nom?: string;
  siren?: string;
  siteWeb?: string;
  alreadyApplied?: boolean;
  lastAppliedAt?: string;     
  cooldownRemaining?: number; 
  adresse?: string;
};

function formatRemaining(ms: number) {
  if (ms <= 0) return "";
  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

export default function ApplyButton({ e }: { e: Entreprise }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [remaining, setRemaining] = useState(e.cooldownRemaining ?? 0);
  
  useEffect(() => {
    if (!remaining) return;
    const id = setInterval(() => {
      setRemaining((prev) => (prev > 1000 ? prev - 1000 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [remaining]);

  async function handleApply() {
    setError(null);
    if (success || remaining > 0) return;
    try {
      setLoading(true);

      await postulerEntreprise({
        companyName: e.nom,
        siteWeb: e.siteWeb ?? "",
        // PHASE TEST : siren = "00000000"; à supprimer quand la BDD est valide avec de vrai information.
        siren: "00000000",
        // PHASE PRODUCTION : à décommenter quand la BDD est valide.
        //siren: e.siren ?? "",
        adresse: e.adresse ?? "",
      });
      notifyQuotaRefresh();
      setSuccess(true);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Erreur lors de l'envoi"
      );
    } finally {
      setLoading(false);
    }
  }

  const disabled = loading || success || remaining > 0;

  return (
    <div className="flex flex-col gap-2">


      {error && <div className="text-xs text-red-600">{error}</div>}

      <div>
        <button
          onClick={handleApply}
          disabled={disabled}
          aria-pressed={success || remaining > 0}
          className={`px-3 py-1 cursor-pointer text-sm rounded text-white disabled:opacity-60 flex items-center gap-2 justify-center
            ${
              remaining > 0
                ? "bg-gray-400 cursor-not-allowed"
                : success
                ? "bg-green-600 hover:bg-green-700"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
        >
          <EnvelopeIcon className="w-5 h-5" />
          {loading ? (
            "Envoi..."
          ) : remaining > 0 ? (
            `Repostuler dans ${formatRemaining(remaining)}`
          ) : success ? (
            <span className="inline-flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Envoyé
            </span>
          ) : (
            "Postuler"
          )}
        </button>

        {e.lastAppliedAt && (
          <p className="text-xs text-gray-500 mt-1">
            Dernière candidature :{" "}
            {new Date(e.lastAppliedAt).toLocaleString("fr-FR")}
          </p>
        )}
      </div>
    </div>
  );
}
