// Ikòn BLICPay — desen pèsonalize, stil "duotone": yon kontou (currentColor)
// ak yon pati aksan an koulè dous (--bp-acc). Menm API ak lucide-react
// (size, strokeWidth, color, className, style) pou yo ka ranplase youn lòt.
import React from 'react';

if (typeof document !== 'undefined' && !document.getElementById('bp-icons-css')) {
  const st = document.createElement('style');
  st.id = 'bp-icons-css';
  st.textContent = '.bp-a{fill:var(--bp-acc,currentColor);fill-opacity:var(--bp-acc-o,.24)}.bp-s{fill:var(--bp-acc,currentColor);fill-opacity:1;stroke:none}.bp-f{fill:currentColor;stroke:none}';
  document.head.appendChild(st);
}

function mk(name, body) {
  const Icon = React.forwardRef(function BpIcon({ size = 24, strokeWidth = 1.8, color, className = '', style, ...rest }, ref) {
    return (
      <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'}
        strokeWidth={Math.min(strokeWidth, 2.1)} strokeLinecap="round" strokeLinejoin="round"
        className={`bp-icon ${className}`} style={style} aria-hidden="true" {...rest}>
        {body}
      </svg>
    );
  });
  Icon.displayName = name;
  return Icon;
}

// Navigasyon
export const LayoutGrid = mk('LayoutGrid', <>
  <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" />
  <circle className="bp-a" cx="17" cy="7" r="3.5" />
  <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" />
  <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" />
</>);
export const BarChart3 = mk('BarChart3', <>
  <path d="M3.5 20.5h17" />
  <rect x="5" y="12" width="3.4" height="5.5" rx="1.7" />
  <rect x="10.3" y="8" width="3.4" height="9.5" rx="1.7" />
  <rect className="bp-a" x="15.6" y="3.5" width="3.4" height="14" rx="1.7" />
</>);
export const ListOrdered = mk('ListOrdered', <>
  <path className="bp-a" d="M6 3.5h12a1.5 1.5 0 0 1 1.5 1.5v15.5l-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5-2.5-1.5-2.5 1.5V5A1.5 1.5 0 0 1 6 3.5Z" />
  <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
</>);
export const CreditCard = mk('CreditCard', <>
  <rect x="2.5" y="5" width="19" height="14" rx="3" />
  <path d="M2.5 9.5h19" />
  <rect className="bp-a" x="5.5" y="12.8" width="4.5" height="3.2" rx="1" />
  <path d="M14 14.5h4" />
</>);
export const User = mk('User', <>
  <circle cx="12" cy="8" r="3.8" />
  <path className="bp-a" d="M4.5 20.5c.8-3.9 3.8-6.2 7.5-6.2s6.7 2.3 7.5 6.2Z" />
</>);
export const Users = mk('Users', <>
  <circle cx="9" cy="8" r="3.5" />
  <path className="bp-a" d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5Z" />
  <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.8 2.6 3 5.2" />
</>);
export const Building2 = mk('Building2', <>
  <path d="M4 20.5V6.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14" />
  <path d="M15 10h3a2 2 0 0 1 2 2v8.5M2.5 20.5h19" />
  <path d="M7.5 8.5h1M10.5 8.5h1M7.5 12h1M10.5 12h1" />
  <rect className="bp-a" x="7.8" y="15.5" width="3.4" height="5" rx="1" />
</>);

// Lajan
export const Wallet = mk('Wallet', <>
  <path d="M18.5 7V5.5A1.5 1.5 0 0 0 17 4H6a2.5 2.5 0 0 0 0 5h13.5a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H6a2.5 2.5 0 0 1-2.5-2.5v-11" />
  <rect className="bp-a" x="14.5" y="12" width="6.5" height="4.2" rx="2.1" />
  <circle className="bp-f" cx="17" cy="14.1" r=".9" />
</>);
export const ArrowDownLeft = mk('ArrowDownLeft', <>
  <rect className="bp-a" x="3" y="11" width="10" height="10" rx="3" stroke="none" />
  <path d="M19 5 7 17M7 9.5V17h7.5" />
</>);
export const ArrowUpRight = mk('ArrowUpRight', <>
  <rect className="bp-a" x="11" y="3" width="10" height="10" rx="3" stroke="none" />
  <path d="M5 19 17 7M9.5 7H17v7.5" />
</>);
export const Send = mk('Send', <>
  <path className="bp-a" d="M21 3 14.6 21l-4.1-7.5L3 9.4 21 3Z" />
  <path d="M21 3 10.5 13.5" />
</>);
export const Clock = mk('Clock', <>
  <path className="bp-a" d="M12 12V3a9 9 0 0 1 9 9Z" stroke="none" />
  <circle cx="12" cy="12" r="9" />
  <path d="M12 7v5l3.2 2" />
</>);
export const QrCode = mk('QrCode', <>
  <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.8" />
  <rect x="14" y="3.5" width="6.5" height="6.5" rx="1.8" />
  <rect x="3.5" y="14" width="6.5" height="6.5" rx="1.8" />
  <rect className="bp-s" x="5.6" y="5.6" width="2.3" height="2.3" rx=".6" />
  <rect className="bp-s" x="16.1" y="5.6" width="2.3" height="2.3" rx=".6" />
  <rect className="bp-s" x="5.6" y="16.1" width="2.3" height="2.3" rx=".6" />
  <path d="M14 14h3v3M20.5 14v.01M14 20.5h.01M17.5 20.5h3v-3" />
</>);
export const MoreHorizontal = mk('MoreHorizontal', <>
  <rect className="bp-a" x="2.5" y="8" width="19" height="8" rx="4" stroke="none" />
  <circle className="bp-f" cx="7.5" cy="12" r="1.5" />
  <circle className="bp-f" cx="12" cy="12" r="1.5" />
  <circle className="bp-f" cx="16.5" cy="12" r="1.5" />
</>);
export const Smartphone = mk('Smartphone', <>
  <rect x="6" y="2.5" width="12" height="19" rx="3" />
  <path d="M10.5 18.5h3" />
  <path className="bp-s" d="M12 6.3l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9Z" />
</>);

// Kat jetab
export const Zap = mk('Zap', <>
  <rect x="2.5" y="5" width="14.5" height="11" rx="2.5" />
  <path d="M2.5 8.8h14.5M5.5 12.8h3" />
  <path className="bp-s" d="M17.2 10.2 13.2 16h3.3l-1.2 5.5 5.2-7h-3.3l1.4-4.3Z" />
  <path d="M17.2 10.2 13.2 16h3.3l-1.2 5.5 5.2-7h-3.3l1.4-4.3Z" />
</>);
export const Gauge = mk('Gauge', <>
  <path className="bp-a" d="M3 16.5a9 9 0 0 1 18 0Z" stroke="none" />
  <path d="M3 16.5a9 9 0 1 1 18 0M6 12.2l1.2.7M12 7.5v1.4M18 12.2l-1.2.7" />
  <path d="M12 16.5l3.8-5" />
  <circle className="bp-f" cx="12" cy="16.5" r="1.6" />
</>);
export const Flame = mk('Flame', <>
  <path d="M12 21.5c-4 0-7-2.8-7-6.6 0-3.4 2.4-5.4 3.6-8.4.4 1.6 1.3 2.8 2.5 3.4.2-3.3 1.5-5.9 4.4-7.4-.4 2.8.6 4.7 2 6.5 1.1 1.4 1.5 3 1.5 5.1 0 4.2-3 7.4-7 7.4Z" />
  <path className="bp-s" d="M12 21.5c-1.9 0-3.3-1.3-3.3-3.1 0-1.9 1.6-2.8 2.4-4.6.8 1.3 1.6 1.8 2.5 2.6.8.7 1.4 1.5 1.4 2.6 0 1.4-1.3 2.5-3 2.5Z" />
</>);
export const Globe = mk('Globe', <>
  <path className="bp-a" d="M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
  <circle cx="12" cy="12" r="9" />
  <path d="M3 12h18" />
</>);

// Sekirite
export const ShieldCheck = mk('ShieldCheck', <>
  <path className="bp-a" d="M12 2.8 4.5 5.6v6c0 4.7 3.2 8.4 7.5 9.6 4.3-1.2 7.5-4.9 7.5-9.6v-6Z" />
  <path d="m8.8 12.2 2.2 2.2 4.3-4.6" />
</>);
export const Lock = mk('Lock', <>
  <rect className="bp-a" x="4.5" y="10.5" width="15" height="10.5" rx="2.8" />
  <path d="M8 10.5v-3a4 4 0 0 1 8 0v3M12 14.5v2.5" />
</>);
export const KeyRound = mk('KeyRound', <>
  <circle className="bp-a" cx="8" cy="15.5" r="4.5" />
  <path d="M11.3 12.2 20 3.5M16.5 7l2.5 2.5M14.3 9.2l1.8 1.8" />
</>);
export const BadgeCheck = mk('BadgeCheck', <>
  <path className="bp-a" d="M12 2.5l2.4 1.7 2.9-.1.9 2.8 2.3 1.8-.9 2.8.9 2.8-2.3 1.8-.9 2.8-2.9-.1L12 21.5l-2.4-1.7-2.9.1-.9-2.8-2.3-1.8.9-2.8-.9-2.8 2.3-1.8.9-2.8 2.9.1Z" />
  <path d="m8.8 12 2.2 2.2 4.2-4.4" />
</>);
export const Eye = mk('Eye', <>
  <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
  <circle className="bp-a" cx="12" cy="12" r="3.2" />
  <circle className="bp-f" cx="12" cy="12" r="1.1" />
</>);
export const EyeOff = mk('EyeOff', <>
  <path d="M6.6 6.9C4 8.6 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.9 0 3.5-.6 4.9-1.5M10 5.7c.6-.1 1.3-.2 2-.2 6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.4 3.2" />
  <circle className="bp-a" cx="12" cy="12" r="3.2" stroke="none" />
  <path d="M4 4l16 16" />
</>);

// Ba anwo / divès
export const Bell = mk('Bell', <>
  <path className="bp-a" d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15Z" />
  <path d="M10 21.2h4" />
</>);
export const Settings = mk('Settings', <>
  <path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20" />
  <circle className="bp-a" cx="15" cy="7" r="2.5" />
  <circle className="bp-a" cx="9" cy="17" r="2.5" />
</>);
export const HelpCircle = mk('HelpCircle', <>
  <path className="bp-a" d="M4 12a8 8 0 1 1 3.3 6.5L3.5 20l1.2-3.6A8 8 0 0 1 4 12Z" />
  <path d="M9.8 9.5a2.3 2.3 0 0 1 4.4.9c0 1.5-2.2 1.9-2.2 3.2M12 16.6v.01" />
</>);
export const LogOut = mk('LogOut', <>
  <rect className="bp-a" x="3.5" y="3.5" width="9" height="17" rx="2" />
  <path d="M15 12h6.5M18.5 9l3 3-3 3" />
  <circle className="bp-f" cx="9.8" cy="12" r=".9" />
</>);
export const Moon = mk('Moon', <>
  <path className="bp-a" d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
  <path d="M17 3.5v3M15.5 5h3" />
</>);
export const Sun = mk('Sun', <>
  <circle className="bp-a" cx="12" cy="12" r="4.2" />
  <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
</>);
export const Printer = mk('Printer', <>
  <path d="M7 9V3.5h10V9" />
  <rect x="3" y="9" width="18" height="8" rx="2.5" />
  <rect className="bp-a" x="7" y="14" width="10" height="7" rx="1.2" />
</>);
export const Mail = mk('Mail', <>
  <rect className="bp-a" x="3" y="5" width="18" height="14" rx="3" />
  <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
</>);
export const Phone = mk('Phone', <>
  <path className="bp-a" d="M5 3.5h3.3l1.9 4.6-2.4 1.4a11 11 0 0 0 6.6 6.6l1.4-2.4 4.7 1.9v3.3a2.1 2.1 0 0 1-2.3 2.1A17.5 17.5 0 0 1 2.9 5.8 2.1 2.1 0 0 1 5 3.5Z" />
</>);
export const FileText = mk('FileText', <>
  <path className="bp-a" d="M6.5 2.5h7l5 5v12a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z" />
  <path d="M13.5 2.5v5h5M8.5 13h7M8.5 16.5h5" />
</>);
export const Download = mk('Download', <>
  <path className="bp-a" d="M3.5 15v3a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-3Z" stroke="none" />
  <path d="M3.5 15v3a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-3M12 3.5v11M8 10.5l4 4 4-4" />
</>);
export const Upload = mk('Upload', <>
  <path className="bp-a" d="M3.5 15v3a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-3Z" stroke="none" />
  <path d="M3.5 15v3a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-3M12 14.5v-11M8 7.5l4-4 4 4" />
</>);
export const Activity = mk('Activity', <>
  <path className="bp-a" d="M3 12h4l2.5-6 5 12 2.5-6h4v8.5H3Z" stroke="none" />
  <path d="M3 12h4l2.5-6 5 12 2.5-6h4" />
</>);
