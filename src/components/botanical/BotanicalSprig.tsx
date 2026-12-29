export function BotanicalSprig({
  className = "",
  size = 44,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.85)}
      viewBox="0 0 88 74"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 66C20 56 30 42 40 24M24 52C18 46 14 38 15 29M34 46C44 48 54 44 62 34M42 36C52 30 62 28 72 30"
        stroke="var(--butter-daun, #5E6B4E)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 29C11 26 9 20 12 16C15 19 18 23 19 28L15 29Z"
        fill="var(--butter-daun, #5E6B4E)"
      />
      <path
        d="M62 34C64 28 69 24 76 23C74 30 69 35 63 36L62 34Z"
        fill="var(--butter-daun, #5E6B4E)"
      />
      <path
        d="M72 30C75 27 79 26 83 28C80 32 76 34 72 33V30Z"
        fill="var(--butter-daun, #5E6B4E)"
      />
      <ellipse
        cx="44"
        cy="21"
        rx="9"
        ry="8"
        transform="rotate(-22 44 21)"
        fill="var(--butter-poppy, #D9472B)"
      />
      <ellipse
        cx="53"
        cy="22"
        rx="9"
        ry="8"
        transform="rotate(24 53 22)"
        fill="var(--butter-poppy, #D9472B)"
      />
      <ellipse
        cx="44"
        cy="29"
        rx="8.5"
        ry="7"
        transform="rotate(14 44 29)"
        fill="var(--butter-poppy, #D9472B)"
      />
      <ellipse
        cx="53"
        cy="29"
        rx="8.5"
        ry="7"
        transform="rotate(-14 53 29)"
        fill="var(--butter-poppy, #D9472B)"
      />
      <circle cx="48.5" cy="25" r="4.2" fill="var(--butter-tinta, #1E1B18)" />
      <circle cx="48.5" cy="25" r="1.5" fill="var(--butter-daun, #5E6B4E)" />
    </svg>
  );
}
