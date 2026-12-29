import type { Lang } from "./copy";

export type Group = "Egypt" | "UAE" | "Other";

// ISO 3166-1 codes, without Egypt and the UAE (they have their own choices).
const CODES =
  "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");

const names = (lang: Lang) => new Intl.DisplayNames([lang], { type: "region" });

export const countryNames = (lang: Lang) => {
  const n = names(lang);
  return CODES.map((code) => n.of(code) ?? code).sort((a, b) => a.localeCompare(b, lang));
};

const EGYPT = ["egypt", "eg", "مصر"];
const UAE = ["uae", "u.a.e", "u.a.e.", "ae", "united arab emirates", "emirates", "الإمارات", "الامارات", "الإمارات العربية المتحدة", "الامارات العربية المتحدة"];

/** Works out which gift column to use, and the English country name to record. */
export function resolveCountry(choice: string, typed: string): { group: Group; country: string } | null {
  if (choice === "Egypt" || choice === "UAE") return { group: choice, country: choice };
  if (choice !== "Other") return null;
  const text = typed.trim();
  if (text.length < 2 || text.length > 60) return null;
  const key = text.toLowerCase();
  if (EGYPT.includes(key)) return { group: "Egypt", country: "Egypt" };
  if (UAE.includes(key)) return { group: "UAE", country: "UAE" };
  const en = names("en");
  const ar = names("ar");
  const code = CODES.find((c) => en.of(c)?.toLowerCase() === key || ar.of(c) === text);
  return { group: "Other", country: (code && en.of(code)) || text };
}
