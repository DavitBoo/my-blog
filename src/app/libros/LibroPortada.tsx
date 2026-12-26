import { useState } from 'react';
import styles from './libros.module.css';
import type { VidaLibro } from '../utils/vidaApi';

const COLOR_LOMO = '#7a6a4a';

// La portada está enlazada desde otra web: si no carga, queda el lomo de color
const LibroPortada = ({ libro }: { libro: VidaLibro }) => {
  const [falla, setFalla] = useState(false);

  if (!libro.portadaUrl || falla) {
    return <div className={styles.libroSpine} style={{ background: libro.color || COLOR_LOMO }} />;
  }

  return (
    <img
      src={libro.portadaUrl}
      alt=""
      width={48}
      height={72}
      loading="lazy"
      className={styles.libroPortada}
      onError={() => setFalla(true)}
    />
  );
};

export default LibroPortada;
