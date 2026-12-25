export default function Signature() {
  return (
    <span className="iv-sign">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path
          fill="currentColor"
          d="M0 11H41L62 69L84 17L76 11H100L91 17L56 95H43L8 17Z"
        />
        <ellipse
          cx="52"
          cy="51"
          rx="49"
          ry="13"
          transform="rotate(-29 52 51)"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
        />
        <circle cx="92" cy="23" r="6.3" fill="var(--dot,#edf74e)" />
      </svg>
      Visora
    </span>
  )
}
