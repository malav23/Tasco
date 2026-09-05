"use client";

import { ChangeEvent, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, AtSign, Camera, Check, Globe2, LoaderCircle, MapPin, Search, Sparkles } from "lucide-react";

const suggestions = ["Tokyo", "Lisbon", "Seoul", "Mumbai", "Paris", "London", "Bangkok", "New York"];
const cityDetails: Record<string, { country: string; code: string }> = {
  Tokyo: { country: "Japan", code: "JP" }, Lisbon: { country: "Portugal", code: "PT" }, Seoul: { country: "South Korea", code: "KR" }, Mumbai: { country: "India", code: "IN" },
  Paris: { country: "France", code: "FR" }, London: { country: "United Kingdom", code: "GB" }, Bangkok: { country: "Thailand", code: "TH" }, "New York": { country: "United States", code: "US" },
};

export function Onboarding() {
  const [step, setStep] = useState<"start" | "confirm" | "username" | "reveal">("start");
  const [cities, setCities] = useState(["Tokyo", "Lisbon", "Seoul", "Mumbai"]);
  const [scanning, setScanning] = useState(false);
  const [username, setUsername] = useState("malav");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);
  const [usernameError, setUsernameError] = useState("");
  const connected = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const scanPhotos = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setStep("confirm");
    }, 1200);
  };

  const toggleCity = (city: string) => {
    setCities((current) => current.includes(city) ? current.filter((item) => item !== city) : [...current, city]);
  };

  const checkUsername = async () => {
    const clean = username.trim().toLowerCase().replace(/^@/, "");
    setUsername(clean);
    setChecking(true);
    setUsernameError("");
    try {
      const response = await fetch(`/api/username?value=${encodeURIComponent(clean)}`);
      const data = await response.json();
      setAvailable(Boolean(data.available));
      if (!data.available) setUsernameError(data.reason ?? "That username is already taken.");
    } catch { setUsernameError("Could not check that username."); setAvailable(false); }
    finally { setChecking(false); }
  };

  const createWorld = async () => {
    if (!available) return;
    setChecking(true);
    try {
      const claim = await fetch("/api/username", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ username }) });
      if (!claim.ok) throw new Error((await claim.json()).error);
      if (connected) {
        await Promise.all(cities.map((name, index) => fetch("/api/cities", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, country: cityDetails[name]?.country ?? "Unknown", countryCode: cityDetails[name]?.code ?? "XX", featured: index === 0 }) })));
      }
      setStep("reveal");
    } catch (error) { setUsernameError(error instanceof Error ? error.message : "Could not create your World."); }
    finally { setChecking(false); }
  };

  return (
    <main className="onboarding-shell">
      <Link className="onboarding-logo" href="/"><span>ELSEWHERE</span><Globe2 size={20} /></Link>
      <AnimatePresence mode="wait">
        {step === "start" && (
          <motion.section className="onboarding-step" key="start" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}>
            <span className="step-count">01 / 04</span>
            <h1>Let’s build<br /><em>your world.</em></h1>
            <p>Choose a handful of travel photos. We’ll use their dates and locations to find your cities.</p>
            <label className="upload-card">
              <input type="file" accept="image/*" multiple onChange={scanPhotos} />
              {scanning ? <Sparkles className="scanning" /> : <Camera />}
              <strong>{scanning ? "Finding your cities…" : "Choose travel photos"}</strong>
              <span>Nothing is published without your confirmation</span>
            </label>
            <button className="text-action" onClick={() => setStep("confirm")}>I’ll add cities manually <ArrowRight size={16} /></button>
          </motion.section>
        )}

        {step === "confirm" && (
          <motion.section className="onboarding-step onboarding-step--wide" key="confirm" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}>
            <span className="step-count">02 / 04</span>
            <h1>We found<br /><em>{cities.length} cities.</em></h1>
            <div className="city-search"><Search size={17} /><input placeholder="Search for another city" aria-label="Search for another city" /></div>
            <div className="city-choices">
              {suggestions.map((city) => (
                <button className={cities.includes(city) ? "selected" : ""} key={city} onClick={() => toggleCity(city)}>
                  <MapPin size={15} />{city}{cities.includes(city) && <Check size={14} />}
                </button>
              ))}
            </div>
            <button className="primary-action" onClick={() => setStep("username")}>Looks right <ArrowRight size={18} /></button>
          </motion.section>
        )}

        {step === "username" && (
          <motion.section className="onboarding-step username-step" key="username" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}>
            <span className="step-count">03 / 04</span>
            <h1>Choose your<br /><em>place online.</em></h1>
            <p>This becomes your public World link. You can change it later.</p>
            <div className={`username-field ${available === true ? "available" : ""}`}><AtSign size={20} /><input value={username} onChange={(event) => { setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")); setAvailable(null); setUsernameError(""); }} onBlur={checkUsername} maxLength={30} aria-label="Choose your username" /><button onClick={checkUsername} disabled={checking}>{checking ? <LoaderCircle className="scanning" size={18} /> : available ? <Check size={18} /> : "Check"}</button></div>
            <div className="username-url">elsewhere.app/u/{username || "yourname"}</div>
            {usernameError && <div className="username-error">{usernameError}</div>}
            {available && <div className="username-success">@{username} is yours</div>}
            <button className="primary-action" onClick={createWorld} disabled={!available || checking}>{checking ? "Creating…" : "Create my wall"}<ArrowRight size={18} /></button>
          </motion.section>
        )}

        {step === "reveal" && (
          <motion.section className="onboarding-reveal" key="reveal" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className="reveal-orbit" initial={{ scale: .55, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 1.1, ease: [0.2, .9, .2, 1] }}>
              <Globe2 />
              {cities.slice(0, 6).map((city, index) => <span key={city} style={{ "--i": index } as React.CSSProperties}>{city}</span>)}
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .75 }}>
              <span className="step-count">04 / 04 · Your wall is ready</span>
              <h1>{cities.length} cities.<br /><em>One world.</em></h1>
              <Link className="primary-action" href="/">Enter my world <ArrowRight size={18} /></Link>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
