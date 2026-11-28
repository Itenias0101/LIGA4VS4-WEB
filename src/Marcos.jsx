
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
];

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

  /*
   * CORRECCIÓN:
   * Los estilos se cargan globalmente desde MarcoAvatar.
   * Ya no dependen de que el catálogo esté abierto.
   */

  useEffect(() => {
    const styleId = "liga4vs4-marcos-global-css";

    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = MARCOS_CSS;
      document.head.appendChild(style);
    }
  }, []);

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
      {frameId !== "ninguno" && (
        <>
          <div className="marcos-effect marcos-effect-one" />
          <div className="marcos-effect marcos-effect-two" />
          <div className="marcos-effect marcos-effect-three" />
          <div className="marcos-orbit" />
        </>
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

              if (fallback) {
                fallback.style.display = "flex";
              }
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
}) {
  const [selectedFrame, setSelectedFrame] = useState(currentFrame);

  useEffect(() => {
    if (open) {
      setSelectedFrame(currentFrame || "ninguno");
    }
  }, [open, currentFrame]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  const selectedData =
    MARCOS_DISPONIBLES.find((frame) => frame.id === selectedFrame) ||
    MARCOS_DISPONIBLES[0];

  const handleEquip = () => {
    onEquip(selectedFrame);
    onClose();
  };

  return (
    <>
      <div
        className="marcos-overlay"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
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
            >
              ×
            </button>
          </div>

          <div className="marcos-preview">
            <div className="marcos-preview-label">
              VISTA PREVIA
            </div>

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

              return (
                <button
                  key={frame.id}
                  type="button"
                  className={`marcos-card ${
                    isSelected ? "marcos-card-selected" : ""
                  }`}
                  onClick={() => setSelectedFrame(frame.id)}
                >
                  <div className="marcos-card-preview">
                    <MarcoAvatar
                      frameId={frame.id}
                      photoUrl={photoUrl}
                      playerName={playerName}
                      size={82}
                    />
                  </div>

                  <div className="marcos-card-info">
                    <div className="marcos-card-name">
                      {frame.nombre}
                    </div>

                    <div className="marcos-card-category">
                      {frame.categoria}
                    </div>
                  </div>

                  <div className="marcos-card-check">
                    {isSelected ? "✓" : ""}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="marcos-footer">
            <div className="marcos-selected-info">
              <span>SELECCIONADO</span>
              <strong>{selectedData.nombre}</strong>
            </div>

            <div className="marcos-footer-actions">
              <button
                type="button"
                className="marcos-cancel"
                onClick={onClose}
              >
                CANCELAR
              </button>

              <button
                type="button"
                className="marcos-equip"
                onClick={handleEquip}
              >
                EQUIPAR MARCO
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* =========================================================
   ESTILOS Y ANIMACIONES GLOBALES
   ========================================================= */

const MARCOS_CSS = `
.marcos-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  background: rgba(0, 0, 0, 0.88);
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
    radial-gradient(ellipse at 50% 0%, rgba(0, 174, 255, .10), transparent 48%),
    linear-gradient(145deg, #111923, #080c12 65%);
  border: 1px solid rgba(80, 180, 255, .24);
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

.marcos-footer-actions {
  display: flex;
  align-items: center;
  gap: 7px;
}

.marcos-cancel,
.marcos-equip {
  min-height: 37px;
  border-radius: 7px;
  padding: 0 12px;
  font-size: 9px;
  font-weight: 1000;
  letter-spacing: .7px;
  cursor: pointer;
  transition: .2s ease;
}

.marcos-cancel {
  color: #a7b2bd;
  background: rgba(255,255,255,.06);
  border: 1px solid rgba(255,255,255,.12);
}

.marcos-cancel:hover {
  background: rgba(255,255,255,.12);
}

.marcos-equip {
  color: #00121d;
  background: linear-gradient(135deg, #66d4ff, #168de0);
  border: 1px solid #67d1ff;
  box-shadow: 0 0 15px rgba(30,160,255,.2);
}

.marcos-equip:hover {
  filter: brightness(1.13);
  box-shadow: 0 0 20px rgba(30,160,255,.4);
}

/* =========================================================
   AVATAR Y CAPAS EXTERNAS
   ========================================================= */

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
  border: 2px solid rgba(255,255,255,.20);
  box-shadow: 0 0 0 3px rgba(0,0,0,.75);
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

/* =========================================================
   ELÉCTRICO
   ========================================================= */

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

/* =========================================================
   INFERNAL
   ========================================================= */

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

/* =========================================================
   NEBULOSA
   ========================================================= */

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

/* =========================================================
   GLACIAL
   ========================================================= */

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

/* =========================================================
   ÉLITE
   ========================================================= */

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

/* =========================================================
   ANIMACIONES
   ========================================================= */

@keyframes marcosFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes marcosModalIn {
  from {
    opacity: 0;
    transform: translateY(12px) scale(.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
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
  0%, 100% {
    opacity: .7;
    filter: brightness(.9);
  }
  50% {
    opacity: 1;
    filter: brightness(1.7);
  }
}

@keyframes marcoFirePulse {
  from {
    opacity: .7;
    filter: brightness(1);
  }
  to {
    opacity: 1;
    filter: brightness(1.65);
  }
}

@keyframes marcoNebulaPulse {
  0%, 100% {
    opacity: .7;
    filter: hue-rotate(0deg) brightness(1);
  }
  50% {
    opacity: 1;
    filter: hue-rotate(25deg) brightness(1.5);
  }
}

@keyframes marcoIcePulse {
  0%, 100% {
    opacity: .7;
    filter: brightness(1);
  }
  50% {
    opacity: 1;
    filter: brightness(1.7);
  }
}

@keyframes marcoElitePulse {
  0%, 100% {
    opacity: .75;
    filter: brightness(1);
  }
  50% {
    opacity: 1;
    filter: brightness(1.55);
  }
}

/* =========================================================
   RESPONSIVE
   ========================================================= */

@media (max-width: 480px) {
  .marcos-overlay {
    padding: 8px;
  }

  .marcos-modal {
    padding: 14px;
    border-radius: 13px;
    max-height: calc(100dvh - 16px);
  }

  .marcos-title {
    font-size: 18px;
  }

  .marcos-grid {
    gap: 7px;
  }

  .marcos-card {
    gap: 6px;
    padding: 7px 5px;
  }

  .marcos-card-preview {
    width: 68px;
    height: 68px;
  }

  .marcos-card-info {
    padding-right: 7px;
  }

  .marcos-card-name {
    font-size: 10px;
  }

  .marcos-footer {
    align-items: flex-start;
    flex-direction: column;
  }

  .marcos-footer-actions {
    width: 100%;
  }

  .marcos-cancel,
  .marcos-equip {
    flex: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .marcos-overlay,
  .marcos-modal,
  .marcos-effect,
  .marcos-orbit {
    animation: none !important;
  }

  .marcos-card,
  .marcos-equip,
  .marcos-cancel {
    transition: none !important;
  }
}
`;
