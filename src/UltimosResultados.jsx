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
  rojo: "#FF304F",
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
          {
            sensitivity: "base",
          }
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

function calcularEstadisticasJugador(
  detalles,
  nombre
) {
  const jugadorNormalizado = normalizar(nombre);

  const registros = detalles.filter(
    (dato) =>
      normalizar(dato.jugador) ===
      jugadorNormalizado
  );

  const bajas = registros.reduce(
    (total, dato) =>
      total + dato.bajas,
    0
  );

  const muertes = registros.reduce(
    (total, dato) =>
      total + dato.muertes,
    0
  );

  const asistencias = registros.reduce(
    (total, dato) =>
      total + dato.asistencias,
    0
  );

  const mapasGanados = registros.filter(
    (dato) =>
      dato.ganadorMapa &&
      normalizar(dato.ganadorMapa) ===
        normalizar(dato.equipo)
  ).length;

  const equipos = {};

  registros.forEach((dato) => {
    if (dato.equipo) {
      equipos[dato.equipo] =
        (equipos[dato.equipo] || 0) + 1;
    }
  });

  const equipoPrincipal =
    Object.entries(equipos).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0] ||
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
        ? (
            (mapasGanados /
              mapasJugados) *
            100
          ).toFixed(1)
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
  const [detallesLoading, setDetallesLoading] =
    useState(true);
  const [detallesError, setDetallesError] =
    useState("");

  const [clasificacion, setClasificacion] =
    useState([]);
  const [clasificacionLoading, setClasificacionLoading] =
    useState(true);

  const [jornadaSeleccionada, setJornadaSeleccionada] =
    useState("TODAS");
  const [partidoSeleccionado, setPartidoSeleccionado] =
    useState(null);
  const [jugadorSeleccionado, setJugadorSeleccionado] =
    useState(null);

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
            error?.message ||
              "Error al cargar las estadísticas."
          );
        }
      } finally {
        if (activo) {
          setDetallesLoading(false);
        }
      }
    };

    cargarDetalles();

    const intervalo = setInterval(
      cargarDetalles,
      60000
    );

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

        const datos =
          convertirClasificacion(texto);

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

    const intervalo = setInterval(
      cargarClasificacion,
      60000
    );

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

    clasificacion.forEach(
      (equipo, indice) => {
        posiciones[
          claveEquipo(equipo.equipo)
        ] = indice + 1;
      }
    );

    return posiciones;
  }, [clasificacion]);

  const obtenerPosicionEquipo = (
    equipo
  ) => {
    return (
      posicionesEquipos[
        claveEquipo(equipo)
      ] || null
    );
  };

  const partidosPreparados = useMemo(() => {
    const contadores = {};

    return (
      Array.isArray(matches)
        ? matches
        : []
    ).map((partido, indice) => {
      const jornada =
        obtenerJornada(partido);

      const clave =
        Number.isFinite(jornada)
          ? jornada
          : 0;

      contadores[clave] =
        (contadores[clave] || 0) + 1;

      return {
        ...partido,
        _indiceOriginal: indice,
        _jornada: jornada,
        _numeroPartido:
          contadores[clave],
        _equipo1:
          obtenerEquipo1(partido),
        _equipo2:
          obtenerEquipo2(partido),
        _marcador1:
          obtenerMarcador1(partido),
        _marcador2:
          obtenerMarcador2(partido),
        _finalizado:
          partidoFinalizado(partido),
      };
    });
  }, [matches]);

  const partidosFinalizados = useMemo(
    () =>
      partidosPreparados.filter(
        (partido) =>
          partido._finalizado
      ),
    [partidosPreparados]
  );

  /* =========================================
  JORNADA MÁS RECIENTE
  ========================================= */

  const jornadaInicial = useMemo(() => {
    const jornadasConResultados = [
      ...new Set(
        partidosFinalizados
          .map(
            (partido) =>
              partido._jornada
          )
          .filter(Number.isFinite)
      ),
    ].sort((a, b) => b - a);

    return (
      jornadasConResultados[0] ??
      "TODAS"
    );
  }, [partidosFinalizados]);

  useEffect(() => {
    setJornadaSeleccionada(
      jornadaInicial
    );
  }, [jornadaInicial]);

  const partidosVisibles = useMemo(() => {
    return partidosFinalizados.filter(
      (partido) =>
        jornadaSeleccionada ===
          "TODAS" ||
        partido._jornada ===
          Number(jornadaSeleccionada)
    );
  }, [
    partidosFinalizados,
    jornadaSeleccionada,
  ]);

  const jornadasDisponibles = useMemo(
    () =>
      Array.from(
        { length: 15 },
        (_, i) => i + 1
      ),
    []
  );

  /* =========================================
  DETALLES DEL PARTIDO
  ========================================= */

  const detallesDelPartido = useMemo(() => {
    if (!partidoSeleccionado) {
      return [];
    }

    const equiposDelEncuentro = [
      normalizarEquipo(
        partidoSeleccionado._equipo1
      ),
      normalizarEquipo(
        partidoSeleccionado._equipo2
      ),
    ].filter(Boolean);

    return detalles.filter(
      (dato) => {
        const equipoDetalle =
          normalizarEquipo(
            dato.equipo
          );

        return (
          dato.jornada ===
            partidoSeleccionado._jornada &&
          equiposDelEncuentro.some(
            (equipo) =>
              claveEquipo(equipo) ===
              claveEquipo(
                equipoDetalle
              )
          )
        );
      }
    );
  }, [
    detalles,
    partidoSeleccionado,
  ]);

  const equiposDelMapa = useMemo(() => {
    if (!partidoSeleccionado) {
      return [];
    }

    return [
      partidoSeleccionado._equipo1,
      partidoSeleccionado._equipo2,
    ].filter(Boolean);
  }, [partidoSeleccionado]);

  const estadisticasJugador =
    useMemo(() => {
      if (!jugadorSeleccionado) {
        return null;
      }

      return calcularEstadisticasJugador(
        detalles,
        jugadorSeleccionado
      );
    }, [
      detalles,
      jugadorSeleccionado,
    ]);

  /* =========================================
  MVP DEL ENCUENTRO
  ========================================= */

  const mvpDelPartido = useMemo(() => {
    if (!detallesDelPartido.length) {
      return null;
    }

    const jugadores = {};

    detallesDelPartido.forEach(
      (dato) => {
        const clave =
          normalizar(dato.jugador);

        if (!clave) return;

        if (!jugadores[clave]) {
          jugadores[clave] = {
            jugador: dato.jugador,
            equipo: dato.equipo,
            bajas: 0,
            muertes: 0,
            asistencias: 0,
          };
        }

        jugadores[clave].bajas +=
          dato.bajas;

        jugadores[clave].muertes +=
          dato.muertes;

        jugadores[clave].asistencias +=
          dato.asistencias;
      }
    );

    const lista =
      Object.values(jugadores);

    if (!lista.length) {
      return null;
    }

    lista.sort(
      (a, b) =>
        b.bajas - a.bajas ||
        b.asistencias -
          a.asistencias ||
        a.muertes - b.muertes
    );

    const ganador =
      partidoSeleccionado?._marcador1 >
      partidoSeleccionado?._marcador2
        ? partidoSeleccionado._equipo1
        : partidoSeleccionado._equipo2;

    const delEquipoGanador =
      lista.filter(
        (jugador) =>
          claveEquipo(
            jugador.equipo
          ) ===
          claveEquipo(ganador)
      );

    return (
      delEquipoGanador[0] ||
      lista[0]
    );
  }, [
    detallesDelPartido,
    partidoSeleccionado,
  ]);

  const abrirDetalle = (partido) => {
    setPartidoSeleccionado(
      partido
    );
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
      return (
        getTeamShield?.(equipo) ||
        ""
      );
    } catch {
      return "";
    }
  };

  /* =========================================
  ESCUDO GRANDE
  ========================================= */

  const renderEscudoGrande = (
    equipo,
    claseExtra = ""
  ) => {
    const imagen =
      obtenerEscudo(equipo);

    const posicion =
      obtenerPosicionEquipo(equipo);

    return (
      <div
        className={`ur-detalle-escudo-wrap ${claseExtra}`}
      >
        <div className="ur-detalle-escudo">
          {imagen ? (
            <img
              src={imagen}
              alt={`Escudo ${equipo}`}
              className="ur-detalle-escudo-img"
              onError={(event) => {
                event.currentTarget.style.display =
                  "none";
              }}
            />
          ) : (
            <span className="ur-detalle-escudo-fallback">
              {limpiarTexto(equipo)
                .slice(0, 3)
                .toUpperCase()}
            </span>
          )}

          <TeamPosition
            position={posicion}
          />
        </div>
      </div>
    );
  };

  /* =========================================
  ESCUDOS DE LISTA
  ========================================= */

  const renderEquipoConPosicion = (
    equipo
  ) => {
    const imagen =
      obtenerEscudo(equipo);

    const posicion =
      obtenerPosicionEquipo(equipo);

    return (
      <div className="ur-equipo-visual">
        <div className="ur-escudo-posicion">
          {imagen ? (
            <img
              src={imagen}
              alt={`Escudo ${equipo}`}
              className="ur-escudo-imagen"
              onError={(event) => {
                event.currentTarget.style.display =
                  "none";
              }}
            />
          ) : (
            <span className="ur-escudo-fallback">
              {limpiarTexto(equipo)
                .slice(0, 2)
                .toUpperCase()}
            </span>
          )}

          <TeamPosition
            position={posicion}
          />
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

/* =========================================
   LISTA PRINCIPAL
========================================= */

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
  gap: 7px;
}

.ur-partido {
  width: 100%;
  text-align: left;
  border: 1px solid #17364B;
  border-radius: 13px;
  padding: 9px 10px 8px;
  background: linear-gradient(
    145deg,
    #102238,
    #0A1523
  );
  color: white;
  cursor: pointer;
  transition:
    border-color .2s,
    transform .2s;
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
  margin-bottom: 5px;
  line-height: 1;
}

.ur-enfrentamiento {
  display: grid;
  grid-template-columns:
    minmax(0,1fr)
    auto
    minmax(0,1fr);
  align-items: center;
  gap: 4px;
}

.ur-equipo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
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
  width: 72px;
  height: 72px;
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
  font-size: 20px;
  font-weight: 1000;
  text-align: center;
}

.ur-equipo-nombre {
  min-height: 15px;
  font-size: 11px;
  line-height: 1;
  font-weight: 1000;
  text-align: center;
  overflow-wrap: anywhere;
  max-width: 100%;
}

.ur-victoria {
  color: ${COLORES.dorado};
  font-size: 11px;
  line-height: 1;
  font-weight: 1000;
  margin-top: 0;
  white-space: nowrap;
  text-align: center;
}

.ur-marcador {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: white;
  font-size: 28px;
  line-height: 1;
  font-weight: 1000;
  white-space: nowrap;
}

.ur-separador {
  color: ${COLORES.secundario};
  font-size: 19px;
}

.ur-etiqueta-resultado {
  text-align: center;
  color: ${COLORES.secundario};
  font-size: 9px;
  line-height: 1;
  font-weight: 1000;
  letter-spacing: 1.2px;
  margin-top: 3px;
}

.ur-pie-partido {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  border-top: 1px solid
    rgba(140,165,185,.18);
  margin-top: 6px;
  padding-top: 6px;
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

/* =========================================
   NUEVA VISTA VERTICAL DE DETALLE
========================================= */

.ur-detalle-pantalla {
  position: relative;
  width: 100%;
  min-height: calc(100vh - 10px);
  overflow: hidden;
  padding: 7px 8px 28px;
  background:
    radial-gradient(
      ellipse at 50% 5%,
      rgba(0,217,255,.18),
      transparent 38%
    ),
    radial-gradient(
      ellipse at 10% 52%,
      rgba(0,100,255,.10),
      transparent 35%
    ),
    radial-gradient(
      ellipse at 90% 72%,
      rgba(255,20,60,.09),
      transparent 35%
    ),
    #03070D;
}

.ur-detalle-pantalla::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(
      115deg,
      transparent 0%,
      rgba(0,217,255,.045) 42%,
      transparent 43%
    ),
    linear-gradient(
      295deg,
      transparent 0%,
      rgba(255,40,70,.035) 52%,
      transparent 53%
    );
}

.ur-detalle-contenido {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
}

.ur-detalle-barra-superior {
  display: grid;
  grid-template-columns: 48px minmax(0,1fr) 48px;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.ur-detalle-icono {
  width: 43px;
  height: 43px;
  border: 1px solid ${COLORES.cian};
  border-radius: 11px;
  background:
    linear-gradient(
      145deg,
      rgba(0,217,255,.18),
      rgba(0,20,40,.75)
    );
  color: white;
  font-size: 26px;
  font-weight: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 0 12px rgba(0,217,255,.25),
    inset 0 0 12px rgba(0,217,255,.08);
  cursor: pointer;
}

.ur-detalle-logo {
  text-align: center;
  color: ${COLORES.cian};
  font-size: 25px;
  line-height: .95;
  font-weight: 1000;
  letter-spacing: 1.2px;
  text-shadow:
    0 0 10px rgba(0,217,255,.75),
    0 0 25px rgba(0,217,255,.25);
}

.ur-detalle-logo-sub {
  display: block;
  color: white;
  font-size: 9px;
  letter-spacing: 2px;
  margin-top: 4px;
  opacity: .9;
}

.ur-detalle-titulo {
  position: relative;
  text-align: center;
  color: white;
  font-size: 17px;
  font-weight: 1000;
  letter-spacing: 1.2px;
  padding: 9px 12px;
  margin-bottom: 10px;
  border-top: 1px solid ${COLORES.cian};
  border-bottom: 1px solid ${COLORES.cian};
  background:
    linear-gradient(
      90deg,
      transparent,
      rgba(0,217,255,.10),
      transparent
    );
  text-shadow:
    0 0 8px rgba(255,255,255,.25);
}

.ur-detalle-titulo::before,
.ur-detalle-titulo::after {
  content: "";
  position: absolute;
  top: -1px;
  width: 35px;
  height: 2px;
  background: ${COLORES.cian};
  box-shadow: 0 0 9px ${COLORES.cian};
}

.ur-detalle-titulo::before {
  left: 0;
}

.ur-detalle-titulo::after {
  right: 0;
}

/* =========================================
   GANADOR / PERDEDOR
========================================= */

.ur-detalle-enfrentamiento {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0,1fr) 92px minmax(0,1fr);
  align-items: center;
  gap: 4px;
  min-height: 245px;
  padding: 10px 2px 0;
}

.ur-detalle-equipo {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.ur-detalle-equipo.ganador {
  animation: urGanadorEntrada .65s ease both;
}

.ur-detalle-equipo.perdedor {
  animation: urPerdedorEntrada .7s ease both;
}

@keyframes urGanadorEntrada {
  from {
    opacity: 0;
    transform: translateX(-18px) scale(.94);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

@keyframes urPerdedorEntrada {
  from {
    opacity: 0;
    transform: translateX(18px) scale(.94);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

.ur-detalle-etiqueta-ganador,
.ur-detalle-etiqueta-perdedor {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 27px;
  padding: 4px 12px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 1000;
  letter-spacing: 1px;
  margin-bottom: 6px;
}

.ur-detalle-etiqueta-ganador {
  color: #171000;
  background: ${COLORES.dorado};
  box-shadow:
    0 0 14px rgba(255,205,50,.42);
  transform: skew(-7deg);
}

.ur-detalle-etiqueta-perdedor {
  color: white;
  background: linear-gradient(
    90deg,
    #7D1024,
    #E12745
  );
  box-shadow:
    0 0 14px rgba(255,40,70,.25);
  transform: skew(-7deg);
}

.ur-detalle-escudo-wrap {
  position: relative;
  width: 118px;
  height: 118px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ur-detalle-escudo {
  position: relative;
  width: 105px;
  height: 105px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ur-detalle-equipo.ganador
.ur-detalle-escudo {
  filter:
    drop-shadow(
      0 0 8px
      rgba(0,217,255,.55)
    );
}

.ur-detalle-equipo.perdedor
.ur-detalle-escudo {
  filter:
    grayscale(.45)
    brightness(.72)
    drop-shadow(
      0 0 6px
      rgba(255,40,70,.25)
    );
}

.ur-detalle-escudo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ur-detalle-escudo-fallback {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
  font-size: 24px;
  font-weight: 1000;
  background:
    radial-gradient(
      circle,
      #173A55,
      #07111D 70%
    );
  border: 2px solid ${COLORES.cian};
}

.ur-detalle-equipo.perdedor
.ur-detalle-escudo-fallback {
  border-color: ${COLORES.rojo};
}

.ur-detalle-nombre-equipo {
  max-width: 100%;
  color: white;
  font-size: 17px;
  line-height: 1;
  font-weight: 1000;
  letter-spacing: .5px;
  overflow-wrap: anywhere;
  text-shadow:
    0 0 8px rgba(255,255,255,.16);
}

.ur-detalle-equipo.ganador
.ur-detalle-nombre-equipo {
  color: ${COLORES.cian};
}

.ur-detalle-burla {
  position: absolute;
  left: 50%;
  top: 0;
  z-index: 8;
  width: 145px;
  transform:
    translateX(-50%)
    rotate(-2deg);
  padding: 10px 9px;
  color: white;
  text-align: center;
  font-size: 12px;
  line-height: 1.15;
  font-weight: 1000;
  background:
    linear-gradient(
      145deg,
      #10283C,
      #06111D
    );
  border: 2px solid ${COLORES.cian};
  border-radius: 9px;
  box-shadow:
    0 0 14px rgba(0,217,255,.28),
    inset 0 0 12px rgba(0,217,255,.07);
  animation:
    urBurlaEntrada .8s
    cubic-bezier(.2,1.4,.4,1)
    both;
}

.ur-detalle-burla::after {
  content: "";
  position: absolute;
  bottom: -8px;
  left: 24px;
  width: 15px;
  height: 15px;
  background: #06111D;
  border-right: 2px solid ${COLORES.cian};
  border-bottom: 2px solid ${COLORES.cian};
  transform: rotate(45deg);
}

@keyframes urBurlaEntrada {
  0% {
    opacity: 0;
    transform:
      translateX(-50%)
      scale(.55)
      rotate(-8deg);
  }
  70% {
    opacity: 1;
    transform:
      translateX(-50%)
      scale(1.08)
      rotate(1deg);
  }
  100% {
    opacity: 1;
    transform:
      translateX(-50%)
      scale(1)
      rotate(-2deg);
  }
}

.ur-detalle-burla-pequena {
  display: block;
  color: ${COLORES.cian};
  font-size: 15px;
  margin-top: 5px;
}

.ur-detalle-derrota-icono {
  font-size: 26px;
  line-height: 1;
  margin-top: 5px;
  opacity: .75;
}

/* =========================================
   MARCADOR CENTRAL
========================================= */

.ur-detalle-marcador-wrap {
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.ur-detalle-marcador-titulo {
  color: ${COLORES.secundario};
  font-size: 8px;
  font-weight: 1000;
  letter-spacing: 1.2px;
  margin-bottom: 3px;
}

.ur-detalle-marcador {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: white;
  font-size: 41px;
  line-height: .9;
  font-weight: 1000;
  letter-spacing: -2px;
  text-shadow:
    0 0 10px rgba(255,255,255,.18);
}

.ur-detalle-marcador
.ur-score-ganador {
  color: ${COLORES.cian};
  text-shadow:
    0 0 13px rgba(0,217,255,.72);
}

.ur-detalle-marcador
.ur-score-perdedor {
  color: #FF4059;
  text-shadow:
    0 0 13px rgba(255,40,70,.45);
}

.ur-detalle-marcador-separador {
  color: white;
  font-size: 27px;
  opacity: .85;
  letter-spacing: 0;
}

.ur-detalle-final {
  margin-top: 8px;
  color: ${COLORES.verde};
  font-size: 8px;
  font-weight: 1000;
  letter-spacing: 1px;
}

/* =========================================
   BARRA BO5
========================================= */

.ur-detalle-seccion-titulo {
  position: relative;
  margin: 12px 0 8px;
  padding: 9px 10px;
  text-align: center;
  color: white;
  font-size: 13px;
  font-weight: 1000;
  letter-spacing: 1px;
  border-top: 1px solid ${COLORES.cian};
  border-bottom: 1px solid ${COLORES.cian};
  background:
    linear-gradient(
      90deg,
      transparent,
      rgba(0,217,255,.08),
      transparent
    );
}

.ur-detalle-mapas {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ur-detalle-mapa-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #17425B;
  border-radius: 11px;
  padding: 10px;
  background:
    linear-gradient(
      145deg,
      rgba(15,36,55,.96),
      rgba(5,14,24,.98)
    );
  box-shadow:
    inset 0 0 18px
    rgba(0,217,255,.025);
}

.ur-detalle-mapa-card.ganado {
  border-color: rgba(0,217,255,.65);
  box-shadow:
    0 0 12px
    rgba(0,217,255,.08),
    inset 0 0 18px
    rgba(0,217,255,.05);
}

.ur-detalle-mapa-card.perdido {
  border-color: rgba(255,48,79,.48);
}

.ur-detalle-mapa-card.no-jugado {
  opacity: .6;
}

.ur-detalle-mapa-top {
  display: grid;
  grid-template-columns: 45px minmax(0,1fr) auto;
  align-items: center;
  gap: 8px;
}

.ur-detalle-mapa-numero {
  width: 42px;
  height: 42px;
  border-radius: 9px;
  border: 1px solid ${COLORES.cian};
  color: ${COLORES.cian};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 1000;
  background: rgba(0,217,255,.05);
}

.ur-detalle-mapa-numero span {
  color: white;
  font-size: 7px;
  margin-top: 2px;
}

.ur-detalle-mapa-nombre {
  min-width: 0;
}

.ur-detalle-mapa-tipo {
  color: ${COLORES.cian};
  font-size: 8px;
  font-weight: 1000;
  letter-spacing: .8px;
}

.ur-detalle-mapa-texto {
  color: white;
  font-size: 14px;
  line-height: 1;
  font-weight: 1000;
  margin-top: 3px;
  overflow-wrap: anywhere;
}

.ur-detalle-mapa-resultado {
  text-align: right;
}

.ur-detalle-mapa-score {
  color: white;
  font-size: 21px;
  font-weight: 1000;
  line-height: 1;
}

.ur-detalle-mapa-card.ganado
.ur-detalle-mapa-score {
  color: ${COLORES.cian};
}

.ur-detalle-mapa-card.perdido
.ur-detalle-mapa-score {
  color: #FF4059;
}

.ur-detalle-mapa-estado {
  color: ${COLORES.secundario};
  font-size: 7px;
  font-weight: 1000;
  margin-top: 4px;
}

.ur-detalle-mapa-ganador {
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px solid
    rgba(140,165,185,.15);
  color: ${COLORES.verde};
  font-size: 8px;
  font-weight: 1000;
  letter-spacing: .5px;
  overflow-wrap: anywhere;
}

/* =========================================
   MVP
========================================= */

.ur-detalle-mvp {
  position: relative;
  margin-top: 10px;
  padding: 12px 10px;
  border: 1px solid #806B18;
  border-radius: 12px;
  background:
    radial-gradient(
      ellipse at 15% 50%,
      rgba(255,205,50,.13),
      transparent 35%
    ),
    linear-gradient(
      145deg,
      #171A16,
      #0A1115
    );
  box-shadow:
    0 0 15px rgba(255,205,50,.08),
    inset 0 0 18px rgba(255,205,50,.035);
}

.ur-detalle-mvp-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 39px;
  height: 39px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4A3200;
  background:
    linear-gradient(
      145deg,
      #FFF0A0,
      #D99D17
    );
  font-size: 17px;
  box-shadow:
    0 0 10px
    rgba(255,205,50,.28);
}

.ur-detalle-mvp-contenido {
  padding-left: 53px;
}

.ur-detalle-mvp-titulo {
  color: ${COLORES.dorado};
  font-size: 8px;
  font-weight: 1000;
  letter-spacing: 1.2px;
}

.ur-detalle-mvp-jugador {
  color: white;
  font-size: 18px;
  font-weight: 1000;
  line-height: 1.05;
  margin-top: 3px;
  overflow-wrap: anywhere;
}

.ur-detalle-mvp-equipo {
  color: ${COLORES.cian};
  font-size: 8px;
  font-weight: 1000;
  margin-top: 3px;
}

.ur-detalle-mvp-stats {
  display: grid;
  grid-template-columns:
    repeat(3,minmax(0,1fr));
  gap: 5px;
  margin-top: 10px;
}

.ur-detalle-mvp-stat {
  text-align: center;
  padding-top: 7px;
  border-top: 1px solid
    rgba(255,205,50,.18);
}

.ur-detalle-mvp-stat-valor {
  color: white;
  font-size: 16px;
  font-weight: 1000;
}

.ur-detalle-mvp-stat-label {
  color: ${COLORES.secundario};
  font-size: 7px;
  font-weight: 1000;
  margin-top: 2px;
}

/* =========================================
   BOTÓN VOLVER
========================================= */

.ur-detalle-volver {
  width: 100%;
  margin-top: 12px;
  padding: 13px 14px;
  border: 1px solid ${COLORES.cian};
  border-radius: 10px;
  background:
    linear-gradient(
      145deg,
      rgba(0,217,255,.15),
      rgba(4,22,35,.9)
    );
  color: white;
  font-family: inherit;
  font-size: 12px;
  font-weight: 1000;
  letter-spacing: .7px;
  cursor: pointer;
  box-shadow:
    0 0 12px rgba(0,217,255,.12);
}

.ur-detalle-volver:active {
  transform: scale(.985);
}

/* =========================================
   MAPAS ANTIGUOS / MODAL JUGADOR
========================================= */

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
  scrollbar-color:
    ${COLORES.cian}
    #102238;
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
  border-top: 1px solid
    rgba(140,165,185,.15);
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
  grid-template-columns:
    repeat(2,minmax(0,1fr));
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

/* =========================================
   RESPONSIVE
========================================= */

@media (max-width: 380px) {
  .ur-contenedor {
    padding-top: 8px;
  }

  .ur-lista {
    gap: 6px;
  }

  .ur-partido {
    padding: 8px 9px 7px;
  }

  .ur-partido-jornada {
    margin-bottom: 4px;
  }

  .ur-escudo-posicion {
    width: 66px;
    height: 66px;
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
    margin-top: 5px;
    padding-top: 5px;
  }

  .ur-estado,
  .ur-detalle-link {
    font-size: 9px;
  }

  .ur-detalle-enfrentamiento {
    grid-template-columns:
      minmax(0,1fr)
      82px
      minmax(0,1fr);
  }

  .ur-detalle-escudo-wrap {
    width: 92px;
    height: 92px;
  }

  .ur-detalle-escudo {
    width: 84px;
    height: 84px;
  }

  .ur-detalle-marcador {
    font-size: 34px;
  }

  .ur-detalle-burla {
    width: 128px;
    font-size: 10px;
  }

  .ur-detalle-nombre-equipo {
    font-size: 14px;
  }

  .ur-detalle-mvp-jugador {
    font-size: 16px;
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
    grid-template-columns:
      repeat(2,minmax(0,1fr));
    gap: 12px;
  }

  .ur-escudo-posicion {
    width: 105px;
    height: 105px;
  }

  .ur-detalle-pantalla {
    padding-left: 18px;
    padding-right: 18px;
  }

  .ur-detalle-contenido {
    max-width: 560px;
  }

  .ur-detalle-enfrentamiento {
    min-height: 290px;
  }

  .ur-detalle-escudo-wrap {
    width: 145px;
    height: 145px;
  }

  .ur-detalle-escudo {
    width: 130px;
    height: 130px;
  }

  .ur-detalle-marcador {
    font-size: 48px;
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
     VISTA DETALLE NUEVA
  ========================================= */

  if (partidoSeleccionado) {
    const ganaEquipo1 =
      partidoSeleccionado._marcador1 >
      partidoSeleccionado._marcador2;

    const ganador =
      ganaEquipo1
        ? partidoSeleccionado._equipo1
        : partidoSeleccionado._equipo2;

    const perdedor =
      ganaEquipo1
        ? partidoSeleccionado._equipo2
        : partidoSeleccionado._equipo1;

    const marcadorGanador =
      ganaEquipo1
        ? partidoSeleccionado._marcador1
        : partidoSeleccionado._marcador2;

    const marcadorPerdedor =
      ganaEquipo1
        ? partidoSeleccionado._marcador2
        : partidoSeleccionado._marcador1;

    let fraseBurla = "GG EZ 😎";

    if (
      marcadorGanador === 3 &&
      marcadorPerdedor === 0
    ) {
      fraseBurla = "¿ESO ERA TODO? 💀";
    } else if (
      marcadorGanador === 3 &&
      marcadorPerdedor === 1
    ) {
      fraseBurla = "GG EZ 😎";
    } else if (
      marcadorGanador === 3 &&
      marcadorPerdedor === 2
    ) {
      fraseBurla = "CASI... PERO NO 😏";
    }

    return (
      <div className="ur-detalle-pantalla">
        <style>{estilos}</style>

        <div className="ur-detalle-contenido">

          {/* =====================================
              CABECERA
          ===================================== */}

          <div className="ur-detalle-barra-superior">
            <button
              className="ur-detalle-icono"
              onClick={volverResultados}
              aria-label="Volver"
            >
              ‹
            </button>

            <div className="ur-detalle-logo">
              LIGA ◆ 4VS4
              <span className="ur-detalle-logo-sub">
                CALL OF DUTY MOBILE
              </span>
            </div>

            <button
              className="ur-detalle-icono"
              onClick={() => {
                if (
                  navigator.share
                ) {
                  navigator.share({
                    title:
                      "Resultado LIGA 4VS4",
                    text:
                      `${ganador} ganó ${marcadorGanador}-${marcadorPerdedor} a ${perdedor}.`,
                  }).catch(() => {});
                }
              }}
              aria-label="Compartir"
            >
              ↗
            </button>
          </div>

          <div className="ur-detalle-titulo">
            RESULTADOS / DETALLES
          </div>

          {/* =====================================
              ENFRENTAMIENTO
          ===================================== */}

          <div className="ur-detalle-enfrentamiento">

            <div className="ur-detalle-equipo ganador">

              <div className="ur-detalle-etiqueta-ganador">
                🏆 GANADOR
              </div>

              {renderEscudoGrande(
                ganador
              )}

              <div className="ur-detalle-nombre-equipo">
                {ganador}
              </div>
            </div>

            <div className="ur-detalle-marcador-wrap">

              <div className="ur-detalle-marcador-titulo">
                RESULTADO FINAL
              </div>

              <div className="ur-detalle-marcador">
                <span className="ur-score-ganador">
                  {marcadorGanador}
                </span>

                <span className="ur-detalle-marcador-separador">
                  -
                </span>

                <span className="ur-score-perdedor">
                  {marcadorPerdedor}
                </span>
              </div>

              <div className="ur-detalle-final">
                FINALIZADO
              </div>
            </div>

            <div className="ur-detalle-equipo perdedor">

              <div className="ur-detalle-etiqueta-perdedor">
                DERROTADO
              </div>

              {renderEscudoGrande(
                perdedor
              )}

              <div className="ur-detalle-nombre-equipo">
                {perdedor}
              </div>

              <div className="ur-detalle-derrota-icono">
                😤
              </div>
            </div>

            <div className="ur-detalle-burla">
              {fraseBurla}
              <span className="ur-detalle-burla-pequena">
                {ganador}
              </span>
            </div>
          </div>

          {/* =====================================
              MAPAS BO5
          ===================================== */}

          <div className="ur-detalle-seccion-titulo">
            DETALLE DE MAPAS · BO5
          </div>

          <div className="ur-detalle-mapas">

            {MAPAS.map(
              (mapa, indice) => {
                const detallesDelMapa =
                  detallesDelPartido.filter(
                    (dato) =>
                      dato.partido ===
                      indice + 1
                  );

                const ganadorMapa =
                  detallesDelMapa.find(
                    (dato) =>
                      dato.ganadorMapa
                  )?.ganadorMapa || "";

                const ganadorNormalizado =
                  claveEquipo(
                    ganadorMapa
                  );

                const equipoGanadorNormalizado =
                  claveEquipo(
                    ganador
                  );

                const mapaGanado =
                  ganadorMapa &&
                  ganadorNormalizado ===
                    equipoGanadorNormalizado;

                const mapaPerdido =
                  ganadorMapa &&
                  !mapaGanado;

                let claseMapa =
                  "";

                if (mapaGanado) {
                  claseMapa = "ganado";
                } else if (
                  mapaPerdido
                ) {
                  claseMapa = "perdido";
                } else if (
                  detallesDelMapa.length ===
                  0
                ) {
                  claseMapa = "no-jugado";
                }

                return (
                  <div
                    className={`ur-detalle-mapa-card ${claseMapa}`}
                    key={mapa.mapa}
                  >
                    <div className="ur-detalle-mapa-top">

                      <div className="ur-detalle-mapa-numero">
                        M{indice + 1}
                        <span>
                          BO5
                        </span>
                      </div>

                      <div className="ur-detalle-mapa-nombre">
                        <div className="ur-detalle-mapa-tipo">
                          {mapa.tipo}
                        </div>

                        <div className="ur-detalle-mapa-texto">
                          {mapa.mapa}
                        </div>
                      </div>

                      <div className="ur-detalle-mapa-resultado">

                        {detallesDelMapa.length >
                        0 ? (
                          <>
                            <div className="ur-detalle-mapa-score">
                              {ganadorMapa
                                ? "✓"
                                : "•"}
                            </div>

                            <div className="ur-detalle-mapa-estado">
                              {mapaGanado
                                ? "GANADO"
                                : mapaPerdido
                                ? "PERDIDO"
                                : "JUGADO"}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="ur-detalle-mapa-score">
                              🔒
                            </div>

                            <div className="ur-detalle-mapa-estado">
                              NO JUGADO
                            </div>
                          </>
                        )}

                      </div>
                    </div>

                    {ganadorMapa && (
                      <div className="ur-detalle-mapa-ganador">
                        🏆 GANADOR DEL MAPA:{" "}
                        {ganadorMapa}
                      </div>
                    )}

                    {detallesDelMapa.length >
                      0 && (
                      <div
                        style={{
                          marginTop: 9,
                          display: "flex",
                          justifyContent:
                            "center",
                        }}
                      >
                        <button
                          style={{
                            border: "1px solid #17425B",
                            background:
                              "rgba(0,217,255,.05)",
                            color:
                              COLORES.cian,
                            borderRadius: 7,
                            padding:
                              "6px 10px",
                            fontFamily:
                              "inherit",
                            fontSize: 8,
                            fontWeight: 1000,
                            letterSpacing:
                              ".5px",
                            cursor:
                              "pointer",
                          }}
                          onClick={() => {
                            const primerJugador =
                              detallesDelMapa[0]
                                ?.jugador;

                            if (
                              primerJugador
                            ) {
                              abrirJugador(
                                primerJugador
                              );
                            }
                          }}
                        >
                          VER ESTADÍSTICAS
                        </button>
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>

          {/* =====================================
              MVP
          ===================================== */}

          {mvpDelPartido && (
            <div className="ur-detalle-mvp">

              <div className="ur-detalle-mvp-badge">
                👑
              </div>

              <div className="ur-detalle-mvp-contenido">

                <div className="ur-detalle-mvp-titulo">
                  JUGADOR DESTACADO · MVP
                </div>

                <div className="ur-detalle-mvp-jugador">
                  {mvpDelPartido.jugador}
                </div>

                <div className="ur-detalle-mvp-equipo">
                  {mvpDelPartido.equipo}
                </div>

                <div className="ur-detalle-mvp-stats">

                  <div className="ur-detalle-mvp-stat">
                    <div className="ur-detalle-mvp-stat-valor">
                      {mvpDelPartido.bajas}
                    </div>

                    <div className="ur-detalle-mvp-stat-label">
                      BAJAS
                    </div>
                  </div>

                  <div className="ur-detalle-mvp-stat">
                    <div className="ur-detalle-mvp-stat-valor">
                      {mvpDelPartido.muertes}
                    </div>

                    <div className="ur-detalle-mvp-stat-label">
                      MUERTES
                    </div>
                  </div>

                  <div className="ur-detalle-mvp-stat">
                    <div className="ur-detalle-mvp-stat-valor">
                      {mvpDelPartido.asistencias}
                    </div>

                    <div className="ur-detalle-mvp-stat-label">
                      ASIST.
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* =====================================
              VOLVER
          ===================================== */}

          <button
            className="ur-detalle-volver"
            onClick={volverResultados}
          >
            ‹ &nbsp; VOLVER A RESULTADOS
          </button>

        </div>

        {/* =====================================
            MODAL DEL JUGADOR
        ===================================== */}

        {jugadorSeleccionado && (
          <div
            className="ur-modal-fondo"
            onClick={cerrarJugador}
          >
            <div
              className="ur-modal"
              onClick={(event) =>
                event.stopPropagation()
              }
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
                      {
                        estadisticasJugador.bajas
                      }
                    </div>

                    <div className="ur-estadistica-label">
                      BAJAS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {
                        estadisticasJugador.muertes
                      }
                    </div>

                    <div className="ur-estadistica-label">
                      MUERTES
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {
                        estadisticasJugador.asistencias
                      }
                    </div>

                    <div className="ur-estadistica-label">
                      ASISTENCIAS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {
                        estadisticasJugador.kd
                      }
                    </div>

                    <div className="ur-estadistica-label">
                      K/D GLOBAL
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {
                        estadisticasJugador.mapasJugados
                      }
                    </div>

                    <div className="ur-estadistica-label">
                      MAPAS JUGADOS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {
                        estadisticasJugador.mapasGanados
                      }
                    </div>

                    <div className="ur-estadistica-label">
                      MAPAS GANADOS
                    </div>
                  </div>

                  <div className="ur-estadistica">
                    <div className="ur-estadistica-valor">
                      {
                        estadisticasJugador.porcentaje
                      }%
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
                      {
                        estadisticasJugador.equipoPrincipal
                      }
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

              {typeof openPlayerMenu ===
                "function" && (
                <button
                  className="ur-modal-perfil"
                  onClick={() => {
                    const nombre =
                      jugadorSeleccionado;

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
     VISTA PRINCIPAL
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
      ) : partidosPreparados.length ===
        0 ? (
        <div className="ur-vacio">
          NO HAY RESULTADOS DISPONIBLES.
        </div>
      ) : partidosVisibles.length ===
        0 ? (
        <div className="ur-vacio">
          NO HAY RESULTADOS FINALIZADOS
          EN ESTA JORNADA.
        </div>
      ) : (
        <div className="ur-lista">

          {partidosVisibles.map(
            (partido) => {
              const ganaEquipo1 =
                partido._marcador1 >
                partido._marcador2;

              const ganaEquipo2 =
                partido._marcador2 >
                partido._marcador1;

              return (
                <button
                  className="ur-partido"
                  key={`${partido._jornada}-${partido._numeroPartido}-${partido._indiceOriginal}`}
                  onClick={() =>
                    abrirDetalle(
                      partido
                    )
                  }
                >
                  <div className="ur-partido-jornada">
                    JORNADA{" "}
                    {partido._jornada} ·
                    PARTIDO{" "}
                    {
                      partido._numeroPartido
                    }
                  </div>

                  <div className="ur-enfrentamiento">

                    <div className="ur-equipo">
                      {renderEquipoConPosicion(
                        partido._equipo1
                      )}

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
                        <span>
                          {
                            partido._marcador1
                          }
                        </span>

                        <span className="ur-separador">
                          -
                        </span>

                        <span>
                          {
                            partido._marcador2
                          }
                        </span>
                      </div>

                      <div className="ur-etiqueta-resultado">
                        RESULTADO
                      </div>
                    </div>

                    <div className="ur-equipo">
                      {renderEquipoConPosicion(
                        partido._equipo2
                      )}

                      <div className="ur-equipo-nombre">
                        {ganaEquipo2 && (
                          <div className="ur-victoria">
                            🏆 VICTORIA
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                  <div className="ur-pie-partido">
                    <span className="ur-estado">
                      ● FINALIZADO
                    </span>

                    <span className="ur-detalle-link">
                      TOCA PARA VER EL
                      DETALLE ›
                    </span>
                  </div>
                </button>
              );
            }
          )}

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
          value={
            jornadaSeleccionada
          }
          onChange={(event) =>
            setJornadaSeleccionada(
              event.target.value
            )
          }
        >
          <option value="TODAS">
            TODAS LAS JORNADAS
          </option>

          {jornadasDisponibles.map(
            (jornada) => (
              <option
                key={jornada}
                value={String(
                  jornada
                )}
              >
                JORNADA {jornada}
              </option>
            )
          )}
        </select>

      </div>
    </div>
  );
}
