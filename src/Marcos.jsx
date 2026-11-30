
import React, { useEffect, useState } from "react";

/* =========================================================
   CATÁLOGO DE MARCOS
========================================================= */

export const MARCOS_DISPONIBLES = [
  {
    id: "ninguno",
    nombre: "Sin marco",
    descripcion: "Fotografía original, sin efectos.",
    categoria: "Básico",
  },
  {
    id: "electrico",
    nombre: "Eléctrico",
    descripcion: "Energía azul con descargas luminosas.",
    categoria: "Especial",
  },
  {
    id: "infernal",
    nombre: "Infernal",
    descripcion: "Llamas rojas y energía ardiente.",
    categoria: "Especial",
  },
  {
    id: "nebulosa",
    nombre: "Nebulosa",
    descripcion: "Energía cósmica y órbitas violetas.",
    categoria: "Épico",
  },
  {
    id: "glacial",
    nombre: "Glacial",
    descripcion: "Cristales de hielo y destellos celestes.",
    categoria: "Épico",
  },
  {
    id: "elite",
    nombre: "Élite",
    descripcion: "Diseño tecnológico dorado.",
    categoria: "Legendario",
  },
  {
    id: "calavera_negra",
    nombre: "Calavera Negra",
    descripcion: "Calaveras animadas, energía oscura y destellos plateados.",
    categoria: "Legendario",
  },
  {
    id: "rosas_rojas",
    nombre: "Rosas Rojas",
    descripcion: "Rosas animadas, pétalos flotantes y energía carmesí.",
    categoria: "Épico",
  },
  {
    id: "electrico_lsa",
    nombre: "Eléctrico LŞȺ",
    descripcion: "Descargas eléctricas azules y el emblema LŞȺ.",
    categoria: "Legendario",
  },
  {
    id: "sharingan_sasuke",
    nombre: "Sharingan · Sasuke",
    descripcion: "Energía carmesí, símbolos Sharingan y aura oscura.",
    categoria: "Premium",
    premium: true,
  },
  {
    id: "naruto_kyubi",
    nombre: "Naruto · Kyūbi",
    descripcion: "Chakra naranja, llamas doradas y energía del Kyūbi.",
    categoria: "Premium",
    premium: true,
  },
  {
    id: "naruto_kyubi_imagen",
    nombre: "Naruto · Kurama Chibi",
    descripcion: "Kurama rodeando el avatar y Naruto en modo Kyūbi.",
    categoria: "Premium",
    premium: true,
  },
  {
    id: "navidad",
    nombre: "Navidad 🎄",
    descripcion: "Marco navideño animado con detalles festivos.",
    categoria: "Especial",
  },
];

/* =========================================================
   IMAGEN ORIGINAL DEL MARCO NARUTO KURAMA
========================================================= */

const NARUTO_KURAMA_FRAME_IMAGE =
  "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhfHnecf6I-841WM11mYOT5ttVlUcCAQ6mY_bhde3ke55QwrMtP2Cuh__s5dtJE6j0cLlQcv56v-8tX3o78ATGbPm8r9CGXadMflbgO1-a6723qI7GVoC2H_EmJKFupTWj0HKb_76FUb8DTMM04dGtL_ot2qZOVBEdCDHljBV1AZxQFMql8oSZpSRza6bw/s887/1000144224.png";

/* =========================================================
   IMAGEN DEL MARCO NAVIDEÑO ANIMADO
========================================================= */

const NAVIDAD_FRAME_IMAGE =
  "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgL9pdxE4Ui1iS51LOg8dEYK9NPnvh2mgHTxxKWdtX0xUDhBGHzruHoaZY-j2bxo1tH04nyWfZWMm1XoZZ4Gp07Qt4QvepOSLLTfsdk5r-AFzHDuGYk1mGiZhN9XVH9Ji8soIgqBvOMn6CBJALlBSIzZDeWR-aDDJWRzDCffqMQ6jsWCGf1sSa2XBenhjM/s442/1000144780.gif";

/* =========================================================
   MARCOS BLOQUEADOS / EXCLUSIVOS
========================================================= */

const MARCOS_BLOQUEADOS = new Set([
  "electrico",
  "calavera_negra",
  "rosas_rojas",
  "electrico_lsa",
  "sharingan_sasuke",
  "naruto_kyubi",
  "naruto_kyubi_imagen",
]);

/* =========================================================
   COMPONENTE VISUAL DEL AVATAR CON MARCO
========================================================= */

export function MarcoAvatar({
  frameId = "ninguno",
  photoUrl = "",
  playerName = "JUGADOR",
  size = 126,
}) {
  const inicial = playerName?.trim()?.charAt(0)?.toUpperCase() || "J";
  const avatarSize = Math.max(1, Number(size) || 126);

  useEffect(() => {
    const styleId = "liga4vs4-marcos-global-css";

    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = MARCOS_CSS;
      document.head.appendChild(style);
    }
  }, []);

  const decoraciones = {
    calavera_negra: ["💀", "☠", "💀", "☠"],
    rosas_rojas: ["🌹", "🌹", "🌹", "🌹", "🌹", "🌹"],
    sharingan_sasuke: ["◉", "✦", "◉", "✧"],
    naruto_kyubi: ["🔥", "✦", "🔥", "✧"],
    navidad: ["🎅", "🎄", "🦌", "🎁", "🔔", "❄️", "⭐", "❄️"],
  };

  return (
    <div
      className={`marcos-avatar marcos-${frameId}`}
      style={{
        position: "relative",
        width: `${avatarSize}px`,
        height: `${avatarSize}px`,
        minWidth: `${avatarSize}px`,
        maxWidth: `${avatarSize}px`,
        minHeight: `${avatarSize}px`,
        maxHeight: `${avatarSize}px`,
        flex: `0 0 ${avatarSize}px`,
        boxSizing: "border-box",
        "--avatar-size": `${avatarSize}px`,
      }}
    >
      {frameId !== "ninguno" &&
        frameId !== "naruto_kyubi_imagen" &&
        frameId !== "navidad" && (
          <>
            <div className="marcos-effect marcos-effect-one" />
            <div className="marcos-effect marcos-effect-two" />
            <div className="marcos-effect marcos-effect-three" />
            <div className="marcos-orbit" />
          </>
        )}

      {decoraciones[frameId] && (
        <div className={`marcos-decoration marcos-decoration-${frameId}`}>
          {decoraciones[frameId].map((symbol, index) => (
            <span
              key={index}
              className={`marcos-decoration-item item-${index + 1}`}
            >
              {symbol}
            </span>
          ))}
        </div>
      )}

      {frameId === "electrico_lsa" && (
        <div className="marcos-lsa-brand">
          <span>LŞȺ</span>
        </div>
      )}

      {frameId === "sharingan_sasuke" && (
        <div className="marcos-premium-brand marcos-sharingan-brand">
          <span>写輪眼</span>
        </div>
      )}

      {frameId === "naruto_kyubi" && (
        <div className="marcos-premium-brand marcos-kyubi-brand">
          <span>九尾</span>
        </div>
      )}

      <div
        className="marcos-avatar-photo"
        style={{
          position: "absolute",
          width: "62%",
          height: "62%",
          minWidth: 0,
          minHeight: 0,
          maxWidth: "62%",
          maxHeight: "62%",
          left: "19%",
          top: "19%",
          boxSizing: "border-box",
          borderRadius: "50%",
          overflow: "hidden",
          isolation: "isolate",
          zIndex: 5,
          border: "none",
          boxShadow: "none",
        }}
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`Avatar de ${playerName}`}
            draggable="false"
            onError={(event) => {
              event.currentTarget.style.display = "none";
              const fallback = event.currentTarget.nextSibling;
              if (fallback) fallback.style.display = "flex";
            }}
            style={{
              position: "absolute",
              inset: 0,
              display: "block",
              width: "100%",
              height: "100%",
              minWidth: 0,
              minHeight: 0,
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "cover",
              objectPosition: "center",
              borderRadius: "50%",
              margin: 0,
              padding: 0,
              boxSizing: "border-box",
              border: "none",
              boxShadow: "none",
            }}
          />
        ) : null}

        <div
          className="marcos-avatar-fallback"
          style={{
            position: "absolute",
            inset: 0,
            display: photoUrl ? "none" : "flex",
            width: "100%",
            height: "100%",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            borderRadius: "50%",
            boxSizing: "border-box",
            color: "#fff",
            fontSize: `calc(var(--avatar-size) * .28)`,
            fontWeight: 1000,
            background: "linear-gradient(145deg, #263b50, #101923)",
          }}
        >
          {inicial}
        </div>
      </div>

      {/* IMAGEN ORIGINAL DEL MARCO NARUTO KURAMA */}
      {frameId === "naruto_kyubi_imagen" && (
        <img
          src={NARUTO_KURAMA_FRAME_IMAGE}
          alt="Marco Naruto y Kurama"
          draggable="false"
          loading="eager"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            minWidth: 0,
            minHeight: 0,
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            objectPosition: "center",
            display: "block",
            zIndex: 7,
            pointerEvents: "none",
            userSelect: "none",
            WebkitUserDrag: "none",
          }}
        />
      )}

      {/* MARCO NAVIDEÑO ANIMADO */}
      {frameId === "navidad" && (
        <img
          src={NAVIDAD_FRAME_IMAGE}
          alt="Marco navideño animado"
          draggable="false"
          loading="eager"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            minWidth: 0,
            minHeight: 0,
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            objectPosition: "center",
            display: "block",
            zIndex: 7,
            pointerEvents: "none",
            userSelect: "none",
            WebkitUserDrag: "none",
          }}
        />
      )}
    </div>
  );
}

/* =========================================================
   CATÁLOGO PRINCIPAL
========================================================= */

export default function Marcos({
  open = false,
  onClose = () => {},
  onEquip = () => {},
  currentFrame = "ninguno",
  photoUrl = "",
  playerName = "JUGADOR",
  marcosDesbloqueados = [],
}) {
  const [selectedFrame, setSelectedFrame] = useState(currentFrame);
  const [lockedFrame, setLockedFrame] = useState(null);
  const [confirmFrame, setConfirmFrame] = useState(null);
  const [savingFrame, setSavingFrame] = useState(false);
  const [saveError, setSaveError] = useState("");

  const unlockedFrames = Array.isArray(marcosDesbloqueados)
    ? marcosDesbloqueados.filter((id) => typeof id === "string")
    : [];

  useEffect(() => {
    if (open) {
      setSelectedFrame(currentFrame || "ninguno");
      setLockedFrame(null);
      setConfirmFrame(null);
      setSavingFrame(false);
      setSaveError("");
    }
  }, [open, currentFrame]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        if (savingFrame) return;

        if (confirmFrame) {
          setConfirmFrame(null);
          setSaveError("");
        } else if (lockedFrame) {
          setLockedFrame(null);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose, lockedFrame, confirmFrame, savingFrame]);

  if (!open) return null;

  const selectedData =
    MARCOS_DISPONIBLES.find((frame) => frame.id === selectedFrame) ||
    MARCOS_DISPONIBLES[0];

  const handleSelectFrame = (frame) => {
    const estaBloqueado =
      MARCOS_BLOQUEADOS.has(frame.id) &&
      !unlockedFrames.includes(frame.id);

    if (estaBloqueado) {
      setLockedFrame(frame);
      return;
    }

    // Solo selecciona el marco y abre la ventana de confirmación.
    // Aquí todavía NO se ejecuta ninguna escritura en Firebase.
    setSelectedFrame(frame.id);
    setConfirmFrame(frame);
    setSaveError("");
  };

  const handleConfirmFrame = async () => {
    if (!confirmFrame || savingFrame) return;

    setSavingFrame(true);
    setSaveError("");

    try {
      // Espera a que termine la función de guardado del componente padre.
      await onEquip(confirmFrame.id);

      setSelectedFrame(confirmFrame.id);
      setConfirmFrame(null);
      onClose();
    } catch (error) {
      console.error("Error confirmando el cambio de marco:", error);
      setSaveError(
        "NO SE PUDO COMPLETAR EL CAMBIO. INTÉNTALO NUEVAMENTE."
      );
    } finally {
      setSavingFrame(false);
    }
  };

  return (
    <>
      <div
        className="marcos-overlay"
        onMouseDown={(event) => {
          if (
            event.target === event.currentTarget &&
            !confirmFrame &&
            !savingFrame
          ) {
            onClose();
          }
        }}
      >
        <div
          className="marcos-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Catálogo de marcos"
        >
          <div className="marcos-header">
            <div>
              <div className="marcos-overline">
                PERSONALIZACIÓN DE PERFIL
              </div>

              <h2 className="marcos-title">
                CATÁLOGO DE <span>MARCOS</span>
              </h2>

              <p className="marcos-subtitle">
                Dale identidad a tu perfil de jugador.
              </p>
            </div>

            <button
              className="marcos-close"
              onClick={onClose}
              aria-label="Cerrar catálogo"
              type="button"
              disabled={savingFrame}
            >
              ×
            </button>
          </div>

          <div className="marcos-preview">
            <div className="marcos-preview-label">VISTA PREVIA</div>

            <MarcoAvatar
              frameId={selectedFrame}
              photoUrl={photoUrl}
              playerName={playerName}
              size={132}
            />

            <div className="marcos-preview-name">
              {playerName || "JUGADOR"}
            </div>

            <div className="marcos-preview-description">
              {selectedData.descripcion}
            </div>
          </div>

          <div className="marcos-section-heading">
            <span>ELIGE TU MARCO</span>
            <span className="marcos-count">
              {MARCOS_DISPONIBLES.length} DISPONIBLES
            </span>
          </div>

          <div className="marcos-grid">
            {MARCOS_DISPONIBLES.map((frame) => {
              const isSelected = selectedFrame === frame.id;

              const isLocked =
                MARCOS_BLOQUEADOS.has(frame.id) &&
                !unlockedFrames.includes(frame.id);

              return (
                <button
                  key={frame.id}
                  type="button"
                  className={`marcos-card ${
                    isSelected ? "marcos-card-selected" : ""
                  } ${isLocked ? "marcos-card-locked" : ""} ${
                    frame.premium ? "marcos-card-premium" : ""
                  }`}
                  onClick={() => handleSelectFrame(frame)}
                  aria-label={
                    isLocked
                      ? `${frame.nombre}, marco bloqueado`
                      : `Previsualizar ${frame.nombre}`
                  }
                  disabled={savingFrame}
                >
                  <div className="marcos-card-preview">
                    <MarcoAvatar
                      frameId={frame.id}
                      photoUrl={photoUrl}
                      playerName={playerName}
                      size={82}
                    />

                    {isLocked && (
                      <div className="marcos-lock-badge">🔒</div>
                    )}
                  </div>

                  <div className="marcos-card-info">
                    <div className="marcos-card-name">
                      {frame.nombre}
                    </div>

                    <div className="marcos-card-category">
                      {frame.premium
                        ? "✦ PREMIUM"
                        : isLocked
                          ? "EXCLUSIVO"
                          : frame.categoria}
                    </div>
                  </div>

                  <div className="marcos-card-check">
                    {isSelected && !isLocked ? "✓" : ""}
                  </div>

                  {isLocked && (
                    <div className="marcos-locked-label">
                      {frame.premium ? "PREMIUM" : "BLOQUEADO"}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="marcos-footer">
            <div className="marcos-selected-info">
              <span>SELECCIONADO</span>
              <strong>{selectedData.nombre}</strong>
            </div>

            <div className="marcos-footer-hint">
              Toca un marco para ver su vista previa
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
         VENTANA DE CONFIRMACIÓN Y PREVIEW
      ===================================================== */}

      {confirmFrame && (
        <div
          className="marcos-confirm-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !savingFrame
            ) {
              setConfirmFrame(null);
              setSaveError("");
            }
          }}
        >
          <div
            className="marcos-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar cambio de marco"
          >
            <button
              type="button"
              className="marcos-confirm-close"
              onClick={() => {
                if (savingFrame) return;
                setConfirmFrame(null);
                setSaveError("");
              }}
              aria-label="Cancelar"
              disabled={savingFrame}
            >
              ×
            </button>

            <div className="marcos-confirm-overline">
              VISTA PREVIA DEL CAMBIO
            </div>

            <h3 className="marcos-confirm-title">
              ¿QUIERES EQUIPAR ESTE <span>MARCO?</span>
            </h3>

            <div className="marcos-confirm-avatar">
              <MarcoAvatar
                frameId={confirmFrame.id}
                photoUrl={photoUrl}
                playerName={playerName}
                size={174}
              />
            </div>

            <div className="marcos-confirm-player">
              {playerName || "JUGADOR"}
            </div>

            <div className="marcos-confirm-frame-name">
              {confirmFrame.nombre}
            </div>

            <p className="marcos-confirm-description">
              {confirmFrame.descripcion}
            </p>

            {saveError && (
              <div className="marcos-confirm-error">
                {saveError}
              </div>
            )}

            <button
              type="button"
              className="marcos-confirm-button"
              onClick={handleConfirmFrame}
              disabled={savingFrame}
            >
              {savingFrame ? (
                <>
                  <span className="marcos-confirm-spinner" />
                  GUARDANDO MARCO...
                </>
              ) : (
                "CAMBIAR MARCO"
              )}
            </button>

            <button
              type="button"
              className="marcos-confirm-cancel"
              onClick={() => {
                if (savingFrame) return;
                setConfirmFrame(null);
                setSaveError("");
              }}
              disabled={savingFrame}
            >
              CANCELAR
            </button>

            <div className="marcos-confirm-note">
              El cambio se aplicará al confirmar.
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
         AVISO DE MARCO BLOQUEADO
      ===================================================== */}

      {lockedFrame && (
        <div
          className="marcos-locked-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setLockedFrame(null);
            }
          }}
        >
          <div
            className="marcos-locked-modal"
            role="alertdialog"
            aria-modal="true"
            aria-label="Marco bloqueado"
          >
            <button
              type="button"
              className="marcos-locked-close"
              onClick={() => setLockedFrame(null)}
              aria-label="Cerrar aviso"
            >
              ×
            </button>

            <div className="marcos-locked-topline">
              <span />
              ACCESO RESTRINGIDO
              <span />
            </div>

            <div className="marcos-locked-monkey">
              <div className="marcos-monkey-glow" />
              <span className="marcos-monkey-emoji">🐒</span>
              <span className="marcos-monkey-note note-one">♪</span>
              <span className="marcos-monkey-note note-two">♫</span>
              <span className="marcos-monkey-star">✦</span>
            </div>

            <div className="marcos-locked-title">
              ¡MARCO <span>BLOQUEADO!</span>
            </div>

            <div className="marcos-locked-frame-name">
              🔒 {lockedFrame.nombre}
            </div>

            <p className="marcos-locked-message">
              ¡Ese marco no se consigue tan fácil!
            </p>

            <div className="marcos-locked-divider">
              <span />
              <span className="marcos-locked-diamond">◆</span>
              <span />
            </div>

            <div className="marcos-locked-contact">
              Comunícate con <strong>Ivancho</strong> para obtenerlo.
            </div>

            <div className="marcos-locked-coins">
              <span className="marcos-coin-icon">🪙</span>
              <span>Hay que soltar un par de monedas.</span>
              <span className="marcos-coin-icon">🪙</span>
            </div>

            <div className="marcos-locked-funny">
              El monito ya está haciendo la negociación... 😂
            </div>

            <button
              type="button"
              className="marcos-locked-button"
              onClick={() => setLockedFrame(null)}
            >
              ENTENDIDO
            </button>

            <div className="marcos-locked-bottom">
              LIGA4VS4 <span>•</span> PERSONALIZACIÓN DE PERFIL
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* =========================================================
   ESTILOS Y ANIMACIONES GLOBALES
========================================================= */

const MARCOS_CSS = `
/* =========================================================
   ESTILOS GENERALES DEL CATÁLOGO
========================================================= */

.marcos-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  background: rgba(0, 0, 0, .88);
  backdrop-filter: blur(9px);
  -webkit-backdrop-filter: blur(9px);
  animation: marcosFadeIn .22s ease;
  overflow-y: auto;
}

.marcos-modal {
  width: 100%;
  max-width: 560px;
  max-height: calc(100dvh - 28px);
  overflow-y: auto;
  position: relative;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(0,174,255,.10), transparent 48%),
    linear-gradient(145deg, #111923, #080c12 65%);
  border: 1px solid rgba(80,180,255,.24);
  border-radius: 17px;
  padding: 20px;
  color: #fff;
  box-shadow: 0 20px 80px rgba(0,0,0,.75);
  animation: marcosModalIn .28s ease;
  scrollbar-width: thin;
  scrollbar-color: #2677a8 #10151d;
}

.marcos-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255,255,255,.09);
}

.marcos-overline {
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 2.5px;
  color: #39bfff;
  margin-bottom: 7px;
}

.marcos-title {
  margin: 0;
  font-size: 21px;
  font-weight: 1000;
  letter-spacing: 1px;
  line-height: 1.2;
}

.marcos-title span {
  color: #36baff;
  text-shadow: 0 0 15px rgba(0,174,255,.45);
}

.marcos-subtitle {
  color: #8999aa;
  font-size: 11px;
  margin: 7px 0 0;
}

.marcos-close {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 1px solid rgba(255,255,255,.13);
  border-radius: 9px;
  color: #fff;
  background: rgba(255,255,255,.06);
  font-size: 25px;
  line-height: 1;
  cursor: pointer;
}

.marcos-close:hover {
  background: rgba(255,70,70,.18);
  border-color: rgba(255,70,70,.5);
}

.marcos-close:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.marcos-preview {
  min-height: 218px;
  padding: 16px 10px 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  border-bottom: 1px solid rgba(255,255,255,.08);
  background: radial-gradient(ellipse at center, rgba(40,120,180,.12), transparent 70%);
}

.marcos-preview-label {
  color: #72899e;
  font-size: 9px;
  font-weight: 900;
  letter-spacing: 2px;
  margin-bottom: 7px;
}

.marcos-preview-name {
  font-size: 13px;
  font-weight: 900;
  letter-spacing: 1.5px;
  margin-top: 7px;
  text-transform: uppercase;
}

.marcos-preview-description {
  color: #8798a9;
  font-size: 10px;
  text-align: center;
  margin-top: 4px;
}

.marcos-section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin: 17px 0 11px;
  font-size: 10px;
  font-weight: 1000;
  letter-spacing: 1.5px;
}

.marcos-count {
  color: #6d8499;
  font-size: 9px;
  letter-spacing: .7px;
}

.marcos-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.marcos-card {
  position: relative;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 10px 9px;
  border-radius: 11px;
  border: 1px solid rgba(255,255,255,.09);
  background: rgba(255,255,255,.035);
  color: white;
  cursor: pointer;
  transition: .2s ease;
}

.marcos-card:hover {
  border-color: rgba(54,186,255,.5);
  background: rgba(30,130,190,.10);
  transform: translateY(-1px);
}

.marcos-card-selected {
  border-color: #36baff;
  background: rgba(25,145,220,.13);
  box-shadow: inset 0 0 15px rgba(30,160,255,.08), 0 0 13px rgba(30,160,255,.10);
}

.marcos-card:disabled {
  opacity: .6;
  cursor: wait;
}

/* MARCOS BLOQUEADOS */

.marcos-card-locked {
  border-color: rgba(255, 190, 70, .20);
  background: linear-gradient(135deg, rgba(255, 180, 50, .035), rgba(0, 0, 0, .12));
}

.marcos-card-locked:hover {
  border-color: rgba(255, 190, 70, .60);
  background: linear-gradient(135deg, rgba(255, 180, 50, .10), rgba(40, 30, 10, .18));
  box-shadow: 0 0 15px rgba(255, 180, 50, .08), inset 0 0 15px rgba(255, 180, 50, .04);
}

.marcos-card-locked .marcos-card-category {
  color: #e4ae52;
}

.marcos-lock-badge {
  position: absolute;
  right: -2px;
  bottom: -2px;
  z-index: 10;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(5, 8, 12, .94);
  border: 1px solid rgba(255, 190, 70, .55);
  box-shadow: 0 0 9px rgba(255, 180, 50, .18);
  font-size: 12px;
}

.marcos-locked-label {
  position: absolute;
  top: 6px;
  right: 7px;
  padding: 2px 5px;
  border-radius: 4px;
  color: #f4c56c;
  background: rgba(80, 50, 10, .35);
  border: 1px solid rgba(255, 190, 70, .25);
  font-size: 6px;
  font-weight: 1000;
  letter-spacing: .7px;
}

.marcos-card-preview {
  width: 82px;
  height: 82px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.marcos-card-info {
  min-width: 0;
  padding-right: 9px;
}

.marcos-card-name {
  font-size: 11px;
  font-weight: 1000;
  letter-spacing: .5px;
}

.marcos-card-category {
  margin-top: 5px;
  color: #7f93a8;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: .8px;
}

.marcos-card-check {
  position: absolute;
  top: 7px;
  right: 8px;
  color: #42c4ff;
  font-size: 13px;
  font-weight: 1000;
}

.marcos-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 15px;
  margin-top: 15px;
  border-top: 1px solid rgba(255,255,255,.09);
}

.marcos-selected-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.marcos-selected-info span {
  font-size: 8px;
  color: #70869a;
  font-weight: 900;
  letter-spacing: 1.3px;
}

.marcos-selected-info strong {
  font-size: 12px;
  color: #45c0ff;
}

.marcos-footer-hint {
  color: #64798c;
  font-size: 8px;
  font-weight: 900;
  letter-spacing: .8px;
  text-align: right;
  text-transform: uppercase;
}

/* =========================================================
   NUEVA VENTANA DE CONFIRMACIÓN
========================================================= */

.marcos-confirm-overlay {
  position: fixed;
  inset: 0;
  z-index: 100000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, .78);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  animation: marcosFadeIn .18s ease;
}

.marcos-confirm-modal {
  position: relative;
  width: 100%;
  max-width: 340px;
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  padding: 25px 20px 19px;
  text-align: center;
  color: #fff;
  border: 1px solid rgba(54,186,255,.48);
  border-radius: 18px;
  background:
    radial-gradient(ellipse at 50% 30%, rgba(0,174,255,.16), transparent 55%),
    linear-gradient(145deg, #142332, #080c12 70%);
  box-shadow:
    0 0 25px rgba(0,174,255,.12),
    0 20px 70px rgba(0,0,0,.85),
    inset 0 0 25px rgba(0,174,255,.035);
  animation: marcosConfirmIn .25s cubic-bezier(.2,.8,.2,1);
  scrollbar-width: thin;
  scrollbar-color: #2677a8 #10151d;
}

.marcos-confirm-modal::before {
  content: "";
  position: absolute;
  top: 0;
  left: 12%;
  right: 12%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #38c5ff, transparent);
  box-shadow: 0 0 12px #00aeff;
}

.marcos-confirm-close {
  position: absolute;
  top: 9px;
  right: 10px;
  width: 29px;
  height: 29px;
  border: 1px solid rgba(255,255,255,.13);
  border-radius: 8px;
  color: #fff;
  background: rgba(255,255,255,.06);
  font-size: 21px;
  line-height: 1;
  cursor: pointer;
}

.marcos-confirm-close:disabled {
  opacity: .4;
  cursor: wait;
}

.marcos-confirm-overline {
  color: #55caff;
  font-size: 9px;
  font-weight: 1000;
  letter-spacing: 2px;
}

.marcos-confirm-title {
  margin: 12px 0 0;
  font-size: 16px;
  line-height: 1.35;
  font-weight: 1000;
  letter-spacing: .7px;
}

.marcos-confirm-title span {
  color: #42c5ff;
  text-shadow: 0 0 12px rgba(0,174,255,.5);
}

.marcos-confirm-avatar {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 195px;
  margin: 8px 0 0;
  overflow: visible;
  background: radial-gradient(circle, rgba(0,174,255,.10), transparent 68%);
}

.marcos-confirm-player {
  margin-top: 5px;
  color: #fff;
  font-size: 13px;
  font-weight: 1000;
  letter-spacing: 1.3px;
  text-transform: uppercase;
}

.marcos-confirm-frame-name {
  display: inline-block;
  margin-top: 9px;
  padding: 6px 13px;
  border: 1px solid rgba(54,186,255,.35);
  border-radius: 7px;
  color: #67d0ff;
  background: rgba(0,150,220,.10);
  font-size: 11px;
  font-weight: 1000;
  letter-spacing: .8px;
}

.marcos-confirm-description {
  margin: 10px 0 15px;
  color: #91a6b8;
  font-size: 10px;
  line-height: 1.5;
}

.marcos-confirm-button {
  width: 100%;
  min-height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 12px;
  border: 1px solid rgba(115,220,255,.85);
  border-radius: 9px;
  color: #fff;
  background: linear-gradient(135deg, #078ac7, #07517e);
  box-shadow: 0 0 16px rgba(0,174,255,.22), inset 0 0 10px rgba(255,255,255,.06);
  font-size: 11px;
  font-weight: 1000;
  letter-spacing: 1.3px;
  cursor: pointer;
  transition: .2s ease;
}

.marcos-confirm-button:hover:not(:disabled) {
  filter: brightness(1.2);
  box-shadow: 0 0 23px rgba(0,174,255,.4);
  transform: translateY(-1px);
}

.marcos-confirm-button:disabled {
  opacity: .7;
  cursor: wait;
}

.marcos-confirm-cancel {
  width: 100%;
  margin-top: 9px;
  padding: 10px;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 8px;
  color: #a6b5c3;
  background: rgba(255,255,255,.045);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 1px;
  cursor: pointer;
}

.marcos-confirm-cancel:hover:not(:disabled) {
  color: #fff;
  background: rgba(255,255,255,.09);
}

.marcos-confirm-cancel:disabled {
  opacity: .4;
  cursor: wait;
}

.marcos-confirm-note {
  margin-top: 12px;
  color: #61798d;
  font-size: 8px;
  letter-spacing: .6px;
}

.marcos-confirm-error {
  margin: 0 0 12px;
  padding: 9px;
  border: 1px solid rgba(255,90,90,.35);
  border-radius: 7px;
  color: #ffaaaa;
  background: rgba(180,30,30,.12);
  font-size: 10px;
  line-height: 1.4;
}

.marcos-confirm-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: marcoConfirmSpin .7s linear infinite;
}

/* AVISO DE MARCO BLOQUEADO */

.marcos-locked-overlay {
  position: fixed;
  inset: 0;
  z-index: 100001;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(0, 0, 0, .82);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  animation: marcosFadeIn .2s ease;
}

.marcos-locked-modal {
  position: relative;
  width: 100%;
  max-width: 360px;
  overflow: hidden;
  padding: 25px 22px 18px;
  text-align: center;
  color: #fff;
  border: 1px solid rgba(54, 186, 255, .55);
  border-radius: 19px;
  background: radial-gradient(ellipse at 50% 25%, rgba(0, 174, 255, .18), transparent 55%), linear-gradient(145deg, #142332, #080d14 65%);
  box-shadow: 0 0 25px rgba(0, 174, 255, .15), 0 20px 70px rgba(0, 0, 0, .8), inset 0 0 25px rgba(0, 174, 255, .035);
  animation: marcosLockedIn .35s cubic-bezier(.2, .8, .2, 1);
}

.marcos-locked-modal::before {
  content: "";
  position: absolute;
  top: 0;
  left: 12%;
  right: 12%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #38c5ff, transparent);
  box-shadow: 0 0 12px #00aeff;
}

.marcos-locked-close {
  position: absolute;
  top: 10px;
  right: 11px;
  width: 29px;
  height: 29px;
  border: 1px solid rgba(255,255,255,.13);
  border-radius: 8px;
  background: rgba(255,255,255,.06);
  color: #fff;
  font-size: 21px;
  line-height: 1;
  cursor: pointer;
}

.marcos-locked-topline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  color: #58caff;
  font-size: 9px;
  font-weight: 1000;
  letter-spacing: 2px;
}

.marcos-locked-topline span {
  width: 25px;
  height: 1px;
  background: #299bd2;
  box-shadow: 0 0 6px #00aeff;
}

.marcos-locked-monkey {
  position: relative;
  width: 116px;
  height: 112px;
  margin: 12px auto 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.marcos-monkey-glow {
  position: absolute;
  width: 95px;
  height: 95px;
  border-radius: 50%;
  background: rgba(0, 174, 255, .12);
  box-shadow: 0 0 35px rgba(0, 174, 255, .25);
  animation: marcoMonkeyGlow 2s ease-in-out infinite;
}

.marcos-monkey-emoji {
  position: relative;
  z-index: 2;
  display: block;
  font-size: 76px;
  line-height: 1;
  filter: drop-shadow(0 5px 8px rgba(0,0,0,.5));
  transform-origin: 50% 85%;
  animation: marcoMonkeyDance .65s ease-in-out infinite;
}

.marcos-monkey-note,
.marcos-monkey-star {
  position: absolute;
  z-index: 3;
  color: #72ddff;
  font-weight: 1000;
  text-shadow: 0 0 9px #00aeff;
  animation: marcoMonkeyNotes 1.4s ease-in-out infinite;
}

.marcos-monkey-note {
  font-size: 25px;
}

.marcos-monkey-note.note-one {
  top: 8px;
  left: 5px;
}

.marcos-monkey-note.note-two {
  top: 16px;
  right: 3px;
  animation-delay: -.7s;
}

.marcos-monkey-star {
  right: 10px;
  bottom: 5px;
  color: #ffe08a;
  font-size: 20px;
  animation-delay: -.3s;
}

.marcos-locked-title {
  font-size: 19px;
  font-weight: 1000;
  letter-spacing: 1px;
  text-shadow: 0 0 12px rgba(0, 174, 255, .25);
}

.marcos-locked-title span {
  color: #43c5ff;
}

.marcos-locked-frame-name {
  display: inline-block;
  margin-top: 11px;
  padding: 7px 13px;
  border: 1px solid rgba(255, 190, 70, .35);
  border-radius: 7px;
  color: #f4c56c;
  background: rgba(255, 180, 50, .07);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .7px;
}

.marcos-locked-message {
  margin: 13px 0 0;
  color: #b6c6d5;
  font-size: 12px;
}

.marcos-locked-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 17px 0;
}

.marcos-locked-divider > span:not(.marcos-locked-diamond) {
  width: 55px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(55,190,255,.65));
}

.marcos-locked-divider > span:last-child {
  transform: rotate(180deg);
}

.marcos-locked-diamond {
  color: #45c4ff;
  font-size: 10px;
  text-shadow: 0 0 8px #00aeff;
}

.marcos-locked-contact {
  color: #c6d5e3;
  font-size: 12px;
  line-height: 1.6;
}

.marcos-locked-contact strong {
  color: #51caff;
  font-weight: 1000;
  text-shadow: 0 0 8px rgba(0,174,255,.45);
}

.marcos-locked-coins {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 12px;
  padding: 10px 7px;
  border: 1px solid rgba(255, 190, 70, .25);
  border-radius: 9px;
  background: rgba(255, 180, 50, .07);
  color: #f4ca78;
  font-size: 11px;
  font-weight: 900;
}

.marcos-coin-icon {
  display: inline-block;
  font-size: 17px;
  animation: marcoCoinBounce 1.3s ease-in-out infinite;
}

.marcos-coin-icon:last-child {
  animation-delay: -.65s;
}

.marcos-locked-funny {
  margin-top: 12px;
  color: #8298aa;
  font-size: 10px;
  font-style: italic;
}

.marcos-locked-button {
  width: 100%;
  margin-top: 17px;
  padding: 12px;
  border: 1px solid rgba(91, 207, 255, .75);
  border-radius: 9px;
  color: #fff;
  background: linear-gradient(135deg, #087db7, #07517e);
  box-shadow: 0 0 15px rgba(0,174,255,.2), inset 0 0 10px rgba(255,255,255,.06);
  font-size: 11px;
  font-weight: 1000;
  letter-spacing: 1.5px;
  cursor: pointer;
  transition: .2s ease;
}

.marcos-locked-button:hover {
  filter: brightness(1.2);
  box-shadow: 0 0 22px rgba(0,174,255,.35);
  transform: translateY(-1px);
}

.marcos-locked-bottom {
  margin-top: 15px;
  color: #536b7e;
  font-size: 7px;
  font-weight: 900;
  letter-spacing: 1.5px;
}

.marcos-locked-bottom span {
  padding: 0 4px;
  color: #36baff;
}

/* AVATAR Y CAPAS */

.marcos-avatar {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  isolation: isolate;
  overflow: visible;
  box-sizing: border-box;
}

/* FOTOGRAFÍA SIN BORDE NI SOMBRA EXTERIOR */

.marcos-avatar-photo {
  position: absolute;
  z-index: 5;
  width: 62%;
  height: 62%;
  left: 19%;
  top: 19%;
  border-radius: 50%;
  overflow: hidden;
  background: #101923;
  border: none !important;
  box-shadow: none !important;
  box-sizing: border-box;
}

.marcos-avatar-photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  display: block;
  object-fit: cover;
  object-position: center;
  border-radius: 50%;
  border: none !important;
  box-shadow: none !important;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.marcos-avatar-fallback {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  box-sizing: border-box;
  color: #fff;
  font-size: calc(var(--avatar-size) * .28);
  font-weight: 1000;
  background: linear-gradient(145deg, #263b50, #101923);
}

.marcos-effect,
.marcos-orbit {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
}

.marcos-effect {
  z-index: 2;
}

.marcos-orbit {
  z-index: 3;
}

/* ELÉCTRICO */

.marcos-electrico .marcos-effect-one {
  inset: 5%;
  border: 2px solid #16baff;
  box-shadow: 0 0 8px #00aeff, 0 0 20px rgba(0,174,255,.75), inset 0 0 10px rgba(0,174,255,.5);
  animation: marcoElectricoPulse 1.4s ease-in-out infinite;
}

.marcos-electrico .marcos-effect-two {
  inset: 0;
  border: 2px dashed rgba(100,220,255,.95);
  box-shadow: 0 0 12px rgba(0,174,255,.7);
  animation: marcoSpin 5s linear infinite;
}

.marcos-electrico .marcos-effect-three {
  inset: 12%;
  border: 1px solid rgba(0,190,255,.7);
  animation: marcoSpinReverse 7s linear infinite;
}

.marcos-electrico .marcos-orbit {
  inset: -5%;
  border: 2px solid transparent;
  border-top-color: #7de8ff;
  border-right-color: rgba(0,174,255,.65);
  filter: drop-shadow(0 0 5px #00aeff);
  animation: marcoSpin 2.5s linear infinite;
}

/* INFERNAL */

.marcos-infernal .marcos-effect-one {
  inset: 4%;
  border: 3px solid #ff4b16;
  box-shadow: 0 0 8px #ff2600, 0 0 18px rgba(255,60,0,.8), inset 0 0 12px rgba(255,60,0,.5);
  animation: marcoFirePulse 1.1s ease-in-out infinite alternate;
}

.marcos-infernal .marcos-effect-two {
  inset: -3%;
  border: 2px dashed #ff9b26;
  filter: drop-shadow(0 0 5px #ff3b00);
  animation: marcoSpin 6s linear infinite;
}

.marcos-infernal .marcos-effect-three {
  inset: 11%;
  border: 1px solid rgba(255,160,30,.8);
  animation: marcoSpinReverse 4s linear infinite;
}

.marcos-infernal .marcos-orbit {
  inset: -7%;
  border: 2px solid transparent;
  border-top-color: #ffb13b;
  border-left-color: #ff3d14;
  filter: drop-shadow(0 0 6px #ff4b00);
  animation: marcoSpin 3s linear infinite;
}

/* NEBULOSA */

.marcos-nebulosa .marcos-effect-one {
  inset: 4%;
  border: 2px solid #b35aff;
  box-shadow: 0 0 10px #a43dff, 0 0 23px rgba(160,60,255,.7), inset 0 0 12px rgba(160,60,255,.4);
  animation: marcoNebulaPulse 2.5s ease-in-out infinite;
}

.marcos-nebulosa .marcos-effect-two {
  inset: -5%;
  border: 2px dashed rgba(215,140,255,.9);
  animation: marcoSpin 9s linear infinite;
}

.marcos-nebulosa .marcos-effect-three {
  inset: 13%;
  border: 1px solid rgba(105,80,255,.8);
  animation: marcoSpinReverse 5s linear infinite;
}

.marcos-nebulosa .marcos-orbit {
  inset: -8%;
  border: 2px solid transparent;
  border-top-color: #f09aff;
  border-bottom-color: #7a4cff;
  filter: drop-shadow(0 0 7px #a43dff);
  animation: marcoSpin 4s linear infinite;
}

/* GLACIAL */

.marcos-glacial .marcos-effect-one {
  inset: 5%;
  border: 2px solid #8ceaff;
  box-shadow: 0 0 8px #4bdcff, 0 0 22px rgba(60,210,255,.7), inset 0 0 10px rgba(60,210,255,.45);
  animation: marcoIcePulse 2s ease-in-out infinite;
}

.marcos-glacial .marcos-effect-two {
  inset: -3%;
  border: 2px dashed #c5f7ff;
  filter: drop-shadow(0 0 5px #43cfff);
  animation: marcoSpin 8s linear infinite;
}

.marcos-glacial .marcos-effect-three {
  inset: 12%;
  border: 1px solid rgba(110,225,255,.8);
  animation: marcoSpinReverse 6s linear infinite;
}

.marcos-glacial .marcos-orbit {
  inset: -7%;
  border: 2px solid transparent;
  border-top-color: #fff;
  border-right-color: #6be5ff;
  filter: drop-shadow(0 0 6px #4bdcff);
  animation: marcoSpin 3.5s linear infinite;
}

/* ÉLITE */

.marcos-elite .marcos-effect-one {
  inset: 4%;
  border: 2px solid #f2c45c;
  box-shadow: 0 0 8px #e8ae32, 0 0 20px rgba(240,185,60,.65), inset 0 0 10px rgba(240,185,60,.4);
  animation: marcoElitePulse 2.2s ease-in-out infinite;
}

.marcos-elite .marcos-effect-two {
  inset: -4%;
  border: 2px dashed #ffe6a0;
  filter: drop-shadow(0 0 5px #e8ae32);
  animation: marcoSpin 7s linear infinite;
}

.marcos-elite .marcos-effect-three {
  inset: 12%;
  border: 1px solid rgba(255,210,110,.8);
  animation: marcoSpinReverse 5s linear infinite;
}

.marcos-elite .marcos-orbit {
  inset: -8%;
  border: 2px solid transparent;
  border-top-color: #fff0bb;
  border-left-color: #d99b27;
  filter: drop-shadow(0 0 6px #e8ae32);
  animation: marcoSpin 3.8s linear infinite;
}

/* CALAVERA NEGRA */

.marcos-calavera_negra .marcos-effect-one {
  inset: 4%;
  border: 3px solid #aeb7c2;
  box-shadow: 0 0 7px #d7dce2, 0 0 18px rgba(180,195,210,.65), inset 0 0 12px rgba(170,180,195,.5);
  animation: marcoSkullPulse 2s ease-in-out infinite;
}

.marcos-calavera_negra .marcos-effect-two {
  inset: -4%;
  border: 2px dashed #707985;
  filter: drop-shadow(0 0 5px #b8c0ca);
  animation: marcoSpin 12s linear infinite;
}

.marcos-calavera_negra .marcos-effect-three {
  inset: 12%;
  border: 1px solid rgba(180,190,205,.65);
  animation: marcoSpinReverse 8s linear infinite;
}

.marcos-calavera_negra .marcos-orbit {
  inset: -7%;
  border: 2px solid transparent;
  border-top-color: #e0e5eb;
  border-left-color: #737d89;
  filter: drop-shadow(0 0 7px #c3cbd5);
  animation: marcoSpin 5s linear infinite;
}

.marcos-decoration {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
}

.marcos-decoration-item {
  position: absolute;
  display: block;
  line-height: 1;
  user-select: none;
}

.marcos-decoration-calavera_negra .marcos-decoration-item {
  font-size: calc(var(--avatar-size) * .19);
  filter: grayscale(1) drop-shadow(0 0 4px #d5dce5);
  animation: marcoSkullFloat 2.8s ease-in-out infinite;
}

.marcos-decoration-calavera_negra .item-1 {
  top: 1%;
  left: 39%;
}

.marcos-decoration-calavera_negra .item-2 {
  right: 1%;
  top: 39%;
  animation-delay: -.7s;
}

.marcos-decoration-calavera_negra .item-3 {
  bottom: 1%;
  left: 39%;
  animation-delay: -1.4s;
}

.marcos-decoration-calavera_negra .item-4 {
  left: 1%;
  top: 39%;
  animation-delay: -2.1s;
}

/* ROSAS ROJAS */

.marcos-rosas_rojas .marcos-effect-one {
  inset: 5%;
  border: 2px solid #ed1748;
  box-shadow: 0 0 8px #ff174d, 0 0 19px rgba(255,25,75,.7), inset 0 0 12px rgba(255,25,75,.4);
  animation: marcoRosePulse 1.8s ease-in-out infinite;
}

.marcos-rosas_rojas .marcos-effect-two {
  inset: -4%;
  border: 2px dashed rgba(255,95,125,.9);
  filter: drop-shadow(0 0 5px #ff174d);
  animation: marcoSpin 10s linear infinite;
}

.marcos-rosas_rojas .marcos-effect-three {
  inset: 13%;
  border: 1px solid rgba(200,25,65,.8);
  animation: marcoSpinReverse 7s linear infinite;
}

.marcos-rosas_rojas .marcos-orbit {
  inset: -8%;
  border: 2px solid transparent;
  border-top-color: #ff8aa5;
  border-right-color: #c40037;
  filter: drop-shadow(0 0 7px #ff174d);
  animation: marcoSpin 5s linear infinite;
}

.marcos-decoration-rosas_rojas .marcos-decoration-item {
  font-size: calc(var(--avatar-size) * .17);
  filter: drop-shadow(0 0 5px #ff174d);
  transform-origin: center;
  animation: marcoRoseSway 2.4s ease-in-out infinite;
}

.marcos-decoration-rosas_rojas .item-1 {
  top: 2%;
  left: 39%;
}

.marcos-decoration-rosas_rojas .item-2 {
  top: 15%;
  right: 9%;
  animation-delay: -.4s;
}

.marcos-decoration-rosas_rojas .item-3 {
  right: 1%;
  bottom: 27%;
  animation-delay: -.8s;
}

.marcos-decoration-rosas_rojas .item-4 {
  bottom: 2%;
  left: 39%;
  animation-delay: -1.2s;
}

.marcos-decoration-rosas_rojas .item-5 {
  left: 1%;
  bottom: 27%;
  animation-delay: -1.6s;
}

.marcos-decoration-rosas_rojas .item-6 {
  top: 15%;
  left: 9%;
  animation-delay: -2s;
}

.marcos-rosas_rojas::before,
.marcos-rosas_rojas::after {
  content: "";
  position: absolute;
  z-index: 4;
  width: 9%;
  height: 13%;
  border-radius: 90% 10% 90% 10%;
  background: linear-gradient(135deg, #ff8aa5, #c40037);
  box-shadow: 0 0 7px rgba(255,25,75,.8);
  pointer-events: none;
}

.marcos-rosas_rojas::before {
  top: 9%;
  left: 15%;
  animation: marcoPetalOne 3.5s ease-in-out infinite;
}

.marcos-rosas_rojas::after {
  right: 13%;
  bottom: 8%;
  animation: marcoPetalTwo 4s ease-in-out infinite;
}

/* ELÉCTRICO LŞȺ */

.marcos-electrico_lsa .marcos-effect-one {
  inset: 4%;
  border: 2px solid #35caff;
  box-shadow: 0 0 8px #00baff, 0 0 22px rgba(0,190,255,.95), inset 0 0 14px rgba(0,190,255,.65);
  animation: marcoLSAPulse .75s ease-in-out infinite;
}

.marcos-electrico_lsa .marcos-effect-two {
  inset: -3%;
  border: 2px dashed #b5f5ff;
  filter: drop-shadow(0 0 7px #00c8ff);
  animation: marcoSpin 2.3s linear infinite;
}

.marcos-electrico_lsa .marcos-effect-three {
  inset: 11%;
  border: 2px solid rgba(0,180,255,.8);
  box-shadow: 0 0 10px #00baff;
  animation: marcoSpinReverse 3.2s linear infinite;
}

.marcos-electrico_lsa .marcos-orbit {
  inset: -9%;
  border: 3px solid transparent;
  border-top-color: #e4fcff;
  border-right-color: #00baff;
  border-bottom-color: rgba(0,125,255,.8);
  filter: drop-shadow(0 0 8px #00c8ff);
  animation: marcoSpin 1.5s linear infinite;
}

.marcos-electrico_lsa::before {
  content: "";
  position: absolute;
  inset: -8%;
  z-index: 4;
  border-radius: 50%;
  pointer-events: none;
  background: conic-gradient(from 0deg, transparent 0deg, #baf8ff 9deg, transparent 14deg, transparent 45deg, #00baff 52deg, transparent 58deg, transparent 105deg, #e4fcff 112deg, transparent 119deg, transparent 180deg, #00baff 188deg, transparent 195deg, transparent 270deg, #a5f2ff 278deg, transparent 285deg, transparent 360deg);
  mask: radial-gradient(circle, transparent 63%, #000 67%, #000 71%, transparent 75%);
  -webkit-mask: radial-gradient(circle, transparent 63%, #000 67%, #000 71%, transparent 75%);
  filter: drop-shadow(0 0 5px #00baff);
  animation: marcoLSALightning 1.8s linear infinite;
}

.marcos-electrico_lsa::after {
  content: "";
  position: absolute;
  inset: -12%;
  z-index: 3;
  border-radius: 50%;
  pointer-events: none;
  border: 1px dashed rgba(110,230,255,.8);
  box-shadow: 0 0 12px rgba(0,190,255,.65);
  animation: marcoSpinReverse 2.8s linear infinite;
}

.marcos-lsa-brand {
  position: absolute;
  z-index: 6;
  top: -13%;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
  white-space: nowrap;
  animation: marcoLSABrand 1.2s ease-in-out infinite;
}

.marcos-lsa-brand span {
  display: inline-block;
  padding: 2px 8px;
  border: 1px solid rgba(135,235,255,.9);
  border-radius: 5px;
  color: #e9fcff;
  background: linear-gradient(180deg, #075c8d, #031a36);
  font-size: calc(var(--avatar-size) * .105);
  line-height: 1.25;
  font-weight: 1000;
  letter-spacing: 1px;
  text-shadow: 0 0 4px #fff, 0 0 9px #00c8ff, 0 0 15px #008cff;
  box-shadow: 0 0 6px #00c8ff, 0 0 14px rgba(0,190,255,.9), inset 0 0 7px rgba(0,190,255,.6);
}

/* SHARINGAN SASUKE */

.marcos-sharingan_sasuke .marcos-effect-one {
  inset: 4%;
  border: 3px solid #ff183c;
  box-shadow: 0 0 9px #ff002f, 0 0 23px rgba(255,0,45,.85), inset 0 0 15px rgba(255,0,45,.65);
  animation: marcoSharinganPulse 1.3s ease-in-out infinite;
}

.marcos-sharingan_sasuke .marcos-effect-two {
  inset: -5%;
  border: 2px dashed #a90024;
  filter: drop-shadow(0 0 7px #ff002f);
  animation: marcoSpin 5s linear infinite;
}

.marcos-sharingan_sasuke .marcos-effect-three {
  inset: 12%;
  border: 2px solid rgba(255,40,65,.8);
  box-shadow: inset 0 0 9px rgba(255,0,45,.5);
  animation: marcoSpinReverse 7s linear infinite;
}

.marcos-sharingan_sasuke .marcos-orbit {
  inset: -9%;
  border: 3px solid transparent;
  border-top-color: #ff6478;
  border-right-color: #a00020;
  border-bottom-color: #ff002f;
  filter: drop-shadow(0 0 8px #ff002f);
  animation: marcoSpin 2.8s linear infinite;
}

.marcos-decoration-sharingan_sasuke .marcos-decoration-item {
  font-size: calc(var(--avatar-size) * .17);
  color: #ff203f;
  text-shadow: 0 0 5px #ff002f, 0 0 12px #ff002f;
  animation: marcoSharinganFloat 2.2s ease-in-out infinite;
}

.marcos-decoration-sharingan_sasuke .item-1 {
  top: 1%;
  left: 41%;
}

.marcos-decoration-sharingan_sasuke .item-2 {
  top: 39%;
  right: 0;
  animation-delay: -.5s;
}

.marcos-decoration-sharingan_sasuke .item-3 {
  bottom: 1%;
  left: 41%;
  animation-delay: -1s;
}

.marcos-decoration-sharingan_sasuke .item-4 {
  top: 39%;
  left: 0;
  animation-delay: -1.5s;
}

.marcos-sharingan_sasuke::before {
  content: "";
  position: absolute;
  inset: -7%;
  z-index: 4;
  border-radius: 50%;
  pointer-events: none;
  background: conic-gradient(from 0deg, transparent 0deg, rgba(255,0,45,.9) 12deg, transparent 24deg, transparent 90deg, rgba(255,0,45,.9) 102deg, transparent 114deg, transparent 180deg, rgba(255,0,45,.9) 192deg, transparent 204deg, transparent 270deg, rgba(255,0,45,.9) 282deg, transparent 294deg);
  mask: radial-gradient(circle, transparent 65%, #000 68%, #000 72%, transparent 76%);
  -webkit-mask: radial-gradient(circle, transparent 65%, #000 68%, #000 72%, transparent 76%);
  filter: drop-shadow(0 0 6px #ff002f);
  animation: marcoSpin 4s linear infinite;
}

.marcos-sharingan-brand {
  color: #ffb3bd;
  border-color: rgba(255,50,80,.8);
  background: linear-gradient(180deg, #640018, #16030a);
  text-shadow: 0 0 5px #ff002f, 0 0 12px #ff002f;
  box-shadow: 0 0 8px #ff002f, inset 0 0 8px rgba(255,0,45,.4);
}

/* NARUTO KYŪBI */

.marcos-naruto_kyubi .marcos-effect-one {
  inset: 4%;
  border: 3px solid #ff9b24;
  box-shadow: 0 0 9px #ff7200, 0 0 24px rgba(255,115,0,.85), inset 0 0 15px rgba(255,150,0,.65);
  animation: marcoKyubiPulse 1.1s ease-in-out infinite;
}

.marcos-naruto_kyubi .marcos-effect-two {
  inset: -5%;
  border: 2px dashed #ffe09a;
  filter: drop-shadow(0 0 7px #ff8c00);
  animation: marcoSpin 6s linear infinite;
}

.marcos-naruto_kyubi .marcos-effect-three {
  inset: 12%;
  border: 2px solid rgba(255,175,55,.85);
  box-shadow: inset 0 0 10px rgba(255,120,0,.45);
  animation: marcoSpinReverse 4s linear infinite;
}

.marcos-naruto_kyubi .marcos-orbit {
  inset: -9%;
  border: 3px solid transparent;
  border-top-color: #fff0b5;
  border-right-color: #ff7900;
  border-bottom-color: #ffcf50;
  filter: drop-shadow(0 0 8px #ff8c00);
  animation: marcoSpin 2.5s linear infinite;
}

.marcos-decoration-naruto_kyubi .marcos-decoration-item {
  font-size: calc(var(--avatar-size) * .17);
  filter: drop-shadow(0 0 6px #ff7b00);
  animation: marcoKyubiFloat 1.8s ease-in-out infinite;
}

.marcos-decoration-naruto_kyubi .item-1 {
  top: 1%;
  left: 41%;
}

.marcos-decoration-naruto_kyubi .item-2 {
  top: 39%;
  right: 0;
  animation-delay: -.45s;
}

.marcos-decoration-naruto_kyubi .item-3 {
  bottom: 1%;
  left: 41%;
  animation-delay: -.9s;
}

.marcos-decoration-naruto_kyubi .item-4 {
  top: 39%;
  left: 0;
  animation-delay: -1.35s;
}

.marcos-naruto_kyubi::before {
  content: "";
  position: absolute;
  inset: -8%;
  z-index: 4;
  border-radius: 50%;
  pointer-events: none;
  background: conic-gradient(from 0deg, transparent 0deg, #fff0b5 10deg, transparent 19deg, transparent 65deg, #ff8c00 76deg, transparent 86deg, transparent 155deg, #ffcf50 166deg, transparent 177deg, transparent 245deg, #ff8c00 256deg, transparent 267deg);
  mask: radial-gradient(circle, transparent 65%, #000 68%, #000 72%, transparent 76%);
  -webkit-mask: radial-gradient(circle, transparent 65%, #000 68%, #000 72%, transparent 76%);
  filter: drop-shadow(0 0 7px #ff8c00);
  animation: marcoSpin 3.5s linear infinite;
}

.marcos-kyubi-brand {
  color: #fff1c0;
  border-color: rgba(255,205,100,.9);
  background: linear-gradient(180deg, #a94700, #401500);
  text-shadow: 0 0 5px #ff8c00, 0 0 12px #ff8c00;
  box-shadow: 0 0 8px #ff8c00, inset 0 0 8px rgba(255,150,0,.4);
}

/* ETIQUETAS PREMIUM */

.marcos-card-premium {
  border-color: rgba(255, 150, 45, .35);
  background: linear-gradient(135deg, rgba(120, 45, 10, .14), rgba(0, 0, 0, .2));
}

.marcos-card-premium .marcos-card-category {
  color: #ffb45b;
  text-shadow: 0 0 8px rgba(255,130,20,.35);
}

.marcos-card-premium.marcos-card-locked {
  border-color: rgba(255, 160, 50, .32);
}

/* ANIMACIONES GENERALES */

@keyframes marcosFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes marcosModalIn {
  from { opacity: 0; transform: translateY(12px) scale(.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes marcosConfirmIn {
  from { opacity: 0; transform: translateY(12px) scale(.94); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes marcoConfirmSpin {
  to { transform: rotate(360deg); }
}

@keyframes marcoSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes marcoSpinReverse {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

@keyframes marcoElectricoPulse {
  0%, 100% { opacity: .7; filter: brightness(.9); }
  50% { opacity: 1; filter: brightness(1.7); }
}

@keyframes marcoFirePulse {
  from { opacity: .7; filter: brightness(1); }
  to { opacity: 1; filter: brightness(1.65); }
}

@keyframes marcoNebulaPulse {
  0%, 100% { opacity: .7; filter: hue-rotate(0deg) brightness(1); }
  50% { opacity: 1; filter: hue-rotate(25deg) brightness(1.5); }
}

@keyframes marcoIcePulse {
  0%, 100% { opacity: .7; filter: brightness(1); }
  50% { opacity: 1; filter: brightness(1.7); }
}

@keyframes marcoElitePulse {
  0%, 100% { opacity: .75; filter: brightness(1); }
  50% { opacity: 1; filter: brightness(1.55); }
}

@keyframes marcoSkullPulse {
  0%, 100% {
    opacity: .7;
    filter: brightness(.8);
    box-shadow: 0 0 6px #89939f, 0 0 13px #59616c;
  }
  50% {
    opacity: 1;
    filter: brightness(1.7);
    box-shadow: 0 0 12px #e2e8f0, 0 0 25px #89939f;
  }
}

@keyframes marcoSkullFloat {
  0%, 100% { transform: translateY(0) rotate(-8deg) scale(.95); }
  50% { transform: translateY(-4px) rotate(8deg) scale(1.12); }
}

@keyframes marcoRosePulse {
  0%, 100% { opacity: .7; filter: brightness(.9); }
  50% { opacity: 1; filter: brightness(1.65); }
}

@keyframes marcoRoseSway {
  0%, 100% { transform: rotate(-12deg) scale(.92); }
  50% { transform: rotate(12deg) scale(1.13); }
}

@keyframes marcoPetalOne {
  0% { transform: translate(0, 0) rotate(0deg); opacity: .9; }
  50% { transform: translate(8px, 13px) rotate(160deg); opacity: .55; }
  100% { transform: translate(0, 0) rotate(360deg); opacity: .9; }
}

@keyframes marcoPetalTwo {
  0% { transform: translate(0, 0) rotate(0deg); opacity: .8; }
  50% { transform: translate(-10px, -12px) rotate(-170deg); opacity: .5; }
  100% { transform: translate(0, 0) rotate(-360deg); opacity: .8; }
}

@keyframes marcoLSAPulse {
  0%, 100% { opacity: .65; filter: brightness(.9); }
  50% { opacity: 1; filter: brightness(2); }
}

@keyframes marcoLSALightning {
  0% { transform: rotate(0deg); opacity: .65; }
  35% { opacity: 1; }
  70% { opacity: .75; }
  100% { transform: rotate(360deg); opacity: 1; }
}

@keyframes marcoLSABrand {
  0%, 100% { filter: brightness(.9); transform: translateX(-50%) scale(1); }
  50% { filter: brightness(1.7); transform: translateX(-50%) scale(1.08); }
}

/* ANIMACIONES PREMIUM */

@keyframes marcoSharinganPulse {
  0%, 100% { opacity: .7; filter: brightness(.85); }
  50% { opacity: 1; filter: brightness(1.8); }
}

@keyframes marcoSharinganFloat {
  0%, 100% { transform: translateY(0) rotate(-12deg) scale(.9); }
  50% { transform: translateY(-4px) rotate(12deg) scale(1.15); }
}

@keyframes marcoKyubiPulse {
  0%, 100% { opacity: .72; filter: brightness(.9); }
  50% { opacity: 1; filter: brightness(1.8); }
}

@keyframes marcoKyubiFloat {
  0%, 100% { transform: translateY(0) rotate(-10deg) scale(.9); }
  50% { transform: translateY(-5px) rotate(10deg) scale(1.15); }
}

/* MONITO BAILANDO */

@keyframes marcoMonkeyDance {
  0%, 100% { transform: rotate(-13deg) translateY(0) scale(1); }
  25% { transform: rotate(13deg) translateY(-5px) scale(1.06); }
  50% { transform: rotate(-13deg) translateY(0) scale(.96); }
  75% { transform: rotate(13deg) translateY(-5px) scale(1.06); }
}

@keyframes marcoMonkeyGlow {
  0%, 100% { transform: scale(.88); opacity: .55; }
  50% { transform: scale(1.12); opacity: 1; }
}

@keyframes marcoMonkeyNotes {
  0%, 100% { transform: translateY(5px) rotate(-10deg) scale(.8); opacity: .45; }
  50% { transform: translateY(-9px) rotate(12deg) scale(1.2); opacity: 1; }
}

@keyframes marcoCoinBounce {
  0%, 100% { transform: translateY(0) rotate(-8deg); }
  50% { transform: translateY(-4px) rotate(8deg); }
}

@keyframes marcosLockedIn {
  from { opacity: 0; transform: translateY(18px) scale(.92); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* =========================================================
   🎄 MARCO NAVIDEÑO ANIMADO
========================================================= */

.marcos-navidad {
  position: relative;
}

.marcos-navidad .marcos-effect-one {
  inset: 3%;
  border: 4px solid #e32636;
  box-shadow:
    0 0 7px #ff2638,
    0 0 15px #ff2638,
    0 0 25px rgba(255, 30, 50, .75),
    inset 0 0 10px rgba(255, 30, 50, .45);
  animation: marcoNavidadRojo 1.8s ease-in-out infinite;
}

.marcos-navidad .marcos-effect-two {
  inset: -3%;
  border: 3px dashed #f5d77b;
  filter: drop-shadow(0 0 5px #ffd45c);
  animation: marcoSpin 12s linear infinite;
}

.marcos-navidad .marcos-effect-three {
  inset: 10%;
  border: 2px solid rgba(30, 180, 85, .9);
  box-shadow: 0 0 10px rgba(30, 220, 100, .6);
  animation: marcoSpinReverse 9s linear infinite;
}

.marcos-navidad .marcos-orbit {
  inset: -8%;
  border: 3px solid transparent;
  border-top-color: #fff0b5;
  border-right-color: #e32636;
  border-bottom-color: #28bd65;
  border-left-color: #ffd45c;
  filter: drop-shadow(0 0 7px #ffcf55);
  animation: marcoSpin 5s linear infinite;
}

/* Personajes y adornos */

.marcos-decoration-navidad .marcos-decoration-item {
  position: absolute;
  z-index: 8;
  display: block;
  font-size: calc(var(--avatar-size) * .19);
  line-height: 1;
  filter: drop-shadow(0 0 5px rgba(255, 210, 80, .85));
  animation: marcoNavidadFloat 2.4s ease-in-out infinite;
}

/* Papá Noel */
.marcos-decoration-navidad .item-1 {
  top: 0%;
  left: 17%;
  animation-delay: -.2s;
}

/* Árbol */
.marcos-decoration-navidad .item-2 {
  top: 22%;
  left: -1%;
  animation-delay: -.6s;
}

/* Reno */
.marcos-decoration-navidad .item-3 {
  right: -1%;
  bottom: 18%;
  animation-delay: -1s;
}

/* Regalo */
.marcos-decoration-navidad .item-4 {
  bottom: 0%;
  left: 17%;
  animation-delay: -1.4s;
}

/* Campana */
.marcos-decoration-navidad .item-5 {
  top: 0%;
  right: 17%;
  animation: marcoNavidadBell 2s ease-in-out infinite;
}

/* Copos */
.marcos-decoration-navidad .item-6 {
  top: 45%;
  left: -2%;
  animation: marcoNavidadSnow 3s linear infinite;
}

.marcos-decoration-navidad .item-7 {
  top: 45%;
  right: -2%;
  animation: marcoNavidadSparkle 1.5s ease-in-out infinite;
}

.marcos-decoration-navidad .item-8 {
  bottom: 0%;
  right: 17%;
  animation: marcoNavidadSnow 3.5s linear infinite;
}

/* Brillo exterior */

.marcos-navidad::before {
  content: "";
  position: absolute;
  inset: -9%;
  z-index: 4;
  border-radius: 50%;
  pointer-events: none;
  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    #fff4bd 12deg,
    transparent 24deg,
    transparent 70deg,
    #ff3348 82deg,
    transparent 94deg,
    transparent 160deg,
    #4dff91 172deg,
    transparent 184deg,
    transparent 250deg,
    #ffd45c 262deg,
    transparent 274deg
  );
  mask: radial-gradient(
    circle,
    transparent 65%,
    #000 68%,
    #000 72%,
    transparent 76%
  );
  -webkit-mask: radial-gradient(
    circle,
    transparent 65%,
    #000 68%,
    #000 72%,
    transparent 76%
  );
  filter: drop-shadow(0 0 6px #ffd45c);
  animation: marcoSpin 7s linear infinite;
}

/* Luces navideñas */

.marcos-navidad::after {
  content: "";
  position: absolute;
  inset: 1%;
  z-index: 4;
  border-radius: 50%;
  pointer-events: none;
  border: 2px dotted rgba(255, 235, 170, .9);
  box-shadow:
    0 0 7px #ffe28a,
    inset 0 0 7px rgba(255, 220, 100, .4);
  animation: marcoNavidadLights 1.3s ease-in-out infinite alternate;
}

/* Animaciones */

@keyframes marcoNavidadRojo {
  0%, 100% {
    filter: brightness(1);
    box-shadow:
      0 0 7px #ff2638,
      0 0 15px #ff2638,
      inset 0 0 10px rgba(255, 30, 50, .45);
  }
  50% {
    filter: brightness(1.7);
    box-shadow:
      0 0 12px #ff5968,
      0 0 27px #ff2638,
      0 0 38px rgba(255, 30, 50, .65),
      inset 0 0 15px rgba(255, 30, 50, .7);
  }
}

@keyframes marcoNavidadFloat {
  0%, 100% {
    transform: translateY(0) rotate(-8deg) scale(.95);
  }
  50% {
    transform: translateY(-5px) rotate(8deg) scale(1.12);
  }
}

@keyframes marcoNavidadBell {
  0%, 100% { transform: rotate(-13deg); }
  25% { transform: rotate(13deg); }
  50% { transform: rotate(-10deg); }
  75% { transform: rotate(10deg); }
}

@keyframes marcoNavidadSnow {
  0% {
    transform: translateY(-3px) rotate(0deg);
    opacity: .5;
  }
  50% {
    transform: translateY(4px) rotate(180deg);
    opacity: 1;
  }
  100% {
    transform: translateY(-3px) rotate(360deg);
    opacity: .5;
  }
}

@keyframes marcoNavidadSparkle {
  0%, 100% {
    transform: scale(.75) rotate(0deg);
    opacity: .5;
  }
  50% {
    transform: scale(1.3) rotate(90deg);
    opacity: 1;
  }
}

@keyframes marcoNavidadLights {
  from {
    opacity: .55;
    filter: brightness(.8);
  }
  to {
    opacity: 1;
    filter: brightness(1.8);
  }
}

/* RESPONSIVE */

@media (max-width: 480px) {
  .marcos-overlay { padding: 8px; }

  .marcos-modal {
    padding: 14px;
    border-radius: 13px;
    max-height: calc(100dvh - 16px);
  }

  .marcos-title { font-size: 18px; }
  .marcos-grid { gap: 7px; }

  .marcos-card {
    gap: 6px;
    padding: 7px 5px;
  }

  .marcos-card-preview {
    width: 68px;
    height: 68px;
  }

  .marcos-card-info { padding-right: 7px; }
  .marcos-card-name { font-size: 10px; }

  .marcos-footer {
    align-items: flex-start;
    flex-direction: column;
  }

  .marcos-footer-hint { text-align: left; }

  .marcos-confirm-modal {
    max-width: 330px;
    padding: 23px 16px 17px;
  }

  .marcos-confirm-title {
    font-size: 14px;
  }

  .marcos-confirm-avatar {
    min-height: 180px;
  }

  .marcos-locked-modal {
    max-width: 340px;
    padding: 23px 17px 16px;
  }

  .marcos-locked-title { font-size: 17px; }
}

@media (prefers-reduced-motion: reduce) {
  .marcos-overlay,
  .marcos-modal,
  .marcos-effect,
  .marcos-orbit,
  .marcos-decoration-item,
  .marcos-lsa-brand,
  .marcos-electrico_lsa::before,
  .marcos-electrico_lsa::after,
  .marcos-rosas_rojas::before,
  .marcos-rosas_rojas::after,
  .marcos-sharingan_sasuke::before,
  .marcos-naruto_kyubi::before,
  .marcos-monkey-emoji,
  .marcos-monkey-glow,
  .marcos-monkey-note,
  .marcos-monkey-star,
  .marcos-coin-icon,
  .marcos-confirm-spinner {
    animation: none !important;
  }

  .marcos-card {
    transition: none !important;
  }
}
`;
