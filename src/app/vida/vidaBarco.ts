// Barco del archipiélago: su modelo 3D y su forma de navegar. No sabe nada del teclado ni del
// ratón: el motor (vidaEngine.ts) le dice hacia dónde ir y lo hace avanzar en cada fotograma.

import * as THREE from 'three';

export type Obstaculo = { x: number; z: number; r: number };
type Punto = { x: number; z: number };
export type PosicionBarco = Punto & { rumbo: number };

type Entorno = {
  dt: number; // segundos desde el fotograma anterior
  altura: (x: number, z: number) => number; // altura del mar en ese punto
  quieto: boolean; // el visitante prefiere menos movimiento
};

const LIMITES = { x0: -310, x1: 310, z0: -250, z1: 300 };
const INICIO: PosicionBarco = { x: 0, z: 25, rumbo: 0 };

const VEL_MAX = 44;
const ACELERACION = 1.8;
const GIRO_MAX = 3; // radianes por segundo
const LLEGADA = 4;
const FRENADA = 28;
const HOLGURA = 4; // distancia extra al rodear una isla
const SIN_AVANCE_S = 3; // si no se acerca al destino en este tiempo, lo deja

const ESTELAS = 14;
const ESTELA_CADA_S = 0.16;
const ESTELA_DURA_S = 2;

const limitar = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Diferencia entre dos ángulos por el camino corto, entre -π y π
const difAngulo = (a: number, b: number) => {
  const d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) return d - Math.PI * 2;
  return d < -Math.PI ? d + Math.PI * 2 : d;
};

const mat = (color: number) =>
  new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 });

const crearVela = (puntos: [number, number][], color: number) => {
  const forma = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
  const material = mat(color);
  material.side = THREE.DoubleSide;
  const vela = new THREE.Mesh(new THREE.ShapeGeometry(forma), material);
  vela.rotation.y = -Math.PI / 2; // el eje x de la forma pasa a ser proa (+z)
  vela.castShadow = true;
  return vela;
};

// Velero con la proa hacia +z
const crearModelo = () => {
  const casco = new THREE.Shape();
  casco.moveTo(0, 6.5);
  casco.quadraticCurveTo(2.6, 3, 2.2, -4.5);
  casco.lineTo(-2.2, -4.5);
  casco.quadraticCurveTo(-2.6, 3, 0, 6.5);
  const extrusion = { depth: 2.2, bevelEnabled: false, curveSegments: 4 };
  const mallaCasco = new THREE.Mesh(new THREE.ExtrudeGeometry(casco, extrusion), mat(0x8a4b2a));
  mallaCasco.rotation.x = Math.PI / 2;
  mallaCasco.position.y = 1.9;
  mallaCasco.castShadow = true;

  const cubierta = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 2.6), mat(0xe8d3a6));
  cubierta.position.set(0, 2.3, -2.4);
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 11, 5), mat(0x5b4632));
  mastil.position.set(0, 7, 0.6);
  mastil.castShadow = true;

  const mayor = crearVela(
    [
      [0.2, 3.4],
      [-4.6, 3.8],
      [0.2, 12],
    ],
    0xfff6df,
  );
  const foque = crearVela(
    [
      [1, 3.4],
      [5.6, 3],
      [1, 10.4],
    ],
    0xd9cb04,
  );

  const modelo = new THREE.Group();
  modelo.add(mallaCasco, cubierta, mastil, mayor, foque);
  return modelo;
};

const crearEstela = () => {
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const estela = new THREE.Mesh(new THREE.CircleGeometry(1.5, 10), material);
  estela.rotation.x = -Math.PI / 2;
  estela.visible = false;
  return { malla: estela, material, edad: ESTELA_DURA_S };
};

export class VidaBarco {
  readonly grupo = new THREE.Group();
  x = INICIO.x;
  z = INICIO.z;
  rumbo = INICIO.rumbo; // 0 = hacia +z

  private modelo = crearModelo();
  private boya: THREE.Mesh;
  private estelas = Array.from({ length: ESTELAS }, crearEstela);
  private estelaT = 0;
  private vel = 0;
  private direccion: Punto | null = null;
  private destino: Punto | null = null;
  private mejorDistancia = Infinity;
  private sinAvance = 0;

  constructor(
    private obstaculos: Obstaculo[],
    guardada: PosicionBarco | null,
  ) {
    this.boya = new THREE.Mesh(new THREE.TorusGeometry(3, 0.45, 6, 20), mat(0xd9cb04));
    this.boya.rotation.x = -Math.PI / 2;
    this.boya.visible = false;
    this.grupo.add(this.modelo, this.boya, ...this.estelas.map((e) => e.malla));
    this.colocar(guardada ?? INICIO);
  }

  get navegando() {
    return this.vel > 0.5 || this.direccion !== null || this.destino !== null;
  }

  get posicion(): PosicionBarco {
    return { x: this.x, z: this.z, rumbo: this.rumbo };
  }

  volverAlInicio() {
    this.parar();
    this.colocar(INICIO);
  }

  // Dirección sobre el mapa mientras se pulsa una tecla; manda sobre el destino elegido
  dirigir(direccion: Punto | null) {
    this.direccion = direccion;
    if (direccion) this.destino = null;
  }

  irA(x: number, z: number) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    this.destino = this.aguaCercana({ x, z });
    this.mejorDistancia = Infinity;
    this.sinAvance = 0;
  }

  parar() {
    this.vel = 0;
    this.direccion = null;
    this.destino = null;
  }

  avanzar(entorno: Entorno) {
    const { dt } = entorno;
    const orden = this.calcularOrden(dt);

    if (orden) {
      const giro = difAngulo(orden.rumbo, this.rumbo);
      this.rumbo += limitar(giro, -GIRO_MAX * dt, GIRO_MAX * dt);
      // Frena en las curvas cerradas para no dar vueltas alrededor del destino
      const objetivo = orden.vel * Math.max(0.2, Math.cos(giro));
      this.vel += (objetivo - this.vel) * Math.min(1, ACELERACION * 2 * dt);
    } else {
      this.vel *= Math.exp(-ACELERACION * dt);
      if (this.vel < 0.5) this.vel = 0;
    }

    this.x += Math.sin(this.rumbo) * this.vel * dt;
    this.z += Math.cos(this.rumbo) * this.vel * dt;
    this.sacarDeObstaculos();
    this.dibujar(entorno);
  }

  // ---------- navegación ----------

  private calcularOrden(dt: number): { rumbo: number; vel: number } | null {
    if (this.direccion) {
      return { rumbo: Math.atan2(this.direccion.x, this.direccion.z), vel: VEL_MAX };
    }
    if (!this.destino) return null;

    const distancia = Math.hypot(this.destino.x - this.x, this.destino.z - this.z);
    if (distancia < LLEGADA || this.estaAtascado(distancia, dt)) {
      this.destino = null;
      return null;
    }
    const vel = VEL_MAX * limitar(distancia / FRENADA, 0.25, 1);
    return { rumbo: this.rumboLibre(this.destino, distancia), vel };
  }

  // Rodear una isla aleja del destino un momento, así que se da un margen de tiempo
  private estaAtascado(distancia: number, dt: number) {
    const rodeando = this.vel > VEL_MAX * 0.4;
    if (distancia < this.mejorDistancia - 0.5) {
      this.mejorDistancia = distancia;
      this.sinAvance = 0;
    } else {
      this.sinAvance += rodeando ? dt * 0.4 : dt;
    }
    return this.sinAvance > SIN_AVANCE_S;
  }

  // Rumbo directo o, si hay una isla en medio, la tangente que la rodea por el lado más corto
  private rumboLibre(destino: Punto, distancia: number) {
    const directo = Math.atan2(destino.x - this.x, destino.z - this.z);
    let rumbo = directo;
    let masCerca = Infinity;

    this.obstaculos.forEach((o) => {
      const dx = o.x - this.x;
      const dz = o.z - this.z;
      const d = Math.hypot(dx, dz);
      const haciaIsla = Math.atan2(dx, dz);
      const desvio = difAngulo(directo, haciaIsla);
      const alLado = Math.abs(Math.sin(desvio)) * d;
      const delante = Math.cos(desvio) * d;
      const estorba = delante > 0 && delante < distancia && alLado < o.r + HOLGURA / 2;
      if (!estorba || d - o.r >= masCerca) return;

      masCerca = d - o.r;
      const tangente = Math.asin(Math.min(1, (o.r + HOLGURA) / d));
      rumbo = haciaIsla + (desvio >= 0 ? tangente : -tangente);
    });
    return rumbo;
  }

  // Si se señala una isla, el destino es su orilla por el lado señalado
  private aguaCercana(p: Punto): Punto {
    const isla = this.obstaculos.find((o) => Math.hypot(p.x - o.x, p.z - o.z) < o.r + HOLGURA);
    const punto = isla ? this.orilla(isla, p) : p;
    return {
      x: limitar(punto.x, LIMITES.x0, LIMITES.x1),
      z: limitar(punto.z, LIMITES.z0, LIMITES.z1),
    };
  }

  private orilla(o: Obstaculo, p: Punto): Punto {
    // Hacia el centro de la isla no hay un lado claro: vale la orilla que mira al barco
    const enElCentro = Math.hypot(p.x - o.x, p.z - o.z) < o.r / 2;
    const lado = enElCentro ? this : p;
    const d = Math.hypot(lado.x - o.x, lado.z - o.z) || 1;
    const k = (o.r + HOLGURA) / d;
    return { x: o.x + (lado.x - o.x) * k, z: o.z + (lado.z - o.z) * k };
  }

  private sacarDeObstaculos() {
    this.obstaculos.forEach((o) => {
      const dx = this.x - o.x;
      const dz = this.z - o.z;
      const d = Math.hypot(dx, dz);
      if (d >= o.r) return;
      this.x = o.x + (d ? dx / d : 0) * o.r;
      this.z = o.z + (d ? dz / d : 1) * o.r;
    });
    this.x = limitar(this.x, LIMITES.x0, LIMITES.x1);
    this.z = limitar(this.z, LIMITES.z0, LIMITES.z1);
  }

  private colocar(p: PosicionBarco) {
    this.x = p.x;
    this.z = p.z;
    this.rumbo = p.rumbo;
    // Varias pasadas: al salir de una isla podría entrar en la de al lado
    for (let i = 0; i < 8; i++) this.sacarDeObstaculos();
  }

  // ---------- dibujo ----------

  private dibujar({ dt, altura, quieto }: Entorno) {
    const dirX = Math.sin(this.rumbo);
    const dirZ = Math.cos(this.rumbo);
    const proa = altura(this.x + dirX * 5, this.z + dirZ * 5);
    const popa = altura(this.x - dirX * 5, this.z - dirZ * 5);
    this.modelo.position.set(this.x, (proa + popa) / 2, this.z);
    this.modelo.rotation.set(Math.atan2(popa - proa, 10), this.rumbo, 0, 'YXZ');

    this.boya.visible = this.destino !== null;
    if (this.destino) {
      const { x, z } = this.destino;
      this.boya.position.set(x, altura(x, z) + 0.6, z);
    }
    this.dibujarEstela(dt, altura, quieto);
  }

  private dibujarEstela(dt: number, altura: Entorno['altura'], quieto: boolean) {
    this.estelaT += dt;
    if (!quieto && this.vel > 6 && this.estelaT > ESTELA_CADA_S) {
      this.estelaT = 0;
      const libre = this.estelas.find((e) => e.edad >= ESTELA_DURA_S);
      if (libre) {
        libre.edad = 0;
        libre.malla.position.x = this.x - Math.sin(this.rumbo) * 5;
        libre.malla.position.z = this.z - Math.cos(this.rumbo) * 5;
      }
    }
    this.estelas.forEach((e) => {
      e.edad += dt;
      const vida = e.edad / ESTELA_DURA_S;
      e.malla.visible = vida < 1;
      if (vida >= 1) return;
      const { x, z } = e.malla.position;
      e.malla.position.y = altura(x, z) + 0.5;
      e.malla.scale.setScalar(0.8 + vida * 1.8);
      e.material.opacity = 0.4 * (1 - vida);
    });
  }
}
