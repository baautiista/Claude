/**
 * Historias de vecinos: etapas con pasos en orden. Cada paso exige estar en un sitio, hablar con
 * alguien, pagar, aportar objetos, tener confianza, completar trabajos o decidir. Las decisiones
 * tienen consecuencias que se guardan: cambios de trabajo o de lugar de un vecino, confianza,
 * marcas del mundo (un comercio que reabre) y noticias.
 */
import type { LugarVida } from "./catalogos.ts";

export interface Consecuencia {
  /** Marca de la partida del jugador. */
  marca?: string;
  /** Marca del mundo compartido (la ve todo el mundo y puede cambiar la ciudad). */
  mundo?: string;
  confianza?: Record<string, number>;
  /** El vecino cambia de sitio habitual o de trabajo (en la partida de quien decide). */
  vecino?: { id: string; lugar?: LugarVida; profesion?: string; nota?: string };
  dinero?: number;
  xp?: number;
  noticia?: { titular: string; texto: string; seccion: string };
}

export type PasoHistoria =
  | { tipo: "ir"; lugar: LugarVida; texto: string }
  | { tipo: "hablar"; npc: string; lugar: LugarVida; texto: string; dice: string }
  | { tipo: "pagar"; cantidad: number; texto: string }
  | { tipo: "objeto"; articulo: string; n: number; texto: string }
  | { tipo: "confianza"; npc: string; min: number; texto: string }
  | { tipo: "encargos"; n: number; texto: string }
  | { tipo: "decidir"; texto: string; opciones: { id: string; texto: string; consecuencia: Consecuencia; resultado: string }[] };

export interface Etapa {
  titulo: string;
  texto: string;
  pasos: PasoHistoria[];
  /** Al terminar la etapa. */
  al?: Consecuencia;
}

export interface Historia {
  id: string;
  titulo: string;
  protagonista: string;
  resumen: string;
  nivel: number;
  etapas: Etapa[];
  recompensa: { xp: number; dinero: number };
}

export const HISTORIAS: Historia[] = [
  {
    id: "tienda", titulo: "La tienda que nunca cerró", protagonista: "pepa", nivel: 1,
    resumen: "Pepa quiere reabrir la mercería que su familia tuvo en la Calle Real desde 1961.",
    recompensa: { xp: 80, dinero: 40 },
    etapas: [
      {
        titulo: "Una persiana bajada", texto: "Conoce a Pepa delante de la vieja mercería.",
        pasos: [{ tipo: "hablar", npc: "pepa", lugar: "calleReal", texto: "Habla con Pepa en la Calle Real", dice: "Esa persiana lleva bajada once años. Detrás hay botones, hilos y la vida de mi familia. ¿Me ayudas a levantarla?" }],
      },
      {
        titulo: "La historia de la mercería", texto: "Busca en el museo y en la redacción qué fue de la tienda.",
        pasos: [
          { tipo: "hablar", npc: "elena", lugar: "museo", texto: "Pregunta a Elena en el Museo del Istmo", dice: "Tenemos fotos de los sesenta: la mercería tenía un rótulo de letras doradas. Era punto de encuentro de todo el Centro." },
          { tipo: "hablar", npc: "marta", lugar: "redaccion", texto: "Consulta con Marta en la Redacción", dice: "Cerró por una deuda con el casero, no por falta de clientes. Si se reabre, lo contamos." },
        ],
      },
      {
        titulo: "Recursos para reabrir", texto: "La tienda necesita pintura y algo de dinero para la licencia.",
        pasos: [
          { tipo: "objeto", articulo: "pintura", n: 2, texto: "Consigue 2 botes de pintura (Polígono del Zabal)" },
          { tipo: "pagar", cantidad: 60, texto: "Aporta 60 € para la licencia" },
        ],
      },
      {
        titulo: "Manos a la obra", texto: "Ayuda a reformar el local.",
        pasos: [
          { tipo: "ir", lugar: "calleReal", texto: "Ve a la mercería de la Calle Real" },
          {
            tipo: "decidir", texto: "¿Cómo queda el escaparate?",
            opciones: [
              { id: "antiguo", texto: "Recuperar el rótulo dorado de 1961", resultado: "Pepa se emociona al ver las letras doradas otra vez.", consecuencia: { confianza: { pepa: 10, elena: 5 }, marca: "rotuloAntiguo" } },
              { id: "moderno", texto: "Escaparate moderno con venta por internet", resultado: "Pepa duda, pero acepta: «Que la tienda viva otros sesenta años».", consecuencia: { confianza: { pepa: 4, nuria: 5 }, marca: "rotuloModerno" } },
            ],
          },
        ],
      },
      {
        titulo: "Reapertura", texto: "Acompaña a Pepa el día que vuelve a subir la persiana.",
        pasos: [{ tipo: "hablar", npc: "pepa", lugar: "calleReal", texto: "Celebra la reapertura con Pepa", dice: "Once años esperando este sonido. ¡Persiana arriba!" }],
        al: {
          mundo: "merceriaAbierta",
          vecino: { id: "pepa", profesion: "Dueña de la mercería reabierta", nota: "Atiende su mercería en la Calle Real" },
          noticia: { seccion: "COMERCIO", titular: "Reabre la mercería de Pepa en la Calle Real", texto: "Once años después, la persiana vuelve a subir gracias a la ayuda de los vecinos. (Historia del juego.)" },
        },
      },
    ],
  },
  {
    id: "nuevaVida", titulo: "Una nueva vida en el barrio", protagonista: "youssef", nivel: 1,
    resumen: "Youssef acaba de llegar a La Línea: necesita casa, trabajo y conocer gente.",
    recompensa: { xp: 70, dinero: 30 },
    etapas: [
      {
        titulo: "Recién llegado", texto: "Youssef espera en la estación con dos maletas.",
        pasos: [{ tipo: "hablar", npc: "youssef", lugar: "estacion", texto: "Saluda a Youssef en la estación", dice: "Mi primo me dijo que aquí nadie se queda solo. ¿Sabes dónde puedo buscar piso?" }],
      },
      {
        titulo: "Buscar piso", texto: "Llévalo a la inmobiliaria de Nuria y elegid barrio.",
        pasos: [
          { tipo: "hablar", npc: "nuria", lugar: "calleReal", texto: "Presenta a Youssef a Nuria en la Calle Real", dice: "Tengo dos opciones: un piso pequeño en el Centro o una casa compartida en San Bernardo." },
          {
            tipo: "decidir", texto: "¿Qué le aconsejas a Youssef?",
            opciones: [
              { id: "centro", texto: "El piso del Centro: todo cerca", resultado: "Youssef firma el alquiler en el Centro.", consecuencia: { vecino: { id: "youssef", lugar: "calleReal", nota: "Vive en un piso del Centro" }, confianza: { youssef: 6, nuria: 4 } } },
              { id: "sanBernardo", texto: "La casa de San Bernardo: más barata y con patio", resultado: "Youssef se muda a San Bernardo. Carmen ya le ha llevado un táper.", consecuencia: { vecino: { id: "youssef", lugar: "calleSanBernardo", nota: "Vive en San Bernardo" }, confianza: { youssef: 6, carmen: 5 } } },
            ],
          },
        ],
      },
      {
        titulo: "Buscar trabajo", texto: "Youssef sabe de motos y de cocina.",
        pasos: [
          {
            tipo: "decidir", texto: "¿Dónde le presentas?",
            opciones: [
              { id: "taller", texto: "Al taller de Paco, en el Polígono", resultado: "Paco le hace una prueba con una moto: contratado.", consecuencia: { vecino: { id: "youssef", profesion: "Mecánico en el taller de Paco" }, confianza: { youssef: 5, paco: 5 } } },
              { id: "mercado", texto: "Al Mercado, con Tomás", resultado: "Tomás necesita a alguien para descargar al amanecer: contratado.", consecuencia: { vecino: { id: "youssef", profesion: "Mozo del Mercado de Abastos" }, confianza: { youssef: 5, tomas: 5 } } },
            ],
          },
          { tipo: "encargos", n: 1, texto: "Completa un trabajo para dar ejemplo (cualquiera)" },
        ],
      },
      {
        titulo: "Conocer a los vecinos", texto: "Preséntale a la gente del barrio.",
        pasos: [
          { tipo: "hablar", npc: "lola", lugar: "bar", texto: "Llévalo al bar de Lola", dice: "¡Bienvenido! El primer café es de la casa. El segundo ya lo pagas tú, ¿eh?" },
          { tipo: "hablar", npc: "carmen", lugar: "sanBernardo", texto: "Preséntale a Carmen en San Bernardo", dice: "Qué chico más educado. Ya sabes, hijo: si te falta sal, toca en mi puerta." },
        ],
      },
      {
        titulo: "Cena de bienvenida", texto: "Youssef invita a todos a cenar en el Paseo.",
        pasos: [{ tipo: "hablar", npc: "youssef", lugar: "paseo", texto: "Ve a la cena en el Paseo de Poniente", dice: "Hace un mes no conocía a nadie. Hoy tengo mesa para doce. Gracias." }],
        al: { confianza: { youssef: 10 }, noticia: { seccion: "VECINOS", titular: "Una cena en Poniente para dar la bienvenida a un vecino nuevo", texto: "Vecinos del Centro y San Bernardo despiden el mes con una cena de bienvenida. (Historia del juego.)" } },
      },
    ],
  },
  {
    id: "churreria", titulo: "El negocio familiar", protagonista: "manoli", nivel: 3,
    resumen: "La churrería Los Ruiz pierde clientes y Dani duda si irse a Málaga.",
    recompensa: { xp: 90, dinero: 45 },
    etapas: [
      {
        titulo: "Churros y preocupaciones", texto: "Visita la churrería de Manoli en San Bernardo.",
        pasos: [{ tipo: "hablar", npc: "manoli", lugar: "calleSanBernardo", texto: "Habla con Manoli en la Calle San Bernardo", dice: "Antes había cola hasta la esquina. Ahora la gente pide a domicilio y nosotros no repartimos." }],
      },
      {
        titulo: "Recuperar clientela", texto: "Ayuda con los repartos y da tu opinión.",
        pasos: [
          { tipo: "encargos", n: 2, texto: "Completa 2 trabajos (los repartos cuentan)" },
          {
            tipo: "decidir", texto: "¿Qué le propones a Manoli?",
            opciones: [
              { id: "reparto", texto: "Repartir a domicilio los domingos", resultado: "Los pedidos del domingo se duplican.", consecuencia: { confianza: { manoli: 8 }, marca: "churreriaReparto" } },
              { id: "tarde", texto: "Abrir también por la tarde con chocolate", resultado: "Las tardes de invierno se llenan.", consecuencia: { confianza: { manoli: 8 }, marca: "churreriaTarde" } },
            ],
          },
        ],
      },
      {
        titulo: "Dani y Málaga", texto: "Dani tiene una oferta de trabajo en Málaga.",
        pasos: [
          { tipo: "hablar", npc: "dani", lugar: "calleSanBernardo", texto: "Habla con Dani", dice: "Me ofrecen un contrato en Málaga, en un hotel. Mi madre no lo sabe todavía." },
          {
            tipo: "decidir", texto: "¿Qué le dices a Dani?",
            opciones: [
              { id: "quedarse", texto: "Que se quede y modernice la churrería con su madre", resultado: "Dani se queda y monta una terraza nueva.", consecuencia: { vecino: { id: "dani", profesion: "Socio de la churrería Los Ruiz", nota: "Lleva la terraza nueva" }, confianza: { dani: 8, manoli: 10 }, marca: "daniSeQueda" } },
              { id: "irse", texto: "Que persiga su sueño: su madre lo entenderá", resultado: "Dani se va a Málaga. Manoli contrata a Youssef los fines de semana.", consecuencia: { vecino: { id: "dani", lugar: "estacion", profesion: "Trabaja en Málaga (vuelve los fines de semana)" }, confianza: { dani: 12, manoli: -3 }, marca: "daniSeVa" } },
            ],
          },
        ],
      },
      {
        titulo: "La deuda del local", texto: "Para seguir, la churrería necesita arreglar el horno.",
        pasos: [
          {
            tipo: "decidir", texto: "¿Cómo ayudas con el horno?",
            opciones: [
              { id: "pagar", texto: "Prestar 100 € (te los devuelven con churros… y gratitud)", resultado: "Horno arreglado esa misma semana.", consecuencia: { dinero: -100, confianza: { manoli: 12 } } },
              { id: "paco", texto: "Pedir a Paco que lo repare a precio de amigo", resultado: "Paco lo arregla gruñendo, pero bien.", consecuencia: { confianza: { paco: 5, manoli: 6 } } },
            ],
          },
          { tipo: "hablar", npc: "manoli", lugar: "calleSanBernardo", texto: "Cuéntaselo a Manoli", dice: "Cuarenta años friendo churros y hoy, por primera vez en mucho tiempo, tengo ganas de cuarenta más." },
        ],
        al: { noticia: { seccion: "COMERCIO", titular: "La churrería Los Ruiz recupera su cola de los domingos", texto: "Un negocio familiar de San Bernardo se reinventa con ayuda del barrio. (Historia del juego.)" } },
      },
    ],
  },
  {
    id: "jardin", titulo: "El jardín de La Velada", protagonista: "lucia", nivel: 2,
    resumen: "Lucía quiere recuperar los parterres abandonados del Parque de La Velada.",
    recompensa: { xp: 75, dinero: 35 },
    etapas: [
      {
        titulo: "Un parque olvidado", texto: "Conoce a Lucía en el Parque de La Velada.",
        pasos: [{ tipo: "hablar", npc: "lucia", lugar: "velada", texto: "Habla con Lucía en La Velada", dice: "Estos parterres tenían rosales. Ahora solo hay malas hierbas. Con ayuda, en un mes los recuperamos." }],
      },
      {
        titulo: "Plantas y consejo", texto: "Consigue plantas y el consejo de Rafa.",
        pasos: [
          { tipo: "hablar", npc: "rafa", lugar: "huerta", texto: "Pide consejo a Rafa en los huertos", dice: "Para La Velada, nada de plantas delicadas: lavanda, romero y buganvilla. Aguantan el levante." },
          { tipo: "objeto", articulo: "plantas", n: 3, texto: "Lleva 3 lotes de plantas de temporada" },
        ],
      },
      {
        titulo: "Jornada de plantación", texto: "Planta con Lucía.",
        pasos: [
          { tipo: "ir", lugar: "velada", texto: "Ve al Parque de La Velada" },
          {
            tipo: "decidir", texto: "¿Qué hacéis con el estanque seco?",
            opciones: [
              { id: "estanque", texto: "Recuperarlo como charca para aves", resultado: "A la semana aparecen los primeros gorriones a beber.", consecuencia: { confianza: { lucia: 8 }, marca: "veladaEstanque" } },
              { id: "huerto", texto: "Convertirlo en huerto escolar", resultado: "Un colegio del barrio se apunta a cuidarlo.", consecuencia: { confianza: { lucia: 6, rafa: 4 }, marca: "veladaHuerto" } },
            ],
          },
        ],
      },
      {
        titulo: "Inauguración", texto: "El jardín vuelve a abrirse a los vecinos.",
        pasos: [{ tipo: "hablar", npc: "lucia", lugar: "velada", texto: "Celebra con Lucía", dice: "Mira cómo huele. Esto ya no es un solar: es un jardín." }],
        al: { mundo: "jardinVelada", noticia: { seccion: "CIUDAD", titular: "Los vecinos recuperan los parterres de La Velada", texto: "Lavanda, romero y buganvilla vuelven a un parque olvidado. (Historia del juego.)" } },
      },
    ],
  },
  {
    id: "memoria", titulo: "Memoria del Istmo", protagonista: "elena", nivel: 4,
    resumen: "Elena prepara una exposición con fotos y recuerdos de los vecinos de La Línea.",
    recompensa: { xp: 100, dinero: 50 },
    etapas: [
      {
        titulo: "Una exposición por hacer", texto: "Elena busca historias para el Museo del Istmo.",
        pasos: [{ tipo: "hablar", npc: "elena", lugar: "museo", texto: "Habla con Elena en el Museo", dice: "Quiero una exposición hecha por los vecinos: sus fotos, sus palabras. ¿Me ayudas a recogerlas?" }],
      },
      {
        titulo: "Recoger testimonios", texto: "Visita a quienes más recuerdan.",
        pasos: [
          { tipo: "hablar", npc: "andres", lugar: "frontera", texto: "Escucha a Andrés en la Verja", dice: "El 8 de junio de 1969 crucé por última vez en mucho tiempo. Tengo la foto de aquel día." },
          { tipo: "hablar", npc: "antonio", lugar: "lonja", texto: "Escucha a Antonio en La Atunara", dice: "Esta foto es de la barca de mi padre en el sesenta y dos. Ni una barca de entonces sigue en el agua." },
          { tipo: "hablar", npc: "juani", lugar: "mercado", texto: "Escucha a Juani en el Mercado", dice: "Aquí está el mercado lleno, con mi madre en el puesto. Quédatela para la exposición." },
          { tipo: "confianza", npc: "andres", min: 15, texto: "Gánate la confianza de Andrés (15)" },
        ],
      },
      {
        titulo: "El hilo de la exposición", texto: "Decide con Elena cómo contarla.",
        pasos: [
          {
            tipo: "decidir", texto: "¿Cuál es el hilo de la exposición?",
            opciones: [
              { id: "verja", texto: "La Verja: cerrar y volver a abrir", resultado: "Una sala dedicada a los trabajadores que cruzaban cada día.", consecuencia: { confianza: { andres: 10, elena: 6 }, marca: "expoVerja" } },
              { id: "oficios", texto: "Los oficios: mar, mercado y comercio", resultado: "Las barcas, los puestos y las tiendas de siempre.", consecuencia: { confianza: { antonio: 6, juani: 6, elena: 6 }, marca: "expoOficios" } },
            ],
          },
        ],
      },
      {
        titulo: "Inauguración", texto: "La exposición abre sus puertas.",
        pasos: [
          { tipo: "pagar", cantidad: 40, texto: "Aporta 40 € para imprimir las fotos" },
          { tipo: "hablar", npc: "elena", lugar: "museo", texto: "Inaugura la exposición con Elena", dice: "Hoy La Línea se ve a sí misma. Y eso lo has hecho tú." },
        ],
        al: { mundo: "exposicionIstmo", noticia: { seccion: "CULTURA", titular: "«Memoria del Istmo»: los vecinos cuentan su ciudad en el Museo", texto: "Fotos y testimonios cedidos por vecinos en una exposición del juego. (Historia del juego.)" } },
      },
    ],
  },
];

export const historia = (id: string) => HISTORIAS.find((h) => h.id === id);
