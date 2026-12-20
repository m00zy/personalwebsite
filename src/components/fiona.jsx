// Hand-lettered strokes in photo coordinates, anchored to the hat.
export function FionaNote() {
  return (
    <svg className="fiona" viewBox="0 0 600 450" role="img" aria-label="That's Fiona!">
      <defs>
        <filter id="crayon" x="-10%" y="-25%" width="120%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" result="grain" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale="2.3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <g id="note" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g transform="translate(40 25) rotate(-6) scale(1.26)">
            <path d="M0 5 Q8 2 19 3 M10 4 L9 26 M22 1 L21 25 Q26 9 31 12 Q34 14 33 25 M49 13 Q42 8 38 19 Q36 28 43 25 L49 15 L50 25 M59 5 L57 22 Q57 27 63 23 M54 13 L65 12 M70 2 L68 8 M83 12 Q78 9 74 14 C71 18 85 18 83 22 Q81 27 74 25" />
            <path d="M98 26 L100 4 L115 3 M99 14 L110 13 M119 12 L118 25 M120 6 L120 5 M130 12 C122 13 122 29 131 25 C138 22 138 10 130 12 M141 12 L140 25 Q147 5 151 14 L152 25 M168 14 C162 5 151 25 159 26 Q164 26 168 14 L169 25" />
            <path d="M181 2 L179 18 M178 24 l0 1" />
          </g>
          <path d="M211 60 l25 -8 -7 12 26 -7 -6 13 31 30 M263 98 L281 101 L276 84" />
        </g>
      </defs>
      <use href="#note" stroke="#10385a" strokeWidth="3.6" opacity=".94" filter="url(#crayon)" />
      <use
        href="#note"
        stroke="#173f5d"
        strokeWidth="1.6"
        opacity=".58"
        transform="translate(.65 -.55)"
      />
    </svg>
  )
}
