// src/components/PrivateRoute.tsx
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getProfile } from "../lib/api";

interface Props {
  children: React.ReactNode;
  requireProfile?: boolean;
}

export default function PrivateRoute({ children, requireProfile = false }: Props) {
  const { token: authToken } = useAuth();
  const token = authToken ?? localStorage.getItem("token");

  const [loading, setLoading] = useState<boolean>(requireProfile);
  const [isComplete, setIsComplete] = useState<boolean>(false);

  if (!token) return <Navigate to="/auth" replace />;

  useEffect(() => {
    if (!requireProfile) {
      setLoading(false);
      setIsComplete(true);
      return;
    }

    let mounted = true;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const user = await getProfile();

        const sm = user.selectedModel;
        const hasSelectedModel =
          sm !== null &&
          sm !== undefined &&
          !(typeof sm === "string" && (sm === "" || sm.toLowerCase() === "null")) &&
          !Number.isNaN(Number(sm));

        const complete =
          !!user.firstName &&
          !!user.lastName &&
          !!user.email &&
          ((user.jobTitles?.length ?? 0) > 0) &&
          ((user.contrat?.length ?? 0) > 0) &&
          hasSelectedModel;

        if (mounted) setIsComplete(complete);
      } catch (err) {
        console.error("PrivateRoute fetchProfile error:", err);
        if (mounted) setIsComplete(false);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      mounted = false;
    };
  }, [requireProfile]);

  if (loading) return <div className="text-white">Chargement...</div>;

  if (requireProfile && !isComplete) {
    return <Navigate to="/profile/create" replace />;
  }

  return <>{children}</>;
}
