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

const TEAM_SHIELDS = {
  ETERNITY: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhYl6TgvLcJM9b2_xWsgA4t9s8VuC5aWOSErtviQ8wEvhmttljdUlNwp7qCexlHqL7Sng_gzskKwJy8eCxLvKrVeUKEARd71h11TJwINVO1UwOOGTih1KTgGXC1DyQpjxOVdsp3pH98XoSYirIAXiDXYPNz7uRbF_QWWCXbl1XnYazwYlh2vA7HUy3iY-A/s1600/1000112929.png",
  "2D": "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgAoVpdILdUTIb7rlQbu-jmPpZN572bjvR8JcPaLzhgTuh95IggZZXrdheg2El1Cn_0h5soqHk47deBHVEfKuxlNxs04KdFpkMLCYMuiDr9HGl7WU2Ruhv3uUJqxbLVec_dy34nMHqLwJggGw8R0F2xwX7fFy6dGSBiswLIDmUV3wmyDlKdmHX3XkOVWRM/s1600/1000112780.png",
  KINGS: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi9_Js8cNIVeuf_7SJEav59OvTKG1IQ_IXETMNG34i3TeRUfnwl1SL9tif0aqeDrUuMyV3vedMzMYbDWsofYU1xZQoSCAd04hmyFavJWbQl0i1m1iiuV3-y0YxC86iuwuRz1is6ayV2xTnq8h1S3V_4xEPbRq0amTN-vMA8rU5IF0nlkkcA7hD8fWFc6jI/s1341/1000112984.png",
  LYCORIS: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgNFsU2keWU_HRggeS0rrLDN6LEtBCv66kskDClCREshy_DQ9afWBbBGY4PVlOmaDYb18bMj7gJMv0zvJ50gCS4WojOLUKN8WvwM5mpkfxFULCuBWRew1NJowEsYsyP-7NxXBRt-LzxZ5Jnid01yvcnhczJT3qAW-VbhB4aywBnlr5odppit-f9P5GW_y8/s896/1000112788.png",
  THEBUTCHERS: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEifCUkuhD1Rotz7ryg2x5csfz6tdYpBMzJjbHTxS-6q-UlccYFeG6Dn5SLVOlG9FAAY1d8oGURG5QpaDMSyeG6nN87bEbbAtjr14gQn4CKj36yhUBpTcMjLyj6C8LC9Lsrzme520bSRVvvQXYV7DAMs2zA5lN-SwfmN5EMeHp1QL8XxcaX9SafZBBCI89k/s1341/1000138092.png",
  NOMERCY: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjcBDOqw3eSzt2_VLN1SyblE3rXVWh5Yw9-fvuw4ctVeA9zAt3KGub2nMn8z0wAHyTN7Zy14Q8JS1F8ZIxDJwfJfRNNKtt9iz0LeM2qG7A_yJCQ_2Op4qOu13A7gufB-3sHjdkNmZhEX4az8Urq-JRM6fkNzMAShQI1cplKe8IHKubVzAB-cVobGOoUYYQ/s1341/1000113547.png",
};

const getTeamShieldAsset = (teamName) =>
  TEAM_SHIELDS[normalizeHeader(teamName)] || "";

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
          const profilePhoto = String(profile.fotoPerfil || "").trim();
          nextProfiles[nick] = {
            fotoPerfil: profilePhoto.startsWith("https://") ? profilePhoto : "",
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

  const categoryLeaders = useMemo(() => {
    return Object.entries(TOP_CATEGORIES).map(([key, item]) => {
      const leader = [...players]
        .filter((player) => Number(player[item.field]) > 0)
        .sort((a, b) =>
          Number(b[item.field] || 0) - Number(a[item.field] || 0) ||
          b.kills - a.kills ||
          a.normalizedPlayer.localeCompare(b.normalizedPlayer)
        )[0] || null;
      return { key, ...item, leader };
    });
  }, [players]);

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
            const shield = getTeamShield(player.team) || getTeamShieldAsset(player.team);
            const profile = profilesByNick[player.normalizedPlayer];
            const operatorImage = profile?.operadorImagenUrl || "/santa.png";
            return (
              <article className={`tops-player tops-rank-${rank}`} key={`${category}-${player.normalizedPlayer}`}>
                {rank === 1 && <div className="tops-crown">♛</div>}
                <div className="tops-rank-label">{rank === 1 ? "01 • CAMPEÓN" : rank === 2 ? "02 • ÉLITE" : "03 • LEYENDA"}</div>
                <div className="tops-avatar">
                  {shield && (
                    <img
                      className="tops-team-emblem"
                      src={shield}
                      alt=""
                      aria-hidden="true"
                    />
                  )}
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

      <section className="tops-leaders" aria-label="Líderes de cada estadística">
        {categoryLeaders.map((item) => {
          const leader = item.leader;
          const profile = leader ? profilesByNick[leader.normalizedPlayer] : null;
          const shield = leader ? (getTeamShield(leader.team) || getTeamShieldAsset(leader.team)) : "";
          const initials = leader ? leader.player.trim().slice(0, 2).toUpperCase() : "--";
          return (
            <button
              type="button"
              key={item.key}
              className={`tops-leader-card ${category === item.key ? "is-selected" : ""}`}
              onClick={() => setCategory(item.key)}
              aria-pressed={category === item.key}
              aria-label={`${item.label}: ${leader ? `${leader.player}, ${formatMetric(leader[item.field], item.key)}` : "sin registros"}`}
            >
              <div className="tops-leader-heading">
                <span className="tops-leader-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {leader ? (
                <div className="tops-leader-content">
                  <div className="tops-leader-photo-wrap">
                    {profile?.fotoPerfil ? (
                      <img
                        className="tops-leader-photo"
                        src={profile.fotoPerfil}
                        alt={`Foto de perfil de ${leader.player}`}
                        loading="lazy"
                        onError={(event) => { event.currentTarget.style.display = "none"; }}
                      />
                    ) : (
                      <span className="tops-leader-initials">{initials}</span>
                    )}
                    {shield && <img className="tops-leader-shield" src={shield} alt={`Escudo ${leader.team}`} />}
                  </div>
                  <div className="tops-leader-details">
                    <span className="tops-leader-name" title={leader.player}>{leader.player}</span>
                    <strong className="tops-leader-value">{formatMetric(leader[item.field], item.key)}</strong>
                    <span className="tops-leader-unit">{item.unit}</span>
                  </div>
                </div>
              ) : (
                <div className="tops-leader-empty">SIN REGISTROS</div>
              )}
            </button>
          );
        })}
      </section>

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
