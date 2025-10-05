// components/ProfilForm.tsx
import React, { useRef } from "react";

interface JobTitle {
  id: string;
  name: string;
}

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  jobTitles: JobTitle[];
  resume: File | null;
  existingResumeUrl?: string | null;
  contrat: string[];
  selectedModel?: number | null;
  gender?: "masculin" | "féminin" | "neutre";
}

interface Props {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  newJobTitle: string;
  suggestions: string[];
  showSuggestions: boolean;
  error: string;
  setShowSuggestions: React.Dispatch<React.SetStateAction<boolean>>;
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleJobTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddJobTitle: (title?: string) => void;
  handleRemoveJobTitle: (id: string) => void;
}

const CONTRACT_TYPES = ["Stage", "Alternance", "CDI", "CDD", "Intérim", "Contrat Pro"];

export default function ProfilForm(props: Props) {
  const {
    formData,
    setFormData,
    newJobTitle,
    suggestions,
    showSuggestions,
    setShowSuggestions,
    handleChange,
    handleJobTitleChange,
    handleAddJobTitle,
    handleRemoveJobTitle,
  } = props;

  const fileRef = useRef<HTMLInputElement | null>(null);

  const onFileClick = () => fileRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    if (file.size > 5 * 1024 * 1024) return alert("Max 5 Mo");
    if (file.type !== "application/pdf") return alert("PDF uniquement");
    setFormData((p) => ({ ...p, resume: file }));
  };

  const toggleContrat = (type: string) => {
    setFormData((p) => {
      const arr = p.contrat || [];
      const exists = arr.includes(type);
      if (exists) {
        return { ...p, contrat: arr.filter((c) => c !== type) };
      } else {
        return { ...p, contrat: [...arr, type] };
      }
    });
  };

  const setGender = (g: "masculin" | "féminin" | "neutre") => {
    setFormData((p) => ({ ...p, gender: g, selectedModel: null }));
  };

  return (
    <>
      <div>
        <label className="block text-sm font-medium text-gray-300">
          Prénom <span className="text-red-500">*</span>
        </label>
        <input
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300">
          Nom <span className="text-red-500">*</span>
        </label>
        <input
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300">
          Email <span className="text-red-500">*</span>
        </label>
        <input
          name="email"
          value={formData.email}
          onChange={handleChange}
          className="mt-2 w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300">
          Intitulés <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2 flex-wrap mt-2">
          {formData.jobTitles.map((t) => (
            <span
              key={t.id}
              className="px-3 py-1 bg-indigo-500 text-white rounded-full flex items-center gap-2"
            >
              {t.name}
              <button type="button"
              className="text-white hover:text-gray-200 font-bold"
              onClick={() => handleRemoveJobTitle(t.id)}>
                ×
              </button>
            </span>
          ))}
        </div>

        {formData.jobTitles.length === 0 && (
          <div className="mt-2">
            <input
              value={newJobTitle}
              onChange={handleJobTitleChange}
              className="w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              placeholder="Ajouter"
            />
            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute bg-gray-800 mt-1 w-full rounded-lg max-h-40 overflow-auto z-10 border border-gray-700">
                {suggestions.map((s) => (
                  <li
                    key={s}
                    onClick={() => {
                      handleAddJobTitle(s);
                      setShowSuggestions(false);
                    }}
                    className="px-3 py-2 cursor-pointer hover:bg-indigo-600 rounded text-white"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => handleAddJobTitle()}
          className="mt-2 bg-indigo-500 px-4 py-2 rounded-lg text-white hover:bg-indigo-400 transition cursor-pointer"
            >
              Ajouter
            </button>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300">
          CV (PDF &lt; 5 Mo) <span className="text-red-500">*</span>
        </label>
        <div
          className="mt-2 border-2 border-dashed border-gray-700 rounded-lg p-4 text-center cursor-pointer hover:border-indigo-500 relative"
          onClick={onFileClick}
        >
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            onClick={(e) => e.stopPropagation()}
            onChange={onFileChange}
            className="absolute w-full h-full top-0 left-0 opacity-0 cursor-pointer"
            aria-label="Upload CV (PDF)"

          />
          {formData.resume ? (
  <div className="text-white break-words">{formData.resume.name}</div>
) : formData.existingResumeUrl ? (
  <div className="text-white break-words">
    {formData.existingResumeUrl}
  </div>
) : (
  <div className="text-gray-400">Cliquez pour uploader</div>
)}


        </div>
      </div>
 <div className="mt-4">
        <label className="block text-sm font-medium text-gray-300 mb-2">Genre pour la rédaction</label>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setGender("masculin")}
            aria-pressed={formData.gender === "masculin"}
            className={`px-3 py-1 rounded-lg border transition ${
              formData.gender === "masculin"
                ? "bg-indigo-500 text-white border-indigo-500"
                : "bg-gray-900 text-gray-300 border-gray-700"
            }`}
          >
            Masculin
          </button>

          <button
            type="button"
            onClick={() => setGender("féminin")}
            aria-pressed={formData.gender === "féminin"}
            className={`px-3 py-1 rounded-lg border transition ${
              formData.gender === "féminin"
                ? "bg-indigo-500 text-white border-indigo-500"
                : "bg-gray-900 text-gray-300 border-gray-700"
            }`}
          >
            Féminin
          </button>
          <button
            type="button"
            onClick={() => setGender("neutre")}
            aria-pressed={formData.gender === "neutre"}
            className={`px-3 py-1 rounded-lg border transition ${
              formData.gender === "neutre"
                ? "bg-indigo-500 text-white border-indigo-500"
                : "bg-gray-900 text-gray-300 border-gray-700"
            }`}
          >
            Neutre
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          La sélection adapte les modèles de messages (ex. « Madame / Monsieur »).
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300">
          Type(s) de contrat <span className="text-red-500">*</span>
        </label>
        <div className="mt-2 flex gap-2 flex-wrap">
          {CONTRACT_TYPES.map((c) => {
            const selected = (formData.contrat || []).includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleContrat(c)}
                className={`px-3 py-1 rounded-lg border cursor-pointer select-none ${
                  selected
                    ? "bg-indigo-500 text-white border-indigo-500"
                    : "bg-gray-900 text-gray-300 border-gray-700"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
        {(!formData.contrat || formData.contrat.length === 0) && (
          <div className="text-red-500 text-xs mt-1">
            Sélectionne au moins un contrat
          </div>
        )}
      </div>
    </>
  );
}
