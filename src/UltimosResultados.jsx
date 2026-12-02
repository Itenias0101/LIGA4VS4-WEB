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
        top: "-4px",
        right: "-4px",
        zIndex: 5,
        width: "27px",
        height: "27px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        fontSize: "13px",
        fontWeight: 1000,
        fontFamily: "Arial, sans-serif",
        background: medal
          ? medal.background
          : "linear-gradient(145deg, #263b50, #071522)",
        color: medal ? medal.color : "#ffffff",
        border: medal
          ? medal.border
          : "2px solid #00d9ff",
        boxShadow: medal
          ? medal.shadow
          : "0 0 10px rgba(0, 217, 255, 0.55)",
      }}
    >
      {position}
    </span>
  );
}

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
  return normalizar(normalizarEquipo(valor)).replace(
    /[\s_-]/g,
    ""
  );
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

    if (
      caracter === '"' &&
      dentroComillas &&
      siguiente === '"'
    ) {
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

      if (
        fila.some(
          (celda) => limpiarTexto(celda) !== ""
        )
      ) {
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

    if (
      fila.some(
        (celda) => limpiarTexto(celda) !== ""
      )
    ) {
      filas.push(fila);
    }
  }

  return filas;
}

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
        throw new Error(
          "Google Sheets devolvió un archivo vacío."
        );
      }

      return texto;
    } catch (error) {
      ultimoError = error;
    }
  }

  throw (
    ultimoError ||
    new Error(mensajeError)
  );
}

function convertirDetalles(texto) {
  const filas = leerCSV(texto);
  if (!filas.length) return [];

  const primeraFila = filas[0].map(normalizar);

  const tieneEncabezado =
    primeraFila.includes("jornada") ||
    primeraFila.includes("jugador") ||
    primeraFila.includes("ganadormapa");

  const datos = tieneEncabezado
    ? filas.slice(1)
    : filas;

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
    )[0]?.[0] || "Sin equipo";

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
            (mapasGanados / mapasJugados) *
            100
          ).toFixed(1)
        : "0.0",
    equipoPrincipal,
  };
}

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

  useEffect(() => {
    let activo = true;

    const cargarDetalles = async () => {
      try {
        const texto = await descargarCSV(
          DETALLES_CSV_URLS,
          "No se pudieron descargar las estadísticas."
        );

        if (activo) {
          setDetalles(
            convertirDetalles(texto)
          );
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

  useEffect(() => {
    let activo = true;

    const cargarClasificacion = async () => {
      try {
        const texto = await descargarCSV(
          CSV_CLASIFICACION_URLS,
          "No se pudo cargar la clasificación."
        );

        if (activo) {
          setClasificacion(
            convertirClasificacion(texto)
          );
        }
      } catch (error) {
        console.error(
          "Error cargando clasificación:",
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

  const posicionesEquipos = useMemo(() => {
    const posiciones = {};

    clasificacion.forEach((equipo, indice) => {
      posiciones[
        claveEquipo(equipo.equipo)
      ] = indice + 1;
    });

    return posiciones;
  }, [clasificacion]);

  const obtenerPosicionEquipo = (equipo) =>
    posicionesEquipos[
      claveEquipo(equipo)
    ] || null;

  const partidosPreparados = useMemo(() => {
    const contadores = {};

    return (
      Array.isArray(matches) ? matches : []
    ).map((partido, indice) => {
      const jornada = obtenerJornada(partido);

      const clave = Number.isFinite(jornada)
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

  const jornadaInicial = useMemo(() => {
    const jornadas = [
      ...new Set(
        partidosFinalizados
          .map(
            (partido) =>
              partido._jornada
          )
          .filter(Number.isFinite)
      ),
    ].sort((a, b) => b - a);

    return jornadas[0] ?? "TODAS";
  }, [partidosFinalizados]);

  useEffect(() => {
    setJornadaSeleccionada(
      jornadaInicial
    );
  }, [jornadaInicial]);

  const partidosVisibles = useMemo(
    () =>
      partidosFinalizados.filter(
        (partido) =>
          jornadaSeleccionada ===
            "TODAS" ||
          partido._jornada ===
            Number(
              jornadaSeleccionada
            )
      ),
    [
      partidosFinalizados,
      jornadaSeleccionada,
    ]
  );

  const jornadasDisponibles = useMemo(
    () =>
      Array.from(
        { length: 15 },
        (_, i) => i + 1
      ),
    []
  );

  const detallesDelPartido = useMemo(() => {
    if (!partidoSeleccionado) return [];

    const equipos = [
      partidoSeleccionado._equipo1,
      partidoSeleccionado._equipo2,
    ].filter(Boolean);

    return detalles.filter((dato) => {
      return (
        dato.jornada ===
          partidoSeleccionado._jornada &&
        equipos.some(
          (equipo) =>
            claveEquipo(equipo) ===
            claveEquipo(dato.equipo)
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

  const renderEquipoConPosicion = (
    equipo
  ) => {
    const imagen = obtenerEscudo(equipo);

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
      color: #fff;
      background: ${COLORES.fondo};
      padding: 4px 8px 18px;
      box-sizing: border-box;
      font-family: inherit;
      overflow: visible;
    }

    .ur-contenedor * {
      box-sizing: border-box;
    }

    /* ================================
       RESULTADOS
    ================================ */

    .ur-lista {
      display: flex;
      flex-direction: column;
      gap: 4px;
      width: 100%;
    }

    .ur-partido {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: 100%;
      height: 96px;
      min-height: 96px;
      padding: 4px 8px;
      text-align: left;
      border: 1px solid rgba(0,217,255,.30);
      border-radius: 14px;
      background:
        radial-gradient(
          circle at 50% 50%,
          rgba(0,217,255,.08),
          transparent 48%
        ),
        linear-gradient(
          145deg,
          #102238,
          #08121F
        );
      color: white;
      cursor: pointer;
      overflow: visible;
      transition:
        transform .15s,
        border-color .15s,
        box-shadow .15s;
      box-shadow:
        inset 0 0 18px rgba(0,0,0,.18);
    }

    .ur-partido:active {
      transform: scale(.985);
      border-color: ${COLORES.cian};
      box-shadow:
        0 0 15px rgba(0,217,255,.22);
    }

    .ur-partido-jornada {
      text-align: center;
      color: ${COLORES.cian};
      font-size: 8px;
      font-weight: 1000;
      letter-spacing: 1px;
      line-height: 1;
      height: 9px;
      margin-bottom: 0;
    }

    .ur-enfrentamiento {
      display: grid;
      grid-template-columns:
        minmax(0,1fr)
        112px
        minmax(0,1fr);
      align-items: center;
      width: 100%;
      flex: 1;
      min-height: 0;
      gap: 2px;
    }

    .ur-equipo {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
      height: 100%;
    }

    .ur-equipo-visual {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .ur-escudo-posicion {
      position: relative;
      width: 70px;
      height: 70px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: visible;
      filter:
        drop-shadow(
          0 0 8px rgba(0,217,255,.15)
        );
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
    }

    .ur-equipo-nombre {
      display: none;
    }

    .ur-victoria {
      display: none;
    }

    .ur-marcador {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      color: white;
      font-size: 30px;
      line-height: .9;
      font-weight: 1000;
      white-space: nowrap;
      text-shadow:
        0 0 10px rgba(0,217,255,.18);
    }

    .ur-separador {
      color: #718696;
      font-size: 19px;
      font-weight: 800;
    }

    .ur-frase {
      display: none;
    }

    .ur-etiqueta-resultado {
      display: none;
    }

    .ur-pie-partido {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 8px;
      margin-top: 0;
      padding: 0;
      border: 0;
    }

    .ur-estado {
      color: ${COLORES.verde};
      font-size: 7px;
      line-height: 1;
      font-weight: 1000;
      letter-spacing: .7px;
    }

    .ur-detalle-link {
      display: none;
    }

    /* ================================
       FILTRO
    ================================ */

    .ur-filtro {
      background: ${COLORES.filtro};
      border: 1px solid ${COLORES.borde};
      border-radius: 12px;
      padding: 9px;
      margin-top: 7px;
    }

    .ur-filtro-superior {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }

    .ur-filtro-titulo {
      color: #fff;
      font-size: 12px;
      font-weight: 1000;
      letter-spacing: .7px;
    }

    .ur-filtro-cantidad {
      color: ${COLORES.cian};
      font-size: 10px;
      font-weight: 900;
    }

    .ur-select {
      width: 100%;
      min-height: 38px;
      background: #0E1C2D;
      color: white;
      border: 1px solid ${COLORES.borde};
      border-radius: 8px;
      padding: 0 10px;
      outline: none;
      font-size: 12px;
      font-weight: 900;
    }

    /* ================================
       ESTADOS
    ================================ */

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

    /* ================================
       MAPAS
    ================================ */

    .ur-mapas-scroll {
      width: 100%;
      overflow-x: auto;
      overflow-y: visible;
      display: flex;
      gap: 14px;
      padding: 4px 2px 18px;
      scroll-snap-type: x mandatory;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: thin;
      scrollbar-color:
        ${COLORES.cian}
        #102238;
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
    }

    .ur-equipo-tabla-titulo {
      color: ${COLORES.cian};
      font-size: 14px;
      font-weight: 1000;
      padding: 10px 2px;
      border-bottom: 1px solid ${COLORES.borde};
    }

    .ur-tabla {
      width: 100%;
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
    }

    .ur-tabla th:first-child,
    .ur-tabla td:first-child {
      text-align: left;
      width: 38%;
    }

    .ur-tabla th:not(:first-child),
    .ur-tabla td:not(:first-child) {
      width: 15.5%;
    }

    .ur-tabla td {
      border-top: 1px solid rgba(140,165,185,.15);
      color: white;
      padding: 11px 2px;
      text-align: center;
      font-size: 13px;
      font-weight: 900;
    }

    .ur-jugador-boton {
      display: block;
      width: 100%;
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
      overflow-wrap: anywhere;
    }

    .ur-sin-stats {
      color: ${COLORES.secundario};
      text-align: center;
      font-size: 13px;
      line-height: 1.7;
      padding: 25px 8px;
      font-weight: 900;
    }

    /* ================================
       MODAL
    ================================ */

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

    .ur-modal-cerrar,
    .ur-modal-perfil {
      width: 100%;
      padding: 13px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 1000;
      cursor: pointer;
    }

    .ur-modal-cerrar {
      margin-top: 18px;
      background: #0A3145;
      border: 1px solid ${COLORES.cian};
      color: ${COLORES.cian};
    }

    .ur-modal-perfil {
      margin-top: 10px;
      background: transparent;
      border: 1px solid ${COLORES.borde};
      color: white;
    }

    /* ================================
       PANTALLAS PEQUEÑAS
    ================================ */

    @media (max-width: 380px) {
      .ur-contenedor {
        padding-left: 6px;
        padding-right: 6px;
      }

      .ur-lista {
        gap: 3px;
      }

      .ur-partido {
        height: 91px;
        min-height: 91px;
        padding: 3px 6px;
        border-radius: 13px;
      }

      .ur-enfrentamiento {
        grid-template-columns:
          minmax(0,1fr)
          103px
          minmax(0,1fr);
      }

      .ur-escudo-posicion {
        width: 67px;
        height: 67px;
      }

      .ur-marcador {
        font-size: 27px;
      }

      .ur-separador {
        font-size: 18px;
      }

      .ur-estado {
        font-size: 6.5px;
      }
    }

    /* ================================
       TABLET / PC
       SIGUEN VERTICALES
    ================================ */

    @media (min-width: 700px) {
      .ur-contenedor {
        max-width: 1000px;
        margin: 0 auto;
        padding: 8px 20px 25px;
      }

      .ur-lista {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .ur-partido {
        height: 104px;
        min-height: 104px;
      }

      .ur-escudo-posicion {
        width: 78px;
        height: 78px;
      }

      .ur-enfrentamiento {
        grid-template-columns:
          minmax(0,1fr)
          125px
          minmax(0,1fr);
      }

      .ur-marcador {
        font-size: 32px;
      }
    }
  `;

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
                  (dato) =>
                    dato.partido ===
                    indice + 1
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
                      REGISTRADAS PARA ESTE MAPA.
                    </div>
                  ) : (
                    <>
                      {ganador && (
                        <div className="ur-ganador-mapa">
                          🏆 GANADOR: {ganador}
                        </div>
                      )}

                      {equiposDelMapa.map(
                        (equipo) => {
                          const jugadores =
                            detallesDelMapa.filter(
                              (dato) =>
                                claveEquipo(
                                  dato.equipo
                                ) ===
                                claveEquipo(
                                  equipo
                                )
                            );

                          if (!jugadores.length) {
                            return null;
                          }

                          return (
                            <div
                              className="ur-equipo-tabla"
                              key={equipo}
                            >
                              <div className="ur-equipo-tabla-titulo">
                                {equipo}
                              </div>

                              <table className="ur-tabla">
                                <thead>
                                  <tr>
                                    <th>
                                      JUGADOR
                                    </th>
                                    <th>
                                      BAJAS
                                    </th>
                                    <th>
                                      MUERTES
                                    </th>
                                    <th>
                                      ASIST.
                                    </th>
                                    <th>
                                      K/D
                                    </th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {jugadores.map(
                                    (
                                      dato,
                                      jugadorIndice
                                    ) => (
                                      <tr
                                        key={`${dato.jugador}-${jugadorIndice}`}
                                      >
                                        <td>
                                          <button
                                            className="ur-jugador-boton"
                                            onClick={() =>
                                              setJugadorSeleccionado(
                                                dato.jugador
                                              )
                                            }
                                          >
                                            {
                                              dato.jugador
                                            }
                                          </button>
                                        </td>

                                        <td>
                                          {
                                            dato.bajas
                                          }
                                        </td>

                                        <td>
                                          {
                                            dato.muertes
                                          }
                                        </td>

                                        <td>
                                          {
                                            dato.asistencias
                                          }
                                        </td>

                                        <td>
                                          {Number.isFinite(
                                            dato.kd
                                          )
                                            ? dato.kd.toFixed(
                                                2
                                              )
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
                          );
                        }
                      )}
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
                  {[
                    [
                      "BAJAS",
                      estadisticasJugador.bajas,
                    ],
                    [
                      "MUERTES",
                      estadisticasJugador.muertes,
                    ],
                    [
                      "ASISTENCIAS",
                      estadisticasJugador.asistencias,
                    ],
                    [
                      "K/D GLOBAL",
                      estadisticasJugador.kd,
                    ],
                    [
                      "MAPAS JUGADOS",
                      estadisticasJugador.mapasJugados,
                    ],
                    [
                      "MAPAS GANADOS",
                      estadisticasJugador.mapasGanados,
                    ],
                    [
                      "VICTORIAS",
                      `${estadisticasJugador.porcentaje}%`,
                    ],
                    [
                      "EQUIPO PRINCIPAL",
                      estadisticasJugador.equipoPrincipal,
                    ],
                  ].map(
                    ([label, valor]) => (
                      <div
                        className="ur-estadistica"
                        key={label}
                      >
                        <div
                          className="ur-estadistica-valor"
                          style={
                            label ===
                            "EQUIPO PRINCIPAL"
                              ? {
                                  fontSize: 15,
                                  paddingTop: 4,
                                }
                              : undefined
                          }
                        >
                          {valor}
                        </div>

                        <div className="ur-estadistica-label">
                          {label}
                        </div>
                      </div>
                    )
                  )}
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

  return (
    <div className="ur-contenedor">
      <style>{estilos}</style>

      {matchesLoading ? (
        <div className="ur-cargando">
          CARGANDO RESULTADOS...
        </div>
      ) : matchesError ? (
        <div className="ur-error">
          NO SE PUDIERON CARGAR LOS PARTIDOS.
        </div>
      ) : partidosPreparados.length === 0 ? (
        <div className="ur-vacio">
          NO HAY RESULTADOS DISPONIBLES.
        </div>
      ) : partidosVisibles.length === 0 ? (
        <div className="ur-vacio">
          NO HAY RESULTADOS FINALIZADOS EN
          ESTA JORNADA.
        </div>
      ) : (
        <div className="ur-lista">
          {partidosVisibles.map(
            (partido) => {
              return (
                <button
                  className="ur-partido"
                  key={`${partido._jornada}-${partido._numeroPartido}-${partido._indiceOriginal}`}
                  onClick={() =>
                    abrirDetalle(partido)
                  }
                >
                  <div className="ur-partido-jornada">
                    JORNADA{" "}
                    {partido._jornada} ·
                    PARTIDO{" "}
                    {partido._numeroPartido}
                  </div>

                  <div className="ur-enfrentamiento">
                    <div className="ur-equipo">
                      {renderEquipoConPosicion(
                        partido._equipo1
                      )}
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
                    </div>

                    <div className="ur-equipo">
                      {renderEquipoConPosicion(
                        partido._equipo2
                      )}
                    </div>
                  </div>

                  <div className="ur-pie-partido">
                    <span className="ur-estado">
                      ● FINALIZADO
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
          value={jornadaSeleccionada}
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
                value={String(jornada)}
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
