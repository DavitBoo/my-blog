'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import styles from './libros.module.css';
import Estanteria from './Estanteria';
import ListaLibros from './ListaLibros';
import { agruparLibros } from './agruparLibros';
import { fetchVidaLibros, VidaLibro, VidaLibrosResumen } from '../utils/vidaApi';

const RESUMEN_VACIO: VidaLibrosResumen = { total: 0, esteAnio: 0, cifra: '' };

type Vista = 'estanteria' | 'lista';
const VISTAS: { id: Vista; nombre: string }[] = [
  { id: 'estanteria', nombre: 'Estantería' },
  { id: 'lista', nombre: 'Lista' },
];
const K_VISTA = 'libros:vista:v1';

const LibrosPage = () => {
  const [libros, setLibros] = useState<VidaLibro[]>([]);
  const [resumen, setResumen] = useState<VidaLibrosResumen>(RESUMEN_VACIO);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [genero, setGenero] = useState('Todos');
  const [vista, setVista] = useState<Vista>('estanteria');

  useEffect(() => {
    try {
      if (localStorage.getItem(K_VISTA) === 'lista') setVista('lista');
    } catch {
      /* sin almacenamiento: se queda la estantería */
    }
  }, []);

  const cambiarVista = (nueva: Vista) => {
    setVista(nueva);
    try {
      localStorage.setItem(K_VISTA, nueva);
    } catch {
      /* ignorar */
    }
  };

  useEffect(() => {
    let vivo = true;
    fetchVidaLibros().then((data) => {
      if (!vivo) return;
      setLibros(data?.libros || []);
      setResumen(data?.resumen || RESUMEN_VACIO);
      setCargando(false);
    });
    return () => {
      vivo = false;
    };
  }, []);

  const generos = useMemo(
    () => [
      'Todos',
      ...Array.from(new Set(libros.map((l) => l.genero).filter((g): g is string => !!g))).sort(),
    ],
    [libros],
  );

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return libros.filter((l) => {
      const okGenero = genero === 'Todos' || l.genero === genero;
      const okTexto =
        !q || (l.titulo + ' ' + l.autor + ' ' + (l.nota || '')).toLowerCase().includes(q);
      return okGenero && okTexto;
    });
  }, [libros, busqueda, genero]);

  const grupos = useMemo(() => agruparLibros(filtrados), [filtrados]);
  const sinResultados = !cargando && filtrados.length === 0;
  const limpiarFiltros = () => {
    setBusqueda('');
    setGenero('Todos');
  };

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <Link href="/vida" className={styles.backLink}>
          ← El archipiélago
        </Link>

        <div className={styles.heading}>
          <span className={styles.eyebrow}>Lecturas</span>
          <h1 className={styles.title}>La biblioteca</h1>
          <p className={styles.subtitle}>
            Todo lo leído, año a año. Saca un libro de la balda para verlo de cerca.
          </p>
        </div>

        {cargando ? (
          <div className={styles.loading}>
            <div className={styles.spinner} />
            Cargando biblioteca
          </div>
        ) : (
          <div className={styles.content}>
            <div className={styles.statsRow}>
              <div className={styles.statCard}>
                <span className={styles.statNumber}>{resumen.total}</span>
                <span className={styles.statLabel}>libros leídos</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statNumber}>{resumen.esteAnio}</span>
                <span className={styles.statLabel}>este año</span>
              </div>
              <div className={`${styles.statCard} ${styles.cifraCard}`}>
                <span className={styles.cifraText}>{resumen.cifra}</span>
              </div>
            </div>

            <div className={styles.filters}>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por título, autor o nota…"
                className={styles.searchInput}
              />
              <div className={styles.pills}>
                {generos.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGenero(g)}
                    className={`${styles.pill} ${g === genero ? styles.pillActive : ''}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className={styles.barra}>
                <span className={styles.contador}>
                  {filtrados.length} de {libros.length} libros
                </span>
                <div className={styles.vistas} role="group" aria-label="Cómo ver los libros">
                  {VISTAS.map(({ id, nombre }) => (
                    <button
                      key={id}
                      onClick={() => cambiarVista(id)}
                      aria-pressed={vista === id}
                      className={`${styles.pill} ${vista === id ? styles.pillActive : ''}`}
                    >
                      {nombre}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {sinResultados && (
              <div className={styles.empty}>
                <span>No hay libros que coincidan con el filtro.</span>
                <button onClick={limpiarFiltros} className={styles.emptyBtn}>
                  Limpiar filtros
                </button>
              </div>
            )}

            {vista === 'lista' ? <ListaLibros grupos={grupos} /> : <Estanteria grupos={grupos} />}
          </div>
        )}
      </div>
    </div>
  );
};

export default LibrosPage;
