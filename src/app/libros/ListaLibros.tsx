import styles from './libros.module.css';
import LibroPortada from './LibroPortada';
import type { GrupoLibros } from './agruparLibros';

const ListaLibros = ({ grupos }: { grupos: GrupoLibros[] }) => (
  <div className={styles.grupos}>
    {grupos.map((grupo) => (
      <div key={grupo.titulo} className={styles.grupo}>
        <div className={styles.grupoHeader}>
          <span className={styles.grupoTitulo}>{grupo.titulo}</span>
          <span className={styles.grupoCuenta}>{grupo.cuenta}</span>
        </div>
        {grupo.libros.map((libro) => (
          <div key={libro.clave} className={styles.libro}>
            <LibroPortada libro={libro} />
            <div className={styles.libroText}>
              <span className={styles.libroTitulo}>{libro.titulo}</span>
              <span className={styles.libroMeta}>{libro.meta}</span>
              {libro.nota && <span className={styles.libroNota}>{libro.nota}</span>}
            </div>
          </div>
        ))}
      </div>
    ))}
  </div>
);

export default ListaLibros;
