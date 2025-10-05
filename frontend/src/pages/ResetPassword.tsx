import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { resetPassword } from "../lib/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token") ?? "";
  const email = params.get("email") ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !email) {
      navigate("/auth");
    }
  }, [token, email, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) return setError("Mot de passe au moins 6 caractères.");
    if (newPassword !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setLoading(true);
    try {
      const data = await resetPassword(token, email, newPassword);
      // si backend renvoie token -> connecte automatiquement
      if (data?.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user || null));
        // redirige vers profile/create pour compléter si besoin
        navigate("/profile/create");
      } else {
        navigate("/auth");
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.error || "Impossible de réinitialiser le mot de passe.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-900">
      <div className="w-full max-w-md bg-gray-800 p-6 rounded-2xl">
        <h2 className="text-white text-xl mb-4">Choisissez un nouveau mot de passe</h2>

        <form onSubmit={submit} className="space-y-4">
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nouveau mot de passe"
            required
            className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700 text-white"
          />
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirmer le mot de passe"
            required
            className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700 text-white"
          />
          {error && <div className="text-red-400 text-sm">{error}</div>}

          <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-2 rounded-lg">
            {loading ? "Traitement..." : "Réinitialiser le mot de passe"}
          </button>
        </form>
      </div>
    </div>
  );
}
