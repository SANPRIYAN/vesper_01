import React from "react";

export function SharedDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <symbol id="vesper-arrow" viewBox="0 0 32 24">
          <path d="M2 9.5H20.5L14.8 3.6L18.4 0L31 12L18.4 24L14.8 20.4L20.5 14.5H2V9.5Z" fill="currentColor" />
        </symbol>
        <symbol id="vesper-contours" viewBox="0 0 1200 800" preserveAspectRatio="none">
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M-80 120 C 220 40, 440 220, 740 130 C 980 60, 1140 180, 1320 110" />
            <path d="M-80 240 C 180 310, 480 140, 780 250 C 1020 330, 1160 200, 1320 270" />
            <path d="M-80 390 C 260 300, 520 470, 820 370 C 1040 300, 1180 430, 1320 380" />
            <path d="M-80 530 C 200 610, 470 440, 770 550 C 1000 620, 1150 490, 1320 560" />
            <path d="M-80 680 C 280 590, 560 740, 880 650 C 1060 600, 1180 710, 1320 670" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}

export function ContourLayer() {
  return (
    <div className="contour-wrap">
      <svg className="contour-svg" data-drift="true">
        <use href="#vesper-contours" />
      </svg>
    </div>
  );
}

export function ArrowButton({ label, variant = "", onClick, type = "button", style, id }) {
  return (
    <button id={id} className={`v-btn ${variant}`.trim()} type={type} onClick={onClick} style={style}>
      <span className="btn-label">{label}</span>
      <span className="arrow-slot" aria-hidden="true">
        <svg className="arrow-a"><use href="#vesper-arrow" /></svg>
        <svg className="arrow-b"><use href="#vesper-arrow" /></svg>
      </span>
    </button>
  );
}

/**
 * Crisp flat vector emblem matching each OTT platform name.
 * Rendered inline before the platform name across chips, cards, and hero strips.
 */
export function OttLogo({ name = "", size = 13 }) {
  const key = String(name).toLowerCase().trim();
  const baseProps = {
    className: "ott-logo",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    "aria-hidden": "true",
    style: { flexShrink: 0, display: "inline-block", verticalAlign: "middle" },
  };

  if (key.includes("netflix")) {
    return (
      <svg {...baseProps}>
        <rect x="2" y="2" width="20" height="20" rx="3" fill="#000000" stroke="#CE1F19" strokeWidth="1.4" />
        <path d="M7 18V6h2.8l4.4 7.5V6H17v12h-2.8L9.8 10.5V18H7z" fill="#CE1F19" />
      </svg>
    );
  }
  if (key.includes("hotstar")) {
    return (
      <svg {...baseProps}>
        <path
          d="M12 1.8l2.5 6.4 6.8.5-5.2 4.4 1.6 6.7-5.7-3.6-5.7 3.6 1.6-6.7-5.2-4.4 6.8-.5z"
          fill="#F8A250"
        />
        <circle cx="12" cy="12.2" r="2.2" fill="#CE1F19" />
      </svg>
    );
  }
  if (key.includes("prime") || key.includes("amazon")) {
    return (
      <svg {...baseProps}>
        <polygon points="8,4.5 18,10.5 8,16.5" fill="currentColor" />
        <path
          d="M4 17.5c4.8 3.2 11.2 3.2 16 0"
          fill="none"
          stroke="#F8A250"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path d="M17.8 16.3l2.6.9-.6 2.6" fill="none" stroke="#F8A250" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes("sonyliv")) {
    return (
      <svg {...baseProps}>
        <rect x="2" y="3" width="20" height="18" rx="4" fill="#CE1F19" />
        <path d="M9 8l8 4-8 4V8z" fill="#ECE0D0" />
        <rect x="4.5" y="7.5" width="2.4" height="9" fill="#F8A250" />
      </svg>
    );
  }
  if (key.includes("zee5")) {
    return (
      <svg {...baseProps}>
        <circle cx="12" cy="12" r="9.5" fill="#000000" stroke="#F8A250" strokeWidth="2" />
        <path
          d="M15 7.5H9.6l-.5 3.6h3.5c1.5 0 2.4.9 2.4 2.3 0 1.6-1.2 2.7-3.1 2.7-1.3 0-2.4-.5-3-1.3"
          fill="none"
          stroke="#ECE0D0"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (key.includes("apple")) {
    return (
      <svg {...baseProps}>
        <path
          d="M15.4 6.2c.8-1 1.3-2.2 1.1-3.4-1.1.1-2.4.7-3.2 1.7-.7.8-1.3 2.1-1.1 3.3 1.2.1 2.4-.6 3.2-1.6zM18.6 13.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3.1-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.7.8-3.5 2.1-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.1 2.6 2.1 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3-.1-.1-1.8-.7-1.8-4.6z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (key.includes("crunchyroll")) {
    return (
      <svg {...baseProps}>
        <circle cx="12" cy="12" r="9.5" fill="#F75E34" />
        <circle cx="14.2" cy="12" r="5" fill="#000000" />
        <circle cx="16.2" cy="10.2" r="1.8" fill="#F75E34" />
      </svg>
    );
  }
  return (
    <svg {...baseProps}>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <polygon points="10,8.5 16,12 10,15.5" fill="#F8A250" />
    </svg>
  );
}
