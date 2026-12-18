import { useLanguage } from "../i18n/useLanguage";

/** Ilustrasi beranda: perisai centang dikelilingi virus, bakteri, dan jamur. */
export default function HomeHeroIllustration() {
  const { t } = useLanguage();
  return (
    <svg
      className="mx-auto block w-full max-w-[520px]"
      viewBox="0 0 380 250"
      role="img"
      aria-label={t("home.heroAlt")}
      focusable="false"
    >
      <circle cx="190" cy="125" r="112" fill="#102a6b" />
      <circle
        className="hero-ring"
        cx="190"
        cy="125"
        r="112"
        fill="none"
        stroke="#2f4a96"
        strokeWidth="1"
        strokeDasharray="2 7"
      />
      <circle cx="190" cy="125" r="84" fill="#143382" />
      <circle
        className="hero-ring hero-r2"
        cx="190"
        cy="125"
        r="84"
        fill="none"
        stroke="#3a5bb5"
        strokeWidth="1"
        strokeDasharray="1 5"
      />
      <circle className="hero-halo" cx="190" cy="125" r="62" fill="#3a6fe0" />
      <circle cx="190" cy="125" r="58" fill="#1a3f9c" />

      <g stroke="#e8c15a" strokeWidth="1.5" strokeLinecap="round">
        <g className="hero-tw">
          <path d="M34 214H44M39 209V219" />
        </g>
        <g className="hero-tw hero-d2">
          <path d="M338 30H346M342 26V34" />
        </g>
        <g className="hero-tw hero-d3">
          <path d="M352 196H360M356 192V200" />
        </g>
      </g>

      <g className="hero-shield">
        <path
          d="M190 64L232 80V122C232 148 214 166 190 176C166 166 148 148 148 122V80Z"
          fill="#0b1c4d"
          stroke="#e8c15a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M190 74L222 86V121C222 142 208 157 190 165C172 157 158 142 158 121V86Z"
          fill="#12306f"
          stroke="#2f4a96"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          className="hero-chk"
          d="M170 122L184 137L212 104"
          fill="none"
          stroke="#e8c15a"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g transform="translate(66 62)">
        <g className="hero-fa">
          <g className="hero-rot">
            <circle r="22" fill="#2a5bd0" stroke="#9dbdf8" strokeWidth="2.5" />
            <circle
              r="14"
              fill="none"
              stroke="#6f97ea"
              strokeWidth="1.5"
              strokeDasharray="2 3"
            />
            <circle cx="-6" cy="-5" r="4.5" fill="#bcd3fb" />
            <circle cx="7" cy="6" r="3.5" fill="#bcd3fb" />
            <circle cx="5" cy="-8" r="2" fill="#bcd3fb" />
            <g stroke="#e8c15a" strokeWidth="3" strokeLinecap="round">
              <path d="M0-22V-32M0 22V32M-22 0H-32M22 0H32M15.6-15.6L22.6-22.6M-15.6 15.6L-22.6 22.6M15.6 15.6L22.6 22.6M-15.6-15.6L-22.6-22.6" />
            </g>
            <g fill="#f3d27a">
              <circle cy="-33" r="4" />
              <circle cy="33" r="4" />
              <circle cx="-33" r="4" />
              <circle cx="33" r="4" />
              <circle cx="23.5" cy="-23.5" r="4" />
              <circle cx="-23.5" cy="23.5" r="4" />
              <circle cx="23.5" cy="23.5" r="4" />
              <circle cx="-23.5" cy="-23.5" r="4" />
            </g>
          </g>
        </g>
      </g>

      <g transform="translate(322 196) rotate(-28)">
        <g className="hero-fb">
          <rect
            x="-42"
            y="-15"
            width="84"
            height="30"
            rx="15"
            fill="#1f9d8a"
            stroke="#86e6d6"
            strokeWidth="2.5"
          />
          <rect x="-34" y="-8" width="68" height="16" rx="8" fill="#188273" />
          <circle cx="-18" r="3.5" fill="#86e6d6" />
          <circle cy="-2" r="3" fill="#86e6d6" />
          <circle cx="18" cy="2" r="3.5" fill="#86e6d6" />
          <g
            className="hero-wag"
            stroke="#86e6d6"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M-42 0C-52-8-58 6-68-2" />
          </g>
          <g stroke="#86e6d6" strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M-40 6L-48 14M-40-6L-48-14M42 6L50 14M42-6L50-14M42 0L52 0" />
          </g>
        </g>
      </g>

      <g transform="translate(322 60) rotate(24)" opacity=".85">
        <g className="hero-fc">
          <rect
            x="-26"
            y="-11"
            width="52"
            height="22"
            rx="11"
            fill="#1f9d8a"
            stroke="#86e6d6"
            strokeWidth="2"
          />
          <circle cx="-9" r="2.5" fill="#86e6d6" />
          <circle cx="8" cy="1" r="2.5" fill="#86e6d6" />
        </g>
      </g>

      <g transform="translate(70 192)">
        <g className="hero-fd">
          <ellipse rx="26" ry="20" fill="#c2693f" stroke="#f5b08f" strokeWidth="2.5" />
          <ellipse rx="17" ry="12" fill="none" stroke="#e08a63" strokeWidth="1.5" />
          <g className="hero-bud">
            <ellipse
              cx="29"
              cy="-19"
              rx="14"
              ry="12"
              fill="#c2693f"
              stroke="#f5b08f"
              strokeWidth="2.5"
            />
            <circle cx="30" cy="-20" r="3" fill="#f5b08f" />
          </g>
          <circle cx="-7" cy="-3" r="4.5" fill="#f5b08f" />
          <circle cx="8" cy="6" r="3.5" fill="#f5b08f" />
        </g>
      </g>

      <g transform="translate(150 28)" opacity=".65">
        <g className="hero-fc">
          <circle r="9" fill="#2a5bd0" stroke="#9dbdf8" strokeWidth="1.5" />
          <g stroke="#e8c15a" strokeWidth="2" strokeLinecap="round">
            <path d="M0-9V-14M0 9V14M-9 0H-14M9 0H14" />
          </g>
        </g>
      </g>
      <g transform="translate(246 224)" opacity=".7">
        <g className="hero-fb">
          <ellipse rx="10" ry="8" fill="#c2693f" stroke="#f5b08f" strokeWidth="1.5" />
          <ellipse
            cx="11"
            cy="-8"
            rx="6"
            ry="5"
            fill="#c2693f"
            stroke="#f5b08f"
            strokeWidth="1.5"
          />
        </g>
      </g>

      <circle className="hero-tw" cx="26" cy="120" r="3" fill="#86e6d6" />
      <circle className="hero-tw hero-d2" cx="356" cy="128" r="3" fill="#9dbdf8" />
      <circle className="hero-tw hero-d3" cx="110" cy="236" r="3" fill="#9dbdf8" />
      <circle className="hero-tw hero-d2" cx="262" cy="22" r="3.5" fill="#e8c15a" />
      <circle className="hero-tw" cx="120" cy="124" r="2" fill="#6f97ea" />
      <circle className="hero-tw hero-d3" cx="262" cy="130" r="2" fill="#6f97ea" />
    </svg>
  );
}
