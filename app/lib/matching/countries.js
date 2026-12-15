// canonical | aliases ; demonyms
const TABLE = `
algeria|;algerian
angola|;angolan
benin|;beninese
botswana|;motswana,batswana
burkina faso|;burkinabe
burundi|;burundian
cabo verde|cape verde;cape verdean
cameroon|;cameroonian
central african republic|car
chad|;chadian
comoros|;comorian
congo|republic of the congo,republic of congo,congo-brazzaville;congolese
democratic republic of the congo|dr congo,drc,democratic republic of congo,congo-kinshasa
cote d'ivoire|ivory coast,cote divoire;ivorian
djibouti|;djiboutian
egypt|;egyptian
equatorial guinea|;equatoguinean
eritrea|;eritrean
eswatini|swaziland;swazi
ethiopia|;ethiopian
gabon|;gabonese
gambia|the gambia;gambian
ghana|;ghanaian
guinea|;guinean
guinea-bissau|guinea bissau;bissau-guinean
kenya|;kenyan
lesotho|;basotho
liberia|;liberian
libya|;libyan
madagascar|;malagasy
malawi|;malawian
mali|;malian
mauritania|;mauritanian
mauritius|;mauritian
morocco|;moroccan
mozambique|;mozambican
namibia|;namibian
niger|;nigerien
nigeria|;nigerian
rwanda|;rwandan
sao tome and principe|
senegal|;senegalese
seychelles|;seychellois
sierra leone|;sierra leonean
somalia|;somali
south africa|;south african
south sudan|;south sudanese
sudan|;sudanese
tanzania|;tanzanian
togo|;togolese
tunisia|;tunisian
uganda|;ugandan
zambia|;zambian
zimbabwe|;zimbabwean
united states|united states of america,usa,us,u.s.,u.s.a.;american
united kingdom|uk,u.k.,great britain,britain,england,scotland,wales,northern ireland;british
canada|;canadian
australia|;australian
new zealand|;new zealander
ireland|;irish
germany|;german
france|;french
netherlands|holland;dutch
sweden|;swedish
norway|;norwegian
denmark|;danish
finland|;finnish
switzerland|;swiss
italy|;italian
spain|;spanish
china|;chinese
japan|;japanese
south korea|korea;korean
india|;indian
pakistan|;pakistani
bangladesh|;bangladeshi
sri lanka|;sri lankan
malaysia|;malaysian
singapore|;singaporean
brunei|
maldives|;maldivian
cyprus|;cypriot
malta|;maltese
fiji|;fijian
papua new guinea|
samoa|;samoan
tonga|
vanuatu|
kiribati|
nauru|
tuvalu|
solomon islands|
jamaica|;jamaican
trinidad and tobago|trinidad;trinidadian
barbados|;barbadian
bahamas|the bahamas;bahamian
guyana|;guyanese
belize|;belizean
antigua and barbuda|
dominica|
grenada|;grenadian
saint kitts and nevis|st kitts and nevis
saint lucia|st lucia
saint vincent and the grenadines|st vincent
brazil|;brazilian
mexico|;mexican
turkey|turkiye;turkish
saudi arabia|;saudi
united arab emirates|uae;emirati
qatar|;qatari
`;

const AFRICA = [
  "algeria",
  "angola",
  "benin",
  "botswana",
  "burkina faso",
  "burundi",
  "cabo verde",
  "cameroon",
  "central african republic",
  "chad",
  "comoros",
  "congo",
  "democratic republic of the congo",
  "cote d'ivoire",
  "djibouti",
  "egypt",
  "equatorial guinea",
  "eritrea",
  "eswatini",
  "ethiopia",
  "gabon",
  "gambia",
  "ghana",
  "guinea",
  "guinea-bissau",
  "kenya",
  "lesotho",
  "liberia",
  "libya",
  "madagascar",
  "malawi",
  "mali",
  "mauritania",
  "mauritius",
  "morocco",
  "mozambique",
  "namibia",
  "niger",
  "nigeria",
  "rwanda",
  "sao tome and principe",
  "senegal",
  "seychelles",
  "sierra leone",
  "somalia",
  "south africa",
  "south sudan",
  "sudan",
  "tanzania",
  "togo",
  "tunisia",
  "uganda",
  "zambia",
  "zimbabwe",
];
const NORTH_AFRICA = ["algeria", "egypt", "libya", "morocco", "tunisia"];
const WEST_AFRICA = [
  "benin",
  "burkina faso",
  "cabo verde",
  "cote d'ivoire",
  "gambia",
  "ghana",
  "guinea",
  "guinea-bissau",
  "liberia",
  "mali",
  "niger",
  "nigeria",
  "senegal",
  "sierra leone",
  "togo",
];
const EAST_AFRICA = [
  "burundi",
  "comoros",
  "djibouti",
  "eritrea",
  "ethiopia",
  "kenya",
  "madagascar",
  "malawi",
  "mauritius",
  "mozambique",
  "rwanda",
  "seychelles",
  "somalia",
  "south sudan",
  "tanzania",
  "uganda",
  "zambia",
  "zimbabwe",
];
const COMMONWEALTH = [
  "antigua and barbuda",
  "australia",
  "bahamas",
  "bangladesh",
  "barbados",
  "belize",
  "botswana",
  "brunei",
  "cameroon",
  "canada",
  "cyprus",
  "dominica",
  "eswatini",
  "fiji",
  "gabon",
  "gambia",
  "ghana",
  "grenada",
  "guyana",
  "india",
  "jamaica",
  "kenya",
  "kiribati",
  "lesotho",
  "malawi",
  "malaysia",
  "maldives",
  "malta",
  "mauritius",
  "mozambique",
  "namibia",
  "nauru",
  "new zealand",
  "nigeria",
  "pakistan",
  "papua new guinea",
  "rwanda",
  "saint kitts and nevis",
  "saint lucia",
  "saint vincent and the grenadines",
  "samoa",
  "seychelles",
  "sierra leone",
  "singapore",
  "solomon islands",
  "south africa",
  "sri lanka",
  "tanzania",
  "togo",
  "tonga",
  "trinidad and tobago",
  "tuvalu",
  "uganda",
  "united kingdom",
  "vanuatu",
  "zambia",
];
// Mali, Burkina Faso and Niger announced their exit from ECOWAS, so their status is not asserted.
const ECOWAS_UNCERTAIN = ["mali", "burkina faso", "niger"];

const REGIONS = {
  "sub-saharan africa": {
    aliases: [
      "sub saharan africa",
      "sub-saharan africa",
      "sub saharan african",
    ],
    test: (c) => AFRICA.includes(c) && !NORTH_AFRICA.includes(c),
  },
  "west africa": {
    aliases: ["west africa", "west african"],
    test: (c) => WEST_AFRICA.includes(c),
  },
  "east africa": {
    aliases: ["east africa", "east african"],
    test: (c) => EAST_AFRICA.includes(c),
  },
  "north africa": {
    aliases: ["north africa", "north african"],
    test: (c) => NORTH_AFRICA.includes(c),
  },
  ecowas: {
    aliases: ["ecowas"],
    test: (c) =>
      ECOWAS_UNCERTAIN.includes(c) ? null : WEST_AFRICA.includes(c),
  },
  commonwealth: {
    aliases: ["commonwealth"],
    test: (c) => COMMONWEALTH.includes(c),
  },
  africa: {
    aliases: ["africa", "african", "african union"],
    test: (c) => AFRICA.includes(c),
  },
};

// Groupings we cannot verify. They never produce a hard mismatch.
const VAGUE = [
  "latin american",
  "latin america",
  "north american",
  "north america",
  "south american",
  "south america",
  "central american",
  "central america",
  "middle east",
  "middle eastern",
  "central asia",
  "south asia",
  "southeast asia",
  "east asia",
  "pacific islands",
  "european union",
  "developing countries",
  "developing country",
  "low income countries",
  "low and middle income countries",
  "lmic",
  "lmics",
  "europe",
  "european",
  "asia",
  "asian",
  "caribbean",
  "pacific",
  "oceania",
]
  .map((a) => ({ alias: a.replace(/\./g, "") }))
  .sort((x, y) => y.alias.length - x.alias.length);

const OPEN_RE =
  /\b(all|any|every)\b.{0,25}\b(nationalit|countr|applicant|citizen)|international (students|applicants)|worldwide|open to all|no (nationality )?restriction/;

const ALIASES = []; // { alias, canonical } longest first
const KNOWN = new Set();
for (const line of TABLE.trim().split("\n")) {
  const [canonical, rest = ""] = line.split("|");
  const [aliasPart = "", demonymPart = ""] = rest.split(";");
  KNOWN.add(canonical);
  const all = [canonical, ...aliasPart.split(","), ...demonymPart.split(",")];
  for (const a of all.map((x) => clean(x)).filter(Boolean))
    ALIASES.push({ alias: a, canonical });
}
ALIASES.sort((x, y) => y.alias.length - x.alias.length);

const REGION_ALIASES = Object.entries(REGIONS)
  .flatMap(([key, r]) => r.aliases.map((a) => ({ alias: clean(a), key })))
  .sort((x, y) => y.alias.length - x.alias.length);

function clean(v) {
  return String(v ?? "")
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\./g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9' -]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (alias) =>
  new RegExp(`(?<![a-z0-9])${escape(alias)}s?(?![a-z0-9])`, "g");

/** Pull every known item out of `text`, longest alias first, removing what it matched. */
function extract(text, entries, pick) {
  let rest = ` ${text} `;
  const found = [];
  for (const e of entries) {
    const re = wordRe(e.alias);
    if (re.test(rest)) {
      found.push(pick(e));
      rest = rest.replace(re, " ");
    }
  }
  return found;
}

/** Resolve free text ("Nigerian", "Federal Republic of Nigeria") to a canonical country, or null. */
export function resolveCountry(value) {
  const text = clean(value);
  if (!text) return null;
  const hits = extract(text, ALIASES, (e) => e.canonical);
  return hits[0] ?? null;
}

/** Parse one restriction entry into { open, countries, regions, understood }. */
export function parseRestriction(entry) {
  const text = clean(entry);
  if (!text)
    return { open: false, countries: [], regions: [], understood: false };
  if (OPEN_RE.test(text))
    return { open: true, countries: [], regions: [], understood: true };

  const vagueHits = extract(text, VAGUE, (e) => e.alias);
  let body = ` ${text} `;
  for (const e of VAGUE) {
    body = body.replace(wordRe(e.alias), " ");
  }
  const countries = extract(body, ALIASES, (e) => e.canonical);
  // Region words are only read from what is left once countries are removed,
  // so "South Africa" cannot be mistaken for the whole continent.
  let leftover = body;
  for (const e of ALIASES) {
    leftover = leftover.replace(wordRe(e.alias), " ");
  }
  const regions = extract(leftover, REGION_ALIASES, (e) => e.key);
  return {
    open: false,
    countries,
    regions,
    vague: vagueHits.length > 0,
    understood: countries.length + regions.length + vagueHits.length > 0,
  };
}

/**
 * Compare an applicant's nationality with a scholarship's restriction list.
 * Returns "match" | "mismatch" | "unknown" | "no_applicant".
 * "mismatch" is only returned when every entry was understood and none fits.
 */
export function matchNationality(applicantNationality, restrictions) {
  const entries = (Array.isArray(restrictions) ? restrictions : []).filter(
    (r) => clean(r),
  );
  if (!entries.length) return "unknown";
  const country = resolveCountry(applicantNationality);
  if (!clean(applicantNationality) || !country) {
    return clean(applicantNationality) ? "unknown" : "no_applicant";
  }

  let sawUnknown = false;
  for (const entry of entries) {
    const p = parseRestriction(entry);
    if (p.open) return "match";
    if (!p.understood || p.vague) sawUnknown = true;
    if (!p.understood) continue;
    if (p.countries.includes(country)) return "match";
    for (const key of p.regions) {
      const verdict = REGIONS[key].test(country);
      if (verdict === true) return "match";
      if (verdict === null) sawUnknown = true;
    }
  }
  return sawUnknown ? "unknown" : "mismatch";
}

/** Exact comparison of Nigerian states ("Rivers State" equals "Rivers"; "River" does not). */
export function normalizeState(v) {
  return clean(v)
    .replace(/-/g, " ")
    .replace(/\bstate\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function matchState(applicantState, restrictions) {
  const list = (Array.isArray(restrictions) ? restrictions : [])
    .map(normalizeState)
    .filter(Boolean);
  if (!list.length) return "unknown";
  const mine = normalizeState(applicantState);
  if (!mine) return "no_applicant";
  return list.includes(mine) ? "match" : "mismatch";
}

export const isKnownCountry = (v) => resolveCountry(v) !== null;
