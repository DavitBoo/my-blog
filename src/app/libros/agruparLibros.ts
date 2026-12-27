import type { VidaLibro } from '../utils/vidaApi';

export type LibroConMeta = VidaLibro & { clave: string; meta: string };

export type GrupoLibros = {
  titulo: string;
  cuenta: string;
  libros: LibroConMeta[];
};

// Un grupo por año de lectura, del más reciente al más antiguo
export const agruparLibros = (libros: VidaLibro[]): GrupoLibros[] => {
  const mapa = new Map<number, VidaLibro[]>();
  libros.forEach((l) => mapa.set(l.anioLectura, [...(mapa.get(l.anioLectura) ?? []), l]));

  return Array.from(mapa.entries())
    .sort(([a], [b]) => b - a)
    .map(([anio, items]) => ({
      titulo: String(anio),
      cuenta: items.length === 1 ? '1 libro' : `${items.length} libros`,
      libros: items
        .slice()
        .sort((a, b) => a.titulo.localeCompare(b.titulo))
        .map((l, i) => ({
          ...l,
          clave: `${anio}-${l.titulo}-${l.autor}-${i}`,
          meta: [l.autor, l.genero].filter(Boolean).join(' · '),
        })),
    }));
};
