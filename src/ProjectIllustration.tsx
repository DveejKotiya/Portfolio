type ProjectKind = 'water' | 'ai' | 'transit';

export function ProjectIllustration({ type }: { type: ProjectKind }) {
  const colors = {
    water: ['#102b3e', '#18566b', '#55cce1'],
    ai: ['#231b3c', '#473771', '#b699ff'],
    transit: ['#35231d', '#65402a', '#ffbb67'],
  }[type];
  const id = `illustration-${type}`;

  return (
    <svg className="project-illustration" viewBox="0 0 400 210" role="img" aria-label={
      type === 'water' ? 'Illustration of a water bottle and mobile ordering app' :
        type === 'ai' ? 'Illustration of a desktop assistant with a glowing voice interface' :
          'Illustration of a bus in a computer vision display'
    } preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-bg`} x2="1" y2="1"><stop stopColor={colors[0]} /><stop offset="1" stopColor={colors[1]} /></linearGradient>
        <radialGradient id={`${id}-light`}><stop stopColor={colors[2]} stopOpacity=".55" /><stop offset="1" stopColor={colors[2]} stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-glass`}><stop stopColor="#e1fcff" stopOpacity=".85" /><stop offset=".2" stopColor="#57c4dc" stopOpacity=".55" /><stop offset=".58" stopColor="#16718e" stopOpacity=".8" /><stop offset=".88" stopColor="#93eafb" stopOpacity=".7" /><stop offset="1" stopColor="#e0fcff" stopOpacity=".9" /></linearGradient>
        <linearGradient id={`${id}-metal`} x2="1" y2="1"><stop stopColor="#ffe4a5" /><stop offset=".55" stopColor="#e89b3d" /><stop offset="1" stopColor="#a6512d" /></linearGradient>
        <radialGradient id={`${id}-orb`} cx="35%" cy="30%"><stop stopColor="#f0e7ff" /><stop offset=".3" stopColor="#b79bff" /><stop offset=".7" stopColor="#7555d6" /><stop offset="1" stopColor="#32205f" /></radialGradient>
        <pattern id={`${id}-grid`} width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke={colors[2]} strokeOpacity=".16" /></pattern>
      </defs>
      <rect width="400" height="210" fill={`url(#${id}-bg)`} />
      <rect width="400" height="210" fill={`url(#${id}-grid)`} />
      <ellipse cx="205" cy="106" rx="170" ry="110" fill={`url(#${id}-light)`} />

      {type === 'water' && <>
        <ellipse cx="192" cy="194" rx="121" ry="10" fill="#071824" opacity=".65" />
        <g transform="translate(101 20) rotate(-9 39 84)">
          <path d="M29 13 H49 V30 Q49 35 57 42 Q67 51 67 64 V151 Q67 165 54 168 H24 Q11 165 11 151 V64 Q11 51 21 42 Q29 35 29 30 Z" fill={`url(#${id}-glass)`} stroke="#adf3ff" strokeWidth="1.5" />
          <rect x="27" y="8" width="24" height="18" rx="4" fill="#227998" stroke="#a4e9fa" />
          {[14, 19, 24].map(x => <path key={x} d={`M${x + 15} 10V23`} stroke="#8cdbeb" strokeOpacity=".65" />)}
          {[58, 65, 133, 140, 147].map(y => <path key={y} d={`M15 ${y} Q39 ${y + 5} 63 ${y}`} fill="none" stroke="#b0effa" strokeOpacity=".55" />)}
          <path d="M12 81 Q39 86 66 81 V119 Q39 125 12 119 Z" fill="#e2f9fb" />
          <path d="M39 88 Q28 101 39 106 Q50 101 39 88" fill="#1588ac" />
          <path d="M26 112H52" stroke="#388da6" strokeWidth="2" />
          <path d="M20 48 Q15 69 17 79 M19 125V151" fill="none" stroke="#f0ffff" strokeWidth="3" strokeLinecap="round" opacity=".65" />
        </g>
        <g transform="translate(205 22) rotate(8 40 83)">
          <rect x="0" y="0" width="83" height="166" rx="14" fill="#081821" stroke="#80c8d8" strokeWidth="2" />
          <rect x="5" y="6" width="73" height="154" rx="10" fill="#e0f4f5" />
          <rect x="28" y="7" width="27" height="5" rx="3" fill="#102630" />
          <rect x="11" y="24" width="61" height="46" rx="6" fill="#2885a3" />
          <path d="M12 52 Q24 38 39 52 T72 49 V65 H12 Z" fill="#6ed6e6" />
          {[82, 102, 122].map(y => <g key={y}><rect x="12" y={y} width="15" height="13" rx="3" fill="#8ccbd7" /><path d={`M33 ${y + 3}H65 M33 ${y + 9}H54`} stroke="#55879a" strokeWidth="2" strokeLinecap="round" /></g>)}
          <rect x="20" y="143" width="43" height="9" rx="4" fill="#2285a1" />
        </g>
      </>}

      {type === 'ai' && <>
        <ellipse cx="200" cy="191" rx="133" ry="10" fill="#160f2a" opacity=".7" />
        <path d="M185 155H215L220 181H180Z" fill="#514377" stroke="#a28cc9" />
        <path d="M159 184 Q200 177 241 184 L247 190 H153Z" fill="#74619d" />
        <rect x="72" y="29" width="256" height="133" rx="10" fill="#171327" stroke="#9e8ac4" strokeWidth="2" />
        <rect x="79" y="36" width="242" height="117" rx="5" fill="#201a38" />
        <path d="M79 47H321" stroke="#66548e" />
        {[88, 95, 102].map(x => <circle key={x} cx={x} cy="42" r="2" fill="#bb9cfb" />)}
        <circle cx="200" cy="98" r="43" fill={`url(#${id}-light)`} />
        <circle cx="200" cy="98" r="33" fill="none" stroke="#b498ff" strokeOpacity=".6" strokeDasharray="3 4" />
        <circle cx="200" cy="98" r="24" fill={`url(#${id}-orb)`} />
        {[0, 1, 2, 3].map(i => <g key={i} stroke="#9b82df" strokeWidth="2" strokeLinecap="round" opacity=".8"><path d={`M${91 + i * 8} ${98 - (i % 3 + 1) * 4}v${(i % 3 + 1) * 8}`} /><path d={`M${285 + i * 8} ${98 - (i % 3 + 1) * 4}v${(i % 3 + 1) * 8}`} /></g>)}
        <path d="M101 136H152 M248 136H299" stroke="#615482" strokeWidth="3" strokeLinecap="round" />
      </>}

      {type === 'transit' && <>
        <ellipse cx="205" cy="190" rx="130" ry="10" fill="#241610" opacity=".7" />
        <g transform="translate(76 32)">
          <path d="M18 35 Q21 16 43 13 L173 3 Q191 5 193 21 L196 119 Q195 133 177 137 L39 149 Q17 150 13 133Z" fill={`url(#${id}-metal)`} stroke="#ffd297" strokeWidth="1.5" />
          <path d="M43 13 L173 3 Q190 4 193 21 L132 32Z" fill="#ffd08a" />
          <path d="M18 35 Q22 20 43 18 L85 26 L84 141 L39 149 Q17 150 13 133Z" fill="#d4873c" />
          <path d="M23 39 Q28 29 43 28 L75 34 L75 77 L20 80Z" fill="#263441" stroke="#f1b665" strokeWidth="2" />
          <path d="M92 33 L182 21 L185 67 L92 79Z" fill="#263441" stroke="#f1b665" strokeWidth="2" />
          {[111, 135, 159].map(x => <path key={x} d={`M${x} 29v44`} stroke="#ba8857" strokeWidth="3" />)}
          <path d="M20 91 L76 88 M91 91 L187 79" stroke="#7e4328" strokeWidth="4" />
          <path d="M26 110 L37 109 V117 L25 118Z M60 108 L73 107 V115 L60 116Z" fill="#fff0af" />
          <ellipse cx="52" cy="143" rx="13" ry="16" fill="#252024" /><ellipse cx="52" cy="143" rx="6" ry="9" fill="#9d795f" />
          <ellipse cx="160" cy="136" rx="13" ry="15" fill="#252024" /><ellipse cx="160" cy="136" rx="6" ry="8" fill="#9d795f" />
        </g>
        <g fill="none" stroke="#ffe1a0" strokeWidth="2" opacity=".9"><path d="M64 48V31H82 M300 31H320V48 M64 166V180H82 M300 180H320V163" /></g>
        <path d="M69 107H315" stroke="#ffdf88" strokeOpacity=".5" strokeDasharray="5 4" />
      </>}
    </svg>
  );
}
