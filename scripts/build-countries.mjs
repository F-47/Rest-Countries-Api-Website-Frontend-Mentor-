// Rebuilds public/countries.json. The REST Countries v3 API this app used was
// shut down, so the data is stored with the app.
// Sources: world-countries (ODbL) and World Bank population figures.
// Run with: node scripts/build-countries.mjs
import { writeFile } from "node:fs/promises";

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.json();
};

const countries = await getJson(
  "https://cdn.jsdelivr.net/npm/world-countries@5.1.0/countries.json"
);
const [, populationRows] = await getJson(
  "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400"
);
const population = Object.fromEntries(
  populationRows.map((row) => [row.countryiso3code, row.value])
);

// The two sources use different codes for Kosovo.
population.UNK = population.XKX;

const data = countries
  .map((country) => ({
    cca3: country.cca3,
    name: { common: country.name.common, nativeName: country.name.native },
    flags: { png: `https://flagcdn.com/w640/${country.cca2.toLowerCase()}.png` },
    population: population[country.cca3] ?? null,
    region: country.region,
    subregion: country.subregion,
    capital: country.capital,
    tld: country.tld,
    currencies: country.currencies,
    languages: country.languages,
    borders: country.borders,
  }))
  .sort((a, b) => a.name.common.localeCompare(b.name.common));

await writeFile("public/countries.json", JSON.stringify(data));
console.log(
  `${data.length} countries, ${data.filter((c) => c.population === null).length} without population`
);
