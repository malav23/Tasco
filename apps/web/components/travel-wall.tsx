"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Globe2, Menu, Palette, Plus, Share2 } from "lucide-react";
import { CityCollage } from "@/components/city-collage";
import { CityView } from "@/components/city-view";
import { AmbientSound } from "@/components/ambient-sound";
import { themes } from "@/lib/themes";
import type { City, ThemeKey, World } from "@/lib/types";

export function TravelWall({ world, initialCitySlug, editable = true }: { world: World; initialCitySlug?: string; editable?: boolean }) {
  const initialCity = useMemo(
    () => world.cities.find((city) => city.slug === initialCitySlug) ?? null,
    [initialCitySlug, world.cities],
  );
  const [selectedCity, setSelectedCity] = useState<City | null>(initialCity);
  const [theme, setTheme] = useState<ThemeKey>(world.profile.theme);
  const [mode, setMode] = useState<"been" | "want">("been");
  const [showThemes, setShowThemes] = useState(false);
  const [shared, setShared] = useState(false);
  const [cityThemes, setCityThemes] = useState<Record<string, ThemeKey>>({});
  const [showRailCue, setShowRailCue] = useState(true);
  const wallStageRef = useRef<HTMLElement>(null);
  const anchorCities = world.cities.slice(0, 4);
  const railCities = world.cities.slice(4);

  const openCity = useCallback((city: City) => {
    setSelectedCity(city);
    window.history.replaceState({}, "", `?city=${city.slug}`);
  }, []);

  const closeCity = useCallback(() => {
    setSelectedCity(null);
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const shareWorld = async () => {
    const shareData = {
      title: `${world.profile.name}'s World`,
      text: `See the places that made ${world.profile.name}'s world.`,
      url: `${window.location.origin}/u/${world.profile.username}`,
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else await navigator.clipboard.writeText(shareData.url);
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      // A cancelled native share is not an error state.
    }
  };

  const palette = themes[theme];

  return (
    <main
      className={`travel-wall ${mode === "want" ? "travel-wall--want" : ""}`}
      style={{ "--wall": palette.wall, "--ink": palette.ink, "--glass": palette.glass } as React.CSSProperties}
    >
      <div className="wall-noise" aria-hidden="true" />
      <header className="topbar">
        <Link className="wordmark" href="/" aria-label="Elsewhere home">
          <span>ELSEWHERE</span><Globe2 size={19} strokeWidth={1.5} />
          <small>Your world</small>
        </Link>

        <nav className="topbar__actions" aria-label="World controls">
          <AmbientSound theme={theme} suspended={Boolean(selectedCity)} />
          {editable && <div className="theme-control">
            <button className="icon-button" onClick={() => setShowThemes((value) => !value)} aria-label="Choose wall color" aria-expanded={showThemes}>
              <Palette size={18} />
            </button>
            <AnimatePresence>
              {showThemes && (
                <motion.div className="theme-picker" initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }}>
                  {Object.entries(themes).map(([key, value]) => (
                    <button key={key} onClick={() => {
                      const nextTheme = key as ThemeKey;
                      setTheme(nextTheme);
                      setShowThemes(false);
                      void fetch("/api/profile", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ wallTheme: nextTheme }) });
                    }} aria-label={`Use ${value.label} wall`} title={value.label} style={{ background: value.wall }}>
                      {theme === key && <Check size={13} />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>}
          <button className="glass-button" onClick={shareWorld}>
            {shared ? <Check size={17} /> : <Share2 size={17} />}{shared ? "Copied" : "Share world"}
          </button>
          <div className="segmented" aria-label="Travel status">
            <button className={mode === "been" ? "active" : ""} onClick={() => setMode("been")}><i className="dot dot--been" />Been</button>
            <button className={mode === "want" ? "active" : ""} onClick={() => setMode("want")}><i className="dot dot--want" />Want</button>
          </div>
          {editable && <Link className="icon-button desktop-only" href="/onboarding" aria-label="Add a city"><Plus size={19} /></Link>}
          <button className="icon-button" aria-label="Open menu"><Menu size={20} /></button>
        </nav>
      </header>

      <section
        ref={wallStageRef}
        className="wall-stage"
        aria-label={`${world.profile.name}'s travel wall`}
        onScroll={(event) => {
          const stage = event.currentTarget;
          setShowRailCue(stage.scrollLeft < stage.scrollWidth - stage.clientWidth - 80);
        }}
      >
        <p className="scribble scribble--left">always<br />take the<br />long way <span /></p>
        <p className="scribble scribble--right">places that<br />changed me <span /></p>

        {mode === "been" ? (
          <div className="wall-scroll">
            <div className="collage-grid">
              {anchorCities.map((city, index) => (
                <CityCollage city={city} index={index} key={city.id} onOpen={openCity} />
              ))}
            </div>
            {railCities.length > 0 && (
              <div className="city-rail" aria-label="More cities">
                <div className="city-rail__intro" aria-hidden="true">
                  <span>and then</span>
                  <i />
                  <strong>the wall<br />keeps going</strong>
                </div>
                {railCities.map((city, index) => (
                  <div className="city-rail__item" key={city.id}>
                    <CityCollage city={city} index={index + 4} onOpen={openCity} />
                    <small>{String(index + 5).padStart(2, "0")} · {city.country}</small>
                  </div>
                ))}
                {editable && (
                  <Link className="city-rail__add" href="/onboarding">
                    <Plus size={22} />
                    <span>Pin another<br />place here</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        ) : (
          <motion.div className="want-board" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <span className="tape tape--top" />
            <p>Next, maybe</p>
            <h2>Japan in spring</h2>
            <span>14 saved places · 3 notes from friends</span>
            <button><Plus size={17} /> Add somewhere</button>
          </motion.div>
        )}
      </section>

      {mode === "been" && railCities.length > 0 && showRailCue && (
        <button
          className="wall-next"
          onClick={() => wallStageRef.current?.scrollBy({ left: window.innerWidth * 0.82, behavior: "smooth" })}
          aria-label={`See ${railCities.length} more ${railCities.length === 1 ? "city" : "cities"}`}
        >
          <span>{railCities.length} more</span><ArrowRight size={17} />
        </button>
      )}

      <aside className="travel-signature">
        <span className="signature-mark"><Globe2 size={23} /><i /><i /></span>
        <span className="signature-copy"><small>Your travel signature</small><strong>The {world.profile.archetype}</strong><p>{world.profile.cityCount} cities across {world.profile.countryCount} countries. You remember a place street by street.</p></span>
        <span className="signature-count"><b>{world.profile.cityCount}</b><small>cities</small></span>
      </aside>

      <div className="mobile-hint">{railCities.length > 0 ? "Tap a city · swipe sideways for more" : "Tap a city to step inside"}</div>
      <CityView city={selectedCity ? { ...selectedCity, theme: cityThemes[selectedCity.id] ?? selectedCity.theme } : null} onClose={closeCity} editable={editable} onThemeChange={(cityId, nextTheme) => setCityThemes((current) => ({ ...current, [cityId]: nextTheme }))} />
    </main>
  );
}
