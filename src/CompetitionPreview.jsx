
import React, { useMemo } from "react";

const TEAM_NAMES = [
  "ETERNITY",
  "2D",
  "KINGS",
  "Lycoris",
  "THE BUTCHERS",
  "NoMercy"
];

const cleanScore = (value) => {
  const text = String(value ?? "").trim();

  if (!text) return null;

  const number = Number(text);

  return Number.isInteger(number) && number >= 0 && number <= 5
    ? number
    : null;
};

const isCompleted = (match) => {
  const a = cleanScore(match.score1);
  const b = cleanScore(match.score2);

  return a !== null && b !== null && a + b === 5;
};

const teamKey = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s_-]/g, "")
    .toUpperCase();

function PreviewCard({
  icon,
  title,
  subtitle,
  children,
  className = ""
}) {
  return (
    <article className={`competition-preview-card ${className}`}>
      <header className="competition-preview-heading">
        <span
          className="competition-preview-icon"
          aria-hidden="true"
        >
          {icon}
        </span>

        <span className="competition-preview-title-wrap">
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </span>
      </header>

      <div className="competition-preview-content">
        {children}
      </div>
    </article>
  );
}

export default function CompetitionPreview({
  matches = [],
  players = [],
  publication = null,
  getTeamShield,
  matchesLoading = false,
  playersLoading = false
}) {
  const completedMatches = useMemo(
    () => matches.filter(isCompleted),
    [matches]
  );

  const pendingMatches = useMemo(
    () => matches.filter((match) => !isCompleted(match)),
    [matches]
  );

  const standings = useMemo(() => {
    const table = new Map();

    TEAM_NAMES.forEach((team) => {
      table.set(teamKey(team), {
        team,
        pj: 0,
        pg: 0,
        pp: 0,
        pts: 0
      });
    });

    completedMatches.forEach((match) => {
      const a = cleanScore(match.score1);
      const b = cleanScore(match.score2);

      const teamA = table.get(teamKey(match.team1));
      const teamB = table.get(teamKey(match.team2));

      if (a === null || b === null || !teamA || !teamB) {
        return;
      }

      teamA.pj += 1;
      teamB.pj += 1;

      teamA.pts += a * 5;
      teamB.pts += b * 5;

      if (a > b) {
        teamA.pg += 1;
        teamB.pp += 1;
      } else if (b > a) {
        teamB.pg += 1;
        teamA.pp += 1;
      }
    });

    return [...table.values()].sort(
      (a, b) =>
        b.pts - a.pts ||
        b.pg - a.pg ||
        b.pj - a.pj
    );
  }, [completedMatches]);

  const recent = completedMatches.slice(-2).reverse();

  const upcoming = pendingMatches.slice(0, 2);

  const featuredTeams = TEAM_NAMES.slice(0, 3);

  return (
    <div
      className="competition-preview-grid"
      aria-hidden="true"
    >

      {/* CLASIFICACIÓN */}
      <PreviewCard
        icon="🏆"
        title="CLASIFICACIÓN"
        subtitle="TABLA ACTUAL · DATOS DE PARTIDOS"
      >
        {matchesLoading ? (
          <span className="preview-muted">
            CARGANDO DATOS...
          </span>
        ) : (
          standings.slice(0, 3).map((team, index) => (
            <div
              className="preview-table-row"
              key={team.team}
            >
              <b>{index + 1}.</b>
              <span>{team.team}</span>
              <strong>{team.pts} PTS</strong>
            </div>
          ))
        )}

        {!matchesLoading && completedMatches.length === 0 && (
          <span className="preview-muted">
            AÚN NO HAY RESULTADOS
          </span>
        )}
      </PreviewCard>

      {/* PRÓXIMOS ENFRENTAMIENTOS */}
      <PreviewCard
        icon="⚔️"
        title="PRÓXIMOS DUELOS"
        subtitle="ENFRENTAMIENTOS PENDIENTES"
      >
        {matchesLoading ? (
          <span className="preview-muted">
            CARGANDO...
          </span>
        ) : (
          upcoming.map((match, index) => (
            <div
              className="preview-match-row"
              key={`${match.jornada}-${match.team1}-${match.team2}-${index}`}
            >
              <span>{match.team1}</span>
              <b>VS</b>
              <span>{match.team2}</span>
            </div>
          ))
        )}

        {!matchesLoading && upcoming.length === 0 && (
          <span className="preview-muted">
            NO HAY DUELOS PENDIENTES
          </span>
        )}
      </PreviewCard>

      {/* ÚLTIMOS RESULTADOS */}
      <PreviewCard
        icon="📊"
        title="ÚLTIMOS RESULTADOS"
        subtitle="MARCADORES REGISTRADOS"
      >
        {matchesLoading ? (
          <span className="preview-muted">
            CARGANDO...
          </span>
        ) : (
          recent.map((match, index) => (
            <div
              className="preview-result-row"
              key={`${match.jornada}-${match.team1}-${match.team2}-${index}`}
            >
              <span>{match.team1}</span>

              <strong>
                {cleanScore(match.score1)} : {cleanScore(match.score2)}
              </strong>

              <span>{match.team2}</span>
            </div>
          ))
        )}

        {!matchesLoading && recent.length === 0 && (
          <span className="preview-muted">
            AÚN NO HAY MARCADORES
          </span>
        )}
      </PreviewCard>

      {/* EQUIPOS */}
      <PreviewCard
        icon="🛡️"
        title="EQUIPOS"
        subtitle="PLANTILLAS REGISTRADAS"
      >
        {playersLoading ? (
          <span className="preview-muted">
            CARGANDO PLANTILLAS...
          </span>
        ) : (
          featuredTeams.map((team) => {
            const count = players.filter(
              (player) =>
                teamKey(player.team) === teamKey(team)
            ).length;

            const shield =
              typeof getTeamShield === "function"
                ? getTeamShield(team)
                : "";

            return (
              <div
                className="preview-team-row"
                key={team}
              >
                {shield ? (
                  <img src={shield} alt="" />
                ) : (
                  <span className="preview-shield-fallback">
                    {team.slice(0, 2)}
                  </span>
                )}

                <span>{team}</span>

                <b>{count} JUG.</b>
              </div>
            );
          })
        )}
      </PreviewCard>

      {/* JUGADAS DESTACADAS */}
      <PreviewCard
        icon="🎬"
        title="JUGADAS DESTACADAS"
        subtitle="PUBLICACIÓN MÁS RECIENTE"
        className="competition-preview-publications"
      >
        {publication ? (
          <>
            <div className="preview-post-author">
              {publication.nick ||
                publication.nombre ||
                "JUGADOR"}
              {" · "}
              {publication.equipo || "SIN EQUIPO"}
            </div>

            <p className="preview-post-description">
              {publication.descripcion ||
                (publication.mediaType === "video/mp4"
                  ? "VIDEO DESTACADO"
                  : "NUEVA PUBLICACIÓN")}
            </p>

            <span className="preview-post-type">
              {publication.mediaType === "video/mp4"
                ? "▶ VIDEO PUBLICADO"
                : "▧ IMAGEN PUBLICADA"}
            </span>
          </>
        ) : (
          <span className="preview-muted">
            TODAVÍA NO HAY PUBLICACIONES
          </span>
        )}
      </PreviewCard>

    </div>
  );
}
