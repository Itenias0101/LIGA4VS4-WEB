 // =========================================
  // PERFIL PÚBLICO
  // =========================================

  const renderPlayerProfile = () => (
    <section
      className="web-section-placeholder"
      onTouchStart={handlePlayerProfileTouchStart}
      onTouchEnd={handlePlayerProfileTouchEnd}
      style={{
        width: "100%",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "22px 16px 110px",
        boxSizing: "border-box",
        touchAction: "pan-y"
      }}
    >
      <span className="placeholder-label">JUGADOR</span>

      <h2>PERFIL</h2>

      <div
        style={{
          margin: "0 auto 10px",
          maxWidth: "520px",
          padding: "8px 12px",
          borderRadius: "9px",
          border: "1px solid rgba(0,217,255,.12)",
          background: "rgba(0,217,255,.035)",
          textAlign: "center",
          color: "#6F8A9E",
          fontSize: "10px",
          fontWeight: 800,
          letterSpacing: ".8px"
        }}
      >
        ← DESLIZA HACIA LA IZQUIERDA PARA VOLVER A MI PERFIL
      </div>

      {renderPlayerIdentity()}
      {renderPlayerTabs()}

      <div
        style={{
          padding: "20px 16px",
          borderRadius: "12px",
          border: "1px solid rgba(0,217,255,.22)",
          background: "linear-gradient(145deg,rgba(5,25,43,.95),rgba(3,10,19,.95))",
          textAlign: "left"
        }}
      >
        <small
          style={{
            color: "#00D9FF",
            fontWeight: 800,
            letterSpacing: "1px"
          }}
        >
          BIOGRAFÍA
        </small>

        <p
          style={{
            color: selectedPlayerProfile?.biografia
              ? "#D5E0EA"
              : "#71899D",
            fontSize: "15px",
            lineHeight: 1.75,
            margin: "12px 0 0",
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere"
          }}
        >
          {selectedPlayerProfile?.biografia ||
            "Este jugador todavía no ha añadido una biografía."}
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginTop: "18px",
            paddingTop: "14px",
            borderTop: "1px solid rgba(0,217,255,.13)"
          }}
        >
          <span
            style={{
              color: "#91A8BA",
              fontSize: "12px",
              fontWeight: 700
            }}
          >
            {biographyLikes} ME GUSTA
          </span>

          <button
            type="button"
            onClick={toggleBiographyLike}
            disabled={biographyLikeBusy}
            aria-pressed={biographyLiked}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "10px 16px",
              borderRadius: "999px",
              border: biographyLiked
                ? "1px solid rgba(255,75,112,.75)"
                : "1px solid rgba(0,217,255,.4)",
              background: biographyLiked
                ? "rgba(255,55,100,.14)"
                : "rgba(0,217,255,.08)",
              color: biographyLiked ? "#FF6B91" : "#00D9FF",
              fontSize: "14px",
              fontWeight: 900,
              cursor: biographyLikeBusy ? "wait" : "pointer",
              opacity: biographyLikeBusy ? 0.65 : 1
            }}
          >
            <span
              style={{
                fontSize: "21px",
                lineHeight: 1
              }}
            >
              {biographyLiked ? "♥" : "♡"}
            </span>

            {biographyLikeBusy
              ? "GUARDANDO..."
              : biographyLiked
                ? "TE GUSTA"
                : "ME GUSTA"}
          </button>
        </div>
      </div>

      <button
        className="primary-button"
        onClick={closePlayerView}
        style={{ marginTop: "20px" }}
      >
        VOLVER A EQUIPOS
      </button>
    </section>
  );

  // =========================================
  // ESTADÍSTICAS
  // =========================================

  const renderPlayerStats = () => (
    <section
      className="web-section-placeholder"
      style={{
        width: "100%",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "22px 16px 110px",
        boxSizing: "border-box"
      }}
    >
      <span className="placeholder-label">PERFIL DEL JUGADOR</span>

      <h2>ESTADÍSTICAS</h2>

      {renderPlayerIdentity()}
      {renderPlayerTabs()}

      {statsLoading && (
        <div className="matches-state">
          <span className="matches-spinner" />
          <p>CARGANDO ESTADÍSTICAS...</p>
        </div>
      )}

      {!statsLoading && statsError && (
        <div className="matches-state matches-error">
          <p>{statsError}</p>
        </div>
      )}

      {!statsLoading && playerStats && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "13px",
              margin: "18px 0"
            }}
          >
            {[
              ["🏆", "RANKING", `#${playerStats.ranking}`],
              ["🎯", "BAJAS", formatNumber(playerStats.kills)],
              ["💀", "MUERTES", formatNumber(playerStats.deaths)],
              ["🤝", "ASISTENCIAS", formatNumber(playerStats.assists)],
              ["⚔️", "K/D GLOBAL", formatNumber(playerStats.kd, 2)],
              ["🗺️", "MAPAS JUGADOS", formatNumber(playerStats.maps)]
            ].map(([icon, label, value]) => (
              <div
                key={label}
                style={{
                  padding: "22px 13px",
                  minHeight: "112px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  border: "1px solid rgba(0,217,255,.3)",
                  borderRadius: "12px",
                  background: "rgba(5,20,35,.75)"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "9px"
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      fontSize: "25px",
                      lineHeight: 1
                    }}
                  >
                    {icon}
                  </span>

                  <small
                    style={{
                      display: "block",
                      color: "#8EA6BA",
                      fontSize: "12px",
                      fontWeight: "800",
                      letterSpacing: ".45px"
                    }}
                  >
                    {label}
                  </small>
                </div>

                <strong
                  style={{
                    display: "block",
                    color: "#00D9FF",
                    fontSize: "clamp(27px, 5vw, 34px)",
                    marginTop: "9px",
                    lineHeight: 1.1
                  }}
                >
                  {value}
                </strong>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "10px",
              margin: "15px 0"
            }}
          >
            {[
              [
                "🟢",
                "GANADOS",
                playerStats.hasWins
                  ? formatNumber(playerStats.wins)
                  : "—"
              ],
              [
                "🔴",
                "PERDIDOS",
                playerStats.hasLosses
                  ? formatNumber(playerStats.losses)
                  : "—"
              ],
              [
                "📈",
                "VICTORIAS",
                playerStats.hasMaps
                  ? `${formatNumber(playerStats.winRate, 1)}%`
                  : "—"
              ]
            ].map(([icon, label, value]) => (
              <div
                key={label}
                style={{
                  padding: "17px 8px",
                  minHeight: "78px",
                  borderRadius: "10px",
                  background: "rgba(255,255,255,.04)",
                  border: "1px solid rgba(255,255,255,.1)"
                }}
              >
                <small
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    color: "#8EA6BA",
                    fontSize: "11px",
                    fontWeight: 800
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{ fontSize: "18px" }}
                  >
                    {icon}
                  </span>

                  {label}
                </small>

                <strong
                  style={{
                    color: "#fff",
                    fontSize: "clamp(19px, 3.8vw, 23px)",
                    display: "block",
                    marginTop: "5px"
                  }}
                >
                  {value}
                </strong>
              </div>
            ))}
          </div>

          <p
            style={{
              color: "#71899D",
              fontSize: "12px",
              textAlign: "center",
              marginTop: "15px"
            }}
          >
            POSICIÓN CALCULADA POR BAJAS ACUMULADAS
          </p>
        </>
      )}

      <button
        className="primary-button"
        onClick={closePlayerView}
      >
        VOLVER
      </button>
    </section>
  );

  // =========================================
  // PUBLICACIONES
  // =========================================

  const renderPlayerPosts = () => (
    <section
      className="web-section-placeholder"
      style={{
        width: "100%",
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "22px 16px 110px",
        boxSizing: "border-box"
      }}
    >
      <span className="placeholder-label">PERFIL DEL JUGADOR</span>

      <h2>JUGADAS DESTACADAS</h2>

      {renderPlayerIdentity()}
      {renderPlayerTabs()}

      {postsLoading && (
        <div className="matches-state">
          <span className="matches-spinner" />
          <p>CARGANDO PUBLICACIONES...</p>
        </div>
      )}

      {!postsLoading && postsError && (
        <div className="matches-state matches-error">
          <p>{postsError}</p>
        </div>
      )}

      {!postsLoading && !postsError && playerPosts.length === 0 && (
        <div className="matches-state">
          <p>ESTE JUGADOR TODAVÍA NO TIENE PUBLICACIONES.</p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: "18px",
          marginTop: "15px"
        }}
      >
        {playerPosts.map((post) => {
          const isVideo = String(post.mediaType || "").startsWith("video/");

          return (
            <article
              key={post.id}
              style={{
                overflow: "hidden",
                borderRadius: "12px",
                background: "rgba(5,15,27,.9)",
                border: "1px solid rgba(0,217,255,.2)",
                textAlign: "left"
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "12px"
                }}
              >
                <MarcoAvatar
                  frameId={selectedPlayerProfile?.marcoPerfil || "ninguno"}
                  photoUrl={selectedPlayerProfile?.fotoPerfil || ""}
                  playerName={
                    selectedPlayerProfile?.nick ||
                    post.nick ||
                    post.nombre ||
                    selectedPlayer
                  }
                  size={46}
                />

                <div>
                  <strong
                    style={{
                      color: "#fff",
                      display: "block"
                    }}
                  >
                    {post.nick || post.nombre || selectedPlayer}
                  </strong>

                  <small style={{ color: "#00D9FF" }}>
                    {post.equipo || selectedPlayerProfile?.equipo || ""}
                  </small>
                </div>
              </div>

              {post.mediaUrl &&
                (isVideo ? (
                  <video
                    src={post.mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    style={{
                      display: "block",
                      width: "100%",
                      maxHeight: "440px",
                      background: "#000"
                    }}
                  />
                ) : (
                  <img
                    src={post.mediaUrl}
                    alt="Publicación del jugador"
                    loading="lazy"
                    style={{
                      display: "block",
                      width: "100%",
                      maxHeight: "440px",
                      objectFit: "contain",
                      background: "#000"
                    }}
                  />
                ))}

              {post.descripcion && (
                <p
                  style={{
                    color: "#E5EDF5",
                    padding: "12px",
                    margin: 0,
                    fontSize: "13px",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere"
                  }}
                >
                  {post.descripcion}
                </p>
              )}

              <div
                style={{
                  padding: "0 12px 12px",
                  color: "#7890A5",
                  fontSize: "10px"
                }}
              >
                {formatPostDate(post.createdAt)}
              </div>
            </article>
          );
        })}
      </div>

      <button
        className="primary-button"
        onClick={closePlayerView}
      >
        VOLVER
      </button>
    </section>
  );

  // =========================================
  // RETORNO DEL HOOK
  // =========================================

  return {
    ownProfile,
    ownProfileLoading,
    ownProfileOpen,
    ownProfileError,
    ownProfileMessage,
    ownBiographyDraft,
    ownBiographyEditing,
    ownProfileSaving,
    ownPhotoUploading,
    ownGradientSaving,
    ownAvatarPosition,
    ownAvatarDragStart,
    ownAvatarWasDragged,

    selectedPlayer,
    selectedPlayerPhoto,
    playerPhotoLoading,
    playerPhotoStatus,
    selectedPlayerProfile,
    biographyLikes,
    biographyLiked,
    biographyLikeBusy,
    expandedProfilePhoto,

    playerView,
    playerStats,
    statsLoading,
    statsError,
    playerPosts,
    postsLoading,
    postsError,

    resetOwnProfile,
    closePlayerMenu,
    openPlayerMenu,
    openPlayerStats,
    openPlayerPosts,
    closePlayerView,
    toggleBiographyLike,

    renderExpandedProfilePhoto,
    renderOwnProfile,
    renderOwnFloatingAvatar,
    renderPlayerMenu,
    renderPlayerProfile,
    renderPlayerStats,
    renderPlayerPosts
  };
}
