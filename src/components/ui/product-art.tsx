import type { ProductId } from "@/lib/products"

/** One live drawing per creation, in flat black, white and bright orange. Motion is plain CSS (pages.css). */
export function ProductArt({ id }: { id: ProductId }) {
  return (
    <svg className={`pa pa-${id}`} viewBox="0 0 320 240" aria-hidden="true">
      {id === "voiceflow" && (
        <>
          <rect className="pa-ink" x="132" y="26" width="56" height="98" rx="28" />
          <path className="pa-line" d="M108 92v8a52 52 0 0 0 104 0v-8 M160 152v26 M130 178h60" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect className="pa-bar" x={20 + i * 14} y="66" width="7" height="68" rx="3.5" style={{ animationDelay: `${i * -0.17}s` }} />
              <rect className="pa-bar" x={223 + i * 14} y="66" width="7" height="68" rx="3.5" style={{ animationDelay: `${(5 - i) * -0.17}s` }} />
            </g>
          ))}
          <path className="pa-type" pathLength={1} d="M58 210h204" />
          <rect className="pa-caret" x="56" y="198" width="5" height="24" rx="2" />
        </>
      )}
      {id === "melophile" && (
        <>
          <g className="pa-disc">
            <circle className="pa-dark" cx="140" cy="120" r="92" />
            <circle className="pa-groove" cx="140" cy="120" r="72" />
            <circle className="pa-groove" cx="140" cy="120" r="55" />
            <circle className="pa-accent" cx="140" cy="120" r="34" />
            <rect className="pa-ink" x="137" y="91" width="6" height="20" rx="3" />
            <circle className="pa-ink" cx="140" cy="120" r="7" />
          </g>
          <g className="pa-arm">
            <path className="pa-line" d="M268 42 L262 130 L214 164" />
            <circle className="pa-ink" cx="268" cy="42" r="15" />
            <rect className="pa-accent" x="196" y="156" width="28" height="18" rx="5" transform="rotate(-36 210 165)" />
          </g>
          {Array.from({ length: 5 }, (_, i) => (
            <rect key={i} className="pa-bar pa-eq" x={252 + i * 13} y="170" width="8" height="52" rx="4" style={{ animationDelay: `${i * -0.23}s` }} />
          ))}
        </>
      )}
      {id === "aura" && (
        <>
          <path className="pa-line" d="M42 70V38h34 M244 38h34v32 M278 170v32h-34 M76 202H42v-32" />
          <g className="pa-eye">
            <path className="pa-ink" d="M56 120C86 76 122 60 160 60s74 16 104 60c-30 44-66 60-104 60s-74-16-104-60Z" />
            <g className="pa-pupil">
              <circle className="pa-accent" cx="160" cy="120" r="42" />
              <circle className="pa-dark" cx="160" cy="120" r="19" />
              <circle className="pa-ink" cx="170" cy="110" r="6" />
            </g>
          </g>
          <rect className="pa-scan" x="42" y="38" width="236" height="4" rx="2" />
        </>
      )}
      {id === "todo" && (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} className="pa-task" style={{ animationDelay: `${i * 0.12}s` }}>
              <rect className="pa-dark" x="44" y={34 + i * 64} width="232" height="48" rx="16" />
              <rect className="pa-box" x="58" y={45 + i * 64} width="26" height="26" rx="8" />
              <path className="pa-check" pathLength={1} d={`M64 ${58 + i * 64}l6 7 12-15`} style={{ animationDelay: `${0.5 + i * 0.9}s` }} />
              <rect className="pa-ink" x="100" y={53 + i * 64} width={[138, 104, 122][i]} height="10" rx="5" />
            </g>
          ))}
        </>
      )}
    </svg>
  )
}
