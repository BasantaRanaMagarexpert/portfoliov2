const ICONS = {
  NET: (
    <>
      <circle cx="16" cy="7" r="3.5" />
      <circle cx="6" cy="25" r="3.5" />
      <circle cx="26" cy="25" r="3.5" />
      <path d="M14 10l-6 12M18 10l6 12M10 25h12" />
    </>
  ),
  SYS: (
    <>
      <rect x="3" y="6" width="26" height="20" rx="3" />
      <path d="M9 14l5 4-5 4M17 22h6" />
    </>
  ),
  DEV: <path d="M12 9l-6 7 6 7M20 9l6 7-6 7M18 7l-4 18" />,
  CLD: <path d="M9 24a6 6 0 0 1-.6-11.9A8 8 0 0 1 23.8 11 5.5 5.5 0 0 1 23 24z" />,
};

/** Line icon for a skill category: NET, SYS, DEV or CLD. */
export default function SkillIcon({ category }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className="ic"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[category]}
    </svg>
  );
}
