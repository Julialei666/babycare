import type {ButtonHTMLAttributes} from 'react';
export function PrimaryButton(p:ButtonHTMLAttributes<HTMLButtonElement>){return <button {...p} className={`primary-button ${p.className||''}`}/>}
