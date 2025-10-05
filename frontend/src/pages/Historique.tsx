// src/pages/Historique.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getProfile } from "../lib/api";

type AppliedCompany = {
  companyName?: string;
  siteWeb?: string;
  //companyEmail?: string;
  //sentTo?: string;
  jobTitle?: string;
  appliedAt?: string | Date;
  adresse?: string;
};

export default function Historique() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<AppliedCompany[]>([]);

  useEffect(() => {
    // si non connecté -> redirection immédiate
    if (isAuthenticated === false) {
      navigate("/", { replace: true });
      return;
    }
    // si on ne sait pas encore (null), on attend
    if (isAuthenticated === null) return;

    let mounted = true;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const user: any = await getProfile();
        if (!mounted) return;
        const applied = user.appliedCompanies || [];
        applied.sort((a: any, b: any) => {
          const da = a.appliedAt ? new Date(a.appliedAt).getTime() : 0;
          const db = b.appliedAt ? new Date(b.appliedAt).getTime() : 0;
          return db - da;
        });
        setItems(applied);
      } catch (err: any) {
        console.error("Historique fetch error:", err);
        setError("Impossible de charger l'historique. Réessayez.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, [isAuthenticated, navigate]);

  const formatDate = (iso?: string | Date) => {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString("fr-FR", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return String(iso);
    }
  };

  return (
    <div className="px-2 py-30 w-[100%] sm:px-6 sm:w-[80%] min-h-screen mx-auto">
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

      <h1 className="text-2xl font-bold text-indigo-500 mb-4">Historique des candidatures</h1>
      <p className="text-sm text-gray-400 mb-6">
        Liste des entreprises auxquelles vous avez envoyé un email via l'application.
      </p>

      {loading ? (
        <div className="text-gray-300">Chargement...</div>
      ) : error ? (
        <div className="text-red-400">{error}</div>
      ) : items.length === 0 ? (
        <div className="text-gray-400">Vous n'avez encore envoyé aucune candidature.</div>
      ) : (
        <div className="bg-gray-800 rounded-lg shadow p-4 overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="text-left text-gray-300 text-sm">
                <th className="px-3 py-2">Nom</th>
                <th className="px-3 py-2">Adresse</th>
                {/* <th className="px-3 py-2">Email envoyé</th>
                <th className="px-3 py-2">Destinataire réel</th> */}
                <th className="px-3 py-2">Poste</th>
                <th className="px-3 py-2">Date</th>
              </tr>
            </thead>

            <tbody>
              {items.map((it, idx) => (
                <tr key={idx} className="border-t border-gray-700">
                  <td className="px-3 py-3 align-top">
                    <div className="font-semibold text-white">{it.companyName || "-"}</div>
                    {it.siteWeb && (
                      <div className="text-xs text-indigo-300">
                        <a href={it.siteWeb} target="_blank" rel="noreferrer" className="underline">
                          Visiter
                        </a>
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-3 align-top text-sm text-gray-300">{it.adresse || "-"}</td>

                  {/* <td className="px-3 py-3 align-top text-sm text-gray-300 break-words">{it.companyEmail || "-"}</td>

                  <td className="px-3 py-3 align-top text-sm text-gray-300 break-words">{it.sentTo || "-"}</td> */}

                  <td className="px-3 py-3 align-top text-sm text-gray-300">
                    <div>{it.jobTitle || "-"}</div>
                  </td>


                  <td className="px-3 py-3 align-top text-sm text-gray-300">{formatDate(it.appliedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
