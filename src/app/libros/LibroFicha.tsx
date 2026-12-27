import { KeyboardEvent, PointerEvent, useEffect, useRef } from 'react';
import styles from './estanteria.module.css';
import Cubierta from './Cubierta';
import { estiloLibro, portadaGrande } from './libroFisico';
import type { LibroConMeta } from './agruparLibros';

const GIRO_REPOSO = 28;
const GIRO_LOMO = 90; // de canto, como está en la balda
const VUELO_MS = 650;

interface LibroFichaProps {
  libro: LibroConMeta;
  posicion: string;
  lomo: () => HTMLElement | null; // su sitio en la balda, para salir de él y volver
  onAnterior: (() => void) | null;
  onSiguiente: (() => void) | null;
  onCerrar: () => void;
}

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Transformación que deja el libro grande justo encima de su lomo en la balda
const enLaBalda = (escena: HTMLElement, lomo: HTMLElement | null) => {
  const l = lomo?.getBoundingClientRect();
  if (!l || l.bottom < 0 || l.top > window.innerHeight) return null;
  const e = escena.getBoundingClientRect();
  const dx = l.left + l.width / 2 - (e.left + e.width / 2);
  const dy = l.top + l.height / 2 - (e.top + e.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${l.height / escena.offsetHeight})`;
};

// Al pasar de un libro a otro, la página de detrás sigue al libro abierto
const mostrarBalda = (lomo: HTMLElement | null) => {
  const l = lomo?.getBoundingClientRect();
  if (l && (l.top < 0 || l.bottom > window.innerHeight))
    lomo?.scrollIntoView({ block: 'center', behavior: 'instant' });
};

const volar = (
  escena: HTMLElement,
  cuerpo: HTMLElement,
  lomo: HTMLElement | null,
  ida: boolean,
) => {
  const balda = enLaBalda(escena, lomo);
  if (!balda || sinMovimiento()) return null;
  const opciones: KeyframeAnimationOptions = {
    duration: ida ? VUELO_MS : VUELO_MS * 0.65,
    easing: 'cubic-bezier(0.3, 0.8, 0.3, 1)',
    direction: ida ? 'normal' : 'reverse',
    // Al volver se queda en la balda hasta que se cierra la ficha
    fill: ida ? 'none' : 'forwards',
  };
  const giro = cuerpo.style.transform || `rotateY(${GIRO_REPOSO}deg)`;
  cuerpo.animate([{ transform: `rotateY(${GIRO_LOMO}deg)` }, { transform: giro }], opciones);
  return escena.animate([{ transform: balda }, { transform: 'none' }], opciones);
};

const LibroFicha = (props: LibroFichaProps) => {
  const { libro, posicion, lomo, onAnterior, onSiguiente, onCerrar } = props;
  const dialogo = useRef<HTMLDialogElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const cuerpo = useRef<HTMLDivElement>(null);
  const giro = useRef(GIRO_REPOSO);
  const arrastreX = useRef<number | null>(null);
  const cerrando = useRef(false);

  const girar = (grados: number) => {
    giro.current = grados;
    if (cuerpo.current) cuerpo.current.style.transform = `rotateY(${grados}deg)`;
  };

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal();
    girar(GIRO_REPOSO);
    mostrarBalda(lomo());
    if (!escena.current || !cuerpo.current) return;
    const vuelo = volar(escena.current, cuerpo.current, lomo(), true);
    return () => vuelo?.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [libro.clave]);

  const cerrar = () => {
    if (cerrando.current) return;
    cerrando.current = true;
    dialogo.current?.classList.add(styles.fichaCerrando);
    const vuelo =
      escena.current && cuerpo.current && volar(escena.current, cuerpo.current, lomo(), false);
    if (vuelo) vuelo.onfinish = onCerrar;
    else onCerrar();
  };

  const onTecla = (e: KeyboardEvent) => {
    if (cerrando.current) return;
    if (e.key === 'ArrowLeft') onAnterior?.();
    if (e.key === 'ArrowRight') onSiguiente?.();
  };

  const onMover = (e: PointerEvent) => {
    if (arrastreX.current === null) return;
    girar(giro.current + (e.clientX - arrastreX.current) * 0.6);
    arrastreX.current = e.clientX;
  };
  const soltar = () => {
    arrastreX.current = null;
  };

  return (
    <dialog
      ref={dialogo}
      className={styles.ficha}
      aria-labelledby="libro-titulo"
      onKeyDown={onTecla}
      onCancel={(e) => {
        e.preventDefault();
        cerrar();
      }}
      // El navegador puede cerrarlo por su cuenta (Escape dos veces seguidas)
      onClose={onCerrar}
      onClick={(e) => e.target === e.currentTarget && cerrar()}
    >
      <div className={styles.fichaInterior}>
        <div
          className={styles.visor}
          onPointerDown={(e) => {
            arrastreX.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={onMover}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          aria-hidden="true"
        >
          <div key={libro.clave} ref={escena} className={styles.escena} style={estiloLibro(libro)}>
            <div ref={cuerpo} className={styles.cuerpo}>
              <div className={`${styles.cara} ${styles.caraPortada}`}>
                <Cubierta
                  libro={libro}
                  src={libro.portadaUrl ? portadaGrande(libro.portadaUrl) : null}
                />
              </div>
              <div className={`${styles.cara} ${styles.caraTrasera}`} />
              <div className={`${styles.cara} ${styles.caraLomo}`}>
                <span className={styles.lomoTexto}>{libro.titulo}</span>
              </div>
              <div className={`${styles.cara} ${styles.caraCanto}`} />
              <div className={`${styles.cara} ${styles.caraArriba}`} />
              <div className={`${styles.cara} ${styles.caraAbajo}`} />
            </div>
          </div>
        </div>

        <div className={styles.fichaTexto}>
          <span className={styles.fichaAnio}>Leído en {libro.anioLectura}</span>
          <h2 id="libro-titulo" className={styles.fichaTitulo}>
            {libro.titulo}
          </h2>
          <span className={styles.fichaMeta}>
            {libro.meta}
            {libro.paginas ? ` · ${libro.paginas} páginas` : ''}
          </span>
          {libro.nota && <p className={styles.fichaNota}>{libro.nota}</p>}
          <div className={styles.fichaBotones}>
            <button
              onClick={() => onAnterior?.()}
              disabled={!onAnterior}
              aria-label="Libro anterior"
            >
              ←
            </button>
            <span role="status">{posicion}</span>
            <button
              onClick={() => onSiguiente?.()}
              disabled={!onSiguiente}
              aria-label="Libro siguiente"
            >
              →
            </button>
            <button onClick={cerrar} className={styles.fichaCerrar}>
              Devolver a la balda
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default LibroFicha;
