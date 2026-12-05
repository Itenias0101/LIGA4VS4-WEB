
import React, { useEffect, useMemo, useState } from "react";

const DETALLES_CSV_URLS = [
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1zC_U8J5oginUCot85-agY4wdTicdpyC6VESPsndHlv30yW8-EUPwxq_rOL7jReG4EQowROX3fSHo/pub?gid=237931925&single=true&output=csv",
  "https://docs.google.com/spreadsheets/d/1Qi17GF9si477RsvR-3GRhs3zaiyt5C7vcUbky2nC9d0/export?format=csv&gid=237931925",
];

const CSV_CLASIFICACION_URLS = [
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1zC_U8J5oginUCot85-agY4wdTicdpyC6VESPsndHlv30yW8-EUPwxq_rOL7jReG4EQowROX3fSHo/pub?gid=2025686865&single=true&output=csv",
  "https://docs.google.com/spreadsheets/d/1Qi17GF9si477RsvR-3GRhs3zaiyt5C7vcUbky2nC9d0/export?format=csv&gid=2025686865",
];

const MAPAS = [
  { tipo: "PTO CALIENTE", mapa: "COMBINE" },
  { tipo: "BYD", mapa: "SLUM" },
  { tipo: "CONTROL", mapa: "RAID" },
  { tipo: "PTO CALIENTE", mapa: "TAKEOFF" },
  { tipo: "BYD", mapa: "STANDOFF" },
];

const COLORES = {
  fondo: "#05080F",
  tarjeta: "#0E1C2D",
  filtro: "#09111D",
  cian: "#00D9FF",
  secundario: "#A9BDCC",
  verde: "#00E696",
  dorado: "#FFCD32",
  borde: "#143E55",
};

/* =========================================
   POSICIONES DE CLASIFICACIÓN
========================================= */

const medalColors = {
  1: {
    background: "linear-gradient(145deg, #fff4a8, #d99b16)",
    color: "#583600",
    border: "2px solid #ffe58a",
    shadow: "0 0 12px rgba(255, 196, 35, 0.8)",
  },
  2: {
    background: "linear-gradient(145deg, #ffffff, #929eae)",
    color: "#263343",
    border: "2px solid #e6edf5",
    shadow: "0 0 12px rgba(210, 220, 235, 0.7)",
  },
  3: {
    background: "linear-gradient(145deg, #f6bd86, #a65328)",
    color: "#fff4e8",
    border: "2px solid #e9a36c",
    shadow: "0 0 12px rgba(205, 112, 55, 0.7)",
  },
};

function TeamPosition({ position }) {
  if (!position) return null;

  const medal = medalColors[position];

  return (
    <span
      aria-label={`Posición ${position}`}
      title={`Posición ${position}`}
      style={{
        position: "absolute",
        top: "-5px",
        right: "-5px",
        zIndex: 5,
        width: "31px",
        height: "31px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        fontSize: "14px",
        fontWeight: 1000,
        fontFamily: "Arial, sans-serif",
        background: medal
          ? medal.background
          : "linear-gradient(145deg, #263b50, #071522)",
        color: medal ? medal.color : "#ffffff",
        border: medal ? medal.border : "2px solid #00d9ff",
        boxShadow: medal
          ? medal.shadow
          : "0 0 10px rgba(0, 217, 255, 0.55)",
      }}
    >
      {position}
    </span>
  );
}

/* =========================================
   FUNCIONES GENERALES
========================================= */

function limpiarTexto(valor) {
  return String(valor ?? "").trim();
}

function normalizar(valor) {
  return limpiarTexto(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function normalizarEquipo(valor) {
  const texto = normalizar(valor);

  const equipos = {
    eternity: "ETERNITY",
    "2d": "2D",
    kings: "KINGS",
    lycoris: "Lycoris",
    "the butchers": "The Butchers",
    "the butcher": "The Butchers",
    nomercy: "NoMercy",
  };

  return equipos[texto] || limpiarTexto(valor);
}

function claveEquipo(valor) {
  return normalizar(normalizarEquipo(valor)).replace(/[\s_-]/g, "");
}

function numero(valor) {
  const texto = limpiarTexto(valor).replace(",", ".");
  if (!texto) return NaN;

  const resultado = Number(texto);
  return Number.isFinite(resultado) ? resultado : NaN;
}

function numeroEntero(valor) {
  const resultado = numero(valor);
  return Number.isFinite(resultado) ? resultado : 0;
}

function extraerNumero(valor) {
  const coincidencia = String(valor ?? "").match(/\d+/);
  return coincidencia ? Number(coincidencia[0]) : NaN;
}

function leerCSV(texto) {
  const filas = [];
  let fila = [];
  let campo = "";
  let dentroComillas = false;

  texto = String(texto ?? "").replace(/^\uFEFF/, "");

  for (let i = 0; i < texto.length; i++) {
    const caracter = texto[i];
    const siguiente = texto[i + 1];

    if (caracter === '"' && dentroComillas && siguiente === '"') {
      campo += '"';
      i++;
    } else if (caracter === '"') {
      dentroComillas = !dentroComillas;
    } else if (caracter === "," && !dentroComillas) {
      fila.push(campo);
      campo = "";
    } else if (
      (caracter === "\n" || caracter === "\r") &&
      !dentroComillas
    ) {
      if (caracter === "\r" && siguiente === "\n") i++;

      fila.push(campo);

      if (fila.some((celda) => limpiarTexto(celda) !== "")) {
        filas.push(fila);
      }

      fila = [];
      campo = "";
    } else {
      campo += caracter;
    }
  }

  if (campo.length > 0 || fila.length > 0) {
    fila.push(campo);

    if (fila.some((celda) => limpiarTexto(celda) !== "")) {
      filas.push(fila);
    }
  }

  return filas;
}

/* =========================================
   DESCARGA CSV CON RESPALDO
========================================= */

async function descargarCSV(urls, mensajeError) {
  let ultimoError = null;

  for (const url of urls) {
    try {
      const respuesta = await fetch(url, {
        cache: "no-store",
      });

      if (!respuesta.ok) {
        throw new Error(
          `${mensajeError} Código HTTP ${respuesta.status}.`
        );
      }

      const texto = await respuesta.text();

      if (!texto || !texto.trim()) {
        throw new Error("Google Sheets devolvió un archivo vacío.");
      }

      return texto;
    } catch (error) {
      ultimoError = error;
    }
  }

  throw ultimoError || new Error(mensajeError);
}

/* =========================================
   ESTADÍSTICAS DE MAPAS
========================================= */

function convertirDetalles(texto) {
  const filas = leerCSV(texto);

  if (!filas.length) return [];

  const primeraFila = filas[0].map(normalizar);

  const tieneEncabezado =
    primeraFila.includes("jornada") ||
    primeraFila.includes("jugador") ||
    primeraFila.includes("ganadormapa");

  const datos = tieneEncabezado ? filas.slice(1) : filas;

  return datos
    .filter((fila) => fila.length >= 12)
    .map((fila) => ({
      fecha: limpiarTexto(fila[0]),
      jornada: extraerNumero(fila[1]),
      partido: extraerNumero(fila[2]),
      mapa: limpiarTexto(fila[3]),
      jugador: limpiarTexto(fila[4]),
      equipo: normalizarEquipo(fila[5]),
      bajas: numeroEntero(fila[6]),
      muertes: numeroEntero(fila[7]),
      asistencias: numeroEntero(fila[8]),
      kd: numero(fila[9]),
      resultado: limpiarTexto(fila[10]),
      ganadorMapa: normalizarEquipo(fila[11]),
    }));
}

/* =========================================
   CLASIFICACIÓN OFICIAL
========================================= */

function convertirClasificacion(texto) {
  const filas = leerCSV(texto);

  if (!filas.length) return [];

  return filas
    .slice(1)
    .filter(
      (fila) =>
        fila.length >= 5 &&
        limpiarTexto(fila[0])
    )
    .map((fila) => ({
      equipo: normalizarEquipo(fila[0]),
      pj: numeroEntero(fila[1]),
      pg: numeroEntero(fila[2]),
      pp: numeroEntero(fila[3]),
      pts: numeroEntero(fila[4]),
    }))
    .sort(
      (a, b) =>
        b.pts - a.pts ||
        b.pg - a.pg ||
        b.pj - a.pj ||
        a.equipo.localeCompare(
          b.equipo,
          undefined,
          { sensitivity: "base" }
        )
    );
}

function obtenerJornada(partido) {
  return extraerNumero(partido?.jornada);
}

function obtenerEquipo1(partido) {
  return normalizarEquipo(
    partido?.team1 ??
      partido?.equipo1 ??
      partido?.local ??
      partido?.equipoLocal ??
      ""
  );
}

function obtenerEquipo2(partido) {
  return normalizarEquipo(
    partido?.team2 ??
      partido?.equipo2 ??
      partido?.visitante ??
      partido?.equipoVisitante ??
      ""
  );
}

function obtenerMarcador1(partido) {
  return numero(
    partido?.score1 ??
      partido?.marcador1 ??
      partido?.puntos1 ??
      partido?.resultado1
  );
}

function obtenerMarcador2(partido) {
  return numero(
    partido?.score2 ??
      partido?.marcador2 ??
      partido?.puntos2 ??
      partido?.resultado2
  );
}

function partidoFinalizado(partido) {
  return (
    Number.isFinite(obtenerMarcador1(partido)) &&
    Number.isFinite(obtenerMarcador2(partido))
  );
}

function formatoKD(bajas, muertes) {
  if (muertes === 0) return bajas.toFixed(2);
  return (bajas / muertes).toFixed(2);
}

function calcularEstadisticasJugador(detalles, nombre) {
  const jugadorNormalizado = normalizar(nombre);

  const registros = detalles.filter(
    (dato) => normalizar(dato.jugador) === jugadorNormalizado
  );

  const bajas = registros.reduce(
    (total, dato) => total + dato.bajas,
    0
  );

  const muertes = registros.reduce(
    (total, dato) => total + dato.muertes,
    0
  );

  const asistencias = registros.reduce(
    (total, dato) => total + dato.asistencias,
    0
  );

  const mapasGanados = registros.filter(
    (dato) =>
      dato.ganadorMapa &&
      normalizar(dato.ganadorMapa) === normalizar(dato.equipo)
  ).length;

  const equipos = {};

  registros.forEach((dato) => {
    if (dato.equipo) {
      equipos[dato.equipo] = (equipos[dato.equipo] || 0) + 1;
    }
  });

  const equipoPrincipal =
    Object.entries(equipos).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "Sin equipo";

  const mapasJugados = registros.length;

  return {
    bajas,
    muertes,
    asistencias,
    kd: formatoKD(bajas, muertes),
    mapasJugados,
    mapasGanados,
    porcentaje:
      mapasJugados > 0
        ? ((mapasGanados / mapasJugados) * 100).toFixed(1)
        : "0.0",
    equipoPrincipal,
  };
}

/* =========================================
   COMPONENTE PRINCIPAL
========================================= */

export default function UltimosResultados({
  matches = [],
  matchesLoading = false,
  matchesError = null,
  getTeamShield,
  openPlayerMenu,
}) {
  const [detalles, setDetalles] = useState([]);
  const [detallesLoading, setDetallesLoading] = useState(true);
  const [detallesError, setDetallesError] = useState("");

  const [clasificacion, setClasificacion] = useState([]);
  const [clasificacionLoading, setClasificacionLoading] = useState(true);

  const [jornadaSeleccionada, setJornadaSeleccionada] = useState("TODAS");
  const [partidoSeleccionado, setPartidoSeleccionado] = useState(null);
  const [jugadorSeleccionado, setJugadorSeleccionado] = useState(null);
  const [activarAnimacionesBatalla, setActivarAnimacionesBatalla] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setActivarAnimacionesBatalla(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  /* =========================================
     CARGAR ESTADÍSTICAS
  ========================================= */

  useEffect(() => {
    let activo = true;

    const cargarDetalles = async () => {
      try {
        const texto = await descargarCSV(
          DETALLES_CSV_URLS,
          "No se pudieron descargar las estadísticas."
        );

        const datos = convertirDetalles(texto);

        if (activo) {
          setDetalles(datos);
          setDetallesError("");
        }
      } catch (error) {
        if (activo) {
          setDetallesError(
            error?.message || "Error al cargar las estadísticas."
          );
        }
      } finally {
        if (activo) {
          setDetallesLoading(false);
        }
      }
    };

    cargarDetalles();

    const intervalo = setInterval(cargarDetalles, 60000);

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, []);

  /* =========================================
     CARGAR CLASIFICACIÓN
  ========================================= */

  useEffect(() => {
    let activo = true;

    const cargarClasificacion = async () => {
      try {
        const texto = await descargarCSV(
          CSV_CLASIFICACION_URLS,
          "No se pudo cargar la clasificación."
        );

        const datos = convertirClasificacion(texto);

        if (activo) {
          setClasificacion(datos);
        }
      } catch (error) {
        console.error(
          "Error cargando clasificación para resultados:",
          error
        );
      } finally {
        if (activo) {
          setClasificacionLoading(false);
        }
      }
    };

    cargarClasificacion();

    const intervalo = setInterval(cargarClasificacion, 60000);

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, []);

  /* =========================================
     POSICIONES
  ========================================= */

  const posicionesEquipos = useMemo(() => {
    const posiciones = {};

    clasificacion.forEach((equipo, indice) => {
      posiciones[claveEquipo(equipo.equipo)] = indice + 1;
    });

    return posiciones;
  }, [clasificacion]);

  const obtenerPosicionEquipo = (equipo) => {
    return posicionesEquipos[claveEquipo(equipo)] || null;
  };

  const partidosPreparados = useMemo(() => {
    const contadores = {};

    return (Array.isArray(matches) ? matches : []).map(
      (partido, indice) => {
        const jornada = obtenerJornada(partido);
        const clave = Number.isFinite(jornada) ? jornada : 0;

        contadores[clave] = (contadores[clave] || 0) + 1;

        return {
          ...partido,
          _indiceOriginal: indice,
          _jornada: jornada,
          _numeroPartido: contadores[clave],
          _equipo1: obtenerEquipo1(partido),
          _equipo2: obtenerEquipo2(partido),
          _marcador1: obtenerMarcador1(partido),
          _marcador2: obtenerMarcador2(partido),
          _finalizado: partidoFinalizado(partido),
        };
      }
    );
  }, [matches]);

  const partidosFinalizados = useMemo(
    () =>
      partidosPreparados.filter((partido) => partido._finalizado),
    [partidosPreparados]
  );

  /* =========================================
     JORNADA MÁS RECIENTE CON RESULTADOS
  ========================================= */

  const jornadaInicial = useMemo(() => {
    const jornadasConResultados = [
      ...new Set(
        partidosFinalizados
          .map((partido) => partido._jornada)
          .filter(Number.isFinite)
      ),
    ].sort((a, b) => b - a);

    return jornadasConResultados[0] ?? "TODAS";
  }, [partidosFinalizados]);

  useEffect(() => {
    setJornadaSeleccionada(jornadaInicial);
  }, [jornadaInicial]);

  const partidosVisibles = useMemo(() => {
    return partidosFinalizados.filter(
      (partido) =>
        jornadaSeleccionada === "TODAS" ||
        partido._jornada === Number(jornadaSeleccionada)
    );
  }, [partidosFinalizados, jornadaSeleccionada]);

  const jornadasDisponibles = useMemo(
    () => Array.from({ length: 15 }, (_, i) => i + 1),
    []
  );

  /* =========================================
     DETALLES DEL PARTIDO
  ========================================= */

  const detallesDelPartido = useMemo(() => {
    if (!partidoSeleccionado) return [];

    const equiposDelEncuentro = [
      normalizarEquipo(partidoSeleccionado._equipo1),
      normalizarEquipo(partidoSeleccionado._equipo2),
    ].filter(Boolean);

    return detalles.filter((dato) => {
      const equipoDetalle = normalizarEquipo(dato.equipo);

      return (
        dato.jornada === partidoSeleccionado._jornada &&
        equiposDelEncuentro.some(
          (equipo) =>
            claveEquipo(equipo) === claveEquipo(equipoDetalle)
        )
      );
    });
  }, [detalles, partidoSeleccionado]);

  const equiposDelMapa = useMemo(() => {
    if (!partidoSeleccionado) return [];

    return [
      partidoSeleccionado._equipo1,
      partidoSeleccionado._equipo2,
    ].filter(Boolean);
  }, [partidoSeleccionado]);

  const estadisticasJugador = useMemo(() => {
    if (!jugadorSeleccionado) return null;

    return calcularEstadisticasJugador(
      detalles,
      jugadorSeleccionado
    );
  }, [detalles, jugadorSeleccionado]);

  const abrirDetalle = (partido) => {
    setPartidoSeleccionado(partido);
    setJugadorSeleccionado(null);
  };

  const volverResultados = () => {
    setPartidoSeleccionado(null);
    setJugadorSeleccionado(null);
  };

  const abrirJugador = (nombre) => {
    setJugadorSeleccionado(nombre);
  };

  const cerrarJugador = () => {
    setJugadorSeleccionado(null);
  };

  const obtenerEscudo = (equipo) => {
    try {
      return getTeamShield?.(equipo) || "";
    } catch {
      return "";
    }
  };

  /* =========================================
     ESCUDOS CON POSICIÓN
  ========================================= */

  const renderEquipoConPosicion = (equipo, opciones = {}) => {
    const imagen = obtenerEscudo(equipo);
    const posicion = obtenerPosicionEquipo(equipo);
    const { perdedor = false, activar = false } = opciones;

    return (
      <div className="ur-equipo-visual">
        <div
          className={`ur-escudo-posicion ${
            perdedor && activar ? "ur-escudo-destruible-activo" : ""
          }`}
        >
          {imagen ? (
            <>
              <img
                src={imagen}
                alt={`Escudo ${equipo}`}
                className="ur-escudo-imagen ur-escudo-principal"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
              {perdedor && activar && (
                <span className="ur-escudo-fragmentos" aria-hidden="true">
                  <img src={imagen} alt="" className="ur-fragmento ur-fragmento-1" />
                  <img src={imagen} alt="" className="ur-fragmento ur-fragmento-2" />
                  <img src={imagen} alt="" className="ur-fragmento ur-fragmento-3" />
                  <img src={imagen} alt="" className="ur-fragmento ur-fragmento-4" />
                  <img src={imagen} alt="" className="ur-fragmento ur-fragmento-5" />
                  <img src={imagen} alt="" className="ur-fragmento ur-fragmento-6" />
                </span>
              )}
            </>
          ) : (
            <span className="ur-escudo-fallback">
              {limpiarTexto(equipo).slice(0, 2).toUpperCase()}
            </span>
          )}

          <TeamPosition position={posicion} />
        </div>
      </div>
    );
  };

  const estilos = `
.ur-contenedor {
  width: 100%;
  min-height: 300px;
  color: #ffffff;
  background: ${COLORES.fondo};
  padding: 9px 10px 24px;
  box-sizing: border-box;
  font-family: inherit;
  overflow: visible;
}

.ur-contenedor * {
  box-sizing: border-box;
}

.ur-filtro {
  background: ${COLORES.filtro};
  border: 1px solid ${COLORES.borde};
  border-radius: 12px;
  padding: 12px;
  margin-top: 11px;
  margin-bottom: 12px;
}

.ur-filtro-superior {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.ur-filtro-titulo {
  color: #ffffff;
  font-size: 14px;
  font-weight: 1000;
  letter-spacing: .8px;
}

.ur-filtro-cantidad {
  color: ${COLORES.cian};
  font-size: 12px;
  font-weight: 900;
  letter-spacing: .5px;
}

.ur-select {
  width: 100%;
  min-height: 43px;
  background: #0E1C2D;
  color: white;
  border: 1px solid ${COLORES.borde};
  border-radius: 8px;
  padding: 0 11px;
  outline: none;
  font-size: 14px;
  font-weight: 900;
}

.ur-lista {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.ur-partido {
  width: 100%;
  text-align: left;
  border: 1px solid #17364B;
  border-radius: 15px;
  padding: 13px 11px 12px;
  background: linear-gradient(145deg, #102238, #0A1523);
  color: white;
  cursor: pointer;
  transition: border-color .2s, transform .2s;
  overflow: visible;
}

.ur-partido:active {
  transform: scale(.985);
  border-color: ${COLORES.cian};
}

.ur-partido-jornada {
  color: ${COLORES.cian};
  font-size: 12px;
  font-weight: 1000;
  letter-spacing: 1px;
  margin-bottom: 10px;
  line-height: 1;
  text-align: center;
}

.ur-enfrentamiento {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0,1fr) auto minmax(0,1fr);
  align-items: center;
  gap: 5px;
  min-height: 112px;
}

.ur-batalla-overlay {
  position: absolute;
  inset: 0;
  z-index: 12;
  overflow: hidden;
  pointer-events: none;
}

.ur-mascota-batalla {
  position: absolute;
  width: clamp(48px, 15vw, 68px);
  height: clamp(48px, 15vw, 68px);
  object-fit: contain;
  left: 0;
  top: 50%;
  opacity: 0;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 0 7px rgba(0, 217, 255, .7));
}

.ur-batalla-izquierda .ur-mascota-caminando {
  animation: ur-caminar-izquierda 2.8s cubic-bezier(.42,0,.58,1) .25s forwards;
}

.ur-batalla-derecha .ur-mascota-caminando {
  animation: ur-caminar-derecha 2.8s cubic-bezier(.42,0,.58,1) .25s forwards;
  transform: translate(-50%, -50%) scaleX(-1);
}

.ur-batalla-izquierda .ur-mascota-disparando {
  animation: ur-disparar-izquierda 1.25s ease 2.95s forwards;
}

.ur-batalla-derecha .ur-mascota-disparando {
  animation: ur-disparar-derecha 1.25s ease 2.95s forwards;
  transform: translate(-50%, -50%) scaleX(-1);
}

/* La mascota y su globo forman un solo grupo: el texto viaja con ella.
   El regreso comienza justo al terminar el disparo y dura más para salir con calma. */
.ur-regreso-grupo {
  position: absolute;
  z-index: 15;
  left: 0;
  top: 55%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: max-content;
  opacity: 0;
  transform: translate(-50%, -50%);
  will-change: left, opacity;
}

.ur-batalla-izquierda .ur-regreso-grupo {
  animation: ur-grupo-regreso-izquierda 2.9s cubic-bezier(.35,0,.25,1) 4.2s forwards;
}

.ur-batalla-derecha .ur-regreso-grupo {
  animation: ur-grupo-regreso-derecha 2.9s cubic-bezier(.35,0,.25,1) 4.2s forwards;
}

.ur-mascota-regreso-img {
  position: relative;
  display: block;
  flex: 0 0 auto;
  width: clamp(48px, 15vw, 68px);
  height: clamp(48px, 15vw, 68px);
  object-fit: contain;
  opacity: 1;
  filter: drop-shadow(0 0 7px rgba(0, 217, 255, .7));
  backface-visibility: visible;
  transform-style: preserve-3d;
}

/* Giro de 180° al comenzar el regreso, sin voltear el texto. */
.ur-batalla-izquierda .ur-mascota-regreso-img {
  animation: ur-giro-regreso-izquierda .55s ease 4.2s both;
}

.ur-batalla-derecha .ur-mascota-regreso-img {
  animation: ur-giro-regreso-derecha .55s ease 4.2s both;
}

.ur-dialogo-regreso {
  position: relative;
  z-index: 1;
  max-width: 190px;
  padding: 8px 12px;
  border: 1px solid rgba(0,217,255,.9);
  border-radius: 12px;
  background: linear-gradient(145deg, rgba(5,18,31,.98), rgba(10,43,61,.97));
  color: #fff;
  font-size: 11px;
  line-height: 1.15;
  font-weight: 1000;
  letter-spacing: .25px;
  white-space: nowrap;
  box-shadow: 0 0 14px rgba(0,217,255,.45);
}

.ur-dialogo-regreso::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -6px;
  width: 10px;
  height: 10px;
  background: #09283a;
  border-right: 1px solid rgba(0,217,255,.9);
  border-bottom: 1px solid rgba(0,217,255,.9);
  transform: translateX(-50%) rotate(45deg);
}

@keyframes ur-giro-regreso-izquierda {
  0% { transform: rotateY(0deg); }
  100% { transform: rotateY(180deg); }
}

@keyframes ur-giro-regreso-derecha {
  0% { transform: rotateY(180deg); }
  100% { transform: rotateY(0deg); }
}

@keyframes ur-grupo-regreso-izquierda {
  0% { left: 70%; opacity: 1; transform: translate(-50%,-50%) scale(1); }
  88% { opacity: 1; }
  100% { left: 18%; opacity: 0; transform: translate(-50%,-50%) scale(.82); }
}

@keyframes ur-grupo-regreso-derecha {
  0% { left: 30%; opacity: 1; transform: translate(-50%,-50%) scale(1); }
  88% { opacity: 1; }
  100% { left: 82%; opacity: 0; transform: translate(-50%,-50%) scale(.82); }
}

@keyframes ur-caminar-izquierda {
  0% { left: 18%; top: 55%; opacity: 0; transform: translate(-50%,-50%) scale(0.72); }
  8%, 88% { opacity: 1; }
  100% { left: 70%; top: 55%; opacity: 0; transform: translate(-50%,-50%) scale(1); }
}

@keyframes ur-caminar-derecha {
  0% { left: 82%; top: 55%; opacity: 0; transform: translate(-50%,-50%) scaleX(-1) scale(.72); }
  8%, 88% { opacity: 1; }
  100% { left: 30%; top: 55%; opacity: 0; transform: translate(-50%,-50%) scaleX(-1) scale(1); }
}

@keyframes ur-disparar-izquierda {
  0%, 82% { left: 70%; top: 55%; opacity: 1; transform: translate(-50%,-50%) scale(1); }
  100% { left: 70%; top: 55%; opacity: 0; transform: translate(-50%,-50%) scale(1); }
}

@keyframes ur-disparar-derecha {
  0%, 82% { left: 30%; top: 55%; opacity: 1; transform: translate(-50%,-50%) scaleX(-1); }
  100% { left: 30%; top: 55%; opacity: 0; transform: translate(-50%,-50%) scaleX(-1); }
}

.ur-escudo-destruible-activo .ur-escudo-principal {
  animation: ur-escudo-impacto .55s ease 3.95s forwards;
}

.ur-escudo-fragmentos {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.ur-fragmento {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 0;
  animation-duration: .9s;
  animation-delay: 4.05s;
  animation-timing-function: cubic-bezier(.15,.75,.25,1);
  animation-fill-mode: forwards;
}

.ur-fragmento-1 { clip-path: polygon(0 0, 52% 0, 42% 42%, 0 55%); animation-name: ur-fragmento-1; }
.ur-fragmento-2 { clip-path: polygon(52% 0, 100% 0, 100% 48%, 58% 43%); animation-name: ur-fragmento-2; }
.ur-fragmento-3 { clip-path: polygon(0 55%, 42% 42%, 50% 100%, 0 100%); animation-name: ur-fragmento-3; }
.ur-fragmento-4 { clip-path: polygon(58% 43%, 100% 48%, 100% 100%, 50% 100%); animation-name: ur-fragmento-4; }
.ur-fragmento-5 { clip-path: polygon(42% 42%, 58% 43%, 50% 100%); animation-name: ur-fragmento-5; }
.ur-fragmento-6 { clip-path: polygon(42% 0, 58% 0, 58% 43%, 42% 42%); animation-name: ur-fragmento-6; }

@keyframes ur-escudo-impacto {
  0% { opacity: 1; transform: scale(1) rotate(0); filter: brightness(1); }
  35% { opacity: 1; transform: scale(1.12) rotate(5deg); filter: brightness(2.2); }
  100% { opacity: 0; transform: scale(.55) rotate(-18deg); filter: brightness(2); }
}

@keyframes ur-fragmento-1 { 0% { opacity: 0; transform: translate(0,0) rotate(0); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(-34px,-43px) rotate(-45deg); } }
@keyframes ur-fragmento-2 { 0% { opacity: 0; transform: translate(0,0) rotate(0); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(38px,-34px) rotate(55deg); } }
@keyframes ur-fragmento-3 { 0% { opacity: 0; transform: translate(0,0) rotate(0); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(-35px,38px) rotate(65deg); } }
@keyframes ur-fragmento-4 { 0% { opacity: 0; transform: translate(0,0) rotate(0); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(38px,35px) rotate(-55deg); } }
@keyframes ur-fragmento-5 { 0% { opacity: 0; transform: translate(0,0) scale(1); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(3px,48px) scale(.65) rotate(90deg); } }
@keyframes ur-fragmento-6 { 0% { opacity: 0; transform: translate(0,0) scale(1); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(0,-48px) scale(.7) rotate(-90deg); } }

@media (prefers-reduced-motion: reduce) {
  .ur-mascota-batalla,
  .ur-escudo-destruible-activo .ur-escudo-principal,
  .ur-fragmento { animation: none !important; }
  .ur-mascota-batalla { display: none !important; }
  .ur-escudo-fragmentos { display: none !important; }
}

.ur-equipo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 0;
}

.ur-equipo-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-width: 0;
}

.ur-escudo-posicion {
  position: relative;
  overflow: visible;
  flex-shrink: 0;
  width: 104px;
  height: 104px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ur-escudo-imagen {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.ur-escudo-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${COLORES.cian};
  font-size: 25px;
  font-weight: 1000;
  text-align: center;
}

.ur-equipo-nombre {
  min-height: 15px;
  font-size: 11px;
  line-height: 1.2;
  font-weight: 1000;
  text-align: center;
  overflow-wrap: anywhere;
  max-width: 100%;
}

.ur-ganador {
  color: ${COLORES.cian};
}

.ur-victoria {
  color: ${COLORES.dorado};
  font-size: 11px;
  line-height: 1;
  font-weight: 1000;
  margin-top: 2px;
  white-space: nowrap;
  text-align: center;
}

.ur-marcador {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  color: white;
  font-size: 30px;
  line-height: 1;
  font-weight: 1000;
  white-space: nowrap;
}

.ur-separador {
  color: ${COLORES.secundario};
  font-size: 20px;
}

.ur-etiqueta-resultado {
  text-align: center;
  color: ${COLORES.secundario};
  font-size: 9px;
  line-height: 1;
  font-weight: 1000;
  letter-spacing: 1.2px;
  margin-top: 5px;
}

.ur-pie-partido {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  border-top: 1px solid rgba(140,165,185,.18);
  margin-top: 11px;
  padding-top: 9px;
}

.ur-estado {
  color: ${COLORES.verde};
  font-size: 9px;
  line-height: 1;
  font-weight: 1000;
  letter-spacing: .5px;
}

.ur-detalle-link {
  color: ${COLORES.cian};
  font-size: 9px;
  line-height: 1;
  font-weight: 1000;
  text-align: right;
}

.ur-vacio {
  background: ${COLORES.tarjeta};
  border: 1px solid ${COLORES.borde};
  border-radius: 13px;
  color: ${COLORES.secundario};
  padding: 30px 15px;
  text-align: center;
  font-size: 15px;
  font-weight: 900;
  line-height: 1.7;
}

.ur-cargando {
  color: ${COLORES.cian};
  text-align: center;
  padding: 28px 10px;
  font-size: 15px;
  font-weight: 900;
}

.ur-error {
  color: #FF7777;
  text-align: center;
  padding: 17px;
  font-size: 14px;
  font-weight: 800;
}

.ur-mapas-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: visible;
  display: flex;
  align-items: stretch;
  gap: 14px;
  padding: 4px 2px 18px;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: ${COLORES.cian} #102238;
  overscroll-behavior-x: contain;
  touch-action: pan-x pan-y;
}

.ur-mapa-card {
  flex: 0 0 88%;
  width: 88%;
  min-width: 88%;
  max-width: 500px;
  background: ${COLORES.tarjeta};
  border: 1px solid ${COLORES.borde};
  border-radius: 14px;
  padding: 14px 10px 20px;
  scroll-snap-align: start;
  align-self: flex-start;
  min-height: 100px;
  overflow: visible;
}

.ur-mapa-encabezado {
  text-align: center;
  margin-bottom: 12px;
}

.ur-mapa-tipo {
  color: ${COLORES.cian};
  font-size: 12px;
  font-weight: 1000;
  letter-spacing: 1.4px;
}

.ur-mapa-nombre {
  color: white;
  font-size: 23px;
  font-weight: 1000;
  margin-top: 4px;
}

.ur-mapa-indicador {
  color: ${COLORES.secundario};
  font-size: 11px;
  font-weight: 900;
  margin-top: 4px;
}

.ur-ganador-mapa {
  color: ${COLORES.verde};
  text-align: center;
  font-size: 13px;
  font-weight: 1000;
  margin: 10px 0 14px;
  overflow-wrap: anywhere;
}

.ur-equipo-tabla {
  margin-top: 13px;
  width: 100%;
  min-width: 0;
}

.ur-equipo-tabla-titulo {
  color: ${COLORES.cian};
  font-size: 14px;
  font-weight: 1000;
  padding: 10px 2px;
  border-bottom: 1px solid ${COLORES.borde};
  overflow-wrap: anywhere;
}

.ur-tabla-scroll {
  width: 100%;
  max-width: 100%;
  overflow: visible;
}

.ur-tabla {
  width: 100%;
  min-width: 0;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 13px;
}

.ur-tabla th {
  color: ${COLORES.secundario};
  font-size: 10px;
  font-weight: 1000;
  padding: 10px 2px;
  text-align: center;
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.2;
}

.ur-tabla th:first-child,
.ur-tabla td:first-child {
  text-align: left;
  width: 38%;
}

.ur-tabla th:nth-child(2),
.ur-tabla td:nth-child(2),
.ur-tabla th:nth-child(3),
.ur-tabla td:nth-child(3),
.ur-tabla th:nth-child(4),
.ur-tabla td:nth-child(4),
.ur-tabla th:nth-child(5),
.ur-tabla td:nth-child(5) {
  width: 15.5%;
}

.ur-tabla td {
  border-top: 1px solid rgba(140,165,185,.15);
  color: white;
  padding: 11px 2px;
  text-align: center;
  font-size: 13px;
  font-weight: 900;
  white-space: nowrap;
  overflow: hidden;
}

.ur-tabla td:first-child {
  white-space: normal;
  overflow: visible;
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.ur-jugador-boton {
  display: block;
  width: 100%;
  min-width: 0;
  background: transparent;
  border: 0;
  color: ${COLORES.cian};
  font-family: inherit;
  font-size: 13px;
  line-height: 1.35;
  font-weight: 1000;
  padding: 3px 0;
  text-align: left;
  cursor: pointer;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.ur-sin-stats {
  color: ${COLORES.secundario};
  text-align: center;
  font-size: 13px;
  line-height: 1.7;
  padding: 25px 8px;
  font-weight: 900;
}

.ur-modal-fondo {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(0,0,0,.82);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.ur-modal {
  width: 100%;
  max-width: 410px;
  max-height: 85vh;
  overflow-y: auto;
  background: #0B1725;
  border: 1px solid ${COLORES.borde};
  border-radius: 16px;
  padding: 21px;
  box-shadow: 0 15px 55px rgba(0,0,0,.5);
}

.ur-modal-titulo {
  color: ${COLORES.cian};
  text-align: center;
  font-size: 21px;
  font-weight: 1000;
  overflow-wrap: anywhere;
  margin: 0 0 6px;
}

.ur-modal-equipo {
  text-align: center;
  color: ${COLORES.secundario};
  font-size: 13px;
  font-weight: 900;
  margin-bottom: 18px;
}

.ur-estadisticas-grid {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 10px;
}

.ur-estadistica {
  background: #102238;
  border: 1px solid #19374D;
  border-radius: 10px;
  padding: 14px 8px;
  text-align: center;
}

.ur-estadistica-valor {
  color: ${COLORES.cian};
  font-size: 23px;
  font-weight: 1000;
}

.ur-estadistica-label {
  color: ${COLORES.secundario};
  font-size: 12px;
  font-weight: 1000;
  margin-top: 5px;
}

.ur-modal-cerrar {
  width: 100%;
  margin-top: 18px;
  padding: 14px;
  background: #0A3145;
  border: 1px solid ${COLORES.cian};
  color: ${COLORES.cian};
  border-radius: 9px;
  font-size: 14px;
  font-weight: 1000;
  cursor: pointer;
}

.ur-modal-perfil {
  width: 100%;
  margin-top: 10px;
  padding: 13px;
  background: transparent;
  border: 1px solid ${COLORES.borde};
  color: white;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 1000;
  cursor: pointer;
}

@media (max-width: 380px) {
  .ur-contenedor {
    padding-top: 8px;
  }

  .ur-lista {
    gap: 8px;
  }

  .ur-partido {
    padding: 11px 9px 10px;
  }

  .ur-partido-jornada {
    margin-bottom: 8px;
  }

  .ur-escudo-posicion {
    width: 90px;
    height: 90px;
  }

  .ur-equipo-nombre {
    min-height: 14px;
  }

  .ur-victoria {
    font-size: 10px;
  }

  .ur-marcador {
    font-size: 26px;
  }

  .ur-etiqueta-resultado {
    margin-top: 3px;
  }

  .ur-pie-partido {
    margin-top: 9px;
    padding-top: 7px;
  }

  .ur-estado,
  .ur-detalle-link {
    font-size: 9px;
  }

  .ur-mapa-card {
    flex-basis: 94%;
    width: 94%;
    min-width: 0;
  }

  .ur-tabla {
    font-size: 12px;
  }

  .ur-tabla th {
    font-size: 9px;
    padding: 9px 1px;
  }

  .ur-tabla td {
    font-size: 12px;
    padding: 10px 1px;
  }

  .ur-jugador-boton {
    font-size: 12px;
  }
}

@media (min-width: 700px) {
  .ur-contenedor {
    max-width: 1000px;
    margin: 0 auto;
    padding: 18px 25px 30px;
  }

  .ur-lista {
    display: grid;
    grid-template-columns: repeat(2,minmax(0,1fr));
    gap: 12px;
  }

  .ur-escudo-posicion {
    width: 105px;
    height: 105px;
  }

  .ur-mapa-card {
    flex-basis: 460px;
    width: 460px;
    min-width: 0;
  }

  .ur-tabla th {
    font-size: 10px;
  }

  .ur-tabla td {
    font-size: 13px;
  }

  .ur-jugador-boton {
    font-size: 13px;
  }
}
`;

  /* =========================================
     VISTA DETALLE: CINCO MAPAS DESLIZABLES
  ========================================= */

  if (partidoSeleccionado) {
    return (
      <div className="ur-contenedor">
        <style>{estilos}</style>

        {detallesLoading ? (
          <div className="ur-cargando">
            CARGANDO ESTADÍSTICAS...
          </div>
        ) : detallesError ? (
          <div className="ur-error">
            {detallesError}
          </div>
        ) : detallesDelPartido.length === 0 ? (
          <div className="ur-sin-stats">
            NO SE ENCONTRARON ESTADÍSTICAS
            PARA ESTE ENCUENTRO.
          </div>
        ) : (
          <div className="ur-mapas-scroll">
            {MAPAS.map((mapa, indice) => {
              const detallesDelMapa =
                detallesDelPartido.filter(
                  (dato) => dato.partido === indice + 1
                );

              const ganador =
                detallesDelMapa.find(
                  (dato) => dato.ganadorMapa
                )?.ganadorMapa || "";

              return (
                <section
                  className="ur-mapa-card"
                  key={mapa.mapa}
                >
                  <div className="ur-mapa-encabezado">
                    <div className="ur-mapa-tipo">
                      {mapa.tipo}
                    </div>

                    <div className="ur-mapa-nombre">
                      {mapa.mapa}
                    </div>

                    <div className="ur-mapa-indicador">
                      MAPA {indice + 1} DE 5
                    </div>
                  </div>

                  {detallesDelMapa.length === 0 ? (
                    <div className="ur-sin-stats">
                      NO HAY ESTADÍSTICAS
                      REGISTRADAS PARA
                      ESTE MAPA.
                    </div>
                  ) : (
                    <>
                      {ganador && (
                        <div className="ur-ganador-mapa">
                          🏆 GANADOR: {ganador}
                        </div>
                      )}

                      {equiposDelMapa.map((equipo) => {
                        const jugadores =
                          detallesDelMapa.filter(
                            (dato) =>
                              claveEquipo(dato.equipo) ===
                              claveEquipo(equipo)
                          );

                        if (!jugadores.length) return null;

                        return (
                          <div
                            className="ur-equipo-tabla"
                            key={equipo}
                          >
                            <div className="ur-equipo-tabla-titulo">
                              {equipo}
                            </div>

                            <div className="ur-tabla-scroll">
                              <table className="ur-tabla">
                                <thead>
                                  <tr>
                                    <th>JUGADOR</th>
                                    <th>BAJAS</th>
                                    <th>MUERTES</th>
                                    <th>ASIST.</th>
                                    <th>K/D</th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {jugadores.map(
                                    (dato, jugadorIndice) => (
                                      <tr
                                        key={`${dato.jugador}-${jugadorIndice}`}
                                      >
                                        <td>
                                          <button
                                            className="ur-jugador-boton"
                                            onClick={() =>
                                              abrirJugador(dato.jugador)
                                            }
                                          >
                                            {dato.jugador}
                                          </button>
                                        </td>

                                        <td>{dato.bajas}</td>
                                        <td>{dato.muertes}</td>
                                        <td>{dato.asistencias}</td>

                                        <td>
                                          {Number.isFinite(dato.kd)
                                            ? dato.kd.toFixed(2)
                                            : formatoKD(
                                                dato.bajas,
                                                dato.muertes
                                              )}
                                        </td>
                                      </tr>
                                    )
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {jugadorSeleccionado && (
          <div
            className="ur-modal-fondo"
            onClick={cerrarJugador}
          >
            <div
              className="ur-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <h3 className="ur-modal-titulo">
                {jugadorSeleccionado}
              </h3>

              <div className="ur-modal-equipo">
                ESTADÍSTICAS GENERALES
              </div>

              {estadisticasJugador && (
                <div className="ur-estadisticas-grid">
                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {estadisticasJugador.bajas}
                    </div>
                    <div className="ur-estadistica-label">
                      BAJAS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {estadisticasJugador.muertes}
                    </div>
                    <div className="ur-estadistica-label">
                      MUERTES
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {estadisticasJugador.asistencias}
                    </div>
                    <div className="ur-estadistica-label">
                      ASISTENCIAS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {estadisticasJugador.kd}
                    </div>
                    <div className="ur-estadistica-label">
                      K/D GLOBAL
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {estadisticasJugador.mapasJugados}
                    </div>
                    <div className="ur-estadistica-label">
                      MAPAS JUGADOS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {estadisticasJugador.mapasGanados}
                    </div>
                    <div className="ur-estadistica-label">
                      MAPAS GANADOS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {estadisticasJugador.porcentaje}%
                    </div>
                    <div className="ur-estadistica-label">
                      VICTORIAS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div
                      className="ur-estadistica-valor"
                      style={{
                        fontSize: 15,
                        paddingTop: 4,
                      }}
                    >
                      {estadisticasJugador.equipoPrincipal}
                    </div>

                    <div className="ur-estadistica-label">
                      EQUIPO PRINCIPAL
                    </div>
                  </div>
                </div>
              )}

              <button
                className="ur-modal-cerrar"
                onClick={cerrarJugador}
              >
                CERRAR
              </button>

              {typeof openPlayerMenu === "function" && (
                <button
                  className="ur-modal-perfil"
                  onClick={() => {
                    const nombre = jugadorSeleccionado;

                    cerrarJugador();
                    volverResultados();
                    openPlayerMenu(nombre);
                  }}
                >
                  VER PERFIL DEL JUGADOR
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* =========================================
     VISTA PRINCIPAL: ENCUENTROS
  ========================================= */

  return (
    <div className="ur-contenedor">
      <style>{estilos}</style>

      {matchesLoading ? (
        <div className="ur-cargando">
          CARGANDO RESULTADOS...
        </div>
      ) : matchesError ? (
        <div className="ur-error">
          NO SE PUDIERON CARGAR LOS
          PARTIDOS.
        </div>
      ) : partidosPreparados.length === 0 ? (
        <div className="ur-vacio">
          NO HAY RESULTADOS DISPONIBLES.
        </div>
      ) : partidosVisibles.length === 0 ? (
        <div className="ur-vacio">
          NO HAY RESULTADOS FINALIZADOS
          EN ESTA JORNADA.
        </div>
      ) : (
        <div className="ur-lista">
          {partidosVisibles.map((partido) => {
            const ganaEquipo1 =
              partido._marcador1 > partido._marcador2;

            const ganaEquipo2 =
              partido._marcador2 > partido._marcador1;

            return (
              <button
                className="ur-partido"
                key={`${partido._jornada}-${partido._numeroPartido}-${partido._indiceOriginal}`}
                onClick={() => abrirDetalle(partido)}
              >
                <div className="ur-partido-jornada">
                  JORNADA {partido._jornada} · PARTIDO{" "}
                  {partido._numeroPartido}
                </div>

                <div className="ur-enfrentamiento">
                  <div className="ur-equipo">
                    {renderEquipoConPosicion(partido._equipo1, {
                      perdedor: ganaEquipo2,
                      activar: activarAnimacionesBatalla && (ganaEquipo1 || ganaEquipo2),
                    })}

                    <div className="ur-equipo-nombre">
                      {ganaEquipo1 && (
                        <div className="ur-victoria">
                          🏆 VICTORIA
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="ur-marcador">
                      <span>{partido._marcador1}</span>

                      <span className="ur-separador">
                        -
                      </span>

                      <span>{partido._marcador2}</span>
                    </div>

                    <div className="ur-etiqueta-resultado">
                      RESULTADO
                    </div>
                  </div>

                  <div className="ur-equipo">
                    {renderEquipoConPosicion(partido._equipo2, {
                      perdedor: ganaEquipo1,
                      activar: activarAnimacionesBatalla && (ganaEquipo1 || ganaEquipo2),
                    })}

                    <div className="ur-equipo-nombre">
                      {ganaEquipo2 && (
                        <div className="ur-victoria">
                          🏆 VICTORIA
                        </div>
                      )}
                    </div>
                  </div>

                  {activarAnimacionesBatalla && (ganaEquipo1 || ganaEquipo2) && (
                    <div
                      className={`ur-batalla-overlay ${
                        ganaEquipo1 ? "ur-batalla-izquierda" : "ur-batalla-derecha"
                      }`}
                      aria-hidden="true"
                    >
                      <img
                        src="/Caminando.gif"
                        alt=""
                        className="ur-mascota-batalla ur-mascota-caminando"
                      />
                      <img
                        src="/personaje_disparando.gif"
                        alt=""
                        className="ur-mascota-batalla ur-mascota-disparando"
                      />
                      <div className="ur-regreso-grupo">
                        <span className="ur-dialogo-regreso">
                          NO ESTUVO TAN DIFÍCIL
                        </span>
                        <img
                          src="/Caminando.gif"
                          alt=""
                          className="ur-mascota-regreso-img"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="ur-pie-partido">
                  <span className="ur-estado">
                    ● FINALIZADO
                  </span>

                  <span className="ur-detalle-link">
                    TOCA PARA VER EL DETALLE ›
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="ur-filtro">
        <div className="ur-filtro-superior">
          <span className="ur-filtro-titulo">
            FILTRAR JORNADA
          </span>

          <span className="ur-filtro-cantidad">
            15 JORNADAS
          </span>
        </div>

        <select
          className="ur-select"
          value={jornadaSeleccionada}
          onChange={(event) =>
            setJornadaSeleccionada(event.target.value)
          }
        >
          <option value="TODAS">
            TODAS LAS JORNADAS
          </option>

          {jornadasDisponibles.map((jornada) => (
            <option
              key={jornada}
              value={String(jornada)}
            >
              JORNADA {jornada}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
