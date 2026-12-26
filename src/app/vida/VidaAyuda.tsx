import styles from './vida.module.css';

const VidaAyuda = ({ navegando }: { navegando: boolean }) =>
  navegando ? (
    <div className={styles.hints}>
      <div>Haz clic o toca el mar para navegar hasta allí</div>
      <div>Acércate a la niebla para descubrir islas</div>
      <div className={styles.hintTeclado}>
        Con teclado: flechas o WASD para navegar, Enter junto a una isla para explorarla, B para
        bajar
      </div>
    </div>
  ) : (
    <div className={styles.hints}>
      <div>Arrastra el mar para navegar · rueda o pinza para acercar</div>
      <div>Haz clic en una estructura para abrir su ficha</div>
      <div className={styles.hintTeclado}>
        Con teclado: flechas, + y −, N y P para cambiar de estructura, Enter para abrir, B para el
        barco
      </div>
    </div>
  );

export default VidaAyuda;
