import React from "react";
export function Journey() {
  return (
    <svg
      className="scene"
      viewBox="0 0 640 510"
      aria-label="A winding path climbing three peaks toward a glowing star"
      role="img"
    >
      <defs>
        {["#82e9ff", "#886cff", "#4635b6"].map((c, i) => (
          <radialGradient id={"r" + i} key={i}>
            <stop stopColor={c} />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
        <linearGradient id="ice" x2="0.3" y2="1">
          <stop stopColor="#b5f6ff" />
          <stop offset=".4" stopColor="#737bff" />
          <stop offset="1" stopColor="#211b53" />
        </linearGradient>
        <linearGradient id="rock" x2=".6" y2="1">
          <stop stopColor="#706cf1" />
          <stop offset=".55" stopColor="#373690" />
          <stop offset="1" stopColor="#090f22" />
        </linearGradient>
        <linearGradient id="fade" x2="0" y2="1">
          <stop stopColor="#080f20" stopOpacity="0" />
          <stop offset="1" stopColor="#080f20" />
        </linearGradient>
        <path
          id="route"
          d="M120 483C92 412 410 427 342 388S149 370 220 328S470 318 384 270S290 265 320 218L371 151"
        />
      </defs>
      <ellipse cx="335" cy="244" rx="301" ry="235" fill="url(#r2)" />
      {Array.from({ length: 92 }, (_, i) => (
        <circle
          key={i}
          cx={((i * 137) % 617) + 12}
          cy={(i * i * 7) % 397}
          r={i % 6 === 0 ? 1.6 : 0.8}
          fill="#bce6ff"
          opacity={0.25 + (i % 7) / 10}
        />
      ))}
      <g fill="none" stroke="#aaaaff" opacity=".34">
        {[145, 195, 244].map((r) => (
          <circle key={r} cx="358" cy="263" r={r} />
        ))}
        <ellipse
          cx="334"
          cy="240"
          rx="320"
          ry="84"
          transform="rotate(-26 334 240)"
        />
      </g>
      <circle cx="368" cy="160" r="146" fill="url(#r1)" />
      <g fill="url(#rock)">
        <path d="M0 402L123 246L177 282L240 203L338 298L477 184L640 370V496H0Z" />
        <path d="M72 402L257 240L368 124L460 260L514 245L640 420L460 486H80Z" />
      </g>
      <path
        fill="url(#ice)"
        d="M368 124L316 197L291 260L220 313L101 391L245 249ZM477 184L466 218L422 259ZM123 246L103 286L38 355Z"
      />
      <path
        fill="#22215c"
        d="M368 124L395 210L444 270L522 366L450 298L404 277L374 233L331 217Z"
      />
      <path
        fill="url(#rock)"
        d="M0 377L101 301L185 352L279 264L380 345L509 249L640 361V510H0Z"
      />
      <path
        fill="url(#ice)"
        d="M509 249L462 317L393 352ZM279 264L246 322L166 369ZM101 301L66 353L0 389Z"
      />
      <path
        fill="url(#rock)"
        d="M0 430L170 357L265 403L431 323L640 424V510H0Z"
      />
      <rect y="343" width="640" height="168" fill="url(#fade)" />
      <use
        href="#route"
        fill="none"
        stroke="#6cf4ff"
        strokeWidth="3"
        style={{ filter: "drop-shadow(0 0 5px cyan)" }}
      />
      <use
        href="#route"
        fill="none"
        stroke="white"
        strokeWidth="4"
        strokeDasharray="5 240"
        className="dash"
      />
      {[
        [220, 328],
        [369, 124],
        [342, 388],
        [384, 270],
      ].map(([x, y]) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <circle r="27" fill="url(#r0)" />
          <circle r="8" fill="#183070" stroke="#aaffff" strokeWidth="2" />
          <circle r="4" fill="white" />
        </g>
      ))}
      <g className="pulse">
        <circle cx="368" cy="75" r="54" fill="url(#r0)" />
        <path
          fill="white"
          d="M368 37Q371 73 399 75Q371 77 368 113Q365 77 337 75Q365 73 368 37"
        />
      </g>
    </svg>
  );
}
