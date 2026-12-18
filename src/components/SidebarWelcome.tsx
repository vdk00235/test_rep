import { t } from "../i18n";
import "../styles/sidebar-welcome.css";

export function SidebarWelcome({ username }: { username?: string }) {
  return (
    <section className="sidebar-welcome">
      <h3>
        {t("أهلًا بك", "Welcome", "Bienvenue", "بەخێربێیت")}
        {username && (
          <>
            {" "}
            <bdi title={username}>{username}</bdi>
          </>
        )}
      </h3>
      <p>
        {t(
          "نوّرت رشق، سعداء بوجودك معنا!",
          "So glad you’re here!",
          "Ravis de vous retrouver !",
          "دڵخۆشین کە لەگەڵمانیت!",
        )}
      </p>
      <svg viewBox="0 0 240 99" aria-hidden="true">
        <defs>
          <linearGradient id="welcome-sun" x2="0" y2="1">
            <stop stopColor="#ffbd47" />
            <stop offset="1" stopColor="#ff6d1e" />
          </linearGradient>
          <linearGradient id="welcome-ridge" x2="1" y2=".3">
            <stop stopColor="#ff982e" />
            <stop offset="1" stopColor="#f34b08" />
          </linearGradient>
        </defs>
        <g className="welcome-day">
          <circle cx="58" cy="68" r="46" fill="#ffbd47" opacity=".12" />
          <circle cx="58" cy="68" r="36" fill="#ffbd47" opacity=".22" />
          <circle cx="58" cy="68" r="27" fill="url(#welcome-sun)" />
          <path
            fill="#fff"
            opacity=".88"
            d="M-4 50H48Q47 43 38 44Q32 30 20 38Q16 42 16 45Q7 41 -4 50M187 46H250V38Q240 34 232 39Q219 20 209 39Q202 36 198 42Q190 42 187 46"
          />
        </g>
        <g className="welcome-night">
          <circle cx="54" cy="47" r="35" fill="#ffcf88" opacity=".07" />
          <path
            d="M57 24A22 22 0 1 0 76 53A23 23 0 0 1 57 24Z"
            fill="#ffe2a9"
          />
        </g>
        <path
          fill="currentColor"
          d="M93 11l1.6 5.4L100 18l-5.4 1.6L93 25l-1.6-5.4L86 18l5.4-1.6ZM219 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM19 12l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"
        />
        <path
          d="M-8 57Q25 63 65 79C115 92 142 43 184 59S231 76 249 63V105H-8Z"
          fill="var(--far-hill)"
        />
        <path
          d="M-6 85C48 94 72 53 127 73S208 85 245 64V102H-6Z"
          fill="var(--near-hill)"
        />
        <path
          d="M-5 64C53 66 70 99 127 87S206 55 246 58V104H-5Z"
          fill="url(#welcome-ridge)"
        />
        <path
          d="M-5 79Q36 72 93 100H-5ZM139 101Q188 76 245 74V102Z"
          fill="#bc350a"
          opacity=".33"
        />
        <path
          d="M25 94C44 44 151 76 129 42C114 23 95 75 159 37"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeDasharray="3 5"
        />
        <g strokeLinejoin="round">
          <path
            d="M143 24L198 5L165 46L158 32Z"
            fill="#e44a06"
            stroke="#fff4e6"
            strokeWidth="3"
          />
          <path d="M143 24L198 5L158 32Z" fill="#ff9a28" />
          <path d="M158 32L198 5L166 36L165 46Z" fill="#ae3509" />
          <path d="M164 34L198 5L181 44Z" fill="#ff610c" />
          <path d="M164 34L198 5L160 32Z" fill="#ffe0ba" />
        </g>
      </svg>
    </section>
  );
}
