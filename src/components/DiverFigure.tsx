import type { Suit } from "@/lib/diver";

type Props = { suit: Suit; woman: boolean; lamp: boolean };

const SKIN = "#e0a97c";

/** The diver, seen from the side and facing right. The page flips it when the diver turns. */
export default function DiverFigure({ suit, woman, lamp }: Props) {
  const hair = woman ? "#4a2a1a" : "#2a1a12";
  const wet = woman ? "#3a1f4f" : "#16384a";
  const stripe = woman ? "#ff9d8a" : "#6fe3d4";

  if (suit === "pressure") {
    return (
      <svg viewBox="0 0 130 70" width="130" height="70" fill="none" aria-hidden>
        {/* thruster and its flame */}
        <rect x="24" y="30" width="18" height="9" rx="3.5" fill="#6f7e87" stroke="#b9c7ce" strokeWidth="1" />
        <ellipse className="diver-flame" cx="19" cy="34.5" rx="6" ry="2.6" fill="#ffb347" />
        {/* legs */}
        <g className="diver-kick">
          <path d="M44 48 24 55" stroke="#c47320" strokeWidth="9" strokeLinecap="round" />
          <rect x="14" y="50" width="12" height="9" rx="3" fill="#8a96a0" />
        </g>
        <g className="diver-kick diver-kick2">
          <path d="M46 44 26 46" stroke="#b86a1c" strokeWidth="9" strokeLinecap="round" />
          <rect x="16" y="41" width="12" height="9" rx="3" fill="#7b8791" />
        </g>
        {/* body */}
        <ellipse cx="62" cy="38" rx="28" ry="17" fill="#d9822b" stroke="#ffe0b0" strokeWidth="1.5" />
        <path d="M48 23c-3 10-3 20 0 30M62 21c-2 11-2 23 0 34M76 23c3 10 3 20 0 30" stroke="#a85f18" strokeWidth="1.5" />
        {/* arm and claw */}
        <path d="M80 40 100 47" stroke="#d9822b" strokeWidth="8" strokeLinecap="round" />
        <path d="M100 43l8-3M100 51l8 3" stroke="#cfd8dc" strokeWidth="2.6" strokeLinecap="round" />
        {/* helmet with the diver inside */}
        <circle cx="93" cy="28" r="15" fill="#8fe3f0" fillOpacity="0.2" stroke="#dff6fb" strokeWidth="2" />
        <circle cx="94" cy="29" r="7" fill={SKIN} />
        <path d="M87 28a7 7 0 0 1 14-2l-3 2-5-2z" fill={hair} />
        {woman && <path d="M88 27c-5-3-8 0-11-3 2 7 7 9 11 7z" fill={hair} />}
        <path d="M84 21a12 12 0 0 1 8-5" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="104" cy="17" r="2.6" fill={lamp ? "#fff7c8" : "#46606e"} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 130 70" width="130" height="70" fill="none" aria-hidden>
      {/* legs and fins */}
      <g className="diver-kick">
        <path d="M42 40 16 47" stroke={wet} strokeWidth="7" strokeLinecap="round" />
        <path d="M16 47 3 41 1 54z" fill="#e8b93c" stroke="#fff3c4" strokeWidth="1" strokeLinejoin="round" />
      </g>
      <g className="diver-kick diver-kick2">
        <path d="M42 36 18 37" stroke={wet} strokeWidth="7" strokeLinecap="round" />
        <path d="M18 37 5 31 4 43z" fill="#d49a1c" stroke="#fff3c4" strokeWidth="1" strokeLinejoin="round" />
      </g>
      {/* air tank on the back */}
      <rect x="36" y="19" width="30" height="11" rx="5.5" fill="#c9d6dd" stroke="#8fa5b2" strokeWidth="1.2" />
      <rect x="64" y="22" width="4" height="5" rx="1" fill="#8fa5b2" />
      {/* body */}
      <ellipse cx="64" cy="37" rx="26" ry="10" fill={wet} stroke={stripe} strokeWidth="1.2" />
      <path d="M44 33c12 4 28 4 40 0" stroke={stripe} strokeWidth="1.6" strokeLinecap="round" />
      {/* arm with a small torch */}
      <path d="M78 37 100 44" stroke={wet} strokeWidth="6" strokeLinecap="round" />
      <circle cx="102" cy="45" r="3.6" fill={SKIN} />
      <circle cx="107" cy="47" r="2.6" fill={lamp ? "#fff7c8" : "#46606e"} />
      {/* head, hair, mask */}
      <circle cx="96" cy="29" r="8.5" fill={SKIN} />
      <path d="M87.5 28a8.5 8.5 0 0 1 17-2.5l-3.5 3-5-3.2z" fill={hair} />
      {woman && <path d="M89 26C80 20 74 26 67 21c3 11 14 13 22 10z" fill={hair} />}
      <rect x="97" y="24.5" width="11" height="8" rx="3.5" fill="#0b2a3a" stroke="#8fe3f0" strokeWidth="1.3" />
      <path d="M88 28.5h9" stroke="#0b2a3a" strokeWidth="1.6" />
      {/* breathing hose and bubbles */}
      <path d="M62 24C70 10 98 12 102 33" stroke="#2f3a40" strokeWidth="1.8" />
      <circle cx="102.5" cy="35" r="2.2" fill="#2f3a40" />
      <circle className="diver-bubble" cx="108" cy="30" r="1.8" stroke="#dff6fb" strokeWidth="1" />
      <circle className="diver-bubble" style={{ animationDelay: "-0.8s" }} cx="111" cy="33" r="1.3" stroke="#dff6fb" strokeWidth="1" />
      <circle className="diver-bubble" style={{ animationDelay: "-1.6s" }} cx="107" cy="35" r="1" stroke="#dff6fb" strokeWidth="1" />
    </svg>
  );
}
