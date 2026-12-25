export const avatarNames = ['Apex','Monolith','Vector','Forge','Helix','Sentinel','Vanguard','Obsidian','Kinetic','Atlas','Cipher','Titan']

export const avatarColors = ['#D4FA52','#FAFAFA','#A1A1AA','#F97316','#67E8F9','#F472B6','#FACC15','#60A5FA','#34D399','#FB7185','#C4B5FD','#F5D0FE']

export function AthleteAvatar({ index, custom, size = 112 }: { index: number; custom?: string; size?: number }) {
  if (custom) return <img className="profile-avatar-image" src={custom} alt="Custom profile" style={{ width:size, height:size }} />
  const color = avatarColors[index % avatarColors.length]
  const shapes = [<><path d="M20 92 56 18l36 74-36-15Z" fill={color}/><path d="m56 18 36 74-36-15Z" fill="#0C0C0C" opacity=".5"/><path d="M35 78h42" stroke="#FAFAFA" strokeWidth="3" opacity=".75"/></>,<><circle cx="56" cy="56" r="38" fill="none" stroke={color} strokeWidth="12"/><path d="M30 30 82 82M82 30 30 82" stroke="#FAFAFA" strokeWidth="4" opacity=".55"/></>,<><path d="M56 14 92 35v42L56 98 20 77V35Z" fill={color}/><path d="M56 14v84M20 35l72 42M92 35 20 77" stroke="#0C0C0C" strokeWidth="4" opacity=".55"/></>,<><path d="M22 82c20-34 48-34 68 0" fill="none" stroke={color} strokeWidth="13"/><path d="M26 82h60" stroke="#FAFAFA" strokeWidth="4"/><circle cx="56" cy="42" r="19" fill="#0C0C0C" stroke={color} strokeWidth="5"/></>]
  return <svg className="profile-avatar-image" width={size} height={size} viewBox="0 0 112 112" role="img" aria-label={`UNRACK ${avatarNames[index % avatarNames.length]} avatar`}><rect width="112" height="112" fill="#141414"/><g transform={`rotate(${index * 30} 56 56)`}>{shapes[index % shapes.length]}</g><circle cx="56" cy="56" r={46 - (index % 4) * 4} fill="none" stroke={color} strokeWidth="2" opacity=".35"/><path d="M8 96h96" stroke="#FAFAFA" opacity=".18"/><text x="56" y="106" textAnchor="middle" fontSize="8" fontFamily="Arial" letterSpacing="2" fill="#FAFAFA" opacity=".7">{String(index + 1).padStart(2,'0')}</text></svg>
}
