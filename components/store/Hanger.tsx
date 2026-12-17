/** Проволочная вешалка: крючок и плечики одной линией. Цвет берётся из currentColor. */
export function HangerSvg() {
  return (
    <svg className="hg" viewBox="0 0 120 62" aria-hidden="true">
      <path
        d="M60 26v-5c0-3 2-4.6 4.4-6.2 2.6-1.8 4-4 4-6.8C68.4 3.6 64.6 0 60 0s-8.4 3.6-8.4 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M60 26 6.5 52.5c-4 2-2.6 6.5 1.6 6.5h103.8c4.2 0 5.6-4.5 1.6-6.5L60 26Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
