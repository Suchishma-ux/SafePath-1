/** Original flat illustration: a woman checking a route on a navigation app. */
export default function HeroIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 540 540" className={className} role="img" aria-label="Illustration of a woman using the SafePath navigation app">
      <defs>
        <linearGradient id="hi-route" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#a47bff" />
          <stop offset="1" stopColor="#6026bf" />
        </linearGradient>
        <linearGradient id="hi-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f2ff" />
          <stop offset="1" stopColor="#e8dfff" />
        </linearGradient>
      </defs>

      {/* soft background shapes */}
      <circle cx="300" cy="280" r="215" fill="#ffffff" opacity=".12" />
      <circle cx="300" cy="280" r="150" fill="#ffffff" opacity=".1" />

      {/* phone */}
      <g transform="translate(270 52)">
        <rect width="230" height="420" rx="38" fill="#2e1065" />
        <rect x="8" y="8" width="214" height="404" rx="31" fill="url(#hi-screen)" />
        <rect x="85" y="16" width="60" height="9" rx="4.500" fill="#2e1065" />
        {/* map streets */}
        <g stroke="#ffffff" strokeWidth="9" strokeLinecap="round" fill="none">
          <path d="M20 120 L210 90" />
          <path d="M30 220 L205 200" />
          <path d="M60 60 L70 290" />
          <path d="M150 50 L160 300" />
        </g>
        <g fill="#d6c6ff" opacity=".7">
          <rect x="82" y="102" width="56" height="34" rx="8" />
          <rect x="170" y="112" width="34" height="50" rx="8" />
          <rect x="82" y="232" width="56" height="36" rx="8" />
          <rect x="22" y="136" width="30" height="60" rx="8" />
        </g>
        {/* route */}
        <path d="M58 278 C 60 220, 150 236, 154 170 S 120 110, 158 88" fill="none" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
        <path d="M58 278 C 60 220, 150 236, 154 170 S 120 110, 158 88" fill="none" stroke="url(#hi-route)" strokeWidth="7" strokeLinecap="round" strokeDasharray="1 0" />
        <circle cx="58" cy="278" r="10" fill="#fff" stroke="#6026bf" strokeWidth="5" />
        {/* destination pin with shield */}
        <g transform="translate(158 88)">
          <path d="M0 -44c-15 0-27 12-27 27 0 20 27 46 27 46s27-26 27-46c0-15-12-27-27-27z" fill="#6026bf" stroke="#fff" strokeWidth="4" />
          <path d="M0 -32l12 5v9c0 9-5 14-12 17-7-3-12-8-12-17v-9z" fill="#fff" />
          <path d="M-5 -19l4 4 8-8" fill="none" stroke="#6026bf" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* bottom sheet */}
        <rect x="16" y="304" width="198" height="98" rx="24" fill="#fff" />
        <rect x="32" y="320" width="88" height="22" rx="11" fill="#ede5ff" />
        <text x="76" y="335" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6026bf" fontFamily="Plus Jakarta Sans, sans-serif">Recommended</text>
        <text x="32" y="368" fontSize="15" fontWeight="800" fill="#1e1236" fontFamily="Plus Jakarta Sans, sans-serif">Well-lit main road</text>
        <text x="32" y="388" fontSize="11" fill="#6b5f86" fontFamily="Plus Jakarta Sans, sans-serif">18 min · 1.4 km · demo data</text>
        <rect x="150" y="322" width="52" height="30" rx="15" fill="#6026bf" />
        <path d="M168 337h16m-6-6l6 6-6 6" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* woman */}
      <g transform="translate(20 110)">
        {/* legs */}
        <path d="M112 300 L104 410 L132 410 L142 310 Z" fill="#3b2d5c" />
        <path d="M148 306 L160 410 L188 410 L178 300 Z" fill="#2e1065" />
        <path d="M98 410 h40 a6 6 0 0 1 6 8 l-2 6 h-46 z" fill="#ffffff" />
        <path d="M156 410 h40 a6 6 0 0 1 6 8 l-2 6 h-46 z" fill="#ffffff" />
        {/* torso / jacket */}
        <path d="M98 160 C 98 130, 190 130, 194 160 L202 310 L98 316 Z" fill="#c2a8ff" />
        <path d="M146 140 L146 312" stroke="#a47bff" strokeWidth="4" />
        <path d="M110 150 C 100 190, 104 260, 108 300" stroke="#a47bff" strokeWidth="3" fill="none" opacity=".6" />
        {/* back arm (holding phone arm reaching right) */}
        <path d="M186 160 C 220 190, 236 200, 252 196" stroke="#c2a8ff" strokeWidth="28" strokeLinecap="round" fill="none" />
        <circle cx="258" cy="196" r="15" fill="#f1c3a0" />
        {/* near arm */}
        <path d="M104 160 C 80 200, 84 250, 110 262" stroke="#c2a8ff" strokeWidth="26" strokeLinecap="round" fill="none" />
        <circle cx="114" cy="264" r="13" fill="#f1c3a0" />
        {/* neck + head */}
        <rect x="132" y="104" width="28" height="40" rx="12" fill="#e9b28b" />
        <circle cx="146" cy="82" r="42" fill="#f1c3a0" />
        {/* hair */}
        <path d="M104 80 C 100 30, 190 22, 190 78 C 178 58, 138 54, 104 80 Z" fill="#2e1065" />
        <circle cx="172" cy="34" r="20" fill="#2e1065" />
        <path d="M104 78 C 96 110, 104 138, 118 150 C 108 120, 112 100, 120 86 Z" fill="#2e1065" />
        {/* face */}
        <circle cx="162" cy="86" r="3.500" fill="#2e1065" />
        <path d="M156 102 q8 7 16 0" stroke="#b4584a" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="170" cy="98" r="6" fill="#f08a8a" opacity=".35" />
        {/* shoulder bag */}
        <path d="M184 150 L120 300" stroke="#6026bf" strokeWidth="5" />
        <rect x="104" y="286" width="54" height="42" rx="11" fill="#6026bf" />
        <rect x="104" y="296" width="54" height="6" fill="#4f2399" />
      </g>

      {/* floating chips */}
      <g className="animate-float" style={{ transformOrigin: 'center' }}>
        <rect x="14" y="50" width="196" height="46" rx="23" fill="#fff" />
        <circle cx="38" cy="73" r="10" fill="#10b981" />
        <path d="M33 73l4 4 7-8" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="58" y="78" fontSize="13" fontWeight="700" fill="#1e1236" fontFamily="Plus Jakarta Sans, sans-serif">Sharing with 3 contacts</text>
      </g>
      <g className="animate-float" style={{ animationDelay: '1.5s' }}>
        <rect x="360" y="456" width="162" height="42" rx="21" fill="#fff" />
        <text x="441" y="482" textAnchor="middle" fontSize="12.500" fontWeight="700" fill="#6026bf" fontFamily="Plus Jakarta Sans, sans-serif">Journey 64% · ETA 9:42</text>
      </g>
    </svg>
  )
}
