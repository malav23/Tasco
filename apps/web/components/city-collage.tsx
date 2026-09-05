"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { City } from "@/lib/types";

export function CityCollage({
  city,
  index,
  onOpen,
}: {
  city: City;
  index: number;
  onOpen: (city: City) => void;
}) {
  const visible = city.memories.slice(0, city.featured ? 1 : 4);

  return (
    <motion.button
      className={`city-collage city-collage--${city.featured ? "featured" : `slot-${index}`}`}
      style={{ "--rotation": `${city.rotation}deg`, "--accent": city.accent } as React.CSSProperties}
      layoutId={`city-shell-${city.id}`}
      onClick={() => onOpen(city)}
      aria-label={`Open ${city.name}, ${city.country}`}
      whileHover={{ y: -8, rotate: city.rotation * 0.25 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <span className="push-pin" aria-hidden="true" />
      <span className="tape tape--top" aria-hidden="true" />

      <span className="photo-stack">
        {visible.map((memory, photoIndex) => (
          <motion.span
            className={`photo photo--${photoIndex + 1}`}
            key={memory.id}
            layoutId={photoIndex === 0 ? `hero-photo-${city.id}` : undefined}
          >
            <Image
              src={memory.imageUrl}
              alt={memory.alt}
              fill
              sizes={city.featured ? "(max-width: 760px) 68vw, 34vw" : "(max-width: 760px) 38vw, 17vw"}
              priority={city.featured || index < 2}
            />
          </motion.span>
        ))}
      </span>

      <span className="paper-label">{city.name}</span>
      {!city.featured && <span className="city-stamp">{city.stamp}</span>}
      <span className="open-city" aria-hidden="true"><ArrowUpRight size={15} /></span>
    </motion.button>
  );
}
