import type { AnimalType, BodySystemType } from "../../data/science/grade3ScienceRevision";

export function EatWellPlateSvg({ className = "w-28 h-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 140" className={className} role="img" aria-label="The Eat Well Plate">
      <circle cx="70" cy="70" r="64" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="4" />
      <circle cx="70" cy="70" r="56" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
      {/* Fruits & Vegetables (green, left) */}
      <path d="M70,70 L70,14 A56,56 0 0,0 21,98 Z" fill="#86efac" opacity="0.85" />
      {/* Grains & Tubers (amber, top right) */}
      <path d="M70,70 L70,14 A56,56 0 0,1 124,84 Z" fill="#fcd34d" opacity="0.88" />
      {/* Legumes & Animal products (rose, bottom) */}
      <path d="M70,70 L124,84 A56,56 0 0,1 21,98 Z" fill="#fda4af" opacity="0.85" />
      {/* Icons */}
      <circle cx="44" cy="52" r="9" fill="#ef4444" />
      <path d="M44,43 q3,-5 6,-4" stroke="#15803d" strokeWidth="2" fill="none" />
      <path d="M35,76 L49,70 L45,86 Z" fill="#f97316" />
      <circle cx="94" cy="48" r="10" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
      <ellipse cx="104" cy="64" rx="8" ry="5" fill="#b45309" />
      <ellipse cx="64" cy="100" rx="10" ry="6" fill="#e11d48" />
      <circle cx="88" cy="100" r="5" fill="#92400e" />
      <circle cx="96" cy="104" r="4" fill="#92400e" />
      {/* Center pill */}
      <rect x="34" y="61" width="72" height="18" rx="9" fill="#0f172a" opacity="0.88" />
      <text
        x="70"
        y="73.5"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="8.5"
        fontWeight="700"
      >
        Eat Well Plate
      </text>
    </svg>
  );
}

export function BodySystemSvg({
  system,
  className = "w-28 h-32",
}: {
  system: BodySystemType;
  className?: string;
}) {
  if (system === "respiratory") {
    return (
      <svg viewBox="0 0 120 136" className={className} role="img" aria-label="Respiratory system diagram">
        {/* Head & torso outline */}
        <path
          d="M42,20 C42,8 78,8 78,24 C78,34 73,42 66,45 L66,54 L94,64 C100,66 102,74 102,84 L102,126 L18,126 L18,84 C18,74 20,66 26,64 L54,54 L54,45 C47,42 42,34 42,20 Z"
          fill="#f1f5f9"
          stroke="#64748b"
          strokeWidth="2.5"
        />
        {/* Airway */}
        <circle cx="71" cy="27" r="3" fill="#0284c7" />
        <path d="M60,34 L60,72" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" />
        <path d="M57,42 L63,42 M57,48 L63,48 M57,54 L63,54" stroke="#e0f2fe" strokeWidth="1.4" />
        {/* Bronchi */}
        <path d="M60,70 L46,80 M60,70 L74,80" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
        {/* Lungs */}
        <path
          d="M52,70 C38,68 28,82 29,98 C30,111 40,118 50,114 C55,112 56,104 56,88 C56,78 55,72 52,70 Z"
          fill="#fb7185"
          stroke="#be123c"
          strokeWidth="2"
        />
        <path
          d="M68,70 C82,68 92,82 91,98 C90,111 80,118 70,114 C65,112 64,104 64,88 C64,78 65,72 68,70 Z"
          fill="#fb7185"
          stroke="#be123c"
          strokeWidth="2"
        />
        {/* Subtle lung branches */}
        <path d="M46,84 L38,94 M46,88 L42,102 M74,84 L82,94 M74,88 L78,102" stroke="#ffe4e6" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (system === "digestive") {
    return (
      <svg viewBox="0 0 120 136" className={className} role="img" aria-label="Digestive system diagram">
        {/* Head & torso */}
        <path
          d="M44,16 C44,6 76,6 76,20 C76,29 72,36 66,38 L66,46 L94,54 L94,126 L26,126 L26,54 L54,46 L54,38 C48,36 44,29 44,16 Z"
          fill="#f8fafc"
          stroke="#64748b"
          strokeWidth="2.5"
        />
        {/* Esophagus */}
        <path d="M60,26 L60,64" stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" />
        {/* Liver */}
        <path d="M40,60 L64,58 C61,68 50,74 39,71 Z" fill="#b45309" opacity="0.85" />
        {/* Stomach */}
        <path
          d="M60,60 C72,58 84,65 80,77 C77,85 62,86 58,79 C55,74 58,69 60,60 Z"
          fill="#fb923c"
          stroke="#c2410c"
          strokeWidth="2"
        />
        {/* Large intestine frame */}
        <rect x="38" y="88" width="44" height="28" rx="9" fill="none" stroke="#a16207" strokeWidth="8" />
        {/* Small intestine coils */}
        <path
          d="M48,96 C54,93 66,93 72,96 C66,100 54,100 48,103 C54,107 66,107 72,109"
          fill="none"
          stroke="#f472b6"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Rectum */}
        <path d="M60,116 L60,126" stroke="#a16207" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }

  if (system === "circulatory") {
    return (
      <svg viewBox="0 0 120 136" className={className} role="img" aria-label="Circulatory system diagram">
        {/* Full body silhouette */}
        <circle cx="60" cy="18" r="10" fill="#f1f5f9" stroke="#64748b" strokeWidth="2" />
        <path
          d="M44,34 L76,34 L94,68 L86,72 L74,48 L74,78 L80,126 L68,126 L62,86 L58,86 L52,126 L40,126 L46,78 L46,48 L34,72 L26,68 Z"
          fill="#f1f5f9"
          stroke="#64748b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Arteries (red) */}
        <path
          d="M60,24 L60,50 M60,44 L33,66 M60,44 L87,66 M60,52 L56,82 L47,120 M60,52 L64,82 L73,120"
          stroke="#dc2626"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        {/* Veins (blue) */}
        <path
          d="M57,26 L57,50 M56,47 L36,68 M64,47 L84,68 M54,54 L53,82 L44,120 M66,54 L67,82 L76,120"
          stroke="#2563eb"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {/* Heart */}
        <path
          d="M61,51 C56,44 50,49 55,56 L61,62 L67,56 C72,49 66,44 61,51 Z"
          fill="#e11d48"
          stroke="#881337"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  // excretory
  return (
    <svg viewBox="0 0 120 136" className={className} role="img" aria-label="Excretory system diagram">
      {/* Torso */}
      <path
        d="M32,16 L88,16 L96,76 L88,126 L32,126 L24,76 Z"
        fill="#f8fafc"
        stroke="#64748b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Central blood vessels */}
      <line x1="57" y1="22" x2="57" y2="86" stroke="#dc2626" strokeWidth="3.5" />
      <line x1="63" y1="22" x2="63" y2="86" stroke="#2563eb" strokeWidth="3.5" />
      {/* Branching to kidneys */}
      <path d="M57,48 L43,48 M63,48 L77,48" stroke="#dc2626" strokeWidth="2.5" />
      {/* Kidneys */}
      <ellipse cx="42" cy="52" rx="11" ry="16" transform="rotate(-12 42 52)" fill="#9f1239" stroke="#4c0519" strokeWidth="1.8" />
      <ellipse cx="78" cy="52" rx="11" ry="16" transform="rotate(12 78 52)" fill="#9f1239" stroke="#4c0519" strokeWidth="1.8" />
      {/* Ureters */}
      <path d="M46,66 Q51,86 55,98" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M74,66 Q69,86 65,98" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Bladder */}
      <ellipse cx="60" cy="105" rx="12" ry="10" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
      <line x1="60" y1="115" x2="60" y2="124" stroke="#ca8a04" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

interface DigestiveDiagramSvgProps {
  values: Record<7 | 8 | 9 | 10, string>;
  status?: Partial<Record<7 | 8 | 9 | 10, "correct" | "wrong">>;
  activeSlot: 7 | 8 | 9 | 10 | null;
  onSelectSlot: (slot: 7 | 8 | 9 | 10) => void;
}

export function DigestiveDiagramSvg({
  values,
  status,
  activeSlot,
  onSelectSlot,
}: DigestiveDiagramSvgProps) {
  const slotBoxStyle = (slot: 7 | 8 | 9 | 10) => {
    const st = status?.[slot];
    if (st === "correct") return { fill: "#d1fae5", stroke: "#059669", text: "#065f46" };
    if (st === "wrong") return { fill: "#ffe4e6", stroke: "#e11d48", text: "#9f1239" };
    if (activeSlot === slot) return { fill: "#e0f2fe", stroke: "#0284c7", text: "#0c4a6e" };
    return { fill: "#ffffff", stroke: "#475569", text: "#0f172a" };
  };

  const renderSlotBox = (slot: 7 | 8 | 9 | 10, x: number, y: number, w: number, lineX1: number, lineY1: number, lineX2: number, lineY2: number) => {
    const style = slotBoxStyle(slot);
    const val = values[slot]?.trim();
    const display = val ? `${slot}. ${val}` : `${slot}. _________`;
    return (
      <g
        key={slot}
        onClick={() => onSelectSlot(slot)}
        className="cursor-pointer"
        role="button"
        aria-label={`Chọn ô số ${slot}`}
      >
        <line x1={lineX1} y1={lineY1} x2={lineX2} y2={lineY2} stroke={style.stroke} strokeWidth="2" />
        <circle cx={lineX2} cy={lineY2} r="3.5" fill={style.stroke} />
        <rect
          x={x}
          y={y}
          width={w}
          height="28"
          rx="8"
          fill={style.fill}
          stroke={style.stroke}
          strokeWidth={activeSlot === slot ? 2.5 : 1.8}
        />
        <text
          x={x + 10}
          y={y + 18}
          fill={style.text}
          fontSize="11.5"
          fontWeight="700"
        >
          {display}
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 460 270" className="w-full max-w-lg mx-auto" role="img" aria-label="Digestive system labeling diagram">
      <rect x="0" y="0" width="460" height="270" rx="16" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
      {/* Body torso & head background */}
      <path
        d="M196,24 C196,10 248,10 248,30 C248,46 242,58 232,63 L232,78 L272,94 L272,248 L172,248 L172,94 L212,78 L212,63 C202,58 196,46 196,24 Z"
        fill="#eef2ff"
        stroke="#94a3b8"
        strokeWidth="2"
      />
      {/* Mouth (7) */}
      <path d="M206,40 Q222,48 236,39" fill="#fda4af" stroke="#be123c" strokeWidth="2" />
      <rect x="208" y="37" width="22" height="5" rx="2" fill="#ffffff" stroke="#be123c" strokeWidth="0.8" />
      {/* Pharynx */}
      <ellipse cx="222" cy="58" rx="7" ry="10" fill="#fb7185" />
      {/* Esophagus (8) */}
      <path d="M222,68 L222,126" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round" />
      {/* Liver (visual context) */}
      <path d="M188,120 L226,118 C222,138 202,148 184,142 Z" fill="#92400e" opacity="0.82" />
      {/* Stomach (9) */}
      <path
        d="M224,119 C244,116 262,128 256,146 C250,160 226,162 218,150 C213,142 220,130 224,119 Z"
        fill="#fb923c"
        stroke="#c2410c"
        strokeWidth="2.2"
      />
      {/* Large intestine */}
      <rect x="188" y="168" width="68" height="52" rx="14" fill="none" stroke="#a16207" strokeWidth="13" />
      {/* Small intestine (10) */}
      <path
        d="M201,182 C212,175 232,175 243,182 C233,190 211,190 201,195 C212,202 232,202 243,208 C230,213 212,213 204,210"
        fill="none"
        stroke="#ec4899"
        strokeWidth="8"
        strokeLinecap="round"
      />
      {/* Rectum & anus */}
      <path d="M222,222 L222,244" stroke="#a16207" strokeWidth="10" strokeLinecap="round" />
      <circle cx="222" cy="246" r="4" fill="#78350f" />

      {/* Interactive numbered slots */}
      {renderSlotBox(7, 14, 24, 132, 146, 38, 206, 40)}
      {renderSlotBox(8, 14, 82, 132, 146, 96, 217, 96)}
      {renderSlotBox(9, 304, 122, 142, 304, 136, 255, 138)}
      {renderSlotBox(10, 14, 180, 144, 158, 194, 206, 194)}

      {/* Pre-labeled organs matching the worksheet */}
      <g>
        <line x1="230" y1="58" x2="318" y2="58" stroke="#64748b" strokeWidth="1.5" />
        <text x="324" y="62" fill="#334155" fontSize="11.5" fontWeight="600">
          pharynx
        </text>
      </g>
      <g>
        <line x1="262" y1="192" x2="318" y2="192" stroke="#64748b" strokeWidth="1.5" />
        <text x="324" y="196" fill="#334155" fontSize="11.5" fontWeight="600">
          large intestine
        </text>
      </g>
      <g>
        <line x1="216" y1="234" x2="156" y2="234" stroke="#64748b" strokeWidth="1.5" />
        <text x="108" y="238" fill="#334155" fontSize="11.5" fontWeight="600">
          rectum
        </text>
      </g>
      <g>
        <line x1="227" y1="246" x2="318" y2="246" stroke="#64748b" strokeWidth="1.5" />
        <text x="324" y="250" fill="#334155" fontSize="11.5" fontWeight="600">
          anus
        </text>
      </g>
    </svg>
  );
}

export function AnimalDietSvg({
  animal,
  className = "w-full h-32",
}: {
  animal: AnimalType;
  className?: string;
}) {
  if (animal === "sheep") {
    return (
      <svg viewBox="0 0 180 110" className={className} role="img" aria-label="Sheep eating grass">
        <rect width="180" height="110" rx="14" fill="#e0f2fe" />
        <rect y="74" width="180" height="36" fill="#86efac" />
        {/* Grass tufts */}
        <path d="M22,86 l-3,-9 m3,9 l3,-8 m40,12 l-3,-9 m3,9 l3,-9 m78,8 l-2,-8 m2,8 l4,-8" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
        {/* Legs */}
        <rect x="64" y="72" width="6" height="20" rx="2" fill="#334155" />
        <rect x="78" y="72" width="6" height="20" rx="2" fill="#334155" />
        <rect x="106" y="72" width="6" height="20" rx="2" fill="#334155" />
        <rect x="119" y="72" width="6" height="20" rx="2" fill="#334155" />
        {/* Woolly body */}
        <g fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5">
          <circle cx="72" cy="54" r="18" />
          <circle cx="94" cy="48" r="20" />
          <circle cx="116" cy="55" r="17" />
          <circle cx="92" cy="64" r="18" />
        </g>
        {/* Head leaning down to eat grass */}
        <ellipse cx="48" cy="66" rx="13" ry="10" transform="rotate(24 48 66)" fill="#475569" />
        <ellipse cx="56" cy="58" rx="6" ry="3.5" transform="rotate(-15 56 58)" fill="#334155" />
        <circle cx="44" cy="64" r="2" fill="#ffffff" />
      </svg>
    );
  }

  if (animal === "polar-bear") {
    return (
      <svg viewBox="0 0 180 110" className={className} role="img" aria-label="Polar bear on arctic ice">
        <rect width="180" height="110" rx="14" fill="#bae6fd" />
        {/* Distant icebergs */}
        <path d="M0,70 L32,48 L56,66 L94,44 L132,68 L180,52 L180,110 L0,110 Z" fill="#e0f2fe" />
        <rect y="74" width="180" height="36" fill="#f8fafc" />
        {/* Bear legs */}
        <rect x="54" y="68" width="13" height="24" rx="5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="74" y="68" width="13" height="24" rx="5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="104" y="68" width="13" height="24" rx="5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
        <rect x="121" y="68" width="13" height="24" rx="5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
        {/* Body */}
        <ellipse cx="94" cy="58" rx="40" ry="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        {/* Head */}
        <circle cx="52" cy="52" r="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <circle cx="59" cy="40" r="4.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <circle cx="46" cy="40" r="4.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <ellipse cx="39" cy="55" rx="6" ry="5" fill="#f8fafc" />
        <circle cx="35" cy="53" r="2.6" fill="#0f172a" />
        <circle cx="47" cy="49" r="2" fill="#0f172a" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 110" className={className} role="img" aria-label="Pig eating plants and meat">
      <rect width="180" height="110" rx="14" fill="#fef3c7" />
      <rect y="74" width="180" height="36" fill="#a3e635" opacity="0.6" />
      {/* Legs */}
      <rect x="58" y="72" width="9" height="18" rx="3" fill="#f472b6" />
      <rect x="74" y="72" width="9" height="18" rx="3" fill="#f472b6" />
      <rect x="108" y="72" width="9" height="18" rx="3" fill="#f472b6" />
      <rect x="122" y="72" width="9" height="18" rx="3" fill="#f472b6" />
      {/* Curly tail */}
      <path d="M134,54 C144,48 148,58 141,61" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />
      {/* Body */}
      <ellipse cx="96" cy="58" rx="38" ry="22" fill="#f9a8d4" stroke="#ec4899" strokeWidth="1.8" />
      {/* Head */}
      <circle cx="58" cy="54" r="16" fill="#f9a8d4" stroke="#ec4899" strokeWidth="1.8" />
      {/* Ear */}
      <path d="M56,40 L65,30 L68,42 Z" fill="#f472b6" stroke="#db2777" strokeWidth="1.2" />
      {/* Snout */}
      <ellipse cx="42" cy="58" rx="8" ry="6" fill="#f472b6" stroke="#db2777" strokeWidth="1.2" />
      <circle cx="39.5" cy="58" r="1.4" fill="#831843" />
      <circle cx="44.5" cy="58" r="1.4" fill="#831843" />
      {/* Eye */}
      <circle cx="52" cy="50" r="2.2" fill="#0f172a" />
    </svg>
  );
}

export function PollutedRiverSvg({ className = "w-32 h-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 110" className={className} role="img" aria-label="Waste and water pollution illustration">
      <rect width="160" height="110" rx="14" fill="#e2e8f0" />
      {/* Factory & smoke */}
      <rect x="18" y="34" width="38" height="32" fill="#64748b" />
      <rect x="26" y="16" width="8" height="20" fill="#475569" />
      <rect x="40" y="20" width="8" height="16" fill="#475569" />
      <circle cx="33" cy="11" r="6" fill="#94a3b8" opacity="0.8" />
      <circle cx="45" cy="9" r="5" fill="#94a3b8" opacity="0.7" />
      <circle cx="56" cy="12" r="7" fill="#cbd5e1" opacity="0.7" />
      {/* Ground */}
      <rect y="64" width="160" height="46" fill="#a8a29e" />
      {/* River */}
      <path d="M0,74 C40,66 70,84 115,72 C135,68 148,70 160,72 L160,110 L0,110 Z" fill="#0284c7" opacity="0.8" />
      {/* Floating rubbish */}
      <rect x="34" y="84" width="14" height="8" rx="2" transform="rotate(-12 34 84)" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
      <circle cx="82" cy="90" r="6" fill="#ffffff" stroke="#475569" strokeWidth="1.2" />
      <rect x="116" y="82" width="12" height="10" rx="3" transform="rotate(14 116 82)" fill="#fda4af" stroke="#e11d48" strokeWidth="1" />
    </svg>
  );
}
