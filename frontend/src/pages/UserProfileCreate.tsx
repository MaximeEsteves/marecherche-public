// src/pages/UserProfileCreate.tsx
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import ProfilForm from "../components/ProfilForm";
import GeneratedEmails from "../components/GeneratedEmails";
import { getProfile, updateProfile } from "../lib/api";

interface JobTitle { id: string; name: string; }

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  jobTitles: JobTitle[];
  resume: File | null;
  existingResumeUrl?: string | null;
  contrat: string[];
  selectedModel: number | null;
  selectedModelText: string;
  gender: "masculin" | "féminin" | "neutre" | undefined;
}

export default function UserProfileCreate() {
  const navigate = useNavigate();
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState<string>("");

  const [formData, setFormData] = useState<FormState>({
    firstName: "",
    lastName: "",
    email: "",
    jobTitles: [],
    resume: null,
    existingResumeUrl: null,
    contrat: [],
    selectedModel: null,
    selectedModelText: "",
    gender: "masculin",
  });

  const [newJobTitle, setNewJobTitle] = useState("");
  const suggestions: string[] = [];
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);

  const [isCheckingProfile, setIsCheckingProfile] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchProfile = async () => {
      try {
        const user = await getProfile();
        if (!mounted) return;

        setFormData((prev) => ({
          ...prev,
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          jobTitles: (user.jobTitles || []).map((name: string) => ({ id: uuidv4(), name })),
          resume: null,
          existingResumeUrl: user.resume || null,
          contrat: user.contrat || [],
          selectedModel: user.selectedModel ?? null,
          selectedModelText: user.selectedModelText || "",
        }));

        const hasProfile =
          !!user.firstName &&
          !!user.lastName &&
          !!user.email &&
          (user.jobTitles?.length || 0) > 0 &&
          (user.contrat?.length || 0) > 0 &&
          user.selectedModel !== null;
        setIsProfileComplete(hasProfile);
      } catch (err) {
        console.error("fetchProfile error:", err);
        // si erreur -> redirige vers auth (token invalide/pas connecté)
        navigate("/auth");
      } finally {
        if (mounted) setLoadingProfile(false);
      }
    };

    fetchProfile();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  // handlers job title
  const handleJobTitleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setNewJobTitle(e.target.value);
    setShowSuggestions(Boolean(e.target.value));
  };
  const handleAddJobTitle = (title?: string) => {
    const name = (title ?? newJobTitle).trim();
    if (!name) return;
    if (formData.jobTitles.some((t) => t.name === name)) return setError("Intitulé déjà ajouté");
    setFormData((p) => ({ ...p, jobTitles: [...p.jobTitles, { id: uuidv4(), name }] }));
    setNewJobTitle("");
    setShowSuggestions(false);
  };
  const handleRemoveJobTitle = (id: string) => {
    setFormData((p) => ({ ...p, jobTitles: p.jobTitles.filter((t) => t.id !== id) }));
  };

  const handleModelSelect = (index: number, message: string) => {
    setFormData((p) => ({ ...p, selectedModel: index, selectedModelText: message }));
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    setError("");

    // validations client
    if (!formData.firstName.trim()) return setError("Prénom requis");
    if (!formData.lastName.trim()) return setError("Nom requis");
    if (!formData.email.trim()) return setError("Email requis");
    if (formData.jobTitles.length === 0) return setError("Ajoute un intitulé");
    if (!formData.resume && !formData.existingResumeUrl) return setError("Upload CV");
    if (formData.contrat.length === 0) return setError("Sélectionne au moins un contrat");
    if (formData.selectedModel === null) return setError("Sélectionne un modèle d'email");

    try {
      const payload = new FormData();
      payload.append("firstName", formData.firstName);
      payload.append("lastName", formData.lastName);
      payload.append("email", formData.email);
      payload.append("jobTitles", JSON.stringify(formData.jobTitles.map((t) => t.name)));
      payload.append("contrat", JSON.stringify(formData.contrat));
      payload.append("selectedModel", String(formData.selectedModel));
      payload.append("selectedModelText", formData.selectedModelText);
      if (formData.resume) payload.append("resume", formData.resume);

      // appel centralisé
      const data = await updateProfile(payload);

      // si backend renvoie l'utilisateur mis à jour dans data.user ou data
      const user = data?.user ?? data;
      if (user) {
        setFormData((p) => ({
          ...p,
          existingResumeUrl: user.resume || p.existingResumeUrl || null,
          resume: null,
          selectedModel: user.selectedModel ?? p.selectedModel,
          selectedModelText: user.selectedModelText ?? p.selectedModelText,
        }));

        const complete =
          !!user.firstName &&
          !!user.lastName &&
          !!user.email &&
          (user.jobTitles?.length || 0) > 0 &&
          (user.contrat?.length || 0) > 0 &&
          user.selectedModel !== null;
        setIsProfileComplete(complete);
      }

      setShowModal(true);
    } catch (err: any) {
      console.error("PUT /api/profile error:", err);
      const message =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Impossible d'enregistrer le profil.";
      setError(message);
    }
  };

  const handleConfirmAndGoToSearch = async () => {
    setIsCheckingProfile(true);
    setError("");
    try {
      const user = await getProfile(); // appel centralisé, no-cache inside getProfile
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
        (user.jobTitles?.length || 0) > 0 &&
        (user.contrat?.length || 0) > 0 &&
        hasSelectedModel;

      if (complete) {
        setShowModal(false);
        navigate("/search");
      } else {
        setShowModal(false);
        setError("Votre profil n'est pas complètement enregistré côté serveur. Veuillez vérifier.");
        navigate("/profile/create");
      }
    } catch (err) {
      console.error("Erreur lors de la vérification du profil:", err);
      setError("Erreur lors de la vérification du profil.");
    } finally {
      setIsCheckingProfile(false);
    }
  };

  if (loadingProfile) return <div>Chargement...</div>;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-900">
      <div className="w-full max-w-2xl bg-gray-800 p-6 rounded-2xl">
        <h2 className="text-white text-2xl mb-2">
          {isProfileComplete ? "Votre profil" : "Créer ton profil"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <ProfilForm
            formData={formData}
            setFormData={setFormData as any}
            newJobTitle={newJobTitle}
            suggestions={suggestions}
            showSuggestions={showSuggestions}
            error={error}
            setShowSuggestions={setShowSuggestions}
            handleChange={(e) =>
              setFormData((p) => ({ ...p, [e.target.name]: e.target.value } as any))
            }
            handleJobTitleChange={handleJobTitleChange}
            handleAddJobTitle={handleAddJobTitle}
            handleRemoveJobTitle={handleRemoveJobTitle}
          />

          <GeneratedEmails
            prenom={formData.firstName}
            nom={formData.lastName}
            email={formData.email}
            metier={formData.jobTitles[0]?.name || ""}
            contrat={(formData.contrat || []).join(", ")}
            selectedModelIndex={formData.selectedModel ?? undefined}
            onSelect={handleModelSelect}
            gender={formData.gender}
          />

          {error && <p className="text-red-400">{error}</p>}

          <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg">
            {isProfileComplete ? "Mettre à jour le profil" : "Enregistrer le profil"}
          </button>
        </form>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-md text-center">
            <h2 className="text-2xl text-white mb-4">Profil enregistré ✅</h2>
            <p className="text-gray-200 mb-6">
              Votre profil a été sauvegardé avec succès. Vous pouvez maintenant effectuer des recherches.
            </p>

            {isCheckingProfile ? (
              <button className="bg-gray-600 text-white px-4 py-2 rounded-lg" disabled>
                Vérification...
              </button>
            ) : (
              <div className="flex gap-3 justify-center">
                <button onClick={handleConfirmAndGoToSearch} className="bg-indigo-600 text-white px-4 py-2 rounded-lg">
                  Aller aux recherches
                </button>
                <button onClick={() => setShowModal(false)} className="bg-gray-600 text-white px-4 py-2 rounded-lg">
                  Rester sur la page
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
