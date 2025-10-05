import { useState } from "react";
import { requestPasswordReset } from "../lib/api";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus("loading");
    try {
      await requestPasswordReset(email);
      setStatus("sent");
    } catch (err) {
      console.error(err);
      setError("Impossible d'envoyer l'email. Réessayez.");
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-900">
      <div className="w-full max-w-md bg-gray-800 p-6 rounded-2xl">
        <h2 className="text-white text-xl mb-4">Mot de passe oublié</h2>

        {status === "sent" ? (
          <div className="text-green-400">
            Si un compte existe, un email de réinitialisation a été envoyé. Vérifiez votre boîte.
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Votre email"
              required
              className="w-full px-3 py-2 rounded bg-gray-900 border border-gray-700 text-white"
            />
            {error && <div className="text-red-400 text-sm">{error}</div>}

            <button
              type="submit"
              disabled={status === "loading"}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg"
            >
              {status === "loading" ? "Envoi..." : "Envoyer le mail de réinitialisation"}
            </button>
          </form>
        )}

        <div className="mt-4 text-sm text-gray-400">
          <Link to="/auth" className="text-indigo-400">Retour à la connexion</Link>
        </div>
      </div>
    </div>
  );
}
