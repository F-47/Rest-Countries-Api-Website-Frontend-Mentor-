import { create } from "zustand";

let countriesRequest;

// Every page uses the same file, so it is only downloaded once.
function loadCountries() {
  countriesRequest ??= fetch("/countries.json").then((res) => {
    if (!res.ok) throw new Error(`Could not load countries (${res.status})`);
    return res.json();
  });
  return countriesRequest;
}

export const useMyStore = create((set) => ({
  countries: [],
  regions: [],
  searchString: "",
  filterByRegion: "",
  choosenCountry: "",
  setSearchString: (searchString) => {
    set({ searchString });
  },
  setFilterByRegion: (filterByRegion) => {
    set({ filterByRegion });
  },
  getCountires: async () => {
    const data = await loadCountries();
    const regions = [...new Set(data.map((country) => country.region))];
    const countries = data.filter(
      (country) => country.name.common !== "Israel"
    );
    set({ countries, regions });
  },
  getCountriesByName: async (name) => {
    const data = await loadCountries();
    const commonName = decodeURIComponent(name);
    set({
      choosenCountry: data.filter(
        (country) => country.name.common === commonName
      ),
    });
  },
  getBorderName: async (code) => {
    const data = await loadCountries();
    set({ choosenCountry: data.filter((country) => country.cca3 === code) });
  },
}));
