// An outline house that draws itself, then lights its window with the highlighter yellow.
export default function HouseLoader({ size = 72 }: { size?: number }) {
  return (
    <svg className="house-loader" width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect className="house-window" x="26" y="30" width="12" height="12" fill="var(--color-mark)" />
      <path className="house-line" pathLength={100} d="M8 30 32 10l24 20M14 26v28h36V26M26 54V42h12v12" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}
