// Aspecto de cada libro en la estantería. Siempre sale igual para el mismo libro: el grosor viene
// de sus páginas y lo que no se sabe (alto, color) se deduce del título y el autor.

import type { CSSProperties } from 'react';
import type { VidaLibro } from '../utils/vidaApi';

const COLORES = ['#7a6a4a', '#8c3b2e', '#2f5d62', '#3d4f7a', '#5b7042', '#6d4263', '#b07d2b'];
const ALTO_MIN = 162;
const ALTO_VARIACION = 36;
const GROSOR_MIN = 26;
const GROSOR_MAX = 58;
const PAGINAS_POR_PX = 14;

const hash = (texto: string) => {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
};

const esClaro = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.52;
};

export const estiloLibro = (libro: VidaLibro): CSSProperties => {
  const h = hash(libro.titulo + libro.autor);
  const color = /^#[0-9a-f]{6}$/i.test(libro.color ?? '')
    ? libro.color!
    : COLORES[h % COLORES.length];
  const grosor = libro.paginas ? 12 + libro.paginas / PAGINAS_POR_PX : 28 + ((h >>> 8) % 14);

  return {
    '--color': color,
    '--tinta': esClaro(color) ? '#1d1a14' : '#fbf3df',
    '--alto': `${ALTO_MIN + ((h >>> 4) % ALTO_VARIACION)}px`,
    '--grosor': `${Math.round(Math.max(GROSOR_MIN, Math.min(GROSOR_MAX, grosor)))}px`,
  } as CSSProperties;
};

// Open Library guarda la misma portada en varios tamaños: en la ficha se usa la grande
export const portadaGrande = (url: string) =>
  url.replace(/^(https:\/\/covers\.openlibrary\.org\/.+)-[SM]\.jpg$/, '$1-L.jpg');
