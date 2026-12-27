import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './estanteria.module.css';
import Cubierta from './Cubierta';
import LibroFicha from './LibroFicha';
import { estiloLibro } from './libroFisico';
import type { GrupoLibros, LibroConMeta } from './agruparLibros';

interface LomoProps {
  libro: LibroConMeta;
  fuera: boolean;
  onAbrir: () => void;
  registrar: (el: HTMLButtonElement | null) => void;
}

const Lomo = ({ libro, fuera, onAbrir, registrar }: LomoProps) => (
  <li className={styles.hueco} style={estiloLibro(libro)}>
    <button
      ref={registrar}
      onClick={onAbrir}
      className={`${styles.libro} ${fuera ? styles.libroFuera : ''}`}
      aria-label={`${libro.titulo}, de ${libro.autor}`}
      aria-haspopup="dialog"
    >
      <span className={styles.volumen} aria-hidden="true">
        <span className={styles.lomo}>
          <span className={styles.lomoTexto}>{libro.titulo}</span>
        </span>
        <span className={styles.tapa}>
          <Cubierta libro={libro} src={libro.portadaUrl ?? null} />
        </span>
      </span>
    </button>
  </li>
);

const Estanteria = ({ grupos }: { grupos: GrupoLibros[] }) => {
  const [abierto, setAbierto] = useState<string | null>(null);
  const lomos = useRef(new Map<string, HTMLButtonElement>());
  const libros = useMemo(() => grupos.flatMap((g) => g.libros), [grupos]);
  const indice = libros.findIndex((l) => l.clave === abierto);

  // Al cerrar la ficha, el foco vuelve al último libro visto (aunque no sea el que se abrió)
  const ultimo = useRef<string | null>(null);
  useEffect(() => {
    if (!abierto && ultimo.current) lomos.current.get(ultimo.current)?.focus();
    ultimo.current = abierto;
  }, [abierto]);

  return (
    <div className={styles.estanteria}>
      {grupos.map((grupo) => (
        <section key={grupo.titulo} aria-label={`Leídos en ${grupo.titulo}`}>
          <div className={styles.placa}>
            <h2 className={styles.placaAnio}>{grupo.titulo}</h2>
            <span className={styles.placaCuenta}>{grupo.cuenta}</span>
          </div>
          <ul className={styles.balda}>
            {grupo.libros.map((libro) => (
              <Lomo
                key={libro.clave}
                libro={libro}
                fuera={libro.clave === abierto}
                onAbrir={() => setAbierto(libro.clave)}
                registrar={(el) => {
                  if (el) lomos.current.set(libro.clave, el);
                  else lomos.current.delete(libro.clave);
                }}
              />
            ))}
          </ul>
        </section>
      ))}

      {indice >= 0 && (
        <LibroFicha
          libro={libros[indice]}
          posicion={`${indice + 1} de ${libros.length}`}
          lomo={() => lomos.current.get(libros[indice].clave) ?? null}
          onAnterior={indice > 0 ? () => setAbierto(libros[indice - 1].clave) : null}
          onSiguiente={
            indice < libros.length - 1 ? () => setAbierto(libros[indice + 1].clave) : null
          }
          onCerrar={() => setAbierto(null)}
        />
      )}
    </div>
  );
};

export default Estanteria;
