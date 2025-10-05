// src/pages/AuthSuccess.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function AuthSuccess() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  useEffect(() => {
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");
      if (!token) {
        navigate("/auth");
        return;
      }

      localStorage.setItem("token", token);

      try {
        const user = await getProfile() 
        setAuth(token, user);

        if (user.firstName && user.lastName && user.email) {
          navigate("/search");
        } else {
          navigate("/profile/create");
        }
      } catch (err) {
        console.error("Erreur récupération profil:", err);
        setAuth(token, null);
        navigate("/profile/create");
      }
    })();
  }, [navigate, setAuth]);

  return (
    <div className="min-h-screen flex items-center justify-center text-white">
      Connexion en cours...
    </div>
  );
}
