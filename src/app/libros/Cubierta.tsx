import { useState } from 'react';
import styles from './estanteria.module.css';
import type { VidaLibro } from '../utils/vidaApi';

interface CubiertaProps {
  libro: VidaLibro;
  src: string | null;
}

// Sin portada, o si no carga, se dibuja una con el título y el autor
const Cubierta = ({ libro, src }: CubiertaProps) => {
  const [falla, setFalla] = useState(false);

  return (
    <>
      <span className={styles.cubiertaTitulo}>{libro.titulo}</span>
      <span className={styles.cubiertaAutor}>{libro.autor}</span>
      {src && !falla && (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className={styles.cubiertaImagen}
          onError={() => setFalla(true)}
        />
      )}
    </>
  );
};

export default Cubierta;
