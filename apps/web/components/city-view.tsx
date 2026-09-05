"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Check, MapPin, Palette, Pause, Play, Plus, X } from "lucide-react";
import { MemoryComposer } from "@/components/memory-composer";
import { themes } from "@/lib/themes";
import type { City, Memory, PersonTag, Story, ThemeKey } from "@/lib/types";

export function CityView({ city, onClose, editable = true, onThemeChange }: { city: City | null; onClose: () => void; editable?: boolean; onThemeChange?: (cityId: string, theme: ThemeKey) => void }) {
  return (
    <AnimatePresence>
      {city && <CityExperience city={city} onClose={onClose} editable={editable} onThemeChange={onThemeChange} key={city.id} />}
    </AnimatePresence>
  );
}

function CityExperience({ city, onClose, editable, onThemeChange }: { city: City; onClose: () => void; editable: boolean; onThemeChange?: (cityId: string, theme: ThemeKey) => void }) {
  const reduceMotion = useReducedMotion();
  const [composerOpen, setComposerOpen] = useState(false);
  const [memories, setMemories] = useState<Memory[]>(city.memories);
  const [stories, setStories] = useState<Story[]>(city.stories ?? []);
  const [people, setPeople] = useState<PersonTag[]>(city.taggedPeople ?? []);
  const [soundUrl, setSoundUrl] = useState<string | undefined>(city.soundUrl);
  const [soundLabel, setSoundLabel] = useState<string | undefined>(city.soundLabel);
  const [playing, setPlaying] = useState(false);
  const [cityTheme, setCityTheme] = useState<ThemeKey>(city.theme ?? "strawberry");
  const [showThemes, setShowThemes] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const toggleSound = async () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      await audioRef.current.play();
      setPlaying(true);
    } else {
      audioRef.current.pause();
      setPlaying(false);
    }
  };

  const addPerson = (person: PersonTag, memoryId?: string) => {
    if (!memoryId) setPeople((current) => [...current, person]);
    else setMemories((current) => current.map((memory) => memory.id === memoryId ? { ...memory, taggedPeople: [...(memory.taggedPeople ?? []), person] } : memory));
  };

  const chooseTheme = (nextTheme: ThemeKey) => {
    setCityTheme(nextTheme);
    onThemeChange?.(city.id, nextTheme);
    setShowThemes(false);
    if (/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(city.id)) {
      void fetch(`/api/cities/${city.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ cityTheme: nextTheme }) });
    }
  };

  return (
        <motion.div
          className="city-view-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.3 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${city.name} memories`}
        >
          <motion.article
            className="city-view"
            style={{ "--city-wall": themes[cityTheme].wall } as React.CSSProperties}
            layoutId={`city-shell-${city.id}`}
            initial={reduceMotion ? false : { clipPath: "inset(45% 42% 45% 42% round 48px)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
            exit={reduceMotion ? { opacity: 0 } : { clipPath: "inset(45% 42% 45% 42% round 48px)", opacity: 0.82 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.72, ease: [0.2, 0.88, 0.2, 1] }}
          >
            <header className="city-view__nav">
              <button className="glass-button glass-button--dark" onClick={onClose} autoFocus>
                <ArrowLeft size={17} /> Back to my wall
              </button>
              <div className="city-view__eyebrow">{city.dateLabel}</div>
              <div className="city-view__actions">
                {editable && <div className="city-theme-control"><button className="icon-button icon-button--dark" onClick={() => setShowThemes((value) => !value)} aria-label="Choose city color" aria-expanded={showThemes}><Palette size={17} /></button><AnimatePresence>{showThemes && <motion.div className="city-theme-picker" initial={{ opacity: 0, y: -7, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -7, scale: .95 }}>{Object.entries(themes).map(([key, theme]) => <button key={key} style={{ background: theme.wall }} title={theme.label} aria-label={`Use ${theme.label} for ${city.name}`} onClick={() => chooseTheme(key as ThemeKey)}>{cityTheme === key && <Check size={12} />}</button>)}</motion.div>}</AnimatePresence></div>}
                {soundUrl && <button className="sound-button" onClick={toggleSound} aria-label={playing ? "Pause city sound" : "Play city sound"}>{playing ? <Pause size={16} /> : <Play size={16} />}<span>{soundLabel ?? "City sound"}</span></button>}
                {editable && <button className="add-memory-trigger" onClick={() => setComposerOpen(true)}><Plus size={16} /> Add a memory</button>}
                <button className="icon-button icon-button--dark" onClick={onClose} aria-label="Close city"><X size={20} /></button>
              </div>
            </header>

            <section className="city-hero">
              <motion.div className="city-hero__image" layoutId={`hero-photo-${city.id}`}>
                <Image
                  src={city.memories[0]?.imageUrl}
                  alt={city.memories[0]?.alt ?? city.name}
                  fill
                  priority
                  sizes="100vw"
                />
              </motion.div>
              <div className="city-hero__shade" />
              <div className="city-hero__copy">
                <div className="city-hero__meta"><MapPin size={15} /> {city.country} · {memories.length} moments</div>
                <h2>{city.name}</h2>
                <p>{city.note}</p>
                {people.length > 0 && <div className="people-stack" aria-label={`With ${people.map((person) => person.name).join(", ")}`}><span>with</span>{people.map((person) => <span className="person-avatar" title={`@${person.username}`} key={person.id}>{person.initials}</span>)}</div>}
              </div>
              <div className="scroll-cue">Scroll through the memories <span>↓</span></div>
            </section>

            <section className="memory-journal">
              <div className="journal-intro">
                <span>{city.stamp}</span>
                <h3>A few moments<br />I kept.</h3>
                <p>Not a guide. Just the light, streets and small things that made this place stay with me.</p>
              </div>
              <div className="memory-grid">
                {stories.map((story) => <article className="story-card" key={story.id}><span>{story.occurredOn ?? "A story from here"}</span>{story.title && <h4>{story.title}</h4>}<p>{story.body}</p></article>)}
                {memories.slice(1).map((memory, index) => (
                  <figure className={`memory-card memory-card--${index % 3}`} key={memory.id}>
                    <div className="memory-card__image">
                      <Image src={memory.imageUrl} alt={memory.alt} fill sizes="(max-width: 760px) 90vw, 38vw" />
                    </div>
                    <figcaption>
                      <strong>{memory.caption}</strong>
                      <span>{memory.place}{memory.capturedAt ? ` · ${memory.capturedAt}` : ""}</span>
                      {!!memory.taggedPeople?.length && <div className="photo-tags">{memory.taggedPeople.map((person) => <span key={person.id}>@{person.username}</span>)}</div>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
            {soundUrl && <audio ref={audioRef} src={soundUrl} loop onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />}
            <MemoryComposer city={{ ...city, memories }} open={composerOpen} onClose={() => setComposerOpen(false)} onMemory={(memory) => setMemories((current) => [...current, memory])} onStory={(story) => setStories((current) => [...current, story])} onSound={(url, label) => { setSoundUrl(url); setSoundLabel(label); }} onPerson={addPerson} />
          </motion.article>
        </motion.div>
  );
}
