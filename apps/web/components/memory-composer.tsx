"use client";

import { FormEvent, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AudioLines, BookOpenText, Check, ImagePlus, Upload, UserRoundPlus, X } from "lucide-react";
import type { City, Memory, PersonTag, Story } from "@/lib/types";

type Mode = "photo" | "story" | "sound" | "people";

export function MemoryComposer({
  city,
  open,
  onClose,
  onMemory,
  onStory,
  onSound,
  onPerson,
}: {
  city: City;
  open: boolean;
  onClose: () => void;
  onMemory: (memory: Memory) => void;
  onStory: (story: Story) => void;
  onSound: (url: string, label: string) => void;
  onPerson: (person: PersonTag, memoryId?: string) => void;
}) {
  const [mode, setMode] = useState<Mode>("photo");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [place, setPlace] = useState("");
  const [storyTitle, setStoryTitle] = useState("");
  const [storyBody, setStoryBody] = useState("");
  const [sound, setSound] = useState<File | null>(null);
  const [soundLabel, setSoundLabel] = useState("");
  const [username, setUsername] = useState("");
  const [tagTarget, setTagTarget] = useState("city");
  const connected = useMemo(() => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(city.id), [city.id]);

  const finish = (text: string) => {
    setMessage(text);
    window.setTimeout(() => { setMessage(""); onClose(); }, 900);
  };

  const addPhoto = async (event: FormEvent) => {
    event.preventDefault();
    if (!photo) return;
    setBusy(true);
    try {
      let imageUrl = URL.createObjectURL(photo);
      if (connected) {
        const upload = new FormData();
        upload.append("file", photo);
        const uploadResponse = await fetch("/api/upload", { method: "POST", body: upload });
        const uploaded = await uploadResponse.json();
        if (!uploadResponse.ok) throw new Error(uploaded.error);
        imageUrl = uploaded.signedUrl;
        const memoryResponse = await fetch("/api/memories", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ cityId: city.id, storagePath: uploaded.path, altText: caption || `${city.name} travel memory`, caption, placeName: place }),
        });
        if (!memoryResponse.ok) throw new Error((await memoryResponse.json()).error);
      }
      onMemory({ id: crypto.randomUUID(), imageUrl, alt: caption || `${city.name} travel memory`, caption, place, orientation: "portrait", taggedPeople: [] });
      finish("Moment added");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add this photo");
    } finally { setBusy(false); }
  };

  const addStory = async (event: FormEvent) => {
    event.preventDefault();
    if (!storyBody.trim()) return;
    setBusy(true);
    try {
      if (connected) {
        const response = await fetch("/api/stories", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ cityId: city.id, title: storyTitle, body: storyBody }) });
        if (!response.ok) throw new Error((await response.json()).error);
      }
      onStory({ id: crypto.randomUUID(), title: storyTitle || undefined, body: storyBody });
      finish("Story added");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not add this story"); }
    finally { setBusy(false); }
  };

  const addSound = async (event: FormEvent) => {
    event.preventDefault();
    if (!sound) return;
    setBusy(true);
    try {
      let soundUrl = URL.createObjectURL(sound);
      if (connected) {
        const form = new FormData();
        form.append("file", sound);
        form.append("cityId", city.id);
        form.append("label", soundLabel || sound.name);
        const response = await fetch("/api/sound", { method: "POST", body: form });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        soundUrl = data.signedUrl;
      }
      onSound(soundUrl, soundLabel || sound.name.replace(/\.[^.]+$/, ""));
      finish("Sound added");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not add this sound"); }
    finally { setBusy(false); }
  };

  const addPerson = async (event: FormEvent) => {
    event.preventDefault();
    const clean = username.trim().toLowerCase().replace(/^@/, "");
    if (!clean) return;
    setBusy(true);
    try {
      const memoryId = tagTarget === "city" ? undefined : tagTarget;
      if (connected) {
        const response = await fetch("/api/tags", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ targetType: memoryId ? "memory" : "city", targetId: memoryId ?? city.id, username: clean }) });
        if (!response.ok) throw new Error((await response.json()).error);
      }
      onPerson({ id: crypto.randomUUID(), username: clean, name: clean, initials: clean.slice(0, 2).toUpperCase() }, memoryId);
      finish(`@${clean} tagged`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not tag this person"); }
    finally { setBusy(false); }
  };

  const tabs: { id: Mode; label: string; icon: typeof ImagePlus }[] = [
    { id: "photo", label: "Photo", icon: ImagePlus },
    { id: "story", label: "Story", icon: BookOpenText },
    { id: "sound", label: "Sound", icon: AudioLines },
    { id: "people", label: "People", icon: UserRoundPlus },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="composer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.section className="memory-composer" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", damping: 28, stiffness: 260 }} onClick={(event) => event.stopPropagation()} aria-label={`Add to ${city.name}`}>
            <header><div><small>Add to this city</small><h3>{city.name}</h3></div><button onClick={onClose} aria-label="Close composer"><X /></button></header>
            <nav aria-label="Memory type">{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={mode === id ? "active" : ""} onClick={() => { setMode(id); setMessage(""); }}><Icon size={17} />{label}</button>)}</nav>

            {mode === "photo" && <form onSubmit={addPhoto}><label className="composer-drop"><input type="file" accept="image/*" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} /><Upload /> <strong>{photo?.name ?? "Choose an image"}</strong><span>JPG, PNG, WEBP or HEIC · up to 12 MB</span></label><input value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="What do you remember?" maxLength={240} /><input value={place} onChange={(event) => setPlace(event.target.value)} placeholder="Place or neighbourhood" maxLength={120} /><button className="composer-submit" disabled={!photo || busy}>{busy ? "Adding…" : "Add moment"}</button></form>}
            {mode === "story" && <form onSubmit={addStory}><input value={storyTitle} onChange={(event) => setStoryTitle(event.target.value)} placeholder="Give this memory a title" maxLength={100} /><textarea value={storyBody} onChange={(event) => setStoryBody(event.target.value)} placeholder="Tell the story in your own words…" maxLength={2000} rows={7} /><div className="character-count">{storyBody.length} / 2000</div><button className="composer-submit" disabled={!storyBody.trim() || busy}>{busy ? "Saving…" : "Add story"}</button></form>}
            {mode === "sound" && <form onSubmit={addSound}><div className="sound-note"><AudioLines /><p><strong>Give this city a sound.</strong><span>Use ambience you recorded or audio you own. Sound never plays automatically.</span></p></div><label className="composer-drop"><input type="file" accept="audio/*" onChange={(event) => setSound(event.target.files?.[0] ?? null)} /><Upload /> <strong>{sound?.name ?? "Choose an audio clip"}</strong><span>MP3, M4A, WAV or OGG · up to 20 MB</span></label><input value={soundLabel} onChange={(event) => setSoundLabel(event.target.value)} placeholder="Sound title, e.g. Tokyo after rain" maxLength={80} /><button className="composer-submit" disabled={!sound || busy}>{busy ? "Uploading…" : "Add soundscape"}</button></form>}
            {mode === "people" && <form onSubmit={addPerson}><div className="tag-copy"><UserRoundPlus /><p><strong>Who was here with you?</strong><span>Tag them in the entire city or in one photograph.</span></p></div><input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="@username" /><select value={tagTarget} onChange={(event) => setTagTarget(event.target.value)}><option value="city">The whole {city.name} trip</option>{city.memories.map((memory, index) => <option value={memory.id} key={memory.id}>Photo {index + 1}{memory.place ? ` · ${memory.place}` : ""}</option>)}</select><button className="composer-submit" disabled={!username.trim() || busy}>{busy ? "Tagging…" : "Tag person"}</button></form>}
            {message && <motion.div className="composer-message" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Check size={16} />{message}</motion.div>}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
