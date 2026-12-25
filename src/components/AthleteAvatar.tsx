import type { ReactNode } from 'react'
export const avatarNames = ['Apex','Monolith','Vector','Forge','Helix','Sentinel','Vanguard','Obsidian','Kinetic','Atlas','Cipher','Titan']
export const avatarColors = ['#D4FA52','#FAFAFA','#67E8F9','#F97316','#C4B5FD','#60A5FA','#34D399','#A1A1AA','#FACC15','#F472B6','#5EEAD4','#FB7185']
const marks: ((color: string) => ReactNode)[] = [
 c => <><path d="M18 86 56 18l38 68-38-16Z" fill={c}/><path d="M56 18v52M36 67h40" stroke="#0c0c0c" strokeWidth="4"/></>,
 c => <><path d="M31 18h50v76H31z" fill="none" stroke={c} strokeWidth="8"/><path d="M43 30h26v52H43z" fill={c} opacity=".35"/><path d="M25 94h62" stroke="#fafafa" strokeWidth="3"/></>,
 c => <><path d="m18 38 25 0-9-9 7-7 22 22-22 22-7-7 9-9H18zM94 74H69l9 9-7 7-22-22 22-22 7 7-9 9h25z" fill={c}/></>,
 c => <><path d="M56 14 77 44 68 55 88 77 56 98 24 77 44 55 35 44Z" fill={c}/><path d="m56 14 12 41-12 43-12-43z" fill="#0c0c0c" opacity=".5"/></>,
 c => <><path d="M56 16c28 10 28 31 0 40s-28 30 0 40" fill="none" stroke={c} strokeWidth="8"/><path d="M56 16c-28 10-28 31 0 40s28 30 0 40" fill="none" stroke="#fafafa" strokeWidth="3" opacity=".7"/></>,
 c => <><path d="m56 14 35 20v43L56 98 21 77V34z" fill="none" stroke={c} strokeWidth="7"/><path d="m56 29 20 12v24L56 77 36 65V41z" fill={c} opacity=".35"/></>,
 c => <><path d="M18 76 42 38l14 16 14-16 24 38-38-10Z" fill={c}/><path d="M42 38 56 70 70 38" fill="none" stroke="#0c0c0c" strokeWidth="4"/></>,
 c => <><path d="m56 12 42 44-42 44L14 56z" fill={c}/><path d="m56 12-11 44 11 44 11-44zM14 56h84" stroke="#0c0c0c" strokeWidth="4" opacity=".7"/></>,
 c => <><circle cx="56" cy="56" r="34" fill="none" stroke={c} strokeWidth="6"/><ellipse cx="56" cy="56" rx="18" ry="38" fill="none" stroke="#fafafa" strokeWidth="3"/><path d="M12 56h88" stroke={c} strokeWidth="3"/></>,
 c => <><circle cx="56" cy="56" r="39" fill="none" stroke={c} strokeWidth="5"/><path d="M17 56h78M56 17v78M28 28l56 56M84 28 28 84" stroke="#fafafa" strokeWidth="2" opacity=".65"/></>,
 c => <><path d="M22 24h68v18H48v14h28v18H48v14H22V70h28V56H22V38h28V24z" fill={c}/><path d="M48 24v14M48 56v14" stroke="#0c0c0c" strokeWidth="4"/></>,
 c => <><path d="M27 46c0-18 13-30 29-30s29 12 29 30v38H27z" fill="none" stroke={c} strokeWidth="8"/><path d="M38 54h36v22H38z" fill={c} opacity=".45"/><path d="M45 64h22" stroke="#fafafa" strokeWidth="3"/></>,
]
export function AthleteAvatar({ index, custom, size = 112 }: { index: number; custom?: string; size?: number }) {
  if (custom) return <img className="profile-avatar-image" src={custom} alt="Custom profile" style={{ width: size, height: size }} />
  const safeIndex = ((index % marks.length) + marks.length) % marks.length
  const color = avatarColors[safeIndex]
  return <svg className="profile-avatar-image" width={size} height={size} viewBox="0 0 112 112" role="img" aria-label={`UNRACK ${avatarNames[safeIndex]} avatar`}><rect width="112" height="112" fill="#141414"/>{marks[safeIndex](color)}<path d="M8 96h96" stroke="#fafafa" opacity=".18"/><text x="56" y="106" textAnchor="middle" fontSize="8" fontFamily="Arial" letterSpacing="2" fill="#fafafa" opacity=".7">{String(safeIndex + 1).padStart(2,'0')}</text></svg>
}
