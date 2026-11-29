
import React from "react";
import "./BotonRegresar.css";

export default function BotonRegresar({ onBack, visible = true }) {
  if (!visible) return null;

  return (
    <button
      type="button"
      className="liga-regresar"
      onClick={onBack}
      aria-label="Regresar"
    >
      <span className="liga-regresar-icono">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M19 12H5M12 19l-7-7 7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <span className="liga-regresar-texto">REGRESAR</span>
    </button>
  );
}
