import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./WelcomeScreen.css";
import "./CompetitionCards.css";
import { signOut } from "firebase/auth";

import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp
} from "firebase/firestore";

import { auth, db } from "./firebase";
import AndroidBackHandler from "./AndroidBackHandler.jsx";
import Clasificacion from "./Clasificacion.jsx";
import ProximosEnfrentamientos from "./ProximosEnfrentamientos.jsx";
import UltimosResultados from "./UltimosResultados.jsx";
import Publicaciones from "./Publicaciones.jsx";
import InicioSesion from "./InicioSesion.jsx";
import WelcomeScreen from "./WelcomeScreen.jsx";
import useActividadPerfil from "./Actividadperfil.jsx";

// =========================================
// FUENTES DE DATOS
// =========================================

const SHEETS_BASE =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1zC_U8J5oginUCot85-agY4wdTicdpyC6VESPsndHlv30yW8-EUPwxq_rOL7jReG4EQowROX3fSHo/pub?";

const MATCHES_CSV_URL = `${SHEETS_BASE}gid=0&single=true&output=csv`;
const PLAYERS_CSV_URL = `${SHEETS_BASE}gid=59010702&single=true&output=csv`;
const STATS_CSV_URL = `${SHEETS_BASE}gid=1093177355&single=true&output=csv`;

const REFRESH_INTERVAL = 60_000;

const TEAMS = [
  "ETERNITY",
  "2D",
  "KINGS",
  "Lycoris",
  "THE BUTCHERS",
  "NoMercy"
];

const TEAM_SHIELDS = {
  ETERNITY:
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhYl6TgvLcJM9b2_xWsgA4t9s8VuC5aWOSErtviQ8wEvhmttljdUlNwp7qCexlHqL7Sng_gzskKwJy8eCxLvKrVeUKEARd71h11TJwINVO1UwOOGTih1KTgGXC1DyQpjxOVdsp3pH98XoSYirIAXiDXYPNz7uRbF_QWWCXbl1XnYazwYlh2vA7HUy3iY-A/s1600/1000112929.png",
  "2D":
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgAoVpdILdUTIb7rlQbu-jmPpZN572bjvR8JcPaLzhgTuh95IggZZXrdheg2El1Cn_0h5soqHk47deBHVEfKuxlNxs04KdFpkMLCYMuiDr9HGl7WU2Ruhv3uUJqxbLVec_dy34nMHqLwJggGw8R0F2xwX7fFy6dGSBiswLIDmUV3wmyDlKdmHX3XkOVWRM/s1600/1000112780.png",
  KINGS:
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi9_Js8cNIVeuf_7SJEav59OvTKG1IQ_IXETMNG34i3TeRUfnwl1SL9tif0aqeDrUuMyV3vedMzMYbDWsofYU1xZQoSCAd04hmyFavJWbQl0i1m1iiuV3-y0YxC86iuwuRz1is6ayV2xTnq8h1S3V_4xEPbRq0amTN-vMA8rU5IF0nlkkcA7hD8fWFc6jI/s1341/1000112984.png",
  LYCORIS:
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgNFsU2keWU_HRggeS0rrLDN6LEtBCv66kskDClCREshy_DQ9afWBbBGY4PVlOmaDYb18bMj7gJMv0zvJ50gCS4WojOLUKN8WvwM5mpkfxFULCuBWRew1NJowEsYsyP-7NxXBRt-LzxZ5Jnid01yvcnhczJT3qAW-VbhB4aywBnlr5odppit-f9P5GW_y8/s896/1000112788.png",
  THEBUTCHERS:
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEifCUkuhD1Rotz7ryg2x5csfz6tdYpBMzJjbHTxS-6q-UlccYFeG6Dn5SLVOlG9FAAY1d8oGURG5QpaDMSyeG6nN87bEbbAtjr14gQn4CKj36yhUBpTcMjLyj6C8LC9Lsrzme520bSRVvvQXYV7DAMs2zA5lN-SwfmN5EMeHp1QL8XxcaX9SafZBBCI89k/s1341/1000138092.png",
  NOMERCY:
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjcBDOqw3eSzt2_VLN1SyblE3rXVWh5Yw9-fvuw4ctVeA9zAt3KGub2nMn8z0wAHyTN7Zy14Q8JS1F8ZIxDJwfJfRNNKtt9iz0LeM2qG7A_yJCQ_2Op4qOu13A7gufB-3sHjdkNmZhEX4az8Urq-JRM6fkNzMAShQI1cplKe8IHKubVzAB-cVobGOoUYYQ/s1341/1000113547.png"
};

// =========================================
// UTILIDADES
// =========================================

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, "")
    .trim()
    .toUpperCase()
    .replace(/[_\-\s]/g, "");

const normalizeNick = (value) =>
  String(value || "")
    .replace(/[\uFEFF\u200B-\u200D\u00A0]/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const normalizeTeam = (name) => {
  const normalized = normalizeText(name);

  switch (normalized) {
    case "ETERNITY":
      return "ETERNITY";
    case "2D":
      return "2D";
    case "KINGS":
      return "KINGS";
    case "LYCORIS":
    case "LYCORYS":
      return "Lycoris";
    case "THEBUTCHERS":
      return "THE BUTCHERS";
    case "NOMERCY":
      return "NoMercy";
    default:
      return String(name || "").trim();
  }
};

const getTeamShield = (teamName) =>
  TEAM_SHIELDS[normalizeText(normalizeTeam(teamName))] || "";

const normalizeHeader = (value) =>
  String(value || "")
    .replace(/^\uFEFF/, "")
    .replace(/[\u200B-\u200D\u00A0]/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

const parseNumber = (value) => {
  const clean = String(value ?? "")
    .trim()
    .replace(",", ".");

  if (!clean) return 0;

  const number = Number(clean);

  return Number.isFinite(number) ? number : 0;
};

const formatNumber = (value, decimals = 0) =>
  Number(value || 0).toLocaleString("es-PE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

const formatNotificationDate = (timestamp) => {
  if (!timestamp) return "";

  try {
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);

    return date.toLocaleString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
};

const formatPostDate = (timestamp) => {
  if (!timestamp) return "";

  try {
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);

    return date.toLocaleString("es-PE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return "";
  }
};

// =========================================
// LECTOR CSV
// =========================================

const detectCSVSeparator = (text) => {
  const lines = String(text || "")
    .replace(/^\uFEFF/, "")
    .split(/\r\n|\n|\r/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 20);

  const separators = [",", ";", "\t"];
  let bestSeparator = ",";
  let bestScore = -1;

  separators.forEach((separator) => {
    const counts = lines
      .map((line) => {
        let count = 0;
        let insideQuotes = false;

        for (let i = 0; i < line.length; i += 1) {
          const char = line[i];
          const next = line[i + 1];

          if (char === '"' && insideQuotes && next === '"') {
            i += 1;
          } else if (char === '"') {
            insideQuotes = !insideQuotes;
          } else if (char === separator && !insideQuotes) {
            count += 1;
          }
        }

        return count;
      })
      .filter((count) => count > 0);

    if (counts.length === 0) return;

    const frequency = new Map();

    counts.forEach((count) => {
      frequency.set(count, (frequency.get(count) || 0) + 1);
    });

    const mostCommonCount = Math.max(...frequency.keys());
    const consistency = frequency.get(mostCommonCount) / counts.length;
    const score = mostCommonCount * consistency;

    if (score > bestScore) {
      bestScore = score;
      bestSeparator = separator;
    }
  });

  return bestSeparator;
};

const parseCSV = (text, separator = null) => {
  const source = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];

  let row = [];
  let value = "";
  let insideQuotes = false;

  const delimiter = separator || detectCSVSeparator(source);

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const next = source[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i += 1;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === delimiter && !insideQuotes) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && next === "\n") i += 1;

      row.push(value.trim());

      if (row.some((cell) => cell !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value.trim());

  if (row.some((cell) => cell !== "")) {
    rows.push(row);
  }

  return rows;
};

const findHeaderIndex = (headers, candidates) =>
  headers.findIndex((header) =>
    candidates.includes(normalizeHeader(header))
  );

const parseScore = (value) => {
  const clean = String(value ?? "").trim();

  if (clean === "") return null;

  const number = Number(clean);

  return Number.isInteger(number) ? number : null;
};

const isFinishedMatch = (match) => {
  const score1 = parseScore(match.score1);
  const score2 = parseScore(match.score2);

  return (
    score1 !== null &&
    score2 !== null &&
    score1 >= 0 &&
    score1 <= 5 &&
    score2 >= 0 &&
    score2 <= 5 &&
    score1 + score2 === 5
  );
};

// =========================================
// PARTIDOS
// =========================================

const parseMatchesCSV = (csvText) => {
  const rows = parseCSV(csvText);

  if (rows.length < 2) return [];

  const headers = rows[0];

  const jornadaIndex = findHeaderIndex(
    headers,
    ["JORNADA", "FECHA", "MATCHDAY"]
  );

  const team1Index = findHeaderIndex(
    headers,
    ["EQUIPO1", "EQUIPOA", "LOCAL", "TEAM1"]
  );

  const score1Index = findHeaderIndex(
    headers,
    ["PUNTOS1", "PUNTAJE1", "MARCADOR1", "SCORE1"]
  );

  const team2Index = findHeaderIndex(
    headers,
    ["EQUIPO2", "EQUIPOB", "VISITANTE", "TEAM2"]
  );

  const score2Index = findHeaderIndex(
    headers,
    ["PUNTOS2", "PUNTAJE2", "MARCADOR2", "SCORE2"]
  );

  const recognized =
    jornadaIndex >= 0 &&
    team1Index >= 0 &&
    team2Index >= 0;

  const indexes = recognized
    ? {
        jornada: jornadaIndex,
        team1: team1Index,
        score1: score1Index,
        team2: team2Index,
        score2: score2Index
      }
    : {
        jornada: 0,
        team1: 1,
        score1: 2,
        team2: 3,
        score2: 4
      };

  return rows
    .slice(1)
    .map((row) => ({
      jornada: row[indexes.jornada] || "",
      team1: normalizeTeam(row[indexes.team1]),
      score1:
        indexes.score1 >= 0
          ? row[indexes.score1] || ""
          : "",
      team2: normalizeTeam(row[indexes.team2]),
      score2:
        indexes.score2 >= 0
          ? row[indexes.score2] || ""
          : ""
    }))
    .filter(
      (match) =>
        match.jornada &&
        match.team1 &&
        match.team2
    );
};

const getCurrentMatchday = (matches) => {
  const groups = [];

  matches.forEach((match) => {
    let group = groups.find(
      (item) => item.jornada === match.jornada
    );

    if (!group) {
      group = {
        jornada: match.jornada,
        matches: []
      };

      groups.push(group);
    }

    group.matches.push(match);
  });

  return (
    groups.find((group) =>
      group.matches.some(
        (match) => !isFinishedMatch(match)
      )
    ) || null
  );
};

// =========================================
// JUGADORES
// =========================================

const parsePlayersCSV = (csvText) => {
  const separator = detectCSVSeparator(csvText);
  const rows = parseCSV(csvText, separator);

  if (rows.length === 0) {
    console.warn(
      "[LIGA4VS4] El CSV de jugadores llegó vacío."
    );

    return [];
  }

  const playerHeaders = [
    "JUGADOR",
    "NICK",
    "NOMBRE",
    "PLAYER",
    "USUARIO"
  ];

  const teamHeaders = [
    "EQUIPO",
    "TEAM",
    "CLUB"
  ];

  const headerIndex = rows.findIndex((row) => {
    const headers = row.map(normalizeHeader);

    return (
      headers.some((header) =>
        playerHeaders.includes(header)
      ) &&
      headers.some((header) =>
        teamHeaders.includes(header)
      )
    );
  });

  let playerIndex = 0;
  let teamIndex = 1;
  let dataStartIndex = 0;
  let headerFound = false;

  if (headerIndex >= 0) {
    const headers =
      rows[headerIndex].map(normalizeHeader);

    playerIndex = headers.findIndex((header) =>
      playerHeaders.includes(header)
    );

    teamIndex = headers.findIndex((header) =>
      teamHeaders.includes(header)
    );

    dataStartIndex = headerIndex + 1;
    headerFound = true;
  }

  const parsedPlayers = rows
    .slice(dataStartIndex)
    .map((row) => {
      const rawPlayer = String(
        row[playerIndex] || ""
      ).trim();

      const rawTeam = String(
        row[teamIndex] || ""
      ).trim();

      return {
        team: normalizeTeam(rawTeam),
        player: rawPlayer
      };
    })
    .filter((item) => {
      const normalizedPlayer =
        normalizeHeader(item.player);

      const normalizedTeam =
        normalizeHeader(item.team);

      return (
        item.player.length > 0 &&
        item.team.length > 0 &&
        ![
          "VACANTE",
          "PORDEFINIR",
          "JUGADOR",
          "NICK",
          "NOMBRE",
          "PLAYER",
          "USUARIO"
        ].includes(normalizedPlayer) &&
        ![
          "EQUIPO",
          "TEAM",
          "CLUB"
        ].includes(normalizedTeam)
      );
    });

  console.info(
    "[LIGA4VS4] Diagnóstico CSV de jugadores:",
    {
      separador:
        separator === "\t"
          ? "TAB"
          : separator,
      filasDetectadas: rows.length,
      encabezadoEncontrado: headerFound,
      filaEncabezado: headerFound
        ? headerIndex + 1
        : "No encontrado, usando columnas 1 y 2",
      columnaJugador: playerIndex + 1,
      columnaEquipo: teamIndex + 1,
      jugadoresDetectados:
        parsedPlayers.length,
      equiposDetectados: [
        ...new Set(
          parsedPlayers.map(
            (item) => item.team
          )
        )
      ]
    }
  );

  return parsedPlayers;
};

// Convierte tiempos tipo 01:25:30, 02:35 o valores numéricos a segundos.
const parseDurationSeconds = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return 0;

  if (raw.includes(":")) {
    const parts = raw.split(":").map((part) => Number(part.trim()));
    if (parts.some((part) => !Number.isFinite(part))) return 0;
    return parts.reduce((total, part) => total * 60 + part, 0);
  }

  return parseNumber(raw);
};

const formatDuration = (seconds) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remaining = total % 60;
  return hours > 0
    ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
};

// =========================================
// ESTADÍSTICAS INDIVIDUALES
// =========================================

const parsePlayerStatsCSV = (csvText) => {
  const rows = parseCSV(csvText);

  if (!rows.length) return [];

  const headerIndex = rows.findIndex((row) => {
    const normalized =
      row.map(normalizeHeader);

    return (
      normalized.includes("JUGADOR") &&
      normalized.includes("EQUIPO")
    );
  });

  if (headerIndex < 0) {
    throw new Error(
      "No se encontraron las columnas JUGADOR y EQUIPO en el CSV."
    );
  }

  const headers =
    rows[headerIndex].map(normalizeHeader);

  const indexes = {
    player: findHeaderIndex(
      headers,
      ["JUGADOR"]
    ),
    team: findHeaderIndex(
      headers,
      ["EQUIPO"]
    ),
    maps: findHeaderIndex(
      headers,
      ["MAPAS", "MAPASJUGADOS", "PARTIDOS"]
    ),
    kills: findHeaderIndex(
      headers,
      ["BAJAS", "KILLS"]
    ),
    deaths: findHeaderIndex(
      headers,
      ["MUERTES", "DEATHS"]
    ),
    assists: findHeaderIndex(
      headers,
      ["ASISTENCIAS", "ASSISTS"]
    ),
    kd: findHeaderIndex(
      headers,
      ["KDGLOBAL", "KD", "KDR"]
    ),
    wins: findHeaderIndex(
      headers,
      ["MAPASGANADOS", "GANADOS"]
    ),
    losses: findHeaderIndex(
      headers,
      ["MAPASPERDIDOS", "PERDIDOS"]
    ),
    timeInPoint: findHeaderIndex(
      headers,
      ["TIEMPOENPUNTO", "TIEMPOENELPUNTO", "TIEMPOPUNTO", "TIEMPOENOBJETIVO", "TIEMPOOBJETIVO", "TIEMPOCAPTURANDO", "TIMEINPOINT"]
    ),
    mvps: findHeaderIndex(
      headers,
      ["MVP", "MVPS", "TOTALMVP", "MVPSTOTALES", "JUGADORMVP"]
    )
  };

  return rows
    .slice(headerIndex + 1)
    .map((row) => {
      const player = String(
        row[indexes.player] || ""
      ).trim();

      const team = String(
        row[indexes.team] || ""
      ).trim();

      const kills = parseNumber(
        indexes.kills >= 0
          ? row[indexes.kills]
          : 0
      );

      const deaths = parseNumber(
        indexes.deaths >= 0
          ? row[indexes.deaths]
          : 0
      );

      const assists = parseNumber(
        indexes.assists >= 0
          ? row[indexes.assists]
          : 0
      );

      const kdValue =
        indexes.kd >= 0
          ? row[indexes.kd]
          : "";

      const maps =
        indexes.maps >= 0
          ? parseNumber(row[indexes.maps])
          : 0;

      const wins =
        indexes.wins >= 0
          ? parseNumber(row[indexes.wins])
          : 0;

      const losses =
        indexes.losses >= 0
          ? parseNumber(row[indexes.losses])
          : 0;

      const timeInPointSeconds =
        indexes.timeInPoint >= 0
          ? parseDurationSeconds(row[indexes.timeInPoint])
          : 0;

      const mvps =
        indexes.mvps >= 0
          ? parseNumber(row[indexes.mvps])
          : 0;

      return {
        player,
        normalizedPlayer:
          normalizeNick(player),
        team: normalizeTeam(team),
        kills,
        deaths,
        assists,
        kd:
          String(kdValue || "").trim() !== ""
            ? parseNumber(kdValue)
            : deaths > 0
              ? kills / deaths
              : kills,
        maps,
        wins,
        losses,
        timeInPointSeconds,
        mvps,
        hasMaps: indexes.maps >= 0,
        hasWins: indexes.wins >= 0,
        hasLosses: indexes.losses >= 0,
        hasTimeInPoint: indexes.timeInPoint >= 0,
        hasMvps: indexes.mvps >= 0
      };
    })
    .filter((item) => item.player);
};

const getPlayerStats = (
  allStats,
  nick
) => {
  const normalizedNickValue =
    normalizeNick(nick);

  const ranking = [...allStats].sort(
    (a, b) =>
      b.kills - a.kills ||
      b.kd - a.kd ||
      a.normalizedPlayer.localeCompare(
        b.normalizedPlayer
      )
  );

  const index = ranking.findIndex(
    (item) =>
      item.normalizedPlayer ===
      normalizedNickValue
  );

  if (index < 0) return null;

  return {
    ...ranking[index],
    ranking: index + 1,
    totalPlayers: ranking.length,
    winRate:
      ranking[index].maps > 0
        ? (ranking[index].wins * 100) /
          ranking[index].maps
        : 0
  };
};

// =========================================
// MENÚ
// =========================================

const menuItems = [
  {
    id: "clasificacion",
    number: "01",
    title: "CLASIFICACIÓN",
    subtitle: "TABLA OFICIAL DEL TORNEO",
    icon: "🏆"
  },
  {
    id: "proximos",
    number: "02",
    title: "PRÓXIMOS ENFRENTAMIENTOS",
    subtitle: "CONOCE LOS SIGUIENTES DUELOS",
    icon: "⚔️"
  },
  {
    id: "resultados",
    number: "03",
    title: "ÚLTIMOS RESULTADOS",
    subtitle: "REVIVE LOS ENFRENTAMIENTOS",
    icon: "📊"
  },
  {
    id: "equipos",
    number: "04",
    title: "EQUIPOS",
    subtitle: "PLANTILLAS Y JUGADORES",
    icon: "🛡️"
  },
  {
    id: "jornadas",
    number: "05",
    title: "JORNADAS",
    subtitle: "CALENDARIO DE LA COMPETICIÓN",
    icon: "📅"
  },
  {
    id: "publicaciones",
    number: "06",
    title: "JUGADAS DESTACADAS",
    subtitle: "LAS MEJORES JUGADAS",
    icon: "🎬"
  }
];

// =========================================
// BARRA INFERIOR
// =========================================

const bottomItems = [
  {
    id: "inicio",
    label: "INICIO",
    icon: "🏠"
  },
  {
    id: "clasificacion",
    label: "CLASIFICACIÓN",
    icon: "🏆"
  },
  {
    id: "proximos",
    label: "PRÓXIMOS",
    icon: "⚔️"
  },
  {
    id: "resultados",
    label: "RESULTADOS",
    icon: "📊"
  },
  {
    id: "equipos",
    label: "EQUIPOS",
    icon: "🛡️"
  },
  {
    id: "publicaciones",
    label: "JUGADAS DESTACADAS",
    icon: "🎥"
  }
];

const sectionNames = {
  inicio: "INICIO",
  clasificacion: "CLASIFICACIÓN",
  proximos: "PRÓXIMOS ENFRENTAMIENTOS",
  resultados: "ÚLTIMOS RESULTADOS",
  equipos: "EQUIPOS",
  jornadas: "JORNADAS",
  publicaciones: "JUGADAS DESTACADAS"
};

// =========================================
// COMPONENTE PRINCIPAL
// =========================================

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [activeSection, setActiveSection] =
    useState("inicio");

  const [showCompetitionMenu, setShowCompetitionMenu] =
    useState(false);

  const [notificationsOpen, setNotificationsOpen] =
    useState(false);

  const [announcement, setAnnouncement] =
    useState({
      active: false,
      message: ""
    });

  const [matches, setMatches] = useState([]);
  const [players, setPlayers] = useState([]);

  const [matchesLoading, setMatchesLoading] =
    useState(true);

  const [matchesError, setMatchesError] =
    useState("");

  const [playersLoading, setPlayersLoading] =
    useState(true);

  const [playersError, setPlayersError] =
    useState("");

  const [expandedTeams, setExpandedTeams] =
    useState({});

  const [expandedTeam, setExpandedTeam] =
    useState(null);

  // =========================================
  // BARRA DE AVISOS FIRESTORE
  // =========================================

  useEffect(() => {
    const announcementRef = doc(
      db,
      "configuracion",
      "barra_avisos"
    );

    const unsubscribe = onSnapshot(
      announcementRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setAnnouncement({
            active: false,
            message: ""
          });

          return;
        }

        const data = snapshot.data();

        const text = String(
          data.mensaje || ""
        ).trim();

        setAnnouncement({
          active:
            data.activo === true &&
            text.length > 0,
          message: text
        });
      },
      (firebaseError) => {
        console.error(
          "Error al escuchar la barra de avisos:",
          firebaseError
        );

        setAnnouncement({
          active: false,
          message: ""
        });
      }
    );

    return () => unsubscribe();
  }, []);

  // =========================================
  // CARGAR PARTIDOS Y JUGADORES
  // =========================================

  useEffect(() => {
    let mounted = true;

    const loadMatches = async () => {
      try {
        const response = await fetch(
          MATCHES_CSV_URL,
          {
            cache: "no-store"
          }
        );

        if (!response.ok) {
          throw new Error(
            `Google Sheets respondió ${response.status} al cargar enfrentamientos.`
          );
        }

        const csvText =
          await response.text();

        const parsedMatches =
          parseMatchesCSV(csvText);

        if (!mounted) return;

        setMatches(parsedMatches);
        setMatchesError("");

        console.info(
          "[LIGA4VS4] Enfrentamientos cargados:",
          parsedMatches.length
        );
      } catch (err) {
        console.error(
          "[LIGA4VS4] Error cargando enfrentamientos:",
          err
        );

        if (!mounted) return;

        setMatchesError(
          err.message ||
            "No se pudieron cargar los enfrentamientos desde Google Sheets."
        );
      } finally {
        if (mounted) {
          setMatchesLoading(false);
        }
      }
    };

    const loadPlayers = async () => {
      try {
        const response = await fetch(
          PLAYERS_CSV_URL,
          {
            cache: "no-store"
          }
        );

        if (!response.ok) {
          throw new Error(
            `Google Sheets respondió ${response.status} al cargar jugadores.`
          );
        }

        const csvText =
          await response.text();

        if (!csvText.trim()) {
          throw new Error(
            "Google Sheets entregó un CSV de jugadores vacío."
          );
        }

        const parsedPlayers =
          parsePlayersCSV(csvText);

        if (!mounted) return;

        setPlayers(parsedPlayers);

        setPlayersError(
          parsedPlayers.length === 0
            ? "El CSV se descargó, pero no se reconocieron jugadores. Revisa que las columnas sean JUGADOR y EQUIPO o que los datos estén en las columnas 1 y 2."
            : ""
        );

        console.info(
          "[LIGA4VS4] Plantilla de jugadores cargada:",
          parsedPlayers.length
        );
      } catch (err) {
        console.error(
          "[LIGA4VS4] Error cargando jugadores:",
          err
        );

        if (!mounted) return;

        setPlayersError(
          err.message ||
            "No se pudieron cargar los jugadores desde Google Sheets."
        );
      } finally {
        if (mounted) {
          setPlayersLoading(false);
        }
      }
    };

    const loadAll = () => {
      loadMatches();
      loadPlayers();
    };

    loadAll();

    const interval =
      window.setInterval(
        loadAll,
        REFRESH_INTERVAL
      );

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const currentMatchday =
    getCurrentMatchday(matches);

  const toggleTeamRoster = (team) => {
    setExpandedTeams(
      (previous) => ({
        ...previous,
        [team]: !previous[team]
      })
    );
  };

  const getPlayersForTeam = (team) =>
    players.filter(
      (player) =>
        normalizeText(player.team) ===
        normalizeText(team)
    );

  const toggleCompetitionTeam = (team) => {
    setExpandedTeam(
      (previous) =>
        previous === team
          ? null
          : team
    );
  };

  // =========================================
  // NOTIFICACIONES
  // =========================================

  const [notifications, setNotifications] =
    useState([]);

  const [notificationsLoading, setNotificationsLoading] =
    useState(false);

  const [notificationError, setNotificationError] =
    useState("");

  const [notificationAction, setNotificationAction] =
    useState(false);

  const unreadNotifications =
    notifications.filter(
      (notification) =>
        notification.leida !== true
    ).length;

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setNotificationsLoading(false);
      setNotificationError("");
      return;
    }

    setNotificationsLoading(true);
    setNotificationError("");

    const notificationsRef =
      collection(
        db,
        "jugadores",
        user.uid,
        "notificaciones"
      );

    const notificationsQuery =
      query(
        notificationsRef,
        orderBy(
          "createdAt",
          "desc"
        )
      );

    const unsubscribe =
      onSnapshot(
        notificationsQuery,
        (snapshot) => {
          const notificationList =
            snapshot.docs.map(
              (notificationDoc) => ({
                id: notificationDoc.id,
                ...notificationDoc.data()
              })
            );

          setNotifications(
            notificationList
          );

          setNotificationsLoading(false);
          setNotificationError("");
        },
        (firebaseError) => {
          console.error(
            "Error al cargar las notificaciones:",
            firebaseError
          );

          setNotificationsLoading(false);

          setNotificationError(
            "No se pudieron cargar las notificaciones."
          );
        }
      );

    return () => unsubscribe();
  }, [user]);

  const markNotificationAsRead =
    async (notification) => {
      if (
        notification.leida === true ||
        notificationAction ||
        !user
      ) {
        return;
      }

      try {
        const notificationRef =
          doc(
            db,
            "jugadores",
            user.uid,
            "notificaciones",
            notification.id
          );

        await updateDoc(
          notificationRef,
          {
            leida: true,
            leidaAt: serverTimestamp()
          }
        );
      } catch (err) {
        console.error(
          "Error al marcar notificación:",
          err
        );

        setNotificationError(
          "No se pudo marcar la notificación como leída."
        );
      }
    };

  const deleteNotification =
    async (notificationId) => {
      if (
        notificationAction ||
        !user
      ) {
        return;
      }

      if (
        !window.confirm(
          "¿Deseas eliminar esta notificación?"
        )
      ) {
        return;
      }

      setNotificationAction(true);
      setNotificationError("");

      try {
        await deleteDoc(
          doc(
            db,
            "jugadores",
            user.uid,
            "notificaciones",
            notificationId
          )
        );
      } catch (err) {
        console.error(
          "Error al eliminar notificación:",
          err
        );

        setNotificationError(
          "No se pudo eliminar la notificación."
        );
      } finally {
        setNotificationAction(false);
      }
    };

  const deleteAllNotifications =
    async () => {
      if (
        notifications.length === 0 ||
        notificationAction ||
        !user
      ) {
        return;
      }

      if (
        !window.confirm(
          "¿Deseas eliminar todas tus notificaciones? Esta acción no se puede deshacer."
        )
      ) {
        return;
      }

      setNotificationAction(true);
      setNotificationError("");

      try {
        const notificationsRef =
          collection(
            db,
            "jugadores",
            user.uid,
            "notificaciones"
          );

        const chunks = [];

        for (
          let i = 0;
          i < notifications.length;
          i += 450
        ) {
          chunks.push(
            notifications.slice(
              i,
              i + 450
            )
          );
        }

        for (const chunk of chunks) {
          const batch =
            writeBatch(db);

          chunk.forEach(
            (notification) => {
              batch.delete(
                doc(
                  notificationsRef,
                  notification.id
                )
              );
            }
          );

          await batch.commit();
        }
      } catch (err) {
        console.error(
          "Error al eliminar todas las notificaciones:",
          err
        );

        setNotificationError(
          "No se pudieron eliminar todas las notificaciones."
        );
      } finally {
        setNotificationAction(false);
      }
    };

  // =========================================
  // CONTROL DE AUTENTICACIÓN
  // =========================================

  const openMode = (newMode) => {
    setMode(newMode);
    setMessage("");
    setError("");
  };

  const handleAuthUserChange =
    React.useCallback(
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      },
      []
    );

  // =========================================
  // PERFILES Y ACTIVIDAD
  // =========================================

  const perfil =
    useActividadPerfil({
      user,
      db,
      setError,
      openMode,
      showCompetitionMenu,
      formatNumber,
      formatPostDate,
      STATS_CSV_URL,
      parsePlayerStatsCSV,
      getPlayerStats
    });

  const {
    resetOwnProfile,
    ownProfile,
    closePlayerMenu,
    openPlayerMenu,
    closePlayerView,
    renderExpandedProfilePhoto,
    renderOwnProfile,
    renderOwnFloatingAvatar,
    renderPlayerMenu,
    renderPlayerProfile,
    renderPlayerStats,
    renderPlayerPosts,
    playerView
  } = perfil;

  // =========================================
  // ESTADÍSTICAS HOLOGRÁFICAS DEL PORTAL
  // =========================================

  const [portalStatsExpanded, setPortalStatsExpanded] = useState(false);
  const [portalStats, setPortalStats] = useState(null);
  const [portalStatsLoading, setPortalStatsLoading] = useState(false);
  const [portalStatsError, setPortalStatsError] = useState("");

  // CENTRO DE TOPS: ranking global alimentado por el CSV oficial.
  const [topCategory, setTopCategory] = useState("kills");
  const [topStats, setTopStats] = useState([]);
  const [topStatsLoading, setTopStatsLoading] = useState(false);
  const [topStatsError, setTopStatsError] = useState("");

  useEffect(() => {
    if (activeSection !== "jornadas") return undefined;

    let active = true;
    const loadTopStats = async () => {
      setTopStatsLoading(true);
      setTopStatsError("");
      try {
        const response = await fetch(STATS_CSV_URL, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`No se pudo descargar el CSV (${response.status}).`);
        }
        const csvText = await response.text();
        const parsed = parsePlayerStatsCSV(csvText);
        if (active) setTopStats(parsed);
      } catch (loadError) {
        console.error("[LIGA4VS4] Error cargando Centro de Tops:", loadError);
        if (active) {
          setTopStats([]);
          setTopStatsError("NO SE PUDIERON CARGAR LAS ESTADÍSTICAS OFICIALES");
        }
      } finally {
        if (active) setTopStatsLoading(false);
      }
    };

    loadTopStats();
    return () => { active = false; };
  }, [activeSection]);

  useEffect(() => {
    const nick = String(
      ownProfile?.nick ||
      user?.displayName ||
      user?.email?.split("@")[0] ||
      ""
    ).trim();

    if (!showCompetitionMenu || !nick) {
      setPortalStatsExpanded(false);
      setPortalStats(null);
      setPortalStatsError("");
      setPortalStatsLoading(false);
      return undefined;
    }

    let active = true;

    const loadPortalStats = async () => {
      setPortalStatsLoading(true);
      setPortalStatsError("");

      try {
        const response = await fetch(STATS_CSV_URL, { cache: "no-store" });

        if (!response.ok) {
          throw new Error(`No se pudo descargar el CSV (${response.status}).`);
        }

        const csvText = await response.text();
        const allStats = parsePlayerStatsCSV(csvText);
        const stats = getPlayerStats(allStats, nick);

        if (!active) return;

        setPortalStats(stats);
        if (!stats) {
          setPortalStatsError("SIN ESTADÍSTICAS REGISTRADAS");
        }
      } catch (statsError) {
        console.error("Error cargando estadísticas del portal:", statsError);
        if (active) {
          setPortalStats(null);
          setPortalStatsError("NO SE PUDIERON CARGAR LAS ESTADÍSTICAS");
        }
      } finally {
        if (active) setPortalStatsLoading(false);
      }
    };

    loadPortalStats();

    return () => {
      active = false;
    };
  }, [
    ownProfile?.nick,
    user?.displayName,
    user?.email,
    showCompetitionMenu
  ]);

  const togglePortalStats = () => {
    setPortalStatsExpanded((expanded) => !expanded);
  };

  // =========================================
  // CERRAR SESIÓN
  // =========================================

  const handleLogout =
    async () => {
      try {
        await signOut(auth);

        setMode(null);
        setActiveSection("inicio");
        setShowCompetitionMenu(false);
        setNotificationsOpen(false);
        setNotifications([]);
        setMessage(
          "Has cerrado sesión correctamente."
        );
        setError("");

        resetOwnProfile();
      } catch (err) {
        console.error(
          "Error al cerrar sesión:",
          err
        );

        setError(
          "No se pudo cerrar la sesión. Inténtalo nuevamente."
        );
      }
    };

  // =========================================
  // ENTRAR AL CAMPEONATO
  // =========================================

  const enterChampionship =
    () => {
      if (!user) {
        openMode("login");
        return;
      }

      setShowCompetitionMenu(true);
      setActiveSection("inicio");
      setNotificationsOpen(false);

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    };

  // =========================================
  // NAVEGACIÓN
  // =========================================

  const navigateTo =
    (section) => {
      setActiveSection(section);

      setShowCompetitionMenu(true);
      setNotificationsOpen(false);
      setExpandedTeam(null);

      closePlayerView();

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    };

  const returnToWelcome =
    () => {
      setShowCompetitionMenu(false);
      setActiveSection("inicio");
      setNotificationsOpen(false);
      setExpandedTeam(null);

      closePlayerView();

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    };

  // =========================================
  // PANEL NOTIFICACIONES
  // =========================================

  const renderNotifications =
    () => (
      <div className="menu-notifications-panel">
        <div className="notifications-heading">
          <div>
            <h3>
              NOTIFICACIONES
            </h3>

            <p>
              CENTRO DE AVISOS
            </p>
          </div>

          <button
            onClick={() =>
              setNotificationsOpen(false)
            }
            aria-label="Cerrar notificaciones"
          >
            ✕
          </button>
        </div>

        <div
          style={{
            height: "2px",
            background:
              "linear-gradient(90deg, #00D9FF, transparent)",
            margin: "10px 0"
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
            marginBottom: "10px",
            gap: "8px"
          }}
        >
          <span
            style={{
              color: "#8EA6BA",
              fontSize: "11px",
              fontWeight: "700"
            }}
          >
            {unreadNotifications} SIN LEER
          </span>

          {notifications.length >
            0 && (
            <button
              type="button"
              onClick={
                deleteAllNotifications
              }
              disabled={
                notificationAction
              }
              style={{
                background:
                  "transparent",
                border: "none",
                color: "#FF6677",
                fontSize: "10px",
                fontWeight: "700",
                cursor: "pointer",
                padding: "4px"
              }}
            >
              ELIMINAR TODAS
            </button>
          )}
        </div>

        <div className="notifications-list">
          {notificationsLoading && (
            <div className="notifications-empty">
              CARGANDO NOTIFICACIONES...
            </div>
          )}

          {!notificationsLoading &&
            !notificationError &&
            notifications.length ===
              0 && (
              <div className="notifications-empty">
                No tienes
                notificaciones
                todavía.
              </div>
            )}

          {notifications.map(
            (notification) => {
              const unread =
                notification.leida !==
                true;

              return (
                <article
                  key={
                    notification.id
                  }
                  onClick={() =>
                    markNotificationAsRead(
                      notification
                    )
                  }
                  className={`notification-item ${
                    unread
                      ? "unread"
                      : ""
                  }`}
                >
                  <div className="notification-item-content">
                    <div className="notification-item-title">
                      {unread && (
                        <span className="notification-unread-dot" />
                      )}

                      <strong>
                        {notification.titulo ||
                          "AVISO DE LIGA4VS4"}
                      </strong>
                    </div>

                    <p>
                      {notification.mensaje ||
                        ""}
                    </p>

                    <small>
                      {formatNotificationDate(
                        notification.createdAt
                      )}
                    </small>

                    {unread && (
                      <div className="notification-read-hint">
                        TOCA PARA MARCAR COMO LEÍDA
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label="Eliminar notificación"
                    disabled={
                      notificationAction
                    }
                    onClick={(event) => {
                      event.stopPropagation();

                      deleteNotification(
                        notification.id
                      );
                    }}
                    className="notification-delete"
                  >
                    ×
                  </button>
                </article>
              );
            }
          )}
        </div>

        {notificationError && (
          <p className="notification-error">
            {notificationError}
          </p>
        )}

        <div className="notifications-footer">
          LIGA 4VS4 • SISTEMA DE AVISOS
        </div>
      </div>
    );

  // =========================================
  // TARJETA DE EQUIPO
  // =========================================

  const renderTeamRoster =
    (team) => {
      const teamPlayers =
        getPlayersForTeam(team);

      const shield =
        getTeamShield(team);

      const isExpanded =
        expandedTeam === team;

      return (
        <article
          className={`teams-card ${
            isExpanded
              ? "expanded"
              : ""
          }`}
          key={team}
          onClick={() =>
            toggleCompetitionTeam(
              team
            )
          }
          aria-expanded={
            isExpanded
          }
        >
          <div className="teams-card-top">
            <div className="teams-shield-wrap">
              {shield ? (
                <img
                  src={shield}
                  alt={`Escudo ${team}`}
                  className="teams-shield"
                  onError={(
                    event
                  ) => {
                    event.currentTarget.style.display =
                      "none";
                  }}
                />
              ) : (
                <span className="teams-shield-fallback">
                  {normalizeText(
                    team
                  ).slice(0, 2)}
                </span>
              )}
            </div>

            <h3 className="teams-name">
              {team}
            </h3>

            <button
              type="button"
              className="teams-toggle-button"
              onClick={(
                event
              ) => {
                event.stopPropagation();

                toggleCompetitionTeam(
                  team
                );
              }}
              aria-expanded={
                isExpanded
              }
            >
              VER PLANTILLA{" "}
              <strong>
                {isExpanded
                  ? "−"
                  : "+"}
              </strong>
            </button>
          </div>

          {isExpanded && (
            <div
              className="teams-roster"
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              {teamPlayers.length ===
              0 ? (
                <>
                  <div className="teams-player-row">
                    <span className="teams-player-number">
                      01
                    </span>

                    <span className="teams-player-name">
                      POR DEFINIR
                    </span>
                  </div>

                  <p className="teams-empty-roster">
                    SIN MÁS JUGADORES
                    ASIGNADOS
                  </p>
                </>
              ) : (
                <>
                  {teamPlayers.map(
                    (
                      player,
                      index
                    ) => (
                      <button
                        type="button"
                        className={`teams-player-row ${
                          index ===
                          0
                            ? "team-captain"
                            : ""
                        }`}
                        key={`${team}-${player.player}-${index}`}
                        onClick={() =>
                          openPlayerMenu(
                            player.player
                          )
                        }
                      >
                        <span className="teams-player-number">
                          {String(
                            index + 1
                          ).padStart(
                            2,
                            "0"
                          )}
                        </span>

                        <span className="teams-player-name">
                          {
                            player.player
                          }
                        </span>

                        {index ===
                          0 && (
                          <span className="teams-captain-label">
                            (CAPITÁN)
                          </span>
                        )}
                      </button>
                    )
                  )}

                  {teamPlayers.length ===
                    1 && (
                    <p className="teams-empty-roster">
                      SIN MÁS JUGADORES
                      ASIGNADOS
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </article>
      );
    };

  // =========================================
  // NICK DEL JUGADOR PARA LA PLACA VERTICAL
  // =========================================

  const menuPlayerNick = String(
    ownProfile?.nick ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "JUGADOR"
  ).trim().toUpperCase();

  const menuPlayerNickLetters = Array.from(
    menuPlayerNick.replace(/\s+/g, "")
  );

  const menuPlayerNickFontSize = Math.max(
    8,
    Math.min(18, 170 / Math.max(menuPlayerNickLetters.length, 1))
  );

  // =========================================
  // MENÚ PRINCIPAL
  // =========================================

  const renderMenu =
    () => (
      <section
        className="competition-menu"
        style={{
          position: "relative",
          overflow: "visible"
        }}
      >
        {/* Ajuste vertical exclusivo de las seis tarjetas en móviles. */}
        <style>{`
          /* Panel de avisos tipo cristal: deja ver el personaje y el portal detrás. */
          .menu-notifications-panel {
            background: rgba(3, 16, 30, .48) !important;
            -webkit-backdrop-filter: blur(3px) saturate(125%) !important;
            backdrop-filter: blur(3px) saturate(125%) !important;
            border: 1px solid rgba(0, 217, 255, .72) !important;
            box-shadow: 0 0 22px rgba(0, 217, 255, .22), inset 0 0 24px rgba(0, 217, 255, .055) !important;
          }

          .menu-notifications-panel .notification-item {
            background: rgba(4, 25, 43, .42) !important;
            -webkit-backdrop-filter: blur(2px) !important;
            backdrop-filter: blur(2px) !important;
          }

          /* La mascota sube y gira suavemente sin girar el contador rojo. */
          .menu-notifications-mascot img {
            transform: scaleX(-1) !important;
            animation: none !important;
          }

          /* Placa vertical del nick: ocupa desde el inicio del portal
             hasta el borde superior de la primera fila de tarjetas. */
          .menu-player-nick-plate {
            position: absolute;
            left: 3px;
            top: 0;
            bottom: 0;
            width: clamp(34px, 9vw, 43px);
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-evenly;
            padding: 8px 3px 12px;
            overflow: hidden;
            opacity: 1;
            visibility: visible;
            transform: translateX(0);
            transition: opacity .35s ease, transform .4s ease, visibility .35s ease;
            border: 1px solid rgba(0, 224, 255, .82);
            border-top: 2px solid rgba(232, 248, 255, .95);
            border-bottom: 2px solid rgba(255, 49, 72, .95);
            border-radius: 10px 10px 5px 5px;
            background:
              linear-gradient(180deg, rgba(220, 232, 244, .18), transparent 17%, rgba(10, 13, 22, .93) 46%, rgba(90, 0, 15, .72) 100%),
              linear-gradient(90deg, rgba(0, 0, 0, .96), rgba(28, 35, 48, .88) 48%, rgba(0, 0, 0, .96));
            box-shadow:
              0 0 8px rgba(0, 217, 255, .42),
              0 0 15px rgba(255, 35, 58, .28),
              inset 0 0 10px rgba(0, 217, 255, .13),
              inset 0 0 15px rgba(255, 30, 50, .12);
            z-index: 7;
            pointer-events: none;
          }

          .menu-player-nick-letters {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-evenly;
            min-height: 0;
          }

          .menu-player-nick-letter {
            display: block;
            color: #F1F5FA;
            font-family: "Orbitron", "Rajdhani", "Arial Black", sans-serif;
            font-size: var(--nick-letter-size, 15px);
            font-weight: 1000;
            line-height: .9;
            letter-spacing: -.8px;
            -webkit-text-stroke: .35px rgba(255, 255, 255, .8);
            text-shadow:
              0 1px 0 #697789,
              0 0 3px rgba(255, 255, 255, .95),
              0 0 7px rgba(255, 45, 65, .95),
              0 0 12px rgba(255, 0, 35, .55);
          }

          .menu-player-nick-plate::before {
            content: "";
            position: absolute;
            inset: 5px 5px;
            border-left: 1px solid rgba(255, 63, 83, .7);
            border-right: 1px solid rgba(0, 220, 255, .35);
            pointer-events: none;
          }

          .menu-player-nick-plate::after {
            content: "◆";
            position: absolute;
            bottom: 2px;
            left: 50%;
            transform: translateX(-50%);
            color: #FF405B;
            font-size: 8px;
            text-shadow: 0 0 7px #FF173C;
          }

          @media (max-width: 700px) {
            /* Acerca las seis tarjetas a la plataforma del portal. */
            .menu-top {
              min-height: 195px !important;
              height: 195px !important;
            }

            .competition-grid {
              grid-template-rows: repeat(3, 94px) !important;
              gap: 6px !important;
              margin-top: 0 !important;
            }

            .competition-card {
              min-height: 0 !important;
              height: 94px !important;
              padding: 6px 4px 5px !important;
              gap: 2px !important;
              justify-content: flex-start !important;
            }

            .competition-card-art {
              height: 31px !important;
              min-height: 31px !important;
              font-size: clamp(30px, 8vw, 38px) !important;
              flex: 0 0 31px !important;
            }

            .competition-card-title {
              min-height: 21px !important;
              padding: 1px 2px !important;
              font-size: clamp(6.5px, 1.85vw, 8.5px) !important;
              line-height: 1.05 !important;
            }

            .competition-card-subtitle {
              min-height: 17px !important;
              padding: 2px 2px !important;
              font-size: clamp(6px, 1.55vw, 7.5px) !important;
              line-height: 1 !important;
            }

            .competition-card-arrow {
              right: 6px !important;
              bottom: 10px !important;
              font-size: 16px !important;
            }
          }

          @media (max-width: 360px) {
            .competition-grid {
              grid-template-rows: repeat(3, 88px) !important;
              gap: 5px !important;
            }

            .competition-card {
              height: 88px !important;
              padding: 5px 3px 4px !important;
            }

            .competition-card-art {
              height: 28px !important;
              min-height: 28px !important;
              flex-basis: 28px !important;
              font-size: 30px !important;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .menu-notifications-mascot img { animation: none !important; }
          }
        `}</style>
        <div
          className="menu-top"
          style={{
            position: "relative",
            minHeight: "285px",
            height: "285px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            overflow: "visible",
            zIndex: 1
          }}
        >

          {/* Nick del jugador en placa vertical, alineada con la primera fila. */}
          <aside
            className={`menu-player-nick-plate ${
              portalStatsExpanded ? "is-hidden" : ""
            }`}
            aria-label={`Jugador ${menuPlayerNick}`}
            title={menuPlayerNick}
            style={{
              "--nick-letter-size": `${menuPlayerNickFontSize}px`
            }}
          >
            <div className="menu-player-nick-letters">
              {menuPlayerNickLetters.map((letter, index) => (
                <span
                  className="menu-player-nick-letter"
                  key={`${letter}-${index}`}
                >
                  {letter}
                </span>
              ))}
            </div>
          </aside>

          {/* =====================================
              PORTAL DE TELETRANSPORTE + OPERADOR
              El personaje emerge desde abajo hacia arriba.
              Solo afecta al personaje y al portal.
          ====================================== */}

          <div
            className={`menu-sponsor menu-portal-scene ${
              portalStatsExpanded ? "stats-expanded" : ""
            }`}
            style={{
              position: "absolute",
              left: "50%",
              top: "-65px",
              transform: "translateX(-50%)",
              width: "100%",
              height: "330px",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              overflow: "visible",
              pointerEvents: "none",
              zIndex: 2
            }}
          >
            <div className="menu-portal-halo" aria-hidden="true">
              <span className="menu-portal-halo-inner" />
              <span className="menu-portal-halo-core" />
            </div>

            <div className="menu-portal-beams" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>

            {/* Líneas holográficas y métricas que se despliegan detrás del operador. */}
            <div
              className="menu-portal-stats"
              id="menu-portal-stats"
              aria-hidden={!portalStatsExpanded}
            >
              <div className="menu-portal-stat menu-stat-kills">
                <span>BAJAS</span>
                <strong>{portalStatsLoading ? "···" : portalStats ? formatNumber(portalStats.kills) : "--"}</strong>
              </div>
              <div className="menu-portal-stat menu-stat-deaths">
                <span>MUERTES</span>
                <strong>{portalStatsLoading ? "···" : portalStats ? formatNumber(portalStats.deaths) : "--"}</strong>
              </div>
              <div className="menu-portal-stat menu-stat-assists">
                <span>ASISTENCIAS</span>
                <strong>{portalStatsLoading ? "···" : portalStats ? formatNumber(portalStats.assists) : "--"}</strong>
              </div>
              <div className="menu-portal-stat menu-stat-kd">
                <span>K/D</span>
                <strong>{portalStatsLoading ? "···" : portalStats ? formatNumber(portalStats.kd, 2) : "--"}</strong>
              </div>
              <div className="menu-portal-stat menu-stat-rank">
                <span>RANGO</span>
                <strong>{portalStatsLoading ? "···" : portalStats ? `#${portalStats.ranking}` : "--"}</strong>
              </div>
              {portalStatsError && !portalStatsLoading && (
                <small className="menu-portal-stats-message">
                  {portalStatsError}
                </small>
              )}
            </div>

            <button
              type="button"
              className="menu-portal-character"
              onClick={togglePortalStats}
              aria-label={portalStatsExpanded ? "Ocultar estadísticas del jugador" : "Mostrar estadísticas del jugador"}
              aria-expanded={portalStatsExpanded}
              aria-controls="menu-portal-stats"
              title="Toca para ver tus estadísticas"
            >
              <img
                src={
                  String(ownProfile?.operadorImagenUrl || "").trim().startsWith("https://")
                    ? ownProfile.operadorImagenUrl
                    : "/santa.png"
                }
                alt={
                  ownProfile?.operadorNombre
                    ? `Operador ${ownProfile.operadorNombre} de LIGA4VS4`
                    : "Operador de LIGA4VS4"
                }
                draggable="false"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                onError={(event) => {
                  const fallbackImage = "/santa.png";

                  if (event.currentTarget.src.endsWith(fallbackImage)) {
                    console.error(
                      "[LIGA4VS4] No se pudo cargar /santa.png. Revisa que el archivo esté exactamente en public/santa.png"
                    );
                    event.currentTarget.style.opacity = "0";
                    return;
                  }

                  console.warn(
                    "[LIGA4VS4] No se pudo cargar la imagen del operador. Se mostrará Santa como alternativa."
                  );

                  event.currentTarget.src = fallbackImage;
                  event.currentTarget.alt = "Operador de LIGA4VS4";
                }}
                style={{
                  position: "relative",
                  width: "auto",
                  height: "310px",
                  maxWidth: "none",
                  maxHeight: "none",
                  objectFit: "contain",
                  objectPosition: "center top",
                  display: "block",
                  transform: "translateY(-12px)",
                  filter:
                    "drop-shadow(0 0 10px rgba(0, 217, 255, 0.60)) drop-shadow(0 0 28px rgba(0, 150, 255, 0.35))",
                  zIndex: 1
                }}
              />
            </button>

            <div className="menu-portal-floor" aria-hidden="true">
              <span className="menu-portal-floor-inner" />
              <span className="menu-portal-floor-core" />
            </div>

            <style>{`
              .menu-portal-scene {
                isolation: isolate;
                background: radial-gradient(ellipse at 50% 55%, rgba(0,217,255,.34) 0%, rgba(0,150,255,.20) 30%, rgba(0,90,180,.09) 52%, transparent 74%);
                filter: drop-shadow(0 0 22px rgba(0,217,255,.24));
              }

              .menu-portal-halo {
                position: absolute;
                left: 50%;
                top: 2px;
                width: min(84vw, 340px);
                aspect-ratio: 1;
                transform: translateX(-50%);
                border: 2px solid rgba(0,220,255,.82);
                border-radius: 50%;
                z-index: 0;
                background: radial-gradient(circle, rgba(0,217,255,.25) 0%, rgba(0,145,230,.15) 43%, rgba(0,65,130,.08) 64%, transparent 76%);
                box-shadow: 0 0 15px rgba(0,225,255,1), inset 0 0 28px rgba(0,217,255,.55), 0 0 52px rgba(0,145,255,.52), 0 0 86px rgba(0,110,255,.22);
                animation: menuPortalHaloPulse 3.2s ease-in-out infinite;
              }

              .menu-portal-halo::before,
              .menu-portal-halo::after,
              .menu-portal-halo-inner {
                content: "";
                position: absolute;
                border-radius: 50%;
                pointer-events: none;
              }

              .menu-portal-halo::before {
                inset: 8px;
                border: 2px dashed rgba(0,220,255,.68);
                box-shadow: 0 0 9px rgba(0,217,255,.55);
                animation: menuPortalRotate 24s linear infinite;
              }

              .menu-portal-halo::after {
                inset: 19px;
                border: 1px solid rgba(92,235,255,.55);
                box-shadow: inset 0 0 18px rgba(0,217,255,.24), 0 0 12px rgba(0,217,255,.22);
              }

              .menu-portal-halo-inner {
                inset: 31px;
                border: 1px solid rgba(0,190,255,.42);
                box-shadow: inset 0 0 24px rgba(0,217,255,.16);
              }

              .menu-portal-halo-core {
                position: absolute;
                inset: 24%;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(0,217,255,.16), transparent 72%);
                filter: blur(8px);
              }

              /* El operador se mantiene delante de los indicadores y es el botón de despliegue. */
              .menu-portal-character {
                position: relative;
                z-index: 5;
                height: 310px;
                display: flex;
                justify-content: center;
                align-items: flex-start;
                border: 0;
                padding: 0;
                margin: 0;
                color: inherit;
                background: transparent;
                appearance: none;
                -webkit-appearance: none;
                cursor: pointer;
                pointer-events: auto;
                animation: menuPortalCharacterLift 1.75s cubic-bezier(.16,.76,.24,1) both;
                will-change: transform;
                -webkit-tap-highlight-color: transparent;
              }

              .menu-portal-character:focus-visible {
                outline: 2px solid rgba(0, 230, 255, .95);
                outline-offset: -8px;
                border-radius: 18px;
              }

              /* Rayos detrás del personaje: se abren desde el centro hacia los lados. */
              .menu-portal-stats {
                position: absolute;
                inset: 0;
                /* Paneles y rayos por delante del operador. */
                z-index: 7;
                pointer-events: none;
                opacity: 0;
                visibility: hidden;
                transition: opacity .42s ease, visibility .42s ease;
              }

              .menu-portal-stat {
                position: absolute;
                width: clamp(96px, 28vw, 138px);
                min-height: 62px;
                box-sizing: border-box;
                padding: 9px 10px 8px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                gap: 2px;
                border: 1px solid rgba(0, 225, 255, .82);
                border-left: 2px solid rgba(0, 225, 255, .98);
                border-radius: 7px;
                background: linear-gradient(110deg, rgba(2, 18, 32, .96), rgba(4, 36, 55, .82));
                box-shadow: 0 0 9px rgba(0, 217, 255, .5), inset 0 0 10px rgba(0, 217, 255, .12);
                color: #eafcff;
                text-align: left;
                opacity: 0;
                transform: translateX(0) scale(.82);
                transition: opacity .42s ease, transform .55s cubic-bezier(.2,.8,.2,1);
              }

              .menu-portal-stat span {
                color: #78eaff;
                font-size: clamp(10px, 2.8vw, 13px);
                line-height: 1.08;
                font-weight: 900;
                letter-spacing: .8px;
              }

              .menu-portal-stat strong {
                color: #fff;
                font-size: clamp(22px, 5.8vw, 29px);
                line-height: 1.08;
                font-weight: 1000;
                text-shadow: 0 0 8px rgba(0, 217, 255, .8);
                font-variant-numeric: tabular-nums;
              }

              .menu-stat-kills { top: 88px; left: 2%; }
              .menu-stat-deaths { top: 163px; left: 2%; border-left-color: rgba(255, 63, 85, .98); border-color: rgba(255, 63, 85, .75); box-shadow: 0 0 9px rgba(255, 45, 75, .36), inset 0 0 10px rgba(255, 45, 75, .1); }
              .menu-stat-assists { top: 88px; right: 2%; border-left: 1px solid rgba(0, 225, 255, .82); border-right: 2px solid rgba(0, 225, 255, .98); text-align: right; }
              .menu-stat-kd { top: 163px; right: 2%; border-left: 1px solid rgba(255, 63, 85, .75); border-right: 2px solid rgba(255, 63, 85, .98); text-align: right; border-color: rgba(255, 63, 85, .75); }
              .menu-stat-rank { top: 224px; left: 50%; width: 112px; min-height: 52px; transform: translate(-50%, 0) scale(.82); text-align: center; align-items: center; border-color: rgba(255, 205, 86, .9); box-shadow: 0 0 11px rgba(255, 190, 65, .38), inset 0 0 10px rgba(255, 190, 65, .12); }
              .menu-stat-rank span { color: #ffd77a; }

              .menu-stat-kills::after,
              .menu-stat-deaths::after,
              .menu-stat-assists::before,
              .menu-stat-kd::before {
                content: "";
                position: absolute;
                top: 50%;
                width: clamp(22px, 8vw, 46px);
                height: 2px;
                background: linear-gradient(90deg, rgba(0, 217, 255, .95), rgba(0, 217, 255, .08));
                box-shadow: 0 0 7px rgba(0, 217, 255, .9);
              }
              .menu-stat-kills::after, .menu-stat-deaths::after { left: 100%; }
              .menu-stat-assists::before, .menu-stat-kd::before { right: 100%; transform: rotate(180deg); }
              .menu-stat-deaths::after, .menu-stat-kd::before { background: linear-gradient(90deg, rgba(255, 60, 82, .95), rgba(255, 60, 82, .08)); box-shadow: 0 0 7px rgba(255, 60, 82, .8); }

              .menu-portal-stats-message {
                position: absolute;
                left: 50%;
                top: 268px;
                transform: translateX(-50%);
                width: 80%;
                color: #ffb5bf;
                font-size: 7px;
                font-weight: 900;
                text-align: center;
                letter-spacing: .4px;
                text-shadow: 0 0 7px rgba(255, 40, 70, .7);
              }

              .menu-portal-scene.stats-expanded .menu-portal-stats {
                opacity: 1;
                visibility: visible;
              }

              .menu-portal-scene.stats-expanded .menu-portal-stat {
                opacity: 1;
                transform: translateX(0) scale(1);
              }

              .menu-portal-scene.stats-expanded .menu-stat-kills,
              .menu-portal-scene.stats-expanded .menu-stat-deaths {
                transform: translateX(0) scale(1);
              }

              .menu-portal-scene.stats-expanded .menu-stat-assists,
              .menu-portal-scene.stats-expanded .menu-stat-kd {
                transform: translateX(0) scale(1);
              }

              .menu-portal-scene.stats-expanded .menu-stat-rank {
                transform: translate(-50%, 0) scale(1);
              }

              .menu-player-nick-plate.is-hidden {
                opacity: 0;
                visibility: hidden;
                transform: translateX(-12px);
              }

              .menu-notifications.portal-notifications-hidden {
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
                transform: translateY(-10px) scale(.82) !important;
                transition: opacity .28s ease, transform .28s ease, visibility .28s ease !important;
              }

              .menu-portal-character img {
                clip-path: inset(100% 0 0 0);
                animation:
                  menuPortalCharacterReveal 1.75s cubic-bezier(.16,.76,.24,1) both,
                  menuPortalCharacterIdle 5.2s ease-in-out 1.75s infinite;
                will-change: clip-path, transform;
              }

              .menu-portal-beams {
                position: absolute;
                left: 50%;
                bottom: 31px;
                width: min(72%, 270px);
                height: 142px;
                transform: translateX(-50%);
                display: flex;
                justify-content: space-evenly;
                align-items: flex-end;
                z-index: 2;
                opacity: .94;
                filter: drop-shadow(0 0 9px #00dfff) drop-shadow(0 0 18px rgba(0,160,255,.7));
                overflow: hidden;
                -webkit-mask-image: linear-gradient(to top, transparent 0%, #000 22%, #000 78%, transparent 100%);
                mask-image: linear-gradient(to top, transparent 0%, #000 22%, #000 78%, transparent 100%);
              }

              .menu-portal-beams i {
                display: block;
                width: 2px;
                height: 100%;
                background: linear-gradient(to top, rgba(0,217,255,0), rgba(0,217,255,.9), rgba(175,250,255,.2));
                box-shadow: 0 0 8px rgba(0,217,255,.9);
                transform-origin: bottom;
                animation: menuPortalBeam 1.35s ease-in-out infinite alternate;
              }

              .menu-portal-beams i:nth-child(2n) { height: 76%; animation-delay: -.45s; }
              .menu-portal-beams i:nth-child(3n) { height: 88%; animation-delay: -.8s; }
              .menu-portal-beams i:nth-child(4n) { height: 62%; animation-delay: -.2s; }

              .menu-portal-floor {
                position: absolute;
                left: 50%;
                bottom: 0;
                width: min(98%, 460px);
                height: 66px;
                transform: translateX(-50%);
                border: 3px solid rgba(0,225,255,.98);
                border-radius: 50%;
                z-index: 4;
                background: radial-gradient(ellipse at center, rgba(130,250,255,.48) 0%, rgba(0,225,255,.27) 22%, rgba(0,140,220,.16) 49%, rgba(0,15,35,.08) 72%, transparent 100%);
                box-shadow: 0 0 11px #00eaff, 0 0 26px rgba(0,217,255,1), 0 0 58px rgba(0,145,255,.72), inset 0 0 19px rgba(0,225,255,.9);
                animation: menuPortalFloorPulse 2.4s ease-in-out infinite;
              }

              .menu-portal-floor {
                transform: translateX(-50%) perspective(520px) rotateX(7deg);
              }

              .menu-portal-floor::before,
              .menu-portal-floor::after,
              .menu-portal-floor-inner {
                content: "";
                position: absolute;
                inset: 5px 13px;
                border: 1px solid rgba(130,245,255,.9);
                border-radius: 50%;
                box-shadow: 0 0 8px rgba(0,217,255,.75);
              }

              .menu-portal-floor::after {
                inset: -8px 19px;
                border-color: rgba(0,170,255,.62);
                filter: blur(1px);
              }

              .menu-portal-floor-inner {
                inset: 12px 28px;
                border-color: rgba(0,220,255,.55);
              }

              .menu-portal-floor-core {
                position: absolute;
                left: 50%;
                top: 50%;
                width: 42%;
                height: 35%;
                transform: translate(-50%,-50%);
                border-radius: 50%;
                background: rgba(0,235,255,.55);
                filter: blur(13px);
              }

              @keyframes menuPortalCharacterLift {
                0% { transform: translateY(42px) scale(.97); }
                68% { transform: translateY(-5px) scale(1.01); }
                100% { transform: translateY(0) scale(1); }
              }

              @keyframes menuPortalCharacterReveal {
                0% { clip-path: inset(100% 0 0 0); }
                72% { clip-path: inset(5% 0 0 0); }
                100% { clip-path: inset(0 0 0 0); }
              }

              /* Movimiento suave de reposo para todos los operadores */
              @keyframes menuPortalCharacterIdle {
                0%, 100% { transform: translate3d(0, -12px, 0) rotate(0deg); }
                25% { transform: translate3d(0, -17px, 0) rotate(-.55deg); }
                50% { transform: translate3d(0, -13px, 0) rotate(.35deg); }
                75% { transform: translate3d(0, -8px, 0) rotate(.65deg); }
              }

              @keyframes menuPortalRotate {
                to { transform: rotate(360deg); }
              }

              @keyframes menuPortalHaloPulse {
                0%, 100% { opacity: .76; filter: brightness(.9); }
                50% { opacity: 1; filter: brightness(1.3); }
              }

              @keyframes menuPortalFloorPulse {
                0%, 100% { box-shadow: 0 0 9px #00eaff, 0 0 22px rgba(0,217,255,.82), 0 0 42px rgba(0,145,255,.42), inset 0 0 12px rgba(0,225,255,.58); }
                50% { box-shadow: 0 0 13px #00eaff, 0 0 30px rgba(0,217,255,1), 0 0 58px rgba(0,145,255,.7), inset 0 0 20px rgba(0,225,255,.9); }
              }

              @keyframes menuPortalBeam {
                from { transform: scaleY(.45); opacity: .35; }
                to { transform: scaleY(1); opacity: 1; }
              }

              @media (prefers-reduced-motion: reduce) {
                .menu-portal-stats,
                .menu-portal-stat,
                .menu-player-nick-plate {
                  transition: none !important;
                }
                .menu-portal-character,
                .menu-portal-character img,
                .menu-portal-halo,
                .menu-portal-halo::before,
                .menu-portal-floor,
                .menu-portal-beams i {
                  animation: none !important;
                }
                .menu-portal-character img { clip-path: none; }
              }
            `}</style>
          </div>

          {/* =====================================
              NOTIFICACIONES: CAMPANA / MASCOTA
              Sin pendientes: campana
              Con pendientes: mascota animada
              Archivo: public/mascota_sola_fondo_transparente.gif
          ====================================== */}

          <button
            type="button"
            className={`menu-notifications ${
              unreadNotifications > 0
                ? "menu-notifications-mascot"
                : ""
            } ${portalStatsExpanded ? "portal-notifications-hidden" : ""}`}
            onClick={() =>
              setNotificationsOpen(
                (previous) =>
                  !previous
              )
            }
            aria-label={
              unreadNotifications > 0
                ? `Abrir notificaciones. ${unreadNotifications} sin leer`
                : "Abrir notificaciones"
            }
            title={
              unreadNotifications > 0
                ? `${unreadNotifications} notificación(es) sin leer`
                : "Notificaciones"
            }
            style={{
              position: "absolute",
              right: "4px",
              top: "-12px",
              transform: "none",
              zIndex: 20,
              margin: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "visible"
            }}
          >
            {unreadNotifications > 0 ? (
              <img
                src="/mascota_sola_fondo_transparente.gif"
                alt="Mascota de LIGA 4VS4 anunciando notificaciones"
                draggable="false"
                style={{
                  display: "block",
                  width: "58px",
                  height: "58px",
                  objectFit: "contain",
                  transform: "scaleX(-1)",
                  pointerEvents: "none",
                  filter:
                    "drop-shadow(0 0 5px rgba(0, 217, 255, 0.75))"
                }}
                onError={(event) => {
                  console.error(
                    "[LIGA4VS4] No se pudo cargar /mascota_sola_fondo_transparente.gif. Comprueba que esté dentro de public."
                  );
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span aria-hidden="true">🔔</span>
            )}

            {unreadNotifications > 0 && (
              <span className="notification-counter">
                {unreadNotifications > 99
                  ? "99+"
                  : unreadNotifications}
              </span>
            )}
          </button>
        </div>

        {notificationsOpen &&
          renderNotifications()}

        <div
          className="competition-grid"
          style={{
            position: "relative",
            zIndex: 11,
            marginTop: "0px"
          }}
        >
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`competition-card competition-card-${item.id}`}
              onClick={() => navigateTo(item.id)}
              style={{
                minHeight: "0",
                height: "94px",
                paddingTop: "6px",
                paddingBottom: "5px"
              }}
            >
              <span className="competition-card-snow" aria-hidden="true" />
              <span className="competition-card-ribbon" aria-hidden="true" />
              <span className="competition-card-snowflake competition-card-snowflake-top" aria-hidden="true">❄</span>
              <span className="competition-card-snowflake competition-card-snowflake-bottom" aria-hidden="true">❄</span>

              <span className="competition-card-art" aria-hidden="true">
                {item.icon}
              </span>

              <span className="competition-card-title">
                {item.title}
              </span>

              <span className="competition-card-subtitle">
                {item.subtitle}
              </span>

              <span className="competition-card-arrow" aria-hidden="true">»</span>
            </button>
          ))}

          {/* Precarga de las imágenes para que los cambios de pose sean fluidos */}
          <link rel="preload" as="image" href="/Personaje%20cayendo.webp" fetchPriority="high" />
          <link rel="preload" as="image" href="/Personaje%20golpeando%20el%20suelo.webp" fetchPriority="high" />
          <link rel="preload" as="image" href="/Personaje%20de%20pie.webp" fetchPriority="high" />
        </div>

        <button
          type="button"
          className="return-welcome-button"
          onClick={
            returnToWelcome
          }
          style={{
            position: "relative",
            zIndex: 12
          }}
        >
          VOLVER A LA PANTALLA
          PRINCIPAL
        </button>
      </section>
    );

  // =========================================
  // PANTALLA EQUIPOS
  // =========================================

  const renderTeams =
    () => (
      <section className="teams-screen">
        {playersLoading &&
        players.length === 0 ? (
          <div className="teams-loading">
            <span className="matches-spinner" />

            <p>
              CARGANDO
              PLANTILLAS...
            </p>
          </div>
        ) : (
          <>
            {playersError && (
              <div
                className="matches-state matches-error"
                style={{
                  marginBottom:
                    "14px"
                }}
              >
                <p>
                  {playersError}
                </p>

                <small
                  style={{
                    display:
                      "block",
                    marginTop:
                      "8px",
                    color:
                      "#AABBCB"
                  }}
                >
                  Revisa la
                  consola del
                  navegador para
                  ver el
                  diagnóstico del
                  CSV.
                </small>

                <button
                  type="button"
                  className="primary-button"
                  style={{
                    marginTop:
                      "12px"
                  }}
                  onClick={() =>
                    window.location.reload()
                  }
                >
                  REINTENTAR
                  CARGA
                </button>
              </div>
            )}

            {!playersError &&
              players.length >
                0 && (
                <p
                  style={{
                    color:
                      "#8EA6BA",
                    fontSize:
                      "11px",
                    textAlign:
                      "center",
                    margin:
                      "0 0 12px"
                  }}
                >
                  {
                    players.length
                  }{" "}
                  JUGADORES
                  REGISTRADOS
                </p>
              )}

            <div className="teams-grid">
              {TEAMS.map(
                (team) =>
                  renderTeamRoster(
                    team
                  )
              )}
            </div>
          </>
        )}
      </section>
    );

  // =========================================
  // CENTRO DE TOPS / HALL OF FAME
  // =========================================

  const topCategoryConfig = {
    kills: { label: "TOP BAJAS", icon: "🎯", field: "kills", unit: "BAJAS", color: "cyan" },
    assists: { label: "TOP ASISTENCIAS", icon: "🤝", field: "assists", unit: "ASISTENCIAS", color: "blue" },
    time: { label: "TOP TIEMPO EN PUNTO", icon: "⏱️", field: "timeInPointSeconds", unit: "TIEMPO", color: "violet" },
    mvps: { label: "TOP MVP", icon: "👑", field: "mvps", unit: "MVP", color: "gold" }
  };

  const renderTopShowcase = () => {
    const config = topCategoryConfig[topCategory];
    const hasMetric = topStats.length > 0 && (
      topCategory === "kills" ||
      topCategory === "assists" ||
      (topCategory === "time" && topStats.some((item) => item.hasTimeInPoint)) ||
      (topCategory === "mvps" && topStats.some((item) => item.hasMvps))
    );

    const rankedPlayers = hasMetric
      ? [...topStats]
          .filter((item) => Number(item[config.field]) > 0)
          .sort((a, b) =>
            Number(b[config.field] || 0) - Number(a[config.field] || 0) ||
            b.kills - a.kills ||
            a.normalizedPlayer.localeCompare(b.normalizedPlayer)
          )
          .slice(0, 3)
      : [];

    const podiumOrder = [rankedPlayers[1], rankedPlayers[0], rankedPlayers[2]];
    const formatTopMetric = (player) => topCategory === "time"
      ? formatDuration(player.timeInPointSeconds)
      : formatNumber(player[config.field]);

    return (
      <section className="liga-top-hall" aria-label="Centro de Tops LIGA 4VS4">
        <style>{`
          .liga-top-hall{width:min(100%,1100px);margin:0 auto;padding:24px 14px 38px;box-sizing:border-box;color:#eafaff;position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 50% 15%,rgba(0,180,255,.17),transparent 48%),linear-gradient(180deg,#071522 0%,#030810 72%);border:1px solid rgba(0,220,255,.28);border-radius:22px;box-shadow:0 0 28px rgba(0,190,255,.13),inset 0 0 35px rgba(0,160,255,.07)}
          .liga-top-hall:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.24;background:repeating-linear-gradient(115deg,transparent 0 42px,rgba(0,210,255,.12) 43px,transparent 45px 88px);mask-image:linear-gradient(to bottom,#000,transparent 78%)}
          .liga-top-head,.liga-top-podium,.liga-top-controls,.liga-top-note{position:relative;z-index:1}
          .liga-top-kicker{text-align:center;letter-spacing:.34em;font-size:10px;color:#58eaff;text-shadow:0 0 12px #00cfff;font-weight:800}
          .liga-top-title{text-align:center;font-size:clamp(25px,5vw,42px);font-weight:1000;letter-spacing:.08em;margin:8px 0 4px;text-transform:uppercase;text-shadow:0 0 18px rgba(0,210,255,.55)}
          .liga-top-subtitle{text-align:center;color:#9bb9ca;font-size:11px;letter-spacing:.16em;margin:0 0 20px}
          .liga-top-podium{display:grid;grid-template-columns:1fr 1.14fr 1fr;gap:9px;align-items:end;max-width:850px;margin:0 auto 22px;min-height:300px}
          .liga-top-player{position:relative;min-width:0;text-align:center;border:1px solid rgba(0,205,255,.55);border-radius:16px 16px 10px 10px;padding:13px 8px 14px;background:linear-gradient(180deg,rgba(11,55,79,.94),rgba(3,13,25,.98));box-shadow:0 0 18px rgba(0,190,255,.18),inset 0 0 18px rgba(0,200,255,.09);animation:ligaTopRise .55s both;overflow:hidden}
          .liga-top-player:after{content:"";position:absolute;inset:0 0 auto;height:3px;background:linear-gradient(90deg,transparent,#a5f8ff,transparent);box-shadow:0 0 13px #00dfff}
          .liga-top-player.rank-1{min-height:285px;border-color:#ffc83d;box-shadow:0 0 28px rgba(255,190,30,.28),inset 0 0 22px rgba(255,190,30,.11);background:linear-gradient(180deg,rgba(94,65,12,.62),rgba(8,17,27,.98))}
          .liga-top-player.rank-2{min-height:240px;border-color:#6bdfff}
          .liga-top-player.rank-3{min-height:218px;border-color:#ff9a54}
          .liga-top-crown{font-size:24px;line-height:1.1;filter:drop-shadow(0 0 8px #ffc83d)}
          .liga-top-rank{font-size:11px;letter-spacing:.2em;font-weight:900;color:#aeefff;margin:4px 0 8px}
          .rank-1 .liga-top-rank{color:#ffd76a}
          .liga-top-avatar{width:clamp(66px,13vw,112px);height:clamp(66px,13vw,112px);margin:0 auto 9px;border-radius:50%;display:grid;place-items:center;position:relative;background:radial-gradient(circle at 35% 25%,#2a7895,#071827 70%);border:2px solid #62eaff;box-shadow:0 0 16px rgba(0,220,255,.65),inset 0 0 18px rgba(0,220,255,.25);font-size:clamp(25px,5vw,43px);font-weight:1000;color:#eaffff;text-shadow:0 0 10px #00cfff}
          .rank-1 .liga-top-avatar{width:clamp(82px,16vw,132px);height:clamp(82px,16vw,132px);border-color:#ffd45c;box-shadow:0 0 25px rgba(255,195,45,.72),inset 0 0 20px rgba(255,190,40,.25)}
          .liga-top-shield{position:absolute;width:27px;height:27px;object-fit:contain;right:-5px;bottom:-3px;filter:drop-shadow(0 0 5px #00dfff)}
          .liga-top-nick{font-size:clamp(12px,2vw,17px);font-weight:1000;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:uppercase}
          .liga-top-team{font-size:9px;letter-spacing:.12em;color:#9bd8e8;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
          .liga-top-value{font-size:clamp(20px,4vw,30px);font-weight:1000;margin-top:9px;color:#fff;text-shadow:0 0 12px #00dfff}
          .rank-1 .liga-top-value{color:#ffdc73;text-shadow:0 0 14px #ffb800}
          .liga-top-unit{font-size:8px;letter-spacing:.2em;color:#8eb6c7}
          .liga-top-empty{grid-column:1/-1;align-self:center;text-align:center;padding:34px 16px;border:1px dashed rgba(0,210,255,.38);border-radius:16px;background:rgba(0,20,35,.55);color:#a7c6d5;letter-spacing:.08em;font-size:12px;line-height:1.8}
          .liga-top-controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 auto;max-width:900px}
          .liga-top-control{min-width:0;min-height:82px;border:1px solid rgba(0,210,255,.45);border-radius:14px;padding:10px 5px;background:linear-gradient(145deg,rgba(8,42,62,.98),rgba(3,12,24,.98));color:#dffaff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 0 12px rgba(0,190,255,.12),inset 0 0 12px rgba(0,180,255,.08);transition:transform .22s,border-color .22s,box-shadow .22s,background .22s; -webkit-tap-highlight-color:transparent}
          .liga-top-control:hover{transform:translateY(-4px);border-color:#8af5ff;box-shadow:0 0 20px rgba(0,220,255,.38)}
          .liga-top-control.active{transform:translateY(-5px);border-color:#b4fbff;background:linear-gradient(145deg,rgba(0,105,139,.98),rgba(3,18,34,.98));box-shadow:0 0 8px #00dfff,0 0 24px rgba(0,210,255,.55),inset 0 0 18px rgba(0,220,255,.22)}
          .liga-top-control-icon{font-size:25px;filter:drop-shadow(0 0 7px rgba(0,220,255,.8))}
          .liga-top-control-label{font-size:clamp(7px,1.4vw,10px);font-weight:900;letter-spacing:.06em;text-align:center;line-height:1.35}
          .liga-top-note{text-align:center;color:#7195a7;font-size:9px;letter-spacing:.12em;margin:17px 0 0;line-height:1.6}
          .liga-top-status{color:#ffc96a}
          @keyframes ligaTopRise{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
          @media(max-width:520px){.liga-top-hall{padding:20px 9px 28px;border-radius:16px}.liga-top-podium{gap:5px;min-height:250px}.liga-top-player{padding:11px 4px 12px}.liga-top-player.rank-1{min-height:242px}.liga-top-player.rank-2{min-height:208px}.liga-top-player.rank-3{min-height:190px}.liga-top-controls{gap:6px}.liga-top-control{min-height:75px;border-radius:11px}.liga-top-control-icon{font-size:21px}.liga-top-team{font-size:8px;letter-spacing:.04em}.liga-top-rank{font-size:9px}.liga-top-unit{font-size:7px}}
          @media(prefers-reduced-motion:reduce){.liga-top-player,.liga-top-control{animation:none;transition:none}}
        `}</style>

        <header className="liga-top-head">
          <div className="liga-top-kicker">LIGA 4VS4 • CENTRO DE COMPETICIÓN</div>
          <h1 className="liga-top-title">HALL OF FAME</h1>
          <p className="liga-top-subtitle">LEYENDAS • RÉCORDS • DOMINIO</p>
        </header>

        <div className="liga-top-podium" key={topCategory}>
          {topStatsLoading ? (
            <div className="liga-top-empty">
              <span className="liga-top-status">SINCRONIZANDO DATOS OFICIALES...</span>
            </div>
          ) : topStatsError ? (
            <div className="liga-top-empty">{topStatsError}</div>
          ) : !hasMetric ? (
            <div className="liga-top-empty">
              {topStats.length === 0
                ? "AÚN NO HAY ESTADÍSTICAS DISPONIBLES."
                : topCategory === "time"
                  ? "EL CSV TODAVÍA NO INCLUYE UNA COLUMNA DE TIEMPO EN PUNTO."
                  : topCategory === "mvps"
                    ? "EL CSV TODAVÍA NO INCLUYE UNA COLUMNA DE MVP."
                    : "NO HAY REGISTROS PARA ESTA CATEGORÍA."}
              <br />LOS DATOS SE MOSTRARÁN AQUÍ CUANDO ESTÉN REGISTRADOS.
            </div>
          ) : rankedPlayers.length === 0 ? (
            <div className="liga-top-empty">TODAVÍA NO HAY JUGADORES CON REGISTROS EN {config.label}.</div>
          ) : (
            podiumOrder.map((player, index) => {
              if (!player) return <div className="liga-top-empty" key={`empty-${index}`}>PUESTO DISPONIBLE</div>;
              const rank = index === 1 ? 1 : index === 0 ? 2 : 3;
              const shield = getTeamShield(player.team);
              const initials = String(player.player || "?").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
              return (
                <article className={`liga-top-player rank-${rank}`} key={`${topCategory}-${player.normalizedPlayer}`}>
                  {rank === 1 && <div className="liga-top-crown">👑</div>}
                  <div className="liga-top-rank">{rank === 1 ? "01 • CAMPEÓN" : rank === 2 ? "02 • ÉLITE" : "03 • LEYENDA"}</div>
                  <div className="liga-top-avatar">
                    {initials}
                    {shield && <img className="liga-top-shield" src={shield} alt="" />}
                  </div>
                  <div className="liga-top-nick" title={player.player}>{player.player}</div>
                  <div className="liga-top-team">{player.team}</div>
                  <div className="liga-top-value">{formatTopMetric(player)}</div>
                  <div className="liga-top-unit">{config.unit}</div>
                </article>
              );
            })
          )}
        </div>

        <div className="liga-top-controls" aria-label="Categorías del podio">
          {Object.entries(topCategoryConfig).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={`liga-top-control ${topCategory === key ? "active" : ""}`}
              onClick={() => setTopCategory(key)}
              aria-pressed={topCategory === key}
            >
              <span className="liga-top-control-icon" aria-hidden="true">{item.icon}</span>
              <span className="liga-top-control-label">{item.label}</span>
            </button>
          ))}
        </div>

        <p className="liga-top-note">RANKING OFICIAL • ACTUALIZADO DESDE LAS ESTADÍSTICAS DE LA COMPETICIÓN</p>
      </section>
    );
  };

  const renderSectionPlaceholder =
    () => (
      <section className="web-section-placeholder">
        <span className="placeholder-label">CENTRO DE COMPETICIÓN</span>
        <h2>{sectionNames[activeSection]}</h2>
        <p>Este apartado se está preparando para conectarlo con los mismos datos de la aplicación Android.</p>
        <button className="primary-button" onClick={() => navigateTo("inicio")}>VOLVER AL MENÚ</button>
      </section>
    );

  // =========================================
  // MASCOTA EN LA CAPA SUPERIOR DEL NAVEGADOR
  // =========================================

  useEffect(() => {
    const mascot = document.querySelector(".liga-mascot-stage");

    if (!mascot || typeof mascot.showPopover !== "function") {
      return undefined;
    }

    try {
      if (!mascot.matches(":popover-open")) {
        mascot.showPopover();
      }
    } catch (mascotError) {
      console.warn("[LIGA4VS4] No se pudo elevar la mascota:", mascotError);
    }

    return () => {
      try {
        if (
          mascot.isConnected &&
          mascot.matches(":popover-open") &&
          typeof mascot.hidePopover === "function"
        ) {
          mascot.hidePopover();
        }
      } catch {
        // El navegador puede haber cerrado el popover al desmontar el portal.
      }
    };
  }, [showCompetitionMenu, activeSection, playerView]);

  // =========================================
  // INTERFAZ
  // =========================================

  return (
    <main className="app">

      <AndroidBackHandler
        showCompetitionMenu={
          showCompetitionMenu
        }
        activeSection={
          activeSection
        }
        playerView={
          playerView
        }
        notificationsOpen={
          notificationsOpen
        }
        closePlayerView={
          closePlayerView
        }
        setActiveSection={
          setActiveSection
        }
        setShowCompetitionMenu={
          setShowCompetitionMenu
        }
        setNotificationsOpen={
          setNotificationsOpen
        }
      />

      <InicioSesion
        mode={mode}
        onModeChange={
          setMode
        }
        onUserChange={
          handleAuthUserChange
        }
      />

      {loading ? (
        <div className="loading-screen">
          <span className="brand-icon">
            L4
          </span>

          <p>
            CARGANDO
            LIGA4VS4...
          </p>
        </div>
      ) : (
        <>
          <div
            className="auth-only-bar"
            style={{
              position: "relative",
              width: "100%",
              minHeight: "58px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              boxSizing: "border-box",
              zIndex: 20
            }}
          >
            {!user && (
              <button
                className="login-button"
                onClick={() => openMode("login")}
              >
                INICIAR SESIÓN
              </button>
            )}
          </div>

          {!showCompetitionMenu ? (
            <>
              <WelcomeScreen
                announcement={
                  announcement
                }
                matchesLoading={
                  matchesLoading
                }
                matchesError={
                  matchesError
                }
                currentMatchday={
                  currentMatchday
                }
                isFinishedMatch={
                  isFinishedMatch
                }
                getTeamShield={
                  getTeamShield
                }
                normalizeText={
                  normalizeText
                }
                expandedTeams={
                  expandedTeams
                }
                toggleTeamRoster={
                  toggleTeamRoster
                }
                playersLoading={
                  playersLoading
                }
                players={
                  players
                }
                getPlayersForTeam={
                  getPlayersForTeam
                }
                playersError={
                  playersError
                }
                user={user}
                enterChampionship={
                  enterChampionship
                }
                openMode={
                  openMode
                }
              />

              {message && (
                <div className="global-message success-message">
                  {message}

                  <button
                    onClick={() =>
                      setMessage("")
                    }
                  >
                    ×
                  </button>
                </div>
              )}

              {error && (
                <div className="global-message error-message">
                  {error}

                  <button
                    onClick={() =>
                      setError("")
                    }
                  >
                    ×
                  </button>
                </div>
              )}

              <footer>
                LIGA4VS4 OFICIAL
                © 2026

                <p>
                  UNA LIGA. UNA
                  COMUNIDAD.
                </p>
              </footer>
            </>
          ) : (
            <>
              {playerView ===
              "profile"
                ? renderPlayerProfile()
                : playerView ===
                  "stats"
                  ? renderPlayerStats()
                  : playerView ===
                    "posts"
                    ? renderPlayerPosts()
                    : activeSection ===
                      "inicio"
                      ? renderMenu()
                      : activeSection ===
                        "equipos"
                        ? renderTeams()
                        : activeSection ===
                          "clasificacion"
                          ? (
                            <Clasificacion
                              teams={
                                TEAMS
                              }
                              matches={
                                matches
                              }
                              loading={
                                matchesLoading
                              }
                              error={
                                matchesError
                              }
                              getTeamShield={
                                getTeamShield
                              }
                            />
                          )
                          : activeSection ===
                            "proximos"
                            ? (
                              <ProximosEnfrentamientos
                                matches={
                                  matches
                                }
                                players={
                                  players
                                }
                                loading={
                                  matchesLoading
                                }
                                error={
                                  matchesError
                                }
                                playersLoading={
                                  playersLoading
                                }
                                playersError={
                                  playersError
                                }
                                getTeamShield={
                                  getTeamShield
                                }
                                openPlayerMenu={
                                  openPlayerMenu
                                }
                              />
                            )
                            : activeSection ===
                              "resultados"
                              ? (
                                <UltimosResultados
                                  matches={
                                    matches
                                  }
                                  matchesLoading={
                                    matchesLoading
                                  }
                                  matchesError={
                                    matchesError
                                  }
                                  getTeamShield={
                                    getTeamShield
                                  }
                                  openPlayerMenu={
                                    openPlayerMenu
                                  }
                                />
                              )
                              : activeSection ===
                                "publicaciones"
                                ? (
                                  <Publicaciones />
                                )
                                : activeSection ===
                                  "jornadas"
                                  ? renderTopShowcase()
                                  : renderSectionPlaceholder()}

              <nav
                className="web-bottom-navigation"
                aria-label="Navegación principal"
              >
                {bottomItems.map(
                  (
                    item,
                    index
                  ) => (
                    <button
                      key={
                        item.id
                      }
                      type="button"
                      className={`bottom-nav-item bottom-nav-item-${
                        index + 1
                      } ${
                        activeSection ===
                          item.id &&
                        !playerView
                          ? "active"
                          : ""
                      }`}
                      onClick={() =>
                        navigateTo(
                          item.id
                        )
                      }
                    >
                      <span>
                        {
                          item.icon
                        }
                      </span>

                      <small>
                        {
                          item.label
                        }
                      </small>
                    </button>
                  )
                )}
              </nav>
            </>
          )}
        </>
      )}

      {renderPlayerMenu()}
      {renderExpandedProfilePhoto()}
      {showCompetitionMenu && activeSection === "inicio" && !playerView && renderOwnFloatingAvatar()}
      {showCompetitionMenu && activeSection === "inicio" && !playerView && user && (
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Cerrar sesión"
          title="CERRAR SESIÓN"
          style={{
            position: "fixed",
            right: "20px",
            bottom: "150px",
            width: "40px",
            height: "40px",
            minWidth: "40px",
            minHeight: "40px",
            padding: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            border: "1.5px solid #00F0FF",
            background: "radial-gradient(circle at 35% 30%, rgba(0,245,255,.30), rgba(0,12,25,.98) 72%)",
            color: "#D9FFFF",
            boxShadow: "0 0 8px rgba(0,239,255,.95), 0 0 18px rgba(0,220,255,.75), inset 0 0 10px rgba(0,230,255,.38)",
            cursor: "pointer",
            zIndex: 10020,
            appearance: "none",
            WebkitTapHighlightColor: "transparent"
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            style={{
              display: "block",
              width: "24px",
              height: "24px",
              flex: "0 0 24px",
              overflow: "visible",
              pointerEvents: "none",
              filter: "drop-shadow(0 0 3px #00EFFF) drop-shadow(0 0 7px #00DFFF)"
            }}
          >
            <path
              d="M12 2.5V12"
              fill="none"
              stroke="#D9FFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M7.05 5.95a8 8 0 1 0 9.9 0"
              fill="none"
              stroke="#D9FFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
      {renderOwnProfile()}

      {/* MASCOTA LIGA4VS4: PORTAL DIRECTO AL BODY PARA QUEDAR SOBRE TODA LA APP */}
      {showCompetitionMenu &&
        activeSection === "inicio" &&
        !playerView &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div className="liga-mascot-stage" popover="manual" aria-hidden="true">
              <img
                className="liga-mascot-sprite liga-mascot-fall"
                src="/Personaje%20cayendo.webp"
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                draggable="false"
              />

              <img
                className="liga-mascot-sprite liga-mascot-impact"
                src="/Personaje%20golpeando%20el%20suelo.webp"
                alt=""
                loading="eager"
                decoding="async"
                fetchPriority="high"
                draggable="false"
              />

              <div className="liga-mascot-walker">
                <img
                  className="liga-mascot-sprite liga-mascot-stand"
                  src="/Personaje%20de%20pie.webp"
                  alt=""
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  draggable="false"
                />
              </div>
            </div>

            <style>{`
              .liga-mascot-stage {
                position: fixed !important;
                inset: auto auto 10px 5% !important;
                margin: 0 !important;
                padding: 0 !important;
                border: 0 !important;
                width: clamp(54px, 11vw, 68px) !important;
                height: clamp(54px, 11vw, 68px) !important;
                max-width: none !important;
                max-height: none !important;
                background: transparent !important;
                color: inherit !important;
                z-index: 2147483647 !important;
                pointer-events: none !important;
                overflow: visible !important;
                isolation: isolate !important;
              }

              .liga-mascot-stage:popover-open {
                display: block !important;
              }

              .liga-mascot-sprite {
                position: absolute;
                left: 0;
                bottom: 0;
                display: block;
                width: 100%;
                height: 100%;
                object-fit: contain;
                object-position: center bottom;
                user-select: none;
                -webkit-user-drag: none;
              }

              .liga-mascot-fall {
                opacity: 0;
                animation:
                  ligaMascotFall 1.55s cubic-bezier(.18,.72,.24,1) .25s both,
                  ligaMascotFallHide .16s ease 1.68s forwards;
                will-change: transform, opacity;
              }

              .liga-mascot-impact {
                opacity: 0;
                animation: ligaMascotImpact .82s ease 1.62s both;
                will-change: opacity, transform;
              }

              .liga-mascot-walker {
                position: absolute;
                inset: 0;
                opacity: 0;
                animation: ligaMascotWalkAcross 3.8s linear 2.34s forwards;
                will-change: transform, opacity;
              }

              .liga-mascot-stand {
                opacity: 0;
                animation:
                  ligaMascotClean .66s ease 2.34s both,
                  ligaMascotWalkBob .34s ease-in-out 2.95s infinite;
                will-change: transform, opacity;
              }

              @keyframes ligaMascotFall {
                0% {
                  opacity: 1;
                  transform: translateY(-96vh) rotate(-12deg) scale(.92);
                }
                72% {
                  transform: translateY(8px) rotate(5deg) scale(1.04);
                }
                86% {
                  transform: translateY(-5px) rotate(-3deg) scale(.98);
                }
                100% {
                  opacity: 1;
                  transform: translateY(0) rotate(0) scale(1);
                }
              }

              @keyframes ligaMascotFallHide {
                to { opacity: 0; }
              }

              @keyframes ligaMascotImpact {
                0% { opacity: 0; transform: translateY(-2px) scale(1.02); }
                7% { opacity: 1; transform: translateY(0) scale(1); }
                66% { opacity: 1; transform: translateY(0) scale(1); }
                100% { opacity: 0; transform: translateY(1px) scale(.99); }
              }

              @keyframes ligaMascotClean {
                0% { opacity: 0; transform: translateY(2px) rotate(0) scale(.98); }
                7% { opacity: 1; transform: translateY(0) rotate(-5deg) scale(1); }
                23% { transform: translateY(-2px) rotate(7deg); }
                40% { transform: translateY(0) rotate(-6deg); }
                57% { transform: translateY(-1px) rotate(5deg); }
                76% { transform: translateY(0) rotate(-2deg); }
                100% { opacity: 1; transform: translateY(0) rotate(0) scale(1); }
              }

              @keyframes ligaMascotWalkAcross {
                0% { opacity: 1; transform: translateX(0); }
                94% { opacity: 1; }
                100% { opacity: 0; transform: translateX(calc(100vw + 90px)); }
              }

              @keyframes ligaMascotWalkBob {
                0%, 100% { margin-bottom: 0; }
                50% { margin-bottom: 3px; }
              }

              @media (prefers-reduced-motion: reduce) {
                .liga-mascot-stage,
                .liga-mascot-sprite,
                .liga-mascot-walker {
                  animation: none !important;
                  opacity: 0 !important;
                }
              }
            `}</style>
          </>,
          document.body
        )}

    </main>
  );
}
