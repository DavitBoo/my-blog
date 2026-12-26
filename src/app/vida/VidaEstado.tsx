import styles from './vida.module.css';
import type { VidaAvisoBarco, VidaHoverInfo } from './vidaEngine';

interface VidaEstadoProps {
  foco: VidaHoverInfo | null;
  aviso: VidaAvisoBarco | null;
  oculto: boolean;
}

const Foco = ({ foco }: { foco: VidaHoverInfo }) => (
  <>
    <span className={styles.tooltipEyebrow}>{foco.categoria}</span>
    <span className={styles.tooltipTitle}>{foco.titulo}</span>
    <span className={styles.tooltipResumen}>{foco.resumen}</span>
    <span className={styles.focoAyuda}>Enter para abrir</span>
  </>
);

const Aviso = ({ aviso }: { aviso: VidaAvisoBarco }) => (
  <>
    <span className={styles.tooltipEyebrow}>
      {aviso.nueva ? '¡Tierra a la vista!' : 'Estás junto a'}
    </span>
    <span className={styles.tooltipTitle}>{aviso.isla}</span>
    <span className={styles.focoAyuda}>
      {aviso.nueva ? 'Isla descubierta' : 'Pulsa una estructura para abrir su ficha'}
      {!aviso.nueva && <span className={styles.hintTeclado}> · Enter para explorarla</span>}
    </span>
  </>
);

// Estructura señalada con el teclado o, si no hay, la isla que el barco tiene cerca
const VidaEstado = ({ foco, aviso, oculto }: VidaEstadoProps) => {
  const visible = !oculto && (foco || aviso);
  return (
    <div role="status" className={visible ? styles.focoEstado : styles.srOnly}>
      {visible && (foco ? <Foco foco={foco} /> : aviso && <Aviso aviso={aviso} />)}
    </div>
  );
};

export default VidaEstado;
