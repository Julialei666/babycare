import type {ReactNode} from 'react';
export type IconName='living'|'baby'|'adult'|'kitchen'|'playroom'|'bath'|'care'|'home'|'sound'|'muted'|'settings'|'recipes'|'game'|'book'|'pairing'|'records'|'growth'|'avatar';
const paths:Record<IconName,ReactNode>={
home:<><path d="m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10"/></>,
living:<><path d="M5 12V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M5 17h14M5 19v2m14-2v2"/><path d="M5 12H3v7h18v-7h-2v3H5Z"/></>,
baby:<><path d="M3 5v15m18-15v15M3 8h18M3 17h18M7 9v7m5-7v7m5-7v7"/><path d="M3 20h3m12 0h3"/></>,
adult:<><path d="M3 20V8h18v12M3 16h18M6 12h4v4H6zm8 0h4v4h-4zM3 8V5h18v3"/></>,
kitchen:<><path d="M8 7a4 4 0 0 1 8 0 3.5 3.5 0 1 1 3 6v7H5v-7a3.5 3.5 0 1 1 3-6ZM8 17h8m-7-6v2m6-2v2"/></>,
playroom:<><rect x="8" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M12 7h.01M7 17h.01m10 0h.01"/></>,
bath:<><path d="M3 12h18l-2 7H5Zm3 7-1 2m13-2 1 2M6 12V6a3 3 0 0 1 6 0M9 7h6m-5 2v.5m4-.5v.5"/></>,
care:<><path d="M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13Z"/><path d="M9 12h6m-3-3v6"/></>,
sound:<><path d="M4 9h4l5-5v16l-5-5H4Zm13-2a7 7 0 0 1 0 10m-1-7a3 3 0 0 1 0 4"/></>,
muted:<><path d="M4 9h4l5-5v16l-5-5H4Zm13 0 5 6m0-6-5 6"/></>,
settings:<><path d="m9 3-1 3-3 1-2 4 2 2v4l4 2 1 2h4l1-2 4-2v-4l2-2-2-4-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/></>,
recipes:<><path d="M5 3v6m3-6v6M3 3v6c0 2 2 3 2 3v9m3-18v6c0 2-2 3-2 3M17 3c-4 0-4 10 0 10s4-10 0-10Zm0 10v8"/></>,
game:<><path d="M4 9h16v10H4ZM2 9h20M8 6h8m-4-3v3M1 13h3m16 0h3"/></>,
book:<><path d="M12 5C8 2 4 3 2 4v16c3-2 7-2 10 0 3-2 7-2 10 0V4c-3-2-7-2-10 1Zm0 0v15"/></>,
pairing:<><path d="m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1Z"/></>,
records:<><path d="M8 5H5v17h14V5h-3M8 3h8v5H8ZM8 12h8m-8 4h8"/></>,
growth:<><rect x="3" y="14" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="14" rx="1"/><rect x="17" y="2" width="4" height="20" rx="1"/></>,
avatar:<><circle cx="12" cy="13" r="8" fill="#f3c8b0" stroke="#cf997d" strokeWidth=".7"/><path d="M10 5c-1-4 5-4 4-1-1 2-3 2-4 1" fill="#a87b57" stroke="#a87b57"/><circle cx="9" cy="12" r=".7" fill="currentColor"/><circle cx="15" cy="12" r=".7" fill="currentColor"/><path d="M10 16q2 2 4 0"/><circle cx="6.5" cy="15" r="1.2" fill="#eba694" stroke="none"/><circle cx="17.5" cy="15" r="1.2" fill="#eba694" stroke="none"/></>
};
export function Icon({name}:{name:IconName}){return <svg data-icon={name} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>}
