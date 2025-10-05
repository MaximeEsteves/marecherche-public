// src/components/GeneratedEmails.tsx
import { useEffect, useState } from "react";

interface Props {
  prenom: string;
  nom: string;
  email: string;
  metier: string;
  contrat: string | string[];
  gender?: "masculin" | "féminin" | "neutre"; 
  selectedModelIndex?: number;
  onSelect: (index: number, message: string) => void;
}

//  tableaux de modèles bruts avec placeholders
const modelesMasculin: string[] = [
  // Modèle 1 - Classique et professionnel
  `
Bonjour,

Je me permets de vous adresser ma candidature pour un poste de {{metier}} en {{contrat}}. 
Sérieux et motivé, je souhaite mettre mes compétences au service de votre entreprise 
et approfondir mon expérience professionnelle.

Je reste disponible pour un entretien à votre convenance afin de vous présenter plus en détail mon profil.  
Vous pouvez me joindre par mail ({{email}}).

Cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 2 - Dynamique et moderne
  `
Bonjour,

Passionné par le domaine de {{metier}}, je vous adresse ma candidature pour rejoindre 
votre équipe en {{contrat}}. Mon profil polyvalent et mon engagement me permettront 
de contribuer efficacement à vos projets.

Je serais ravi de vous rencontrer pour échanger sur cette opportunité et vous 
démontrer ma motivation. N'hésitez pas à me contacter à l'adresse {{email}}.

Bien cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 3 - Concis et direct
  `
Madame, Monsieur,

Je candidate pour le poste de {{metier}} en {{contrat}} au sein de votre entreprise.
Fort de mon expérience et déterminé à relever de nouveaux défis, je suis convaincu 
de pouvoir apporter une réelle valeur ajoutée à votre équipe.

Je me tiens à votre disposition pour un entretien ({{email}}).

Cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 4 - Avec accent sur l'adaptabilité
  `
Bonjour,

Attiré par votre secteur d'activité, je vous propose ma candidature pour un poste 
de {{metier}} en {{contrat}}. Adaptable et rigoureux, je saurai m'intégrer rapidement 
à votre environnement professionnel.

Je reste à votre entière disposition pour tout complément d'information et pour 
convenir d'un rendez-vous. Contact : {{email}}.

Respectueuses salutations,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 5 - Orienté résultats
  `
Bonjour,

C'est avec un vif intérêt que je vous soumets ma candidature pour le poste de {{metier}} 
en {{contrat}}. Orienté résultats et animé par l'esprit d'équipe, je suis prêt à 
m'investir pleinement dans cette mission.

Je souhaiterais vivement vous exposer mes motivations lors d'un entretien. 
Vous pouvez me joindre à {{email}}.

Cordialement,  
{{prenom}} {{nom}}
  `
];

const modelesNeutre: string[] = [
  // Modèle 1 - Classique et professionnel
  `
Bonjour,

Je me permets de vous adresser ma candidature pour un poste de {{metier}} en {{contrat}}. 
Ayant le sens des responsabilités et étant motivé·e, je souhaite mettre mes compétences 
au service de votre entreprise et approfondir mon expérience professionnelle.

Je reste disponible pour un entretien à votre convenance afin de vous présenter plus en détail mon profil.  
Vous pouvez me joindre par mail ({{email}}).

Cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 2 - Dynamique et moderne
  `
Bonjour,

Passionné·e par le domaine de {{metier}}, je vous adresse ma candidature pour rejoindre 
votre équipe en {{contrat}}. Mon profil polyvalent et mon engagement me permettront 
de contribuir efficacement à vos projets.

Je serais ravi·e de vous rencontrer pour échanger sur cette opportunité et vous 
démontrer ma motivation. N'hésitez pas à me contacter à l'adresse {{email}}.

Bien cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 3 - Concis et direct
  `
Madame, Monsieur,

Je candidate pour le poste de {{metier}} en {{contrat}} au sein de votre entreprise.
Fort·e de mon expérience et déterminé·e à relever de nouveaux défis, je suis convaincu·e 
de pouvoir apporter une réelle valeur ajoutée à votre équipe.

Je me tiens à votre disposition pour un entretien ({{email}}).

Cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 4 - Avec accent sur l'adaptabilité
  `
Bonjour,

Attiré·e par votre secteur d'activité, je vous propose ma candidature pour un poste 
de {{metier}} en {{contrat}}. Adaptable et rigoureux·se, je saurai m'intégrer rapidement 
à votre environnement professionnel.

Je reste à votre entière disposition pour tout complément d'information et pour 
convenir d'un rendez-vous. Contact : {{email}}.

Respectueuses salutations,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 5 - Orienté résultats
  `
Bonjour,

C'est avec un vif intérêt que je vous soumets ma candidature pour le poste de {{metier}} 
en {{contrat}}. Orienté·e résultats et animé·e par l'esprit d'équipe, je suis prêt·e à 
m'investir pleinement dans cette mission.

Je souhaiterais vivement vous exposer mes motivations lors d'un entretien. 
Vous pouvez me joindre à {{email}}.

Cordialement,  
{{prenom}} {{nom}}
  `
];

const modelesFeminin: string[] = [
  // Modèle 1 - Classique et professionnel
  `
Bonjour,

Je me permets de vous adresser ma candidature pour un poste de {{metier}} en {{contrat}}. 
Sérieuse et motivée, je souhaite mettre mes compétences au service de votre entreprise 
et approfondir mon expérience professionnelle.

Je reste disponible pour un entretien à votre convenance afin de vous présenter plus en détail mon profil.  
Vous pouvez me joindre par mail ({{email}}).

Cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 2 - Dynamique et moderne
  `
Bonjour,

Passionnée par le domaine de {{metier}}, je vous adresse ma candidature pour rejoindre 
votre équipe en {{contrat}}. Mon profil polyvalent et mon engagement me permettront 
de contribuer efficacement à vos projets.

Je serais ravie de vous rencontrer pour échanger sur cette opportunité et vous 
démontrer ma motivation. N'hésitez pas à me contacter à l'adresse {{email}}.

Bien cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 3 - Concis et direct
  `
Madame, Monsieur,

Je candidate pour le poste de {{metier}} en {{contrat}} au sein de votre entreprise.
Forte de mon expérience et déterminée à relever de nouveaux défis, je suis convaincue 
de pouvoir apporter une réelle valeur ajoutée à votre équipe.

Je me tiens à votre disposition pour un entretien ({{email}}).

Cordialement,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 4 - Avec accent sur l'adaptabilité
  `
Bonjour,

Attirée par votre secteur d'activité, je vous propose ma candidature pour un poste 
de {{metier}} en {{contrat}}. Adaptable et rigoureuse, je saurai m'intégrer rapidement 
à votre environnement professionnel.

Je reste à votre entière disposition pour tout complément d'information et pour 
convenir d'un rendez-vous. Contact : {{email}}.

Respectueuses salutations,  
{{prenom}} {{nom}}
  `,
  
  // Modèle 5 - Orienté résultats
  `
Bonjour,

C'est avec un vif intérêt que je vous soumets ma candidature pour le poste de {{metier}} 
en {{contrat}}. Orientée résultats et animée par l'esprit d'équipe, je suis prête à 
m'investir pleinement dans cette mission.

Je souhaiterais vivement vous exposer mes motivations lors d'un entretien. 
Vous pouvez me joindre à {{email}}.

Cordialement,  
{{prenom}} {{nom}}
  `
];
// 🔹 fonction pour remplacer les placeholders
function fillTemplate(template: string, data: Record<string, string>): string {
  return template.replace(/{{(\w+)}}/g, (_, key) => data[key] ?? "");
}

export default function GeneratedEmails({
  prenom,
  nom,
  email,
  metier,
  contrat,
  gender = "masculin",
  selectedModelIndex,
  onSelect,
}: Props) {
  const [messages, setMessages] = useState<string[]>([]);
  const [current, setCurrent] = useState(selectedModelIndex ?? 0);
  const [selected, setSelected] = useState<number | null>(selectedModelIndex ?? null);

  // string propre pour les contrats
  const contratStr = Array.isArray(contrat) ? contrat.join(", ") : contrat;

  useEffect(() => {
    let templates: string[];
    if (gender === "féminin") templates = modelesFeminin;
    else if (gender === "neutre") templates = modelesNeutre;
    else templates = modelesMasculin;

    const generated = templates.map((t) =>
      fillTemplate(t, { prenom, nom, email, metier, contrat: contratStr })
    );

    setMessages(generated);
  }, [prenom, nom, email, metier, contratStr, gender]);

  useEffect(() => {
    setSelected(selectedModelIndex ?? null);
    if (selectedModelIndex !== null && selectedModelIndex !== undefined) {
      setCurrent(selectedModelIndex);
    }
  }, [selectedModelIndex]);

  const handleSelect = (index: number) => {
    setSelected(index);
    onSelect(index, messages[index]);
  };

  if (messages.length === 0) return null;

  return (
    <div className="relative mt-6 w-full max-w-2xl mx-auto">
      <div
        className={`bg-gray-800 p-6 rounded-xl shadow-lg whitespace-pre-line min-h-[250px] flex flex-col justify-between transition ${
          selected === current ? "ring-2 ring-indigo-500" : ""
        }`}
      >
        <div>
          <h3 className="font-bold text-indigo-400 mb-3">
            Modèle {current + 1}{" "}
            {gender === "féminin" ? "(féminin)" : gender === "neutre" ? "(neutre)" : "(masculin)"}
          </h3>
          <p className="text-gray-200 leading-relaxed">{messages[current]}</p>
        </div>

        <button
          type="button"
          onClick={() => handleSelect(current)}
          className={`mt-4 w-full rounded-lg px-4 py-2 font-semibold transition ${
            selected === current
              ? "bg-green-600 text-white"
              : "bg-indigo-600 text-white hover:bg-indigo-500"
          }`}
        >
          {selected === current ? "Sélectionné ✅" : "Sélectionner ce modèle"}
        </button>
      </div>

      <div className="flex justify-center gap-2 mt-3">
        {messages.map((_, idx) => (
          <span
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`w-3 h-3 rounded-full cursor-pointer transition ${
              idx === current ? "bg-indigo-500" : "bg-gray-500"
            }`}
          ></span>
        ))}
      </div>
    </div>
  );
}

