"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type PinnedPhotoProps = {
  src: string;
  alt: string;
  caption: string;
  className?: string;
  priority?: boolean;
};

function PinnedPhoto({ src, alt, caption, className = "", priority = false }: PinnedPhotoProps) {
  return (
    <figure className={`pinned-photo ${className}`} data-reveal data-genie>
      <span className="pin" aria-hidden="true" />
      <span className="tape" aria-hidden="true" />
      <span className="pinned-photo__image">
        <Image src={src} alt={alt} fill sizes="(max-width: 720px) 66vw, 28vw" priority={priority} />
      </span>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function LandingPage({ appUrl }: { appUrl: string }) {
  const [playingNote, setPlayingNote] = useState(false);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const reveal = (node: HTMLElement) => {
      node.classList.add("is-visible");
      observer.unobserve(node);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
          }
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0 },
    );

    nodes.forEach((node) => observer.observe(node));

    // Clip-path reveals can report a zero intersection area in some browsers.
    // This small geometry fallback keeps every keepsake discoverable.
    const revealVisibleNodes = () => {
      nodes.forEach((node) => {
        if (node.classList.contains("is-visible")) return;
        const bounds = node.getBoundingClientRect();
        if (bounds.top < window.innerHeight * 0.92 && bounds.bottom > 0) reveal(node);
      });
    };

    revealVisibleNodes();
    window.addEventListener("scroll", revealVisibleNodes, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealVisibleNodes);
    };
  }, []);

  return (
    <main className="landing">
      <header className="landing-nav">
        <a className="landing-brand" href="#top" aria-label="Elsewhere home">
          <span>ELSEWHERE</span>
          <small>Travel, kept close</small>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#inside">Inside</a>
          <a className="nav-cta" href={`${appUrl}/onboarding`}>Make your wall <span>↗</span></a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="kicker" data-reveal>A home for everywhere you’ve been</p>
          <h1 data-reveal>Keep the trip.<br /><em>Not just</em><br />the photos.</h1>
          <p className="hero-note" data-reveal>The places you found. The friends beside you. The voices you never want to forget.</p>
          <a className="primary-cta" href={`${appUrl}/onboarding`} data-reveal>Start your wall <span>↗</span></a>
        </div>

        <div className="hero-collage" aria-label="A wall of travel memories">
          <PinnedPhoto
            className="hero-photo hero-photo--one"
            src="https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1100&q=88"
            alt="A neon Tokyo street after rain"
            caption="Tokyo, after rain"
            priority
          />
          <PinnedPhoto
            className="hero-photo hero-photo--two"
            src="https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=900&q=88"
            alt="Friends looking over Lisbon rooftops"
            caption="we took the long way"
            priority
          />
          <PinnedPhoto
            className="hero-photo hero-photo--three"
            src="https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=900&q=88"
            alt="Gateway of India in Mumbai"
            caption="home, always"
          />
          <span className="hero-scribble" data-reveal>the feeling<br />stays <i /></span>
        </div>

        <a className="scroll-note" href="#inside">Unpin the story <span>↓</span></a>
      </section>

      <section className="promise" id="inside">
        <p data-reveal>A trip ends.</p>
        <h2 data-reveal>The feeling doesn’t.</h2>
        <div className="promise-line" data-reveal><i /><span>scroll to remember</span><i /></div>
      </section>

      <section className="chapter chapter--friends">
        <div className="chapter-copy" data-reveal>
          <small>01 · Friends</small>
          <h2>Your people,<br /><em>still in the picture.</em></h2>
          <p>Tag the whole trip—or one tiny moment.</p>
        </div>
        <div className="friends-wall">
          <PinnedPhoto
            className="friends-photo friends-photo--one"
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=88"
            alt="Friends sharing a joyful moment outdoors"
            caption="Lisbon · with my favourites"
          />
          <PinnedPhoto
            className="friends-photo friends-photo--two"
            src="https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=900&q=88"
            alt="Friends travelling together in the mountains"
            caption="the road to nowhere"
          />
          <div className="people-tags" data-reveal>
            <span>AM</span><span>RS</span><span>NR</span><strong>you were all here</strong>
          </div>
        </div>
      </section>

      <section className="chapter chapter--cities">
        <div className="city-postcard" data-reveal data-genie>
          <span className="city-postcard__tape" />
          <div className="city-postcard__photos">
            <span><Image src="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=700&q=88" alt="Eiffel Tower in Paris" fill sizes="(max-width: 720px) 48vw, 20vw" /></span>
            <span><Image src="https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=700&q=88" alt="A quiet street in Paris" fill sizes="(max-width: 720px) 48vw, 20vw" /></span>
            <span><Image src="https://images.unsplash.com/photo-1431274172761-fca41d930114?auto=format&fit=crop&w=700&q=88" alt="Paris rooftops" fill sizes="(max-width: 720px) 48vw, 20vw" /></span>
          </div>
          <strong>Paris</strong>
          <small>08.10.24 · FRANCE</small>
        </div>
        <div className="chapter-copy chapter-copy--right" data-reveal>
          <small>02 · Travel</small>
          <h2>Every city,<br /><em>a world of its own.</em></h2>
          <p>Your wall grows sideways with every place.</p>
        </div>
      </section>

      <section className="chapter chapter--memories">
        <div className="chapter-copy" data-reveal>
          <small>03 · Memories</small>
          <h2>See it. Read it.<br /><em>Hear it again.</em></h2>
          <p>Photos, little stories, and a voice from that exact day.</p>
        </div>
        <div className="memory-stack">
          <PinnedPhoto
            className="memory-photo"
            src="https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=900&q=88"
            alt="Seoul city at dusk"
            caption="blue hour in Seoul"
          />
          <article className="story-note" data-reveal data-genie>
            <span>16 MAY · 9:42 PM</span>
            <h3>The last train</h3>
            <p>We missed it by two minutes. That accidental night became the part I kept.</p>
          </article>
          <button
            className={`audio-note ${playingNote ? "audio-note--playing" : ""}`}
            type="button"
            onClick={() => setPlayingNote((current) => !current)}
            aria-pressed={playingNote}
            aria-label={`${playingNote ? "Pause" : "Play"} audio note from Lisbon`}
            data-reveal
            data-genie
          >
            <span className="audio-note__play">{playingNote ? "Ⅱ" : "▶"}</span>
            <span className="audio-note__copy"><small>Audio note · Lisbon</small><strong>“Listen to those bells…”</strong></span>
            <span className="audio-wave" aria-hidden="true">{[5, 12, 8, 17, 10, 20, 7, 14, 9, 18, 6, 12].map((height, index) => <i key={index} style={{ "--wave": `${height}px` } as React.CSSProperties} />)}</span>
            <small className="audio-note__time">0:18</small>
          </button>
          <span className="memory-scribble" data-reveal>your voice<br />brings it back <i /></span>
        </div>
      </section>

      <section className="feature-strip" aria-label="Elsewhere features">
        <article data-reveal><span>◎</span><strong>City walls</strong><small>One collage per place</small></article>
        <article data-reveal><span>＠</span><strong>People tags</strong><small>Friends in every frame</small></article>
        <article data-reveal><span>✎</span><strong>Story notes</strong><small>The part behind the photo</small></article>
        <article data-reveal data-genie><span>♪</span><strong>Audio notes</strong><small>Leave your voice in the moment</small></article>
      </section>

      <section className="closing">
        <div className="closing-orbit" aria-hidden="true"><span>Tokyo</span><span>Lisbon</span><span>Mumbai</span><span>Paris</span></div>
        <p data-reveal>Somewhere worth keeping?</p>
        <h2 data-reveal>Pin it here.</h2>
        <a className="primary-cta primary-cta--dark" href={`${appUrl}/onboarding`} data-reveal>Make your Elsewhere <span>↗</span></a>
        <footer><span>ELSEWHERE</span><small>Made for the way you remember.</small><b>© 2026</b></footer>
      </section>
    </main>
  );
}
