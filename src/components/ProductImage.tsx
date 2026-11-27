// El JSON no trae fotos: se usa un glifo por categoría sobre el fondo lavanda del diseño.
// Para usar fotos reales, basta cambiar este componente.
import type { ReactNode } from 'react';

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

export default function ProductImage({ category, className = '' }: { category?: string; className?: string }) {
  return (
    <div className={`product-image ${className}`} aria-hidden="true">
      <svg viewBox="0 0 84 84" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS[category ?? ''] ?? GLYPHS['café']}
      </svg>
    </div>
  );
}
