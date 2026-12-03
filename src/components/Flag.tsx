import { useId } from "react";

export type FlagCode = "gb" | "us" | "my" | "lk";

// 14-point star for the Malaysian flag
const star = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i * Math.PI) / 14 - Math.PI / 2;
    const d = i % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

// Small, simplified national flags for the globe labels and client list
export default function Flag({ code }: { code: FlagCode }) {
  const id = useId();
  if (code === "gb")
    return (
      <svg className="flag" viewBox="0 0 60 30" aria-hidden="true">
        <clipPath id={id}>
          <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
        </clipPath>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    );
  if (code === "lk")
    // eslint-disable-next-line @next/next/no-img-element -- tiny static flag, no optimisation needed
    return <img className="flag" src="/flags/lk.png" width={32} height={16} alt="" aria-hidden="true" />;
  if (code === "us")
    return (
      <svg className="flag" viewBox="0 0 57 30" aria-hidden="true">
        <rect width="57" height="30" fill="#B31942" />
        {[1, 3, 5, 7, 9, 11].map((i) => (
          <rect key={i} y={(i * 30) / 13} width="57" height={30 / 13} fill="#fff" />
        ))}
        <rect width="22.8" height={(7 * 30) / 13} fill="#0A3161" />
        {Array.from({ length: 20 }, (_, i) => (
          <circle key={i} cx={2.3 + (i % 5) * 4.55} cy={2 + Math.floor(i / 5) * 4.4} r="0.9" fill="#fff" />
        ))}
      </svg>
    );
  return (
    <svg className="flag" viewBox="0 0 60 30" aria-hidden="true">
      <rect width="60" height="30" fill="#CC0001" />
      {[1, 3, 5, 7, 9, 11, 13].map((i) => (
        <rect key={i} y={(i * 30) / 14} width="60" height={30 / 14} fill="#fff" />
      ))}
      <rect width="30" height={(8 * 30) / 14} fill="#010066" />
      <circle cx="10.5" cy="8.6" r="6" fill="#FC0" />
      <circle cx="12.2" cy="8.6" r="5" fill="#010066" />
      <polygon points={star(21, 8.6, 5, 2.2)} fill="#FC0" />
    </svg>
  );
}
