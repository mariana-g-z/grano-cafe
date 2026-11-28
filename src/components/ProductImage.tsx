import { useState } from 'react';
import type { ReactNode } from 'react';

import flatWhite from '../assets/flat-white.png';
import chaiLatte from '../assets/chai-latte.png';
import espressoDoble from '../assets/espresso-doble.png';
import coldBrew from '../assets/cold-brew.png';
import matchaLatte from '../assets/matcha.png';
import croissant from '../assets/croissant.png';
import concha from '../assets/concha.png';

// Mapa nombre del producto → imagen importada.
// Las claves deben coincidir EXACTAMENTE con el "name" del db.json.
const BY_NAME: Record<string, string> = {
  'Flat white': flatWhite,
  'Chai latte con leche de avena': chaiLatte,
  'Espresso doble': espressoDoble,
  'Cold brew de origen Chiapas con espuma de vainilla': coldBrew,
  'Matcha latte': matchaLatte,
  'Croissant de mantequilla': croissant,
  'Concha de vainilla': concha,
};

const GLYPHS: Record<string, ReactNode> = {
  café: (
    <>
      <path d="M22 40h40v18a16 16 0 0 1-16 16h-8a16 16 0 0 1-16-16z" />
      <path d="M62 44h6a8 8 0 0 1 0 16h-6" />
      <path d="M32 24c-3 4 3 6 0 10M42 22c-3 4 3 6 0 12M52 24c-3 4 3 6 0 10" />
    </>
  ),
  té: (
    <>
      <path d="M26 30h32l-3 38a8 8 0 0 1-8 7H37a8 8 0 0 1-8-7z" />
      <path d="M42 30V14l10-4" />
      <path d="M33 46c8-1 14 3 18 10-8 1-14-3-18-10z" />
    </>
  ),
  panadería: (
    <>
      <path d="M14 58c2-18 14-28 28-28s26 10 28 28c-4 6-10 8-14 4-3 5-9 5-14 0-5 5-11 5-14 0-4 4-10 2-14-4z" />
      <path d="M30 36l6 20M42 31v26M54 36l-6 20" />
    </>
  ),
};

interface Props {
  name?: string;
  category?: string;
  className?: string;
}

export default function ProductImage({ name, category, className = '' }: Props) {
  const [failed, setFailed] = useState(false);
  const src = name ? BY_NAME[name] : undefined;
  const showImage = src && !failed;

  return (
    <div className={`product-image ${className}`} aria-hidden="true">
      {showImage ? (
        <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <svg viewBox="0 0 84 84" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          {GLYPHS[category ?? ''] ?? GLYPHS['café']}
        </svg>
      )}
    </div>
  );
}