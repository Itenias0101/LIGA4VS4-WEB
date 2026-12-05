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
    pointTime: findHeaderIndex(
      headers,
      [
        "TIEMPOENPTO",
        "TIEMPOENPUNTO",
        "TIEMPOENELPUNTO",
        "TIEMPOPTO",
        "TIEMPOOBJETIVO",
        "TIEMPOENOBJETIVO"
      ]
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

      const pointTime =
        indexes.pointTime >= 0
          ? String(row[indexes.pointTime] || "").trim()
          : "";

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
        pointTime,
        hasMaps: indexes.maps >= 0,
        hasWins: indexes.wins >= 0,
        hasLosses: indexes.losses >= 0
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

  const [menuPlayerStats, setMenuPlayerStats] =
    useState(null);

  const [menuStatsLoading, setMenuStatsLoading] =
    useState(false);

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
  // ESTADÍSTICAS DEL JUGADOR EN EL MENÚ PRINCIPAL
  // =========================================

  useEffect(() => {
    const officialNick = String(ownProfile?.nick || "").trim();

    if (!user || !officialNick) {
      setMenuPlayerStats(null);
      setMenuStatsLoading(false);
      return undefined;
    }

    let active = true;
    setMenuStatsLoading(true);

    const loadMenuStats = async () => {
      try {
        const response = await fetch(STATS_CSV_URL, {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error(
            `No se pudieron cargar las estadísticas (${response.status}).`
          );
        }

        const csvText = await response.text();
        const allStats = parsePlayerStatsCSV(csvText);
        const stats = getPlayerStats(allStats, officialNick);

        if (active) {
          setMenuPlayerStats(stats);
        }
      } catch (statsError) {
        console.error(
          "[LIGA4VS4] Error cargando estadísticas del menú:",
          statsError
        );

        if (active) {
          setMenuPlayerStats(null);
        }
      } finally {
        if (active) {
          setMenuStatsLoading(false);
        }
      }
    };

    loadMenuStats();

    return () => {
      active = false;
    };
  }, [user?.uid, ownProfile?.nick]);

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
        <div
          className="menu-top"
          style={{
            position: "relative",
            minHeight: "315px",
            height: "315px",
            marginTop: "-58px",
            display: "block",
            width: "100%",
            overflow: "visible",
            zIndex: 1
          }}
        >
          <div
            className="menu-hologram-scene"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              overflow: "visible",
              pointerEvents: "none"
            }}
          >
            <div
              className="menu-teleport-aura"
              style={{
                position: "absolute",
                left: "50%",
                top: "-5px",
                transform: "translateX(-50%)",
                width: "min(74vw, 365px)",
                height: "min(74vw, 365px)",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(0,217,255,.19) 0%, rgba(0,120,255,.12) 42%, rgba(0,217,255,.035) 62%, transparent 72%)",
                boxShadow: "0 0 35px rgba(0,190,255,.22), inset 0 0 28px rgba(0,217,255,.16)"
              }}
            />

            <div
              className="menu-teleport-ring menu-teleport-ring-outer"
              style={{
                position: "absolute",
                left: "50%",
                top: "-2px",
                transform: "translateX(-50%)",
                width: "min(70vw, 350px)",
                height: "min(70vw, 350px)",
                border: "3px solid rgba(0,217,255,.88)",
                borderRadius: "50%",
                boxShadow: "0 0 10px #00D9FF, inset 0 0 15px rgba(0,217,255,.55)"
              }}
            />

            <div
              className="menu-teleport-ring menu-teleport-ring-inner"
              style={{
                position: "absolute",
                left: "50%",
                top: "20px",
                transform: "translateX(-50%)",
                width: "min(61vw, 310px)",
                height: "min(61vw, 310px)",
                border: "1px dashed rgba(88,226,255,.8)",
                borderRadius: "50%",
                boxShadow: "0 0 18px rgba(0,217,255,.35), inset 0 0 20px rgba(0,217,255,.20)"
              }}
            />

            <div
              className="menu-teleport-floor"
              style={{
                position: "absolute",
                left: "50%",
                top: "230px",
                transform: "translateX(-50%)",
                width: "min(84vw, 470px)",
                height: "68px",
                borderRadius: "50%",
                border: "3px solid #00D9FF",
                background: "radial-gradient(ellipse, rgba(0,217,255,.36) 0%, rgba(0,120,255,.13) 48%, transparent 72%)",
                boxShadow: "0 0 12px #00D9FF, 0 0 32px rgba(0,217,255,.72), inset 0 0 16px rgba(0,217,255,.65)"
              }}
            />

            <svg
              aria-hidden="true"
              viewBox="0 0 1000 455"
              preserveAspectRatio="none"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                overflow: "visible",
                zIndex: 2,
                pointerEvents: "none",
                filter: "drop-shadow(0 0 5px #00D9FF) drop-shadow(0 0 11px rgba(0,217,255,.75))"
              }}
            >
              <g fill="none" stroke="#00D9FF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                {/* Las conexiones nacen detrás del operador y se abren hacia los laterales. */}
                <path d="M 445 155 L 365 155 L 300 112 L 55 112" />
                <path d="M 555 155 L 635 155 L 700 112 L 945 112" />
                <path d="M 435 245 L 365 245 L 300 225 L 55 225" />
                <path d="M 565 245 L 635 245 L 700 225 L 945 225" />
              </g>
              <g fill="#D9FCFF" stroke="#00D9FF" strokeWidth="3">
                <circle cx="445" cy="155" r="5" />
                <circle cx="555" cy="155" r="5" />
                <circle cx="435" cy="245" r="5" />
                <circle cx="565" cy="245" r="5" />
                <circle cx="300" cy="112" r="4" />
                <circle cx="700" cy="112" r="4" />
                <circle cx="300" cy="225" r="4" />
                <circle cx="700" cy="225" r="4" />
              </g>
            </svg>

            {/* Estadísticas flotantes: solo texto y números, sin recuadros. */}
            <div className="menu-stat-text menu-stat-kills" style={{ position: "absolute", left: "4%", top: "32px", width: "24%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "1px", color: "#F4FCFF", textAlign: "left", zIndex: 4, pointerEvents: "none", textShadow: "0 0 8px rgba(0,217,255,.45)" }}>
              <span style={{ fontSize: "clamp(11px, 3.5vw, 17px)", fontWeight: 900, letterSpacing: ".06em" }}>KILLS</span>
              <strong style={{ color: "#00E9FF", fontSize: "clamp(20px, 6vw, 30px)", lineHeight: 1.05, textShadow: "0 0 12px rgba(0,217,255,.8)" }}>
                {menuStatsLoading ? "..." : formatNumber(menuPlayerStats?.kills || 0)}
              </strong>
            </div>

            <div className="menu-stat-text menu-stat-deaths" style={{ position: "absolute", right: "4%", top: "32px", width: "24%", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "1px", color: "#F4FCFF", textAlign: "right", zIndex: 4, pointerEvents: "none", textShadow: "0 0 8px rgba(0,217,255,.45)" }}>
              <span style={{ fontSize: "clamp(11px, 3.5vw, 17px)", fontWeight: 900, letterSpacing: ".06em" }}>MUERTES</span>
              <strong style={{ color: "#00E9FF", fontSize: "clamp(20px, 6vw, 30px)", lineHeight: 1.05, textShadow: "0 0 12px rgba(0,217,255,.8)" }}>
                {menuStatsLoading ? "..." : formatNumber(menuPlayerStats?.deaths || 0)}
              </strong>
            </div>

            <div className="menu-stat-text menu-stat-assists" style={{ position: "absolute", left: "4%", top: "185px", width: "24%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "1px", color: "#F4FCFF", textAlign: "left", zIndex: 4, pointerEvents: "none", textShadow: "0 0 8px rgba(0,217,255,.45)" }}>
              <span style={{ fontSize: "clamp(10px, 3vw, 15px)", fontWeight: 900, letterSpacing: ".02em" }}>ASISTENCIAS</span>
              <strong style={{ color: "#00E9FF", fontSize: "clamp(20px, 6vw, 30px)", lineHeight: 1.05, textShadow: "0 0 12px rgba(0,217,255,.8)" }}>
                {menuStatsLoading ? "..." : formatNumber(menuPlayerStats?.assists || 0)}
              </strong>
            </div>

            <div className="menu-stat-text menu-stat-time" style={{ position: "absolute", right: "4%", top: "185px", width: "24%", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "1px", color: "#F4FCFF", textAlign: "right", zIndex: 4, pointerEvents: "none", textShadow: "0 0 8px rgba(0,217,255,.45)" }}>
              <span style={{ fontSize: "clamp(8px, 2.7vw, 13px)", fontWeight: 900, letterSpacing: ".015em", whiteSpace: "nowrap" }}>TIEMPO EN PTO</span>
              <strong style={{ color: "#00E9FF", fontSize: "clamp(14px, 4.3vw, 23px)", lineHeight: 1.1, whiteSpace: "nowrap", textShadow: "0 0 12px rgba(0,217,255,.8)" }}>
                {menuStatsLoading ? "..." : (menuPlayerStats?.pointTime || "—")}
              </strong>
            </div>

            <div
              className="menu-sponsor"
              style={{
                position: "absolute",
                left: "50%",
                top: "-10px",
                transform: "translateX(-50%)",
                width: "49%",
                height: "300px",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "center",
                overflow: "visible",
                pointerEvents: "none",
                zIndex: 3,
                background: "radial-gradient(ellipse at center 78%, rgba(0,217,255,.22), transparent 68%)"
              }}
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
                    : "Operador del participante"
                }
                draggable="false"
                style={{
                  position: "relative",
                  width: "auto",
                  height: "300px",
                  maxWidth: "none",
                  maxHeight: "none",
                  objectFit: "contain",
                  objectPosition: "center top",
                  display: "block",
                  transform: "translateY(-2px)",
                  filter: "drop-shadow(0 0 10px rgba(0,217,255,.85)) drop-shadow(0 0 28px rgba(0,150,255,.55))",
                  zIndex: 1
                }}
                onError={(event) => {
                  const fallbackImage = "/santa.png";

                  if (event.currentTarget.src.endsWith(fallbackImage)) {
                    event.currentTarget.style.opacity = "0";
                    return;
                  }

                  event.currentTarget.src = fallbackImage;
                  event.currentTarget.alt = "Operador del participante";
                }}
              />
            </div>

            <div
              className="menu-player-nameplate"
              style={{
                position: "absolute",
                left: "50%",
                bottom: "-18px",
                transform: "translateX(-50%)",
                minWidth: "42%",
                maxWidth: "70%",
                padding: "9px 24px",
                boxSizing: "border-box",
                textAlign: "center",
                color: "#F3FCFF",
                fontSize: "clamp(17px, 4.8vw, 25px)",
                fontWeight: 1000,
                letterSpacing: ".08em",
                textTransform: "uppercase",
                border: "2px solid #00D9FF",
                background: "linear-gradient(180deg, rgba(0,33,57,.97), rgba(0,7,18,.98))",
                clipPath: "polygon(8% 0, 92% 0, 100% 50%, 92% 100%, 8% 100%, 0 50%)",
                boxShadow: "0 0 12px rgba(0,217,255,.8), inset 0 0 15px rgba(0,217,255,.25)",
                textShadow: "0 0 9px rgba(0,217,255,.65)",
                zIndex: 5
              }}
            >
              {String(
                ownProfile?.nick ||
                user?.displayName ||
                user?.email?.split("@")[0] ||
                "PARTICIPANTE"
              ).trim()}
            </div>
          </div>

        <div
          className="menu-section-heading"
          style={{
            position: "relative",
            zIndex: 10,
            margin: "22px auto 12px",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            color: "#EAFBFF",
            fontFamily: "Orbitron, sans-serif",
            fontSize: "clamp(10px, 2.8vw, 15px)",
            fontWeight: 900,
            letterSpacing: ".16em",
            textAlign: "center",
            textShadow: "0 0 9px rgba(0,217,255,.75)"
          }}
        >
          <span style={{ height: "2px", width: "12%", background: "linear-gradient(90deg, transparent, #00D9FF)", boxShadow: "0 0 8px #00D9FF" }} />
          CENTRO DE COMPETICIÓN
          <span style={{ height: "2px", width: "12%", background: "linear-gradient(90deg, #00D9FF, transparent)", boxShadow: "0 0 8px #00D9FF" }} />
        </div>

          <style>{`
            @keyframes menuTeleportPulse {
              0%, 100% { opacity: .72; transform: translateX(-50%) scale(.98); }
              50% { opacity: 1; transform: translateX(-50%) scale(1.025); }
            }
            @keyframes menuTeleportSpin {
              from { transform: translateX(-50%) rotate(0deg); }
              to { transform: translateX(-50%) rotate(360deg); }
            }
            .menu-teleport-aura { animation: menuTeleportPulse 3.2s ease-in-out infinite; }
            .menu-teleport-ring-outer { animation: menuTeleportSpin 18s linear infinite; border-style: dashed !important; }
            .menu-teleport-ring-inner { animation: menuTeleportSpin 12s linear infinite reverse; }
            .menu-teleport-floor { animation: menuTeleportPulse 2.2s ease-in-out infinite; }
            /* Distribución final: portal elevado y tarjetas en 3 x 2. */
            .competition-grid {
              display: grid !important;
              grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
              grid-template-rows: repeat(2, minmax(138px, auto)) !important;
              gap: 8px !important;
              margin-top: 0 !important;
            }
            .competition-card {
              min-width: 0 !important;
              min-height: 138px !important;
              padding: 12px 4px 8px !important;
              gap: 4px !important;
            }
            .competition-card-art {
              height: clamp(34px, 5.5vh, 44px) !important;
              font-size: clamp(31px, 8.5vw, 43px) !important;
            }
            .competition-card-title {
              min-height: 28px !important;
              padding: 2px 1px !important;
              font-size: clamp(7px, 2vw, 9px) !important;
              line-height: 1.12 !important;
            }
            .competition-card-subtitle {
              width: 94% !important;
              min-height: 28px !important;
              padding: 3px 2px !important;
              font-size: clamp(6px, 1.65vw, 8px) !important;
              line-height: 1.05 !important;
            }
            .competition-card-arrow {
              right: 5px !important;
              bottom: 13px !important;
              font-size: 16px !important;
            }
            @media (max-width: 420px) {
              .menu-top {
                min-height: 315px !important;
                height: 315px !important;
                margin-top: -58px !important;
              }
              .menu-sponsor {
                top: -10px !important;
                width: 49% !important;
                height: 300px !important;
              }
              .menu-sponsor img { height: 300px !important; }
              .menu-stat-text { width: 25% !important; }
              .menu-stat-kills, .menu-stat-deaths { top: 32px !important; }
              .menu-stat-assists, .menu-stat-time { top: 185px !important; }
              .menu-stat-time strong { font-size: clamp(12px, 3.8vw, 18px) !important; }
              .menu-player-nameplate { bottom: -18px !important; }
              .menu-teleport-floor { top: 230px !important; width: 84vw !important; }
              .menu-section-heading { margin: 22px auto 12px !important; }
              .competition-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
                grid-template-rows: repeat(2, minmax(108px, auto)) !important;
                gap: 7px !important;
              }
              .competition-card { min-height: 108px !important; padding: 10px 4px 7px !important; }
              .competition-card-art {
                height: 38px !important;
                font-size: clamp(30px, 8vw, 39px) !important;
              }
              .competition-card-title { font-size: clamp(6.5px, 1.9vw, 8px) !important; }
              .competition-card-subtitle { min-height: 25px !important; font-size: clamp(6px, 1.55vw, 7.5px) !important; }
            }
            @media (max-width: 360px) {
              .competition-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
                grid-template-rows: repeat(2, minmax(102px, auto)) !important;
                gap: 6px !important;
              }
              .competition-card { min-height: 102px !important; padding: 9px 3px 6px !important; }
              .competition-card-art { height: 34px !important; font-size: 31px !important; }
              .competition-card-title { font-size: 6.5px !important; }
              .competition-card-subtitle { font-size: 5.8px !important; letter-spacing: 0 !important; }
            }
            @media (prefers-reduced-motion: reduce) {
              .menu-teleport-aura, .menu-teleport-ring-outer,
              .menu-teleport-ring-inner, .menu-teleport-floor {
                animation: none !important;
              }
            }
          `}</style>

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
            }`}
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
              top: "50%",
              transform: "translateY(-50%)",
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
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gridTemplateRows: "repeat(2, minmax(108px, auto))",
            gap: "8px",
            width: "100%",
            alignItems: "stretch"
          }}
        >
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`competition-card competition-card-${item.id}`}
              onClick={() => navigateTo(item.id)}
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
  // APARTADOS PROVISIONALES
  // =========================================

  const renderSectionPlaceholder =
    () => (
      <section className="web-section-placeholder">
        <span className="placeholder-label">
          CENTRO DE COMPETICIÓN
        </span>

        <h2>
          {sectionNames[
            activeSection
          ]}
        </h2>

        <p>
          Este apartado se está
          preparando para conectarlo
          con los mismos datos de la
          aplicación Android.
        </p>

        <button
          className="primary-button"
          onClick={() =>
            navigateTo("inicio")
          }
        >
          VOLVER AL MENÚ
        </button>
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
            bottom: "175px",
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
