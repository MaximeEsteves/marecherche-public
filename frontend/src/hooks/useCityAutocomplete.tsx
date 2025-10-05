// hooks/useCityAutocomplete.tsx
import { useState, useEffect } from "react";
import { getCitySuggestions } from "../lib/api";

export interface CitySuggestion {
  nom: string;
  code: string;
  postcode: string;
  coordinates: [number, number];
}

export function useCityAutocomplete() {
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!query) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      fetchSuggestions(query);
    }, 500); // debounce

    return () => clearTimeout(timer);
  }, [query]);

  const fetchSuggestions = async (q: string) => {
    if (!q) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const data: CitySuggestion[] = await getCitySuggestions(q);
      setSuggestions(data);
    } catch (error) {
      console.error("Erreur fetch cities:", error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  return { suggestions, loading, setQuery };
}
