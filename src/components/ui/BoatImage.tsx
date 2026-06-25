"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type BoatImageProps = Omit<ImageProps, "onError"> & {
  /** Atsarginis fonas, jei nuotrauka neįsikrauna */
  fallbackClassName?: string;
};

/**
 * next/image apvalkalas su graceful fallback'u: jei nuotrauka neįsikrauna
 * (pvz., nepasiekiamas gamintojo CDN), parodomas ramus jūros fono placeholder
 * vietoj sugadintos nuotraukos ikonos.
 */
export default function BoatImage({
  fallbackClassName,
  alt,
  ...props
}: BoatImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-label={alt}
        role="img"
        className={
          fallbackClassName ??
          "absolute inset-0 flex items-center justify-center bg-[#050d1a] text-white/20"
        }
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, #0b1d35 0%, #050d1a 70%)",
        }}
      >
        <span className="font-serif text-sm tracking-wide">{alt}</span>
      </div>
    );
  }

  return <Image alt={alt} onError={() => setFailed(true)} {...props} />;
}
