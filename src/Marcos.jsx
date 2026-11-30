import React, { useMemo, useState } from "react";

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
    descripcion: "Energía eléctrica alrededor del avatar.",
    categoria: "Especial",
  },
  {
    id: "infernal",
    nombre: "Infernal",
    descripcion: "Fuego y energía infernal.",
    categoria: "Especial",
  },
  {
    id: "nebulosa",
    nombre: "Nebulosa",
    descripcion: "Energía cósmica y nebulosa.",
    categoria: "Especial",
  },
  {
    id: "glacial",
    nombre: "Glacial",
    descripcion: "Hielo y energía congelada.",
    categoria: "Especial",
  },
  {
    id: "elite",
    nombre: "Élite",
    descripcion: "Marco exclusivo de élite.",
    categoria: "Élite",
  },
  {
    id: "calavera_negra",
    nombre: "Calavera Negra",
    descripcion: "Una calavera oscura con energía.",
    categoria: "Élite",
  },
  {
    id: "rosas_rojas",
    nombre: "Rosas Rojas",
    descripcion: "Rosas rojas alrededor del jugador.",
    categoria: "Especial",
  },
  {
    id: "electrico_lsa",
    nombre: "Eléctrico LSA",
    descripcion: "Energía eléctrica especial LSA.",
    categoria: "LSA",
  },
  {
    id: "sharingan_sasuke",
    nombre: "Sharingan Sasuke",
    descripcion: "El poder del Sharingan de Sasuke.",
    categoria: "Anime",
  },
  {
    id: "naruto_kyubi",
    nombre: "Naruto Kyubi",
    descripcion: "La energía del Kyubi rodea al jugador.",
    categoria: "Anime",
  },
  {
    id: "naruto_kyubi_imagen",
    nombre: "Naruto Kyubi Imagen",
    descripcion: "Marco visual del modo Kyubi.",
    categoria: "Anime",
  },
  {
    id: "navidad",
    nombre: "Navidad",
    descripcion: "Marco especial de Navidad.",
    categoria: "Especial",
  },
];

/* =========================================================
   IMÁGENES ESPECIALES
   ========================================================= */

export const NARUTO_KURAMA_FRAME_IMAGE =
  "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgL9pdxE4Ui1iS51LOg8dEYK9NPnvh2mgHTxxKWdtX0xUDhBGHzruHoaZY-j2bxo1tH04nyWfZWMm1XoZZ4Gp07Qt4QvepOSLLTfsdk5r-AFzHDuGYk1mGi";

export const NAVIDAD_FRAME_IMAGE =
  "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgL9pdxE4Ui1iS51LOg8dEYK9NPnvh2mgHTxxKWdtX0xUDhBGHzruHoaZY-j2bxo1tH04nyWfZWMm1XoZZ4Gp07Qt4QvepOSLLTfsdk5r-AFzHDuGYk1mGi";

/* =========================================================
   MARCOS BLOQUEADOS
   ========================================================= */

export const MARCOS_BLOQUEADOS = new Set([]);

/* =========================================================
   AVATAR CON MARCO
   ========================================================= */

export function MarcoAvatar({
  foto,
  marco = "ninguno",
  nombre = "",
  size = 150,
  className = "",
}) {
  const marcoActual =
    MARCOS_DISPONIBLES.find((m) => m.id === marco) ||
    MARCOS_DISPONIBLES[0];

  const esImagenEspecial =
    marcoActual.id === "naruto_kyubi_imagen" ||
    marcoActual.id === "navidad";

  return (
    <div
      className={`marcos-avatar ${className}`}
      style={{
        width: size,
        height: size,
      }}
    >
      {/* =====================================================
          EFECTOS DEL MARCO
          ===================================================== */}

      {marcoActual.id !== "ninguno" && (
        <div
          className={`marcos-effect marcos-effect-${marcoActual.id}`}
          aria-hidden="true"
        >
          {marcoActual.id === "electrico" && (
            <>
              <span className="electrico-ray ray-1" />
              <span className="electrico-ray ray-2" />
              <span className="electrico-ray ray-3" />
              <span className="electrico-ray ray-4" />
              <span className="electrico-ray ray-5" />
              <span className="electrico-ray ray-6" />
            </>
          )}

          {marcoActual.id === "infernal" && (
            <>
              <span className="infernal-fire fire-1" />
              <span className="infernal-fire fire-2" />
              <span className="infernal-fire fire-3" />
              <span className="infernal-fire fire-4" />
              <span className="infernal-fire fire-5" />
              <span className="infernal-fire fire-6" />
            </>
          )}

          {marcoActual.id === "nebulosa" && (
            <>
              <span className="nebula-cloud cloud-1" />
              <span className="nebula-cloud cloud-2" />
              <span className="nebula-cloud cloud-3" />
              <span className="nebula-cloud cloud-4" />
            </>
          )}

          {marcoActual.id === "glacial" && (
            <>
              <span className="ice-shard ice-1" />
              <span className="ice-shard ice-2" />
              <span className="ice-shard ice-3" />
              <span className="ice-shard ice-4" />
              <span className="ice-shard ice-5" />
              <span className="ice-shard ice-6" />
            </>
          )}

          {marcoActual.id === "elite" && (
            <>
              <span className="elite-ring" />
              <span className="elite-star star-1">✦</span>
              <span className="elite-star star-2">✦</span>
              <span className="elite-star star-3">✦</span>
              <span className="elite-star star-4">✦</span>
            </>
          )}

          {marcoActual.id === "calavera_negra" && (
            <>
              <span className="skull-glow" />
              <span className="skull-symbol">☠</span>
            </>
          )}

          {marcoActual.id === "rosas_rojas" && (
            <>
              <span className="rose rose-1">🌹</span>
              <span className="rose rose-2">🌹</span>
              <span className="rose rose-3">🌹</span>
              <span className="rose rose-4">🌹</span>
              <span className="rose rose-5">🌹</span>
              <span className="rose rose-6">🌹</span>
            </>
          )}

          {marcoActual.id === "electrico_lsa" && (
            <>
              <span className="lsa-electric lsa-1" />
              <span className="lsa-electric lsa-2" />
              <span className="lsa-electric lsa-3" />
              <span className="lsa-electric lsa-4" />
              <span className="lsa-electric lsa-5" />
            </>
          )}

          {marcoActual.id === "sharingan_sasuke" && (
            <>
              <span className="sharingan-ring" />
              <span className="sharingan-eye">◉</span>
            </>
          )}

          {marcoActual.id === "naruto_kyubi" && (
            <>
              <span className="kyubi-aura" />
              <span className="kyubi-flame flame-1" />
              <span className="kyubi-flame flame-2" />
              <span className="kyubi-flame flame-3" />
              <span className="kyubi-flame flame-4" />
            </>
          )}

          {esImagenEspecial && (
            <img
              className={`marcos-special-image marcos-special-image-${marcoActual.id}`}
              src={
                marcoActual.id === "navidad"
                  ? NAVIDAD_FRAME_IMAGE
                  : NARUTO_KURAMA_FRAME_IMAGE
              }
              alt=""
            />
          )}
        </div>
      )}

      {/* =====================================================
          FOTOGRAFÍA
          ===================================================== */}

      <div className="marcos-avatar-photo">
        {foto ? (
          <img
            src={foto}
            alt={nombre || "Jugador"}
            draggable={false}
          />
        ) : (
          <div className="marcos-avatar-placeholder">
            <span>?</span>
          </div>
        )}
      </div>

      {/* =====================================================
          MARCO SUPERIOR
          ===================================================== */}

      {marcoActual.id !== "ninguno" && (
        <div
          className={`marcos-frame-overlay marcos-frame-overlay-${marcoActual.id}`}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/* =========================================================
   COMPONENTE PRINCIPAL
   ========================================================= */

export default function Marcos({
  foto,
  nombre,
  marcoActual = "ninguno",
  onEquip,
}) {
  const [marcoSeleccionado, setMarcoSeleccionado] =
    useState(marcoActual);

  const [mostrarConfirmacion, setMostrarConfirmacion] =
    useState(false);

  const [guardando, setGuardando] = useState(false);

  const marcoSeleccionadoData = useMemo(
    () =>
      MARCOS_DISPONIBLES.find(
        (marco) => marco.id === marcoSeleccionado
      ) || MARCOS_DISPONIBLES[0],
    [marcoSeleccionado]
  );

  const seleccionarMarco = (marco) => {
    if (MARCOS_BLOQUEADOS.has(marco.id)) {
      return;
    }

    setMarcoSeleccionado(marco.id);
    setMostrarConfirmacion(true);
  };

  const cancelarCambio = () => {
    setMarcoSeleccionado(marcoActual);
    setMostrarConfirmacion(false);
  };

  const confirmarCambio = async () => {
    if (!onEquip || guardando) {
      return;
    }

    try {
      setGuardando(true);

      await onEquip(marcoSeleccionado);

      setMostrarConfirmacion(false);
    } catch (error) {
      console.error("Error al equipar marco:", error);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <style>{MARCOS_CSS}</style>

      <section className="marcos-page">
        <div className="marcos-header">
          <div>
            <div className="marcos-title">
              MARCOS
            </div>

            <div className="marcos-subtitle">
              Personaliza tu perfil
            </div>
          </div>
        </div>

        {/* ===================================================
            PREVIEW PRINCIPAL
            =================================================== */}

        <div className="marcos-preview-card">
          <MarcoAvatar
            foto={foto}
            nombre={nombre}
            marco={marcoSeleccionado}
            size={180}
          />

          <div className="marcos-preview-info">
            <div className="marcos-preview-name">
              {nombre || "Jugador"}
            </div>

            <div className="marcos-preview-frame">
              {marcoSeleccionadoData.nombre}
            </div>

            <div className="marcos-preview-description">
              {marcoSeleccionadoData.descripcion}
            </div>
          </div>
        </div>

        {/* ===================================================
            CATÁLOGO
            =================================================== */}

        <div className="marcos-grid">
          {MARCOS_DISPONIBLES.map((marco) => {
            const bloqueado = MARCOS_BLOQUEADOS.has(marco.id);
            const seleccionado =
              marcoSeleccionado === marco.id;

            return (
              <button
                key={marco.id}
                type="button"
                className={`marco-card ${
                  seleccionado ? "marco-card-selected" : ""
                } ${bloqueado ? "marco-card-locked" : ""}`}
                onClick={() => seleccionarMarco(marco)}
                disabled={bloqueado}
              >
                <div className="marco-card-preview">
                  <MarcoAvatar
                    foto={foto}
                    nombre={nombre}
                    marco={marco.id}
                    size={120}
                  />

                  {bloqueado && (
                    <div className="marco-lock">
                      🔒
                    </div>
                  )}
                </div>

                <div className="marco-card-name">
                  {marco.nombre}
                </div>

                <div className="marco-card-category">
                  {marco.categoria}
                </div>

                {seleccionado && (
                  <div className="marco-card-equipped">
                    SELECCIONADO
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* ===================================================
            MODAL DE CONFIRMACIÓN
            =================================================== */}

        {mostrarConfirmacion && (
          <div
            className="marcos-modal-backdrop"
            onClick={cancelarCambio}
          >
            <div
              className="marcos-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="marcos-modal-title">
                CAMBIAR MARCO
              </div>

              <div className="marcos-modal-preview">
                <MarcoAvatar
                  foto={foto}
                  nombre={nombre}
                  marco={marcoSeleccionado}
                  size={170}
                />
              </div>

              <div className="marcos-modal-name">
                {marcoSeleccionadoData.nombre}
              </div>

              <div className="marcos-modal-description">
                {marcoSeleccionadoData.descripcion}
              </div>

              <div className="marcos-modal-actions">
                <button
                  type="button"
                  className="marcos-btn marcos-btn-cancel"
                  onClick={cancelarCambio}
                  disabled={guardando}
                >
                  CANCELAR
                </button>

                <button
                  type="button"
                  className="marcos-btn marcos-btn-confirm"
                  onClick={confirmarCambio}
                  disabled={guardando}
                >
                  {guardando
                    ? "GUARDANDO..."
                    : "CAMBIAR MARCO"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

/* =========================================================
   CSS
   ========================================================= */

const MARCOS_CSS = `
.marcos-page {
  width: 100%;
  min-height: 100%;
  padding: 24px 16px 120px;
  box-sizing: border-box;
  color: #fff;
}

.marcos-header {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.marcos-title {
  font-size: 28px;
  font-weight: 900;
  letter-spacing: 2px;
  color: #fff;
  text-shadow:
    0 0 8px rgba(0, 220, 255, .45),
    0 0 20px rgba(0, 180, 255, .25);
}

.marcos-subtitle {
  margin-top: 5px;
  font-size: 12px;
  color: rgba(255,255,255,.55);
  letter-spacing: 1px;
  text-transform: uppercase;
}

/* =========================================================
   PREVIEW
   ========================================================= */

.marcos-preview-card {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto 28px;
  padding: 24px;
  box-sizing: border-box;
  border-radius: 20px;
  background:
    linear-gradient(
      145deg,
      rgba(12, 22, 35, .95),
      rgba(4, 8, 15, .98)
    );
  border: 1px solid rgba(0, 200, 255, .18);
  box-shadow:
    0 15px 50px rgba(0,0,0,.45),
    inset 0 0 30px rgba(0,180,255,.035);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30px;
}

.marcos-preview-info {
  min-width: 180px;
}

.marcos-preview-name {
  font-size: 22px;
  font-weight: 900;
  color: #fff;
}

.marcos-preview-frame {
  margin-top: 5px;
  font-size: 13px;
  font-weight: 800;
  color: #00d9ff;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.marcos-preview-description {
  margin-top: 9px;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(255,255,255,.58);
}

/* =========================================================
   AVATAR BASE
   ========================================================= */

.marcos-avatar {
  position: relative;
  flex: 0 0 auto;
  border-radius: 50%;
  overflow: visible;
  isolation: isolate;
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
  border: none !important;
  box-shadow: none !important;
  box-sizing: border-box;
}

.marcos-avatar-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  user-select: none;
  -webkit-user-drag: none;
}

.marcos-avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #101923;
  color: rgba(255,255,255,.45);
  font-size: 32px;
  font-weight: 900;
}

/* =========================================================
   EFECTOS
   ========================================================= */

.marcos-effect {
  position: absolute;
  inset: -15%;
  z-index: 3;
  pointer-events: none;
  border-radius: 50%;
}

/* =========================================================
   ELÉCTRICO
   ========================================================= */

.marcos-effect-electrico {
  filter:
    drop-shadow(0 0 5px #00d9ff)
    drop-shadow(0 0 14px rgba(0,210,255,.75));
  animation: electricoPulse 1.4s infinite ease-in-out;
}

.electrico-ray {
  position: absolute;
  display: block;
  width: 3px;
  height: 32%;
  left: 50%;
  top: 1%;
  transform-origin: 50% 150%;
  background: #b8f7ff;
  box-shadow:
    0 0 5px #00d9ff,
    0 0 12px #00d9ff;
  border-radius: 50%;
}

.ray-1 { transform: rotate(0deg); }
.ray-2 { transform: rotate(60deg); }
.ray-3 { transform: rotate(120deg); }
.ray-4 { transform: rotate(180deg); }
.ray-5 { transform: rotate(240deg); }
.ray-6 { transform: rotate(300deg); }

@keyframes electricoPulse {
  0%,100% {
    opacity: .72;
    transform: scale(.98);
  }
  50% {
    opacity: 1;
    transform: scale(1.04);
  }
}

/* =========================================================
   INFERNAL
   ========================================================= */

.marcos-effect-infernal {
  filter:
    drop-shadow(0 0 6px rgba(255,70,0,.9))
    drop-shadow(0 0 15px rgba(255,20,0,.5));
  animation: infernalPulse 1.6s infinite ease-in-out;
}

.infernal-fire {
  position: absolute;
  width: 24%;
  height: 36%;
  left: 38%;
  bottom: 0;
  background:
    radial-gradient(
      ellipse at bottom,
      #fff 0%,
      #ffd000 20%,
      #ff6500 48%,
      #d90000 72%,
      transparent 74%
    );
  clip-path: polygon(
    50% 100%,
    20% 70%,
    35% 40%,
    25% 15%,
    55% 45%,
    62% 0,
    82% 48%,
    72% 75%
  );
  transform-origin: bottom center;
}

.fire-1 { transform: rotate(-45deg) scale(.9); }
.fire-2 { transform: rotate(-20deg) scale(1.1); }
.fire-3 { transform: rotate(0deg) scale(.95); }
.fire-4 { transform: rotate(25deg) scale(1.1); }
.fire-5 { transform: rotate(45deg) scale(.9); }
.fire-6 { transform: rotate(75deg) scale(.75); }

@keyframes infernalPulse {
  0%,100% {
    transform: scale(.98);
    opacity: .82;
  }
  50% {
    transform: scale(1.06);
    opacity: 1;
  }
}

/* =========================================================
   NEBULOSA
   ========================================================= */

.marcos-effect-nebulosa {
  animation: nebulaRotate 8s linear infinite;
  filter:
    drop-shadow(0 0 8px rgba(170,80,255,.8))
    drop-shadow(0 0 20px rgba(0,180,255,.45));
}

.nebula-cloud {
  position: absolute;
  border-radius: 50%;
  filter: blur(7px);
  opacity: .75;
}

.cloud-1 {
  width: 45%;
  height: 22%;
  left: 5%;
  top: 18%;
  background: rgba(90,0,255,.75);
}

.cloud-2 {
  width: 42%;
  height: 24%;
  right: 4%;
  top: 30%;
  background: rgba(0,180,255,.7);
}

.cloud-3 {
  width: 40%;
  height: 22%;
  left: 25%;
  bottom: 4%;
  background: rgba(255,0,190,.65);
}

.cloud-4 {
  width: 30%;
  height: 30%;
  left: 32%;
  top: 0;
  background: rgba(80,0,255,.55);
}

@keyframes nebulaRotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* =========================================================
   GLACIAL
   ========================================================= */

.marcos-effect-glacial {
  filter:
    drop-shadow(0 0 5px rgba(90,220,255,.95))
    drop-shadow(0 0 15px rgba(0,150,255,.55));
  animation: glacialPulse 2.2s infinite ease-in-out;
}

.ice-shard {
  position: absolute;
  width: 3px;
  height: 38%;
  left: 50%;
  top: -5%;
  background: linear-gradient(
    to bottom,
    rgba(255,255,255,.95),
    rgba(100,220,255,.85),
    transparent
  );
  transform-origin: 50% 150%;
}

.ice-1 { transform: rotate(0deg); }
.ice-2 { transform: rotate(60deg); }
.ice-3 { transform: rotate(120deg); }
.ice-4 { transform: rotate(180deg); }
.ice-5 { transform: rotate(240deg); }
.ice-6 { transform: rotate(300deg); }

@keyframes glacialPulse {
  0%,100% {
    opacity: .75;
  }
  50% {
    opacity: 1;
  }
}

/* =========================================================
   ÉLITE
   ========================================================= */

.marcos-effect-elite {
  border: 2px solid rgba(80,190,255,.9);
  box-shadow:
    0 0 7px rgba(0,200,255,.95),
    0 0 18px rgba(0,120,255,.7),
    inset 0 0 10px rgba(0,200,255,.3);
  animation: eliteSpin 8s linear infinite;
}

.elite-ring {
  position: absolute;
  inset: -3%;
  border-radius: 50%;
  border: 2px dashed rgba(255,255,255,.7);
}

.elite-star {
  position: absolute;
  color: #fff;
  text-shadow:
    0 0 5px #00d9ff,
    0 0 12px #008cff;
  font-size: 18px;
}

.star-1 {
  left: 50%;
  top: -7%;
}

.star-2 {
  right: -3%;
  top: 44%;
}

.star-3 {
  left: 48%;
  bottom: -8%;
}

.star-4 {
  left: -3%;
  top: 44%;
}

@keyframes eliteSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* =========================================================
   CALAVERA
   ========================================================= */

.marcos-effect-calavera_negra {
  display: flex;
  align-items: center;
  justify-content: center;
}

.skull-glow {
  position: absolute;
  inset: 7%;
  border-radius: 50%;
  border: 3px solid rgba(255,255,255,.25);
  box-shadow:
    0 0 10px rgba(255,255,255,.45),
    0 0 25px rgba(0,0,0,.9);
}

.skull-symbol {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 32px;
  color: rgba(255,255,255,.82);
  text-shadow:
    0 0 7px #000,
    0 0 15px rgba(255,255,255,.3);
  opacity: .65;
}

/* =========================================================
   ROSAS
   ========================================================= */

.marcos-effect-rosas_rojas {
  animation: rosesPulse 3s infinite ease-in-out;
}

.rose {
  position: absolute;
  font-size: 25px;
  filter:
    drop-shadow(0 0 4px rgba(255,0,50,.8))
    drop-shadow(0 0 10px rgba(255,0,50,.35));
}

.rose-1 {
  left: 1%;
  top: 10%;
  transform: rotate(-25deg);
}

.rose-2 {
  right: 0;
  top: 8%;
  transform: rotate(25deg);
}

.rose-3 {
  left: -3%;
  top: 48%;
  transform: rotate(-70deg);
}

.rose-4 {
  right: -3%;
  top: 48%;
  transform: rotate(70deg);
}

.rose-5 {
  left: 10%;
  bottom: 0;
  transform: rotate(-35deg);
}

.rose-6 {
  right: 10%;
  bottom: 0;
  transform: rotate(35deg);
}

@keyframes rosesPulse {
  0%,100% {
    transform: scale(.98);
  }
  50% {
    transform: scale(1.03);
  }
}

/* =========================================================
   ELÉCTRICO LSA
   ========================================================= */

.marcos-effect-electrico_lsa {
  filter:
    drop-shadow(0 0 7px rgba(0,255,255,.95))
    drop-shadow(0 0 18px rgba(0,120,255,.8));
  animation: lsaPulse 1.2s infinite ease-in-out;
}

.lsa-electric {
  position: absolute;
  width: 4px;
  height: 42%;
  left: 50%;
  top: -8%;
  background: #fff;
  box-shadow:
    0 0 5px #00ffff,
    0 0 14px #008cff;
  transform-origin: 50% 145%;
}

.lsa-1 { transform: rotate(0deg); }
.lsa-2 { transform: rotate(72deg); }
.lsa-3 { transform: rotate(144deg); }
.lsa-4 { transform: rotate(216deg); }
.lsa-5 { transform: rotate(288deg); }

@keyframes lsaPulse {
  0%,100% {
    opacity: .7;
  }
  50% {
    opacity: 1;
  }
}

/* =========================================================
   SHARINGAN
   ========================================================= */

.marcos-effect-sharingan_sasuke {
  display: flex;
  align-items: center;
  justify-content: center;
}

.sharingan-ring {
  position: absolute;
  inset: 3%;
  border-radius: 50%;
  border: 3px solid rgba(255,0,0,.8);
  box-shadow:
    0 0 8px rgba(255,0,0,.9),
    0 0 18px rgba(255,0,0,.5);
  animation: sharinganSpin 4s linear infinite;
}

.sharingan-eye {
  position: absolute;
  font-size: 30px;
  color: #e00000;
  text-shadow:
    0 0 6px #ff0000,
    0 0 15px rgba(255,0,0,.65);
  opacity: .55;
}

@keyframes sharinganSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* =========================================================
   KYUBI
   ========================================================= */

.marcos-effect-naruto_kyubi {
  filter:
    drop-shadow(0 0 7px rgba(255,80,0,.95))
    drop-shadow(0 0 20px rgba(255,20,0,.6));
  animation: kyubiPulse 1.5s infinite ease-in-out;
}

.kyubi-aura {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 5px solid rgba(255,80,0,.75);
  box-shadow:
    0 0 10px rgba(255,80,0,.9),
    inset 0 0 15px rgba(255,30,0,.6);
}

.kyubi-flame {
  position: absolute;
  width: 18%;
  height: 38%;
  bottom: -4%;
  left: 41%;
  background: linear-gradient(
    to top,
    #ff1e00,
    #ff7a00,
    #ffd000,
    transparent
  );
  clip-path: polygon(
    50% 100%,
    15% 70%,
    30% 45%,
    20% 15%,
    55% 48%,
    65% 0,
    85% 52%,
    75% 78%
  );
  transform-origin: bottom center;
}

.flame-1 { transform: rotate(-40deg); }
.flame-2 { transform: rotate(-15deg); }
.flame-3 { transform: rotate(15deg); }
.flame-4 { transform: rotate(40deg); }

@keyframes kyubiPulse {
  0%,100% {
    transform: scale(.98);
    opacity: .82;
  }
  50% {
    transform: scale(1.04);
    opacity: 1;
  }
}

/* =========================================================
   IMÁGENES ESPECIALES
   ========================================================= */

.marcos-special-image {
  position: absolute;
  inset: -12%;
  width: 124%;
  height: 124%;
  object-fit: contain;
  pointer-events: none;
  z-index: 10;
}

.marcos-special-image-naruto_kyubi_imagen {
  animation: specialImagePulse 2s infinite ease-in-out;
}

.marcos-special-image-navidad {
  animation: specialImagePulse 2.5s infinite ease-in-out;
}

@keyframes specialImagePulse {
  0%,100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.025);
  }
}

/* =========================================================
   FRAME OVERLAY
   ========================================================= */

.marcos-frame-overlay {
  position: absolute;
  inset: -2%;
  z-index: 8;
  border-radius: 50%;
  pointer-events: none;
}

/* =========================================================
   GRID
   ========================================================= */

.marcos-grid {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.marco-card {
  position: relative;
  min-width: 0;
  padding: 18px 12px;
  border-radius: 18px;
  border: 1px solid rgba(255,255,255,.09);
  background:
    linear-gradient(
      145deg,
      rgba(12,18,28,.96),
      rgba(5,8,14,.98)
    );
  color: #fff;
  cursor: pointer;
  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}

.marco-card:hover {
  transform: translateY(-3px);
  border-color: rgba(0,210,255,.4);
  box-shadow:
    0 10px 30px rgba(0,0,0,.35),
    0 0 18px rgba(0,180,255,.08);
}

.marco-card-selected {
  border-color: rgba(0,220,255,.75);
  box-shadow:
    0 0 20px rgba(0,190,255,.14),
    inset 0 0 20px rgba(0,190,255,.04);
}

.marco-card-locked {
  opacity: .48;
  cursor: not-allowed;
}

.marco-card-preview {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto 12px;
}

.marco-card-name {
  font-size: 14px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: .5px;
}

.marco-card-category {
  margin-top: 4px;
  font-size: 10px;
  color: rgba(255,255,255,.45);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.marco-card-equipped {
  margin-top: 9px;
  font-size: 9px;
  font-weight: 900;
  color: #00dcff;
  letter-spacing: 1px;
}

.marco-lock {
  position: absolute;
  right: 4px;
  top: 4px;
  z-index: 20;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0,0,0,.75);
  border: 1px solid rgba(255,255,255,.15);
}

/* =========================================================
   MODAL
   ========================================================= */

.marcos-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  background: rgba(0,0,0,.78);
  backdrop-filter: blur(8px);
}

.marcos-modal {
  width: 100%;
  max-width: 420px;
  padding: 24px;
  box-sizing: border-box;
  border-radius: 22px;
  background:
    linear-gradient(
      145deg,
      rgba(12,20,31,.99),
      rgba(3,7,13,.99)
    );
  border: 1px solid rgba(0,210,255,.3);
  box-shadow:
    0 30px 90px rgba(0,0,0,.7),
    0 0 35px rgba(0,160,255,.1);
  text-align: center;
}

.marcos-modal-title {
  font-size: 18px;
  font-weight: 900;
  letter-spacing: 1.5px;
  color: #fff;
}

.marcos-modal-preview {
  width: 170px;
  height: 170px;
  margin: 20px auto 12px;
}

.marcos-modal-name {
  font-size: 18px;
  font-weight: 900;
  color: #00dcff;
  text-transform: uppercase;
}

.marcos-modal-description {
  margin-top: 7px;
  font-size: 12px;
  line-height: 1.5;
  color: rgba(255,255,255,.55);
}

.marcos-modal-actions {
  margin-top: 22px;
  display: flex;
  gap: 10px;
}

.marcos-btn {
  flex: 1;
  min-height: 44px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .7px;
  cursor: pointer;
  transition:
    transform .15s ease,
    opacity .15s ease;
}

.marcos-btn:active {
  transform: scale(.97);
}

.marcos-btn:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.marcos-btn-cancel {
  color: rgba(255,255,255,.8);
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.12);
}

.marcos-btn-confirm {
  color: #001016;
  background: linear-gradient(
    135deg,
    #00eaff,
    #008cff
  );
  border: 1px solid rgba(255,255,255,.2);
  box-shadow:
    0 0 18px rgba(0,190,255,.2);
}

/* =========================================================
   RESPONSIVE
   ========================================================= */

@media (max-width: 760px) {
  .marcos-page {
    padding: 18px 12px 100px;
  }

  .marcos-preview-card {
    flex-direction: column;
    text-align: center;
    gap: 14px;
    padding: 20px 16px;
  }

  .marcos-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .marco-card {
    padding: 14px 8px;
  }

  .marco-card-preview {
    width: 105px;
    height: 105px;
  }

  .marco-card-name {
    font-size: 11px;
  }

  .marco-card-category {
    font-size: 8px;
  }

  .marcos-title {
    font-size: 22px;
  }
}

@media (max-width: 390px) {
  .marcos-grid {
    gap: 8px;
  }

  .marco-card-preview {
    width: 92px;
    height: 92px;
  }

  .marco-card-name {
    font-size: 10px;
  }

  .marcos-modal-actions {
    flex-direction: column;
  }
}
`;
