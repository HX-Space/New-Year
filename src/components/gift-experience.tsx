"use client";

import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { copy, type Lang } from "@/lib/copy";
import { countryNames } from "@/lib/countries";
import { invalidFields, type Field, type Form } from "@/lib/validate";
import { ChevronIcon, Flag, GiftIcon, GlobeIcon, MailIcon, MenuIcon, UserIcon } from "./icons";

type State = "closed" | "waiting" | "open";

// left %, top %, rotation, colour, size
const CONFETTI: [number, number, number, "gold" | "teal", number][] = [
  [3.500, 36, 65, "gold", 1], [3.500, 49, -40, "gold", 1], [14.500, 61.500, 40, "gold", 1.150], [29, 64.500, 42, "teal", 1.400], [34, 40, 55, "teal", 1.100],
  [35.500, 17.500, 50, "gold", 0.900], [41, 13, 10, "gold", 0.650], [33.500, 53.500, -35, "teal", 1.100], [48, 6, -55, "gold", 1.100], [63.500, 4.500, 42, "gold", 1.450],
  [70.500, 14.500, -30, "gold", 1], [72.500, 24, -48, "teal", 1.500], [82.500, 14.500, -18, "teal", 1.100], [79.500, 22, -28, "gold", 1.100], [37.500, 35.500, 35, "gold", 1.100], [70.500, 48, -30, "gold", 1.050],
];

export function GiftExperience({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const [form, setForm] = useState<Form>({ name: "", email: "", country: "UAE", other: "" });
  const [state, setState] = useState<State>("closed");
  const [bad, setBad] = useState<Field[]>([]);
  const [problem, setProblem] = useState("");
  const [gift, setGift] = useState({ text: "", repeat: false });
  const [menu, setMenu] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const isOther = form.country === "Other";
  const countries = useMemo(() => (isOther ? countryNames(lang) : []), [isOther, lang]);
  const locked = state !== "closed";

  const change = (key: keyof Form) => (event: { target: { value: string } }) => {
    setForm({ ...form, [key]: event.target.value });
    setBad(bad.filter((field) => field !== key && !(key === "country" && field === "other")));
  };

  async function reveal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked) return;
    const wrong = invalidFields(form);
    setBad(wrong);
    setProblem("");
    if (wrong.length) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name=${wrong[0]}]`)?.focus();
      return;
    }
    setState("waiting");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.current?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    try {
      const [response] = await Promise.all([
        fetch("/api/reveal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }),
        new Promise((done) => setTimeout(done, calm ? 0 : 900)), // let the box shake before it opens
      ]);
      const result = await response.json();
      if (!result.ok) {
        setProblem(result.code === "BUSY" ? t.busy : t.failed);
        setState("closed");
        return;
      }
      setGift({ text: result.gift, repeat: result.repeat });
      setState("open");
    } catch {
      setProblem(t.failed);
      setState("closed");
    }
  }

  const describe = (field: Field) =>
    bad.includes(field) ? { "aria-invalid": true, "aria-describedby": `${field}-error` } : {};
  const error = (field: Field) =>
    bad.includes(field) && <p className="error" id={`${field}-error`}>{t.errors[field]}</p>;
  const languageLink = (
    // A full page load on purpose: each language has its own root layout.
    <a className="language" href={lang === "en" ? "/ar" : "/"} lang={lang === "en" ? "ar" : "en"}>{t.switchTo}</a>
  );
  const size = gift.text.length > 38 ? "long" : gift.text.length > 20 ? "medium" : "short";

  return (
    <main className="page">
      <div className="scenery" aria-hidden />
      <div className="confetti" aria-hidden>
        {CONFETTI.map(([x, y, turn, colour, scale], i) => (
          <i key={i} className={colour} style={{ "--x": `${x}%`, "--y": `${y}%`, "--turn": `${turn}deg`, "--scale": scale, "--delay": `${-i * 0.7}s` } as CSSProperties} />
        ))}
      </div>

      <header>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="logo" dir="ltr"><img src="/art/logo-mark.svg" alt="" width={53} height={42} />Alphaa</span>
        <div className="desktop-only">{languageLink}</div>
        <button type="button" className="menu-button" aria-label={t.menu} aria-expanded={menu} onClick={() => setMenu(!menu)}><MenuIcon /></button>
        {menu && <div className="menu">{languageLink}</div>}
      </header>

      <section className="greeting">
        <h1>
          {t.happy}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/2027.webp" alt="2027" width={900} height={400} />
        </h1>
        <p>{t.tagline[0]}<br />{t.tagline[1]}</p>
      </section>

      <div className="stage" data-state={state} ref={stage}>
        <div className="glow" />
        <div className="layer box" />
        <div className="layer lid" />
        <div className="card" data-size={size} aria-hidden>
          <GiftIcon />
          <span dir="auto">{gift.text}</span>
        </div>
        <div className="layer box-front" />
        <div className="layer closed" role="img" aria-label={t.box} />
        <div className="flash" />
      </div>

      <form className="panel" onSubmit={reveal} noValidate>
        <h2>{t.start}</h2>
        <p className="intro">{t.intro}</p>
        <label className="field">
          <UserIcon /><i />
          <input name="name" value={form.name} onChange={change("name")} placeholder={t.name} aria-label={t.name} autoComplete="name" maxLength={80} disabled={locked} dir={form.name ? "auto" : undefined} {...describe("name")} />
        </label>
        {error("name")}
        <label className="field">
          <MailIcon /><i />
          <input name="email" type="email" value={form.email} onChange={change("email")} placeholder={t.email} aria-label={t.email} autoComplete="email" maxLength={254} disabled={locked} dir={form.email ? "ltr" : undefined} {...describe("email")} />
        </label>
        {error("email")}
        <p className="hint">{t.hint}</p>
        <label className="country-label" htmlFor="country"><GlobeIcon />{t.country}</label>
        <div className="field select">
          <Flag country={form.country} />
          <select id="country" value={form.country} onChange={change("country")} disabled={locked}>
            <option value="Egypt">{t.egypt}</option>
            <option value="UAE">{t.uae}</option>
            <option value="Other">{t.otherOption}</option>
          </select>
          <ChevronIcon />
        </div>
        {isOther && (
          <>
            <label className="field plain">
              <input name="other" list="countries" value={form.other} onChange={change("other")} placeholder={t.other} aria-label={t.other} autoComplete="off" maxLength={60} disabled={locked} dir={form.other ? "auto" : undefined} {...describe("other")} />
              <datalist id="countries">{countries.map((name) => <option key={name} value={name} />)}</datalist>
            </label>
            {error("other")}
          </>
        )}
        <button className="reveal" disabled={locked}><GiftIcon />{state === "waiting" ? t.opening : t.reveal}</button>
        <div className="result" role="status">
          {state === "open" && <>{gift.repeat && <span>{t.repeat}</span>}<span>{t.yourGift}: <strong dir="auto">{gift.text}</strong></span></>}
          {problem && <span className="error">{problem}</span>}
        </div>
      </form>
    </main>
  );
}
