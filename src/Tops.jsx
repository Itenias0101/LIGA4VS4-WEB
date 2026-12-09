import React, { useCallback, useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import "./Tops.css";

const STATS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1zC_U8J5oginUCot85-agY4wdTicdpyC6VESPsndHlv30yW8-EUPwxq_rOL7jReG4EQowROX3fSHo/pub?gid=1093177355&single=true&output=csv";

const TOP_CATEGORIES = {
  kills: {
    label: "TOP BAJAS",
    shortLabel: "BAJAS",
    icon: "🎯",
    field: "kills",
    unit: "BAJAS",
  },
  kd: {
    label: "TOP K/D",
    shortLabel: "K/D",
    icon: "⚔️",
    field: "kd",
    unit: "K/D",
  },
  assists: {
    label: "TOP ASISTENCIAS",
    shortLabel: "ASISTENCIAS",
    icon: "🤝",
    field: "assists",
    unit: "ASISTENCIAS",
  },
};

const normalizeHeader = (value) =>
  String(value ?? "")
    .replace(/^\uFEFF/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200D\u00A0]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

const normalizeNick = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200D\u00A0]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const normalizeTeam = (value) => {
  const team = normalizeHeader(value);
  if (team === "ETERNITY") return "ETERNITY";
  if (team === "2D") return "2D";
  if (team === "KINGS") return "KINGS";
  if (team === "LYCORIS" || team === "LYCORYS") return "Lycoris";
  if (team === "THEBUTCHERS") return "THE BUTCHERS";
  if (team === "NOMERCY") return "NoMercy";
  return String(value ?? "").trim();
};

const parseNumber = (value) => {
  const cleaned = String(value ?? "").trim().replace(/,/g, ".");
  if (!cleaned) return 0;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : 0;
};

const detectSeparator = (text) => {
  const firstLine = String(text ?? "").split(/\r?\n/, 1)[0] || "";
  const candidates = [",", ";", "\t"];
  return candidates
    .map((separator) => ({
      separator,
      count: firstLine.split(separator).length - 1,
    }))
    .sort((a, b) => b.count - a.count)[0].separator;
};

const parseCSV = (text) => {
  const separator = detectSeparator(text);
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const source = String(text ?? "").replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === separator && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell.trim());
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell.trim());
  if (row.some((value) => value !== "")) rows.push(row);
  return rows;
};

const findColumn = (headers, aliases) =>
  headers.findIndex((header) => aliases.includes(header));

const parsePlayerStats = (csvText) => {
  const rows = parseCSV(csvText);
  if (!rows.length) return [];

  const headerIndex = rows.findIndex((row) => {
    const headers = row.map(normalizeHeader);
    return headers.includes("JUGADOR") && headers.includes("EQUIPO");
  });

  if (headerIndex < 0) {
    throw new Error("No se encontraron las columnas JUGADOR y EQUIPO en el CSV de estadísticas.");
  }

  const headers = rows[headerIndex].map(normalizeHeader);
  const columns = {
    player: findColumn(headers, ["JUGADOR"]),
    team: findColumn(headers, ["EQUIPO"]),
    kills: findColumn(headers, ["BAJAS", "KILLS"]),
    deaths: findColumn(headers, ["MUERTES", "DEATHS"]),
    assists: findColumn(headers, ["ASISTENCIAS", "ASSISTS"]),
    kd: findColumn(headers, ["KDGLOBAL", "KD", "KDR"]),
  };

  return rows.slice(headerIndex + 1).map((row) => {
    const player = String(row[columns.player] ?? "").trim();
    const team = normalizeTeam(row[columns.team]);
    const kills = parseNumber(columns.kills >= 0 ? row[columns.kills] : 0);
    const deaths = parseNumber(columns.deaths >= 0 ? row[columns.deaths] : 0);
    const assists = parseNumber(columns.assists >= 0 ? row[columns.assists] : 0);
    const rawKd = columns.kd >= 0 ? String(row[columns.kd] ?? "").trim() : "";
    const kd = rawKd !== "" ? parseNumber(rawKd) : deaths > 0 ? kills / deaths : kills;

    return {
      player,
      normalizedPlayer: normalizeNick(player),
      team,
      kills,
      deaths,
      assists,
      kd,
    };
  }).filter((item) => item.player && item.team);
};

const formatMetric = (value, category) =>
  Number(value || 0).toLocaleString("es-PE", {
    minimumFractionDigits: category === "kd" ? 2 : 0,
    maximumFractionDigits: category === "kd" ? 2 : 0,
  });

export default function Tops({ getTeamShield = () => "" }) {
  const [category, setCategory] = useState("kills");
  const [players, setPlayers] = useState([]);
  const [profilesByNick, setProfilesByNick] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(STATS_CSV_URL, {
        cache: "no-store",
        signal,
      });
      if (!response.ok) {
        throw new Error(`No se pudo descargar el CSV (${response.status}).`);
      }
      const csvText = await response.text();
      setPlayers(parsePlayerStats(csvText));
    } catch (loadError) {
      if (loadError.name === "AbortError") return;
      console.error("[LIGA4VS4] Error cargando TOPS:", loadError);
      setPlayers([]);
      setError("NO SE PUDIERON CARGAR LAS ESTADÍSTICAS OFICIALES.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats]);

  // Los operadores se leen del perfil público de cada jugador.
  // Si no hay operador equipado, la interfaz utiliza /santa.png.
  useEffect(() => {
    const profilesRef = collection(db, "perfiles_publicos");
    const unsubscribe = onSnapshot(
      profilesRef,
      (snapshot) => {
        const nextProfiles = {};
        snapshot.forEach((profileDoc) => {
          const profile = profileDoc.data() || {};
          const nick = normalizeNick(profile.nick || "");
          if (!nick) return;

          const operatorUrl = String(profile.operadorImagenUrl || "").trim();
          nextProfiles[nick] = {
            operadorId: String(profile.operadorId || ""),
            operadorNombre: String(profile.operadorNombre || ""),
            operadorImagenUrl: operatorUrl.startsWith("https://") ? operatorUrl : "/santa.png",
          };
        });
        setProfilesByNick(nextProfiles);
      },
      (profileError) => {
        console.error("[LIGA4VS4] No se pudieron cargar los operadores de los perfiles:", profileError);
        setProfilesByNick({});
      }
    );

    return () => unsubscribe();
  }, []);

  const config = TOP_CATEGORIES[category];
  const rankedPlayers = useMemo(() =>
    [...players]
      .filter((player) => Number(player[config.field]) > 0)
      .sort((a, b) =>
        Number(b[config.field] || 0) - Number(a[config.field] || 0) ||
        b.kills - a.kills ||
        a.normalizedPlayer.localeCompare(b.normalizedPlayer)
      )
      .slice(0, 3),
  [players, config.field]);

  const podium = [rankedPlayers[1], rankedPlayers[0], rankedPlayers[2]];

  return (
    <main className="tops-module" aria-label="Centro TOPS LIGA 4VS4">
      <div className="tops-module-grid" aria-hidden="true" />
      <header className="tops-header">
        <span className="tops-kicker">LIGA 4VS4 • CENTRO DE COMPETICIÓN</span>
        <h1>HALL OF FAME</h1>
        <p>LAS LEYENDAS DE LA TEMPORADA</p>
      </header>

      <section className="tops-podium" key={category} aria-live="polite">
        {loading ? (
          <div className="tops-message">SINCRONIZANDO ESTADÍSTICAS OFICIALES...</div>
        ) : error ? (
          <div className="tops-message tops-error">{error}</div>
        ) : rankedPlayers.length === 0 ? (
          <div className="tops-message">
            {players.length === 0
              ? "AÚN NO HAY ESTADÍSTICAS DISPONIBLES."
              : `TODAVÍA NO HAY REGISTROS PARA ${config.label}.`}
          </div>
        ) : (
          podium.map((player, index) => {
            if (!player) {
              const rank = index === 0 ? 2 : 3;
              return <div className="tops-empty-place" key={`empty-${rank}`}>PUESTO {rank}<span>POR DEFINIR</span></div>;
            }
            const rank = index === 1 ? 1 : index === 0 ? 2 : 3;
            const shield = getTeamShield(player.team);
            const profile = profilesByNick[player.normalizedPlayer];
            const operatorImage = profile?.operadorImagenUrl || "/santa.png";
            return (
              <article className={`tops-player tops-rank-${rank}`} key={`${category}-${player.normalizedPlayer}`}>
                {rank === 1 && <div className="tops-crown">♛</div>}
                <div className="tops-rank-label">{rank === 1 ? "01 • CAMPEÓN" : rank === 2 ? "02 • ÉLITE" : "03 • LEYENDA"}</div>
                <div className="tops-avatar">
                  <span className="tops-avatar-ring" aria-hidden="true" />
                  <img
                    className="tops-operator-image"
                    src={operatorImage}
                    alt={profile?.operadorNombre ? `Operador ${profile.operadorNombre}` : `Santa, operador predeterminado de ${player.player}`}
                    loading="lazy"
                    onError={(event) => {
                      if (!event.currentTarget.src.endsWith("/santa.png")) {
                        event.currentTarget.src = "/santa.png";
                      }
                    }}
                  />
                  {shield && <img className="tops-team-shield" src={shield} alt={`Escudo ${player.team}`} />}
                </div>
                <div className="tops-player-info">
                  <div className="tops-player-name" title={player.player}>{player.player}</div>
                  <div className="tops-team-name">{player.team}</div>
                  <div className="tops-player-score">{formatMetric(player[config.field], category)}</div>
                  <div className="tops-score-unit">{config.unit}</div>
                </div>
              </article>
            );
          })
        )}
      </section>

      <div className="tops-season-banner">
        <span>ESTADÍSTICAS DESTACADAS DE LA TEMPORADA</span>
      </div>

      <nav className="tops-category-buttons" aria-label="Categorías TOPS">
        {Object.entries(TOP_CATEGORIES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            className={`tops-category-button ${category === key ? "is-active" : ""}`}
            onClick={() => setCategory(key)}
            aria-pressed={category === key}
          >
            <span className="tops-button-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <p className="tops-footer-note">RANKING OFICIAL • DATOS DE LA COMPETICIÓN</p>
    </main>
  );
}
