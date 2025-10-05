// src/components/JobSelector.tsx
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface Job {
  code: string;
  libelle: string;
}

interface JobSelectorProps {
  selectedJob: Job | null;
  setSelectedJob: (job: Job | null) => void;
  activite: string;
  setActivite: (value: string) => void;
}

export default function JobSelector({
  setSelectedJob,
  setActivite,
}: JobSelectorProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  // Charger naf.json
  useEffect(() => {
    fetch("/src/data/naf.json")
      .then((res) => res.json())
      .then((data) => {
        const sorted = [...data.values].sort((a: Job, b: Job) =>
          a.libelle.localeCompare(b.libelle, "fr", { sensitivity: "base" })
        );
        setJobs(sorted);
      })
      .catch((err) => console.error("Erreur chargement naf.json:", err));
  }, []);

  const filteredJobs = jobs.filter(
    (j) =>
      j.libelle.toLowerCase().includes(search.toLowerCase()) ||
      j.code.toLowerCase().includes(search.toLowerCase())
  );

  function handleSelect(job: Job) {
    setSelectedJob(job);
    setActivite(job.libelle);
    setSearch(job.libelle);
    setOpen(false);
  }

  return (
    <div className="relative w-full max-w-lg">
      <div className="flex items-center rounded-full border border-gray-300 px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-400">
        <input
          type="text"
          placeholder="Rechercher une activité..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setOpen(true);
          }}
          className="flex-1 outline-none bg-transparent"
        />
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="ml-2 text-gray-500 hover:text-indigo-500"
        >
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {open && filteredJobs.length > 0 && (
        <ul className="absolute z-10 mt-2 w-full max-h-64 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {filteredJobs.map((job) => (
            <li
              key={job.code}
              onClick={() => handleSelect(job)}
              className="px-4 py-2 cursor-pointer hover:bg-indigo-50"
            >
              {job.libelle}{" "}
              <span className="text-gray-400">({job.code})</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
