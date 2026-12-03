import './Entry.css';

export function DoorScene(){return <svg className="entry-paper" width="100%" height="100%" aria-hidden="true"><defs><pattern id="entry-paper-fibers" width="2384" height="896" patternUnits="userSpaceOnUse"><svg width="2384" height="448" viewBox="0 0 2384 448"><image href="/references/entry-paper-reference.png" width="2384" height="1341"/></svg><svg y="448" width="2384" height="448" viewBox="0 0 2384 448"><g transform="translate(2384 448) scale(-1 -1)"><image href="/references/entry-paper-reference.png" width="2384" height="1341"/></g></svg></pattern></defs><rect width="100%" height="100%" fill="#eee2cb"/><rect width="100%" height="100%" fill="url(#entry-paper-fibers)"/></svg>}

export function WoodenDoor(){return <svg className="entry-wooden-door" viewBox="0 0 220 370" fill="none" aria-hidden="true">
 <defs>
  <linearGradient id="door-wood" x1="20" y1="20" x2="205" y2="355" gradientUnits="userSpaceOnUse"><stop stopColor="#c4c79f"/><stop offset=".5" stopColor="#bec49a"/><stop offset="1" stopColor="#b2ba8d"/></linearGradient>
  <linearGradient id="door-leaf" x1="30" y1="180" x2="195" y2="180" gradientUnits="userSpaceOnUse"><stop stopColor="#b8c096"/><stop offset=".5" stopColor="#c2c8a3"/><stop offset="1" stopColor="#afb88c"/></linearGradient>
  <filter id="door-paper-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="8"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".2"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter>
  <clipPath id="door-arch"><path d="M12 360 13 111C13 54 51 14 108 12c57-1 98 40 99 101l1 247Z"/></clipPath>
 </defs>
 <g filter="url(#door-paper-grain)" clipPath="url(#door-arch)">
  <path d="M12 360 13 111C13 54 51 14 108 12c57-1 98 40 99 101l1 247Z" fill="url(#door-wood)"/>
  <path d="m29 359 1-245c0-49 30-81 77-82 47-2 83 32 83 83l1 244" fill="url(#door-leaf)" stroke="#87916c" strokeWidth="1.6"/>
  <g clipPath="url(#door-arch)" opacity=".18" stroke="#85906b" strokeWidth=".7">
   <path d="M40 29c-8 61 6 88 0 160s3 116-1 171M69 20c5 62-4 110 0 173s-3 114-1 168M95 12c-3 74 6 137 1 203s2 97-1 145M127 11c5 65-3 97 1 162s-5 130-1 188M157 24c-3 55 5 104 0 170s4 112 0 166M181 44c7 70-2 103 2 156s-1 104 1 160"/>
   <path d="M48 147c4 36 0 78 1 103m92-106c-3 33 4 69 1 106M81 254c4 35 0 61 2 93" strokeWidth="1.4"/>
  </g>
  <path d="M53 132v-10c0-38 20-60 55-61 34 0 59 23 59 61v10Z" stroke="#87916c" strokeWidth="1.4"/>
  <path d="m51 211 49 1-1 116-48 1ZM121 212l48-1 1 118-49-1Z" stroke="#87916c" strokeWidth="1.4"/>
  <ellipse cx="184" cy="224" rx="9" ry="11" fill="#cfab4d"/><path d="m185 222-1 5" stroke="#ad8839" strokeWidth="1.2"/>
 </g>
 <g className="entry-door-sign">
  <path d="m71 160 34-45m45 45-34-45" stroke="#655b45" strokeWidth="2.3" strokeLinecap="round"/>
  <path d="M49 165c0-10 9-16 21-16l77-1c13 0 23 7 23 17v55c0 11-9 18-21 18l-79 1c-14 0-22-6-22-18Z" fill="#d4a34b"/>
  <path d="m59 173 2-2c1-2 5-3 9-3l77-1c8 0 12 3 12 10l-1 42c0 6-3 9-11 9l-77 1c-8 0-12-3-12-10Z" fill="#f6e7bd" stroke="#fdf8e7" strokeWidth="2"/>
  <path d="M65 175c8-3 76-4 87-2m-91 47c14 4 76 3 91 0" stroke="#c9b886" strokeWidth=".7"/>
  <circle cx="71" cy="160" r="3.5" fill="#5e5944"/><circle cx="150" cy="160" r="3.5" fill="#5e5944"/>
  <text x="108" y="204" textAnchor="middle" fill="#81775e" fontSize="24" fontFamily="KaiTi, STKaiti, serif" letterSpacing="3">初见</text>
 </g>
</svg>}
