// src/pages/AuthPage.tsx
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser, registerUser, getGoogleAuthUrl } from "../lib/api";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true); 
  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const { setAuth } = useAuth();


  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

  try {
      if (isLogin) {
        const res = await loginUser(email, password);
        localStorage.setItem("token", res.token);
        localStorage.setItem("user", JSON.stringify(res.user));
        setAuth(res.token, res.user);
        navigate("/search");
      } else {
        const res = await registerUser(name, lastName, email, password);
        localStorage.setItem("token", res.token);
        localStorage.setItem("user", JSON.stringify(res.user));
        setAuth(res.token, res.user);
        navigate("/profile/create");
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err?.response?.data?.message || err?.response?.data?.error || "Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 px-6 py-12">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-white text-center">{isLogin ? "Connexion" : "Inscription"}</h2>

        <p className="mt-2 text-sm text-gray-400 text-center">
          {isLogin ? (
            <>
              Pas encore de compte ?{" "}
              <button onClick={() => setIsLogin(false)} className="text-indigo-400 hover:underline cursor-pointer">Inscris-toi</button>
            </>
          ) : (
            <>
              Tu as déjà un compte ?{" "}
              <button onClick={() => setIsLogin(true)} className="text-indigo-400 hover:underline cursor-pointer">Connecte-toi</button>
            </>
          )}
        </p>

        <form className="mt-8 space-y-6" onSubmit={submit}>
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-300">Prenom</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white" />
            
              <label className="block text-sm font-medium text-gray-300">Nom</label>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300">Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300">Mot de passe</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white" />
          </div>

          {error && <div className="text-red-500 text-sm">{error}</div>}

          <button type="submit" disabled={loading} className=" cursor-pointer w-full rounded-lg bg-indigo-500 px-4 py-2 text-white font-semibold hover:bg-indigo-400 transition">
            {loading ? "..." : isLogin ? "Se connecter" : "S’inscrire"}
          </button>
        </form>
<div className="mt-3 text-sm text-center">
  <Link to="/auth/forgot" className="text-indigo-400 hover:underline">Mot de passe oublié ?</Link>
</div>

        <div className="mt-6 flex items-center">
          <div className="flex-grow border-t border-gray-700" />
          <span className="mx-4 text-gray-400 text-sm">ou</span>
          <div className="flex-grow border-t border-gray-700" />
        </div>

        {/* Google OAuth: ouvre le flow backend */}
        <a href={getGoogleAuthUrl()} className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-white hover:bg-gray-800 transition">
          <FontAwesomeIcon icon={faGoogle} className="h-5 w-5 text-red-500" />
          <span>{isLogin ? "Se connecter avec Google" : "S’inscrire avec Google"}</span>
        </a>
      </div>
    </div>
  );
}
