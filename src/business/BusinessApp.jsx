// Tablo bò kont ANTREPRIZ sou sit web la (enspire de modèl "Monetra" a, ak
// koulè BLICPay yo). Kont patikilye yo kontinye itilize ansyen tablo bò a.
//
// Done reyèl: /wallet/transactions, /transfers/my, /business/me, /business/types.
// Aksyon yo (depo, retrè, transfè, KYC, paramèt…) reitilize flux ki deja egziste nan App.jsx.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Search, Plus, CheckCircle2, AlertCircle, X, Copy, TrendingUp, TrendingDown, ChevronRight, RefreshCw, Keyboard, Circle } from 'lucide-react';
// Ikòn pèsonalize BLICPay (duotone) — ranplase ikòn jenerik yo.
import {
  LayoutGrid, BarChart3, ListOrdered, CreditCard, Building2, Bell, Settings, HelpCircle, LogOut,
  ArrowDownLeft, ArrowUpRight, Send, QrCode, MoreHorizontal, Globe, Download, Upload, FileText, Clock,
  ShieldCheck, Wallet, Lock, Users, Activity, User, BadgeCheck, KeyRound, Mail, Phone, Smartphone,
  Eye, EyeOff, Moon, Sun, Printer, Zap, Flame, Gauge,
} from './BpIcons.jsx';
import { makeT, loc } from './i18n.js';

const K = {
  bg: '#F3F6FB',
  card: '#FFFFFF',
  border: '#E5EAF2',
  ink: '#0B1B33',
  muted: '#6B7684',
  navy: '#143A73',
  navyDeep: '#0E2A55',
  sky: '#29B6E8',
  skySoft: '#E6F6FD',
  mint: '#1E9E7C',
  mintSoft: '#E5F5F0',
  amber: '#D98B1D',
  amberSoft: '#FDF3E3',
  danger: '#D14343',
  dangerSoft: '#FCEBEB',
};
// Koulè baz (mòd klè) ak mòd fonse — K chanje dapre chwa kliyan an.
const LIGHT = { bg: '#F3F6FB', card: '#FFFFFF', border: '#E5EAF2', ink: '#0B1B33', muted: '#6B7684', mintSoft: '#E5F5F0', amberSoft: '#FDF3E3', dangerSoft: '#FCEBEB', hover: '#F6F8FB' };
const DARK = { bg: '#0A1120', card: '#111A2B', border: '#1F2B42', ink: '#E7ECF4', muted: '#93A0B5', mintSoft: '#0E2C25', amberSoft: '#2E2310', dangerSoft: '#341A1E', hover: '#16223A' };

// Kantite ak santim yo pi piti: 25 400,00 HTG
function Money({ value, hidden, cur = 'HTG', lang, big = 'text-[30px]', curCls = 'text-base' }) {
  const dec = lang === 'en' ? '.' : ',';
  if (hidden) return <span className={`${big} font-bold tracking-tight`}>•••••• <span className={`${curCls} font-semibold opacity-70`}>{cur}</span></span>;
  return (
    <span className={`${big} font-bold tracking-tight tabular-nums`}>
      {fmt(value)}<span className="opacity-60" style={{ fontSize: '0.55em' }}>{dec}00</span> <span className={`${curCls} font-semibold opacity-70`}>{cur}</span>
    </span>
  );
}

// Blòk gri anime pandan chajman an.
function Skel({ w = '100%', h = 14, r = 8, className = '' }) {
  return <span className={`bp-skel block ${className}`} style={{ width: w, height: h, borderRadius: r }} />;
}

// Ti koub tandans (sparkline).
function Spark({ values, color }) {
  const W = 96, H = 30;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * W, H - 3 - (v / max) * (H - 6)]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const id = `sg${color.replace('#', '')}`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${d} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Etikèt jou pou gwoupe istorik la: Jodi a / Yè / Lendi 30 novanm
function dayLabel(d, t, lang) {
  const a = new Date(); a.setHours(0, 0, 0, 0);
  const b = new Date(d); b.setHours(0, 0, 0, 0);
  const diff = Math.round((a - b) / DAY);
  if (diff === 0) return t('today');
  if (diff === 1) return t('yesterday');
  const s = d.toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...(b.getFullYear() !== a.getFullYear() ? { year: 'numeric' } : {}) });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function groupByDay(rows, t, lang) {
  const out = [];
  for (const o of rows) {
    const label = dayLabel(o.date, t, lang);
    const last = out[out.length - 1];
    if (last && last.label === label) last.rows.push(o); else out.push({ label, rows: [o] });
  }
  return out;
}

// Chak kalite kont gen pwòp idantite vizyèl li (koulè prensipal + aksan + fon):
//  - Pèsonèl : ble syèl, klè — kat Basic
//  - Pwo     : ankr + lò — kat Standard
//  - Antrepriz: nwa premium + syan — kat Premium
export const THEMES = {
  // (3d: imaj 3D pou chak kalite kont — /public/3d, Fluent Emoji MIT)
  personal: { hero: 'money_bag', plan: 'shield', navy: '#143A73', navyDeep: '#0B1B33', sky: '#2FC4F0', skySoft: '#E9F0FA', bg: '#F2F4F8', label: ['Pèsonèl', 'Personnel', 'Personal'], card: 'ocean' },
  pro: { hero: 'shopping_bags', plan: 'crown', navy: '#22304A', navyDeep: '#131A29', sky: '#F2A93B', skySoft: '#FCF1DE', bg: '#F7F5F0', label: ['Pwo', 'Pro', 'Pro'], card: 'world' },
  company: { hero: 'office_building', plan: 'gem_stone', navy: '#101828', navyDeep: '#05080F', sky: '#2EC5E8', skySoft: '#E6F3F7', bg: '#F1F3F6', label: ['Antrepriz', 'Entreprise', 'Business'], card: 'shield' },
};

const METHOD_NAMES = { moncash: 'MonCash', natcash: 'NatCash', usdt: 'USDT', zelle: 'Zelle', biwo: null };
const DAY = 86400000;

const fmt = (n) => Math.round(n || 0).toLocaleString('fr-FR').replace(/ /g, ' ');
const htg = (n) => `${fmt(n)} HTG`;
const short = (n) => {
  const a = Math.abs(n);
  if (a >= 1e6) return `${(n / 1e6).toFixed(a >= 1e7 ? 0 : 1)}M`;
  if (a >= 1e3) return `${Math.round(n / 1e3)}k`;
  return String(Math.round(n));
};

function initials(name) {
  return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

function statusOf(s) {
  if (s === 'confirmed') return 'confirmed';
  if (s === 'rejected') return 'rejected';
  return 'pending';
}

// ---------------------------------------------------------------------------
// Ti eleman
// ---------------------------------------------------------------------------
function Card({ children, className = '', style }) {
  return (
    <div className={`rounded-3xl border ${className}`} style={{ background: K.card, borderColor: K.border, ...style }}>
      {children}
    </div>
  );
}

function Pct({ value }) {
  if (value === null || !Number.isFinite(value)) return null;
  const up = value >= 0;
  return (
    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold px-1.5 py-0.5 rounded-md"
      style={{ background: up ? K.mintSoft : K.dangerSoft, color: up ? K.mint : K.danger }}>
      {up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}{up ? '+' : ''}{value.toFixed(1)}%
    </span>
  );
}

function StatusPill({ status, t }) {
  const map = {
    confirmed: [K.mintSoft, K.mint, t('st_confirmed')],
    pending: [K.amberSoft, K.amber, t('st_pending')],
    rejected: [K.dangerSoft, K.danger, t('st_rejected')],
  };
  const [bg, fg, label] = map[status] || map.pending;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full whitespace-nowrap" style={{ background: bg, color: fg }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: fg }} />{label}
    </span>
  );
}

const METHOD_LOGOS = { moncash: '/logos/moncash-icon.png', natcash: '/logos/natcash-icon.png' };

function OpIcon({ kind, method }) {
  const incoming = kind === 'deposit' || kind === 'in';
  const logo = (kind === 'deposit' || kind === 'withdraw') && METHOD_LOGOS[method];
  if (logo) {
    const Arrow = incoming ? ArrowDownLeft : ArrowUpRight;
    return (
      <span className="relative w-9 h-9 shrink-0">
        <img src={logo} alt={method} className="w-9 h-9 rounded-xl object-cover border" style={{ borderColor: K.border }} />
        <span className="absolute -bottom-1 -left-1 w-4 h-4 rounded-full flex items-center justify-center border-2 border-white"
          style={{ background: incoming ? K.mint : K.navy, color: '#fff' }}>
          <Arrow size={9} strokeWidth={3} />
        </span>
      </span>
    );
  }
  const Icon = kind === 'in' || kind === 'out' ? (incoming ? ArrowDownLeft : Send) : incoming ? ArrowDownLeft : ArrowUpRight;
  return (
    <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
      style={{ background: incoming ? K.mintSoft : K.skySoft, color: incoming ? K.mint : K.navy }}>
      <Icon size={16} />
    </span>
  );
}

function BizStatusBadge({ status, t }) {
  const map = {
    draft: [K.amberSoft, K.amber, t('status_draft'), AlertCircle],
    submitted: [K.skySoft, K.navy, t('status_submitted'), Clock],
    needs_info: [K.amberSoft, K.amber, t('status_needs_info'), AlertCircle],
    approved: [K.mintSoft, K.mint, t('status_approved'), ShieldCheck],
    rejected: [K.dangerSoft, K.danger, t('status_rejected'), X],
  };
  const [bg, fg, label, Icon] = map[status] || map.draft;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: bg, color: fg }}>
      <Icon size={13} />{label}
    </span>
  );
}

function Modal({ onClose, children, width = 'max-w-md' }) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-6" style={{ background: 'rgba(11,27,51,.45)' }} onClick={onClose}>
      <div className={`w-full ${width} rounded-t-3xl sm:rounded-3xl p-6 max-h-[92vh] overflow-y-auto`} style={{ background: K.card }} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// Aparèy konekte: lis + retire yon aparèy (sèvè a fèmen lòt sesyon yo epi voye yon nouvo token pou isit la).
function DevicesModal({ ctx, onClose }) {
  const { t, token, apiFetch, flash, dateFmt, timeFmt, onToken } = ctx;
  const [list, setList] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [busy, setBusy] = useState(false);
  const deviceId = (() => { try { return localStorage.getItem('blicpay_device_id') || ''; } catch { return ''; } })();
  useEffect(() => {
    let off = false;
    apiFetch(`/auth/devices?deviceId=${encodeURIComponent(deviceId)}`, { token })
      .then((r) => { if (!off) setList(r.devices || []); })
      .catch((e) => { if (!off) { setList([]); flash?.(e.message); } });
    return () => { off = true; };
  }, []);
  const remove = async (id) => {
    setBusy(true);
    try {
      const r = await apiFetch(`/auth/devices/${id}/remove`, { method: 'POST', token, body: { deviceId } });
      if (r?.token) onToken?.(r.token);
      setList((l) => (l || []).filter((d) => d.id !== id));
      setConfirmId(null);
      flash?.(t('dev_removed'));
    } catch (e) { flash?.(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal onClose={onClose}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{t('dev_title')}</h3>
          <p className="text-sm mt-1" style={{ color: K.muted }}>{t('dev_sub')}</p>
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: K.hover }} aria-label="close"><X size={16} /></button>
      </div>
      <div className="mt-5 rounded-2xl border overflow-hidden" style={{ borderColor: K.border }}>
        {list == null ? (
          <div className="p-4 space-y-3">{[0, 1].map((i) => <div key={i} className="h-12 rounded-xl animate-pulse" style={{ background: K.hover }} />)}</div>
        ) : list.length === 0 ? (
          <p className="p-5 text-sm text-center" style={{ color: K.muted }}>{t('dev_empty')}</p>
        ) : list.map((d, i) => (
          <div key={d.id} className="p-4" style={{ borderTop: i ? `1px solid ${K.border}` : 'none' }}>
            <div className="flex items-center gap-3">
              <Tile icon={/web/i.test(d.label || '') ? LayoutGrid : Smartphone} tone={d.current ? 'mint' : 'brand'} size={40} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold truncate">{d.label || t('dev_unknown')}</p>
                  {d.current && <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background: K.isDark ? 'rgba(30,158,124,.18)' : '#E7F6EF', color: '#1E9E7C' }}>{t('dev_current')}</span>}
                </div>
                <p className="text-xs mt-0.5" style={{ color: K.muted }}>{t('dev_last')} · {dateFmt(new Date(d.lastUsedAt))} {timeFmt(new Date(d.lastUsedAt))}{d.biometric ? ` · ${t('dev_bio')}` : ''}</p>
              </div>
              {!d.current && confirmId !== d.id && (
                <button onClick={() => setConfirmId(d.id)} className="h-9 px-3 rounded-xl text-sm font-semibold" style={{ background: K.isDark ? 'rgba(239,68,68,.15)' : '#FDECEA', color: K.danger }}>{t('dev_remove')}</button>
              )}
            </div>
            {confirmId === d.id && (
              <div className="mt-3 rounded-xl p-3" style={{ background: K.isDark ? 'rgba(239,68,68,.10)' : '#FFF5F4' }}>
                <p className="text-xs leading-relaxed">{t('dev_confirm_body')}</p>
                <div className="mt-3 flex gap-2 justify-end">
                  <button onClick={() => setConfirmId(null)} className="h-9 px-3 rounded-xl text-sm font-semibold border" style={{ borderColor: K.border }}>{t('cancel')}</button>
                  <button disabled={busy} onClick={() => remove(d.id)} className="h-9 px-3 rounded-xl text-sm font-bold text-white disabled:opacity-60" style={{ background: K.danger }}>{t('dev_confirm')}</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs" style={{ color: K.muted }}><ShieldCheck size={15} />{t('dev_hint')}</div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Grafik
// ---------------------------------------------------------------------------
function CashFlowChart({ months, mode, t }) {
  const values = months.map((m) => (mode === 'in' ? m.in : mode === 'out' ? m.out : m.in - m.out));
  const max = Math.max(1, ...values.map(Math.abs));
  const lastWithData = values.reduce((acc, v, i) => (v !== 0 ? i : acc), values.length - 1);
  const [hover, setHover] = useState(null);
  const active = hover ?? lastWithData;
  const ticks = [1, 0.75, 0.5, 0.25, 0];
  return (
    <div className="relative pt-8">
      <div className="flex gap-3">
        <div className="hidden sm:flex flex-col justify-between text-[10px] h-52 pb-6 text-right w-9 shrink-0" style={{ color: K.muted }}>
          {ticks.map((f) => <span key={f}>{short(max * f)}</span>)}
        </div>
        <div className="flex-1 relative h-52">
          <div className="absolute inset-0 bottom-6 flex flex-col justify-between pointer-events-none">
            {ticks.map((f) => <div key={f} className="border-t border-dashed" style={{ borderColor: K.border }} />)}
          </div>
          <div className="absolute inset-0 flex items-end gap-1.5 sm:gap-2.5">
            {months.map((m, i) => {
              const v = values[i];
              const h = Math.max(3, (Math.abs(v) / max) * 100);
              const isActive = i === active;
              const neg = v < 0;
              return (
                <div key={m.key} className="flex-1 h-full flex flex-col items-center justify-end cursor-pointer"
                  onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <div className="w-full flex-1 flex items-end relative pb-0">
                    {isActive && (
                      <div className="absolute left-1/2 -translate-x-1/2 z-10 px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shadow-lg"
                        style={{ bottom: `calc(${h}% + 8px)`, background: K.navyDeep, color: '#fff' }}>
                        {neg ? '−' : ''}{htg(Math.abs(v))}
                      </div>
                    )}
                    <div className="w-full rounded-t-lg sm:rounded-t-xl transition-all"
                      style={{
                        height: `${h}%`,
                        background: isActive
                          ? (neg ? K.danger : `linear-gradient(180deg, ${K.sky}, ${K.navy})`)
                          : neg ? (K.isDark ? '#4A2228' : '#F6D5D5') : (K.isDark ? '#22324F' : '#DCEAF7'),
                      }} />
                  </div>
                  <span className="h-6 pt-1.5 text-[10px] sm:text-[11px] font-medium" style={{ color: isActive ? K.ink : K.muted }}>{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function GroupedBars({ months, t }) {
  const max = Math.max(1, ...months.flatMap((m) => [m.in, m.out]));
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3 h-48">
        {months.map((m) => (
          <div key={m.key} className="flex-1 h-full flex flex-col justify-end items-center" title={`${m.label} — ${t('tab_in')}: ${htg(m.in)} • ${t('tab_out')}: ${htg(m.out)}`}>
            <div className="w-full flex items-end justify-center gap-0.5 flex-1">
              <div className="w-1/2 max-w-[14px] rounded-t-md" style={{ height: `${Math.max(2, (m.in / max) * 100)}%`, background: K.navy }} />
              <div className="w-1/2 max-w-[14px] rounded-t-md" style={{ height: `${Math.max(2, (m.out / max) * 100)}%`, background: K.sky }} />
            </div>
            <span className="text-[10px] pt-1.5" style={{ color: K.muted }}>{m.label}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-4 mt-3 text-xs" style={{ color: K.muted }}>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: K.navy }} />{t('tab_in')}</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: K.sky }} />{t('tab_out')}</span>
      </div>
    </div>
  );
}

function BarList({ rows, color, t }) {
  if (!rows.length) return <p className="text-sm py-6 text-center" style={{ color: K.muted }}>{t('an_empty')}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium truncate pr-3">{r.label}</span>
            <span className="font-semibold tabular-nums">{htg(r.value)}</span>
          </div>
          <div className="h-2 rounded-full" style={{ background: K.bg }}>
            <div className="h-2 rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Kat (menm 3 desen ak app mobil la)
// ---------------------------------------------------------------------------
// Menm kat ak app la: nimewo kache (4 dènye chif), dat ekspirasyon, CVV sou demann.
const CARD_SAMPLE = { ocean: '4821', world: '7390', shield: '1056' };
function BizCard({ variant = 'shield', name, small = false, reveal = false }) {
  const img = { ocean: '/cards/card-ocean.jpg', world: '/cards/card-world.jpg', shield: '/cards/card-shield.jpg' }[variant];
  const last4 = CARD_SAMPLE[variant] || '0000';
  const number = reveal ? `4921 7731 5094 ${last4}` : `•••• •••• •••• ${last4}`;
  return (
    <div className="relative w-full overflow-hidden rounded-2xl" style={{ aspectRatio: '1.586', backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center', boxShadow: '0 18px 36px -18px rgba(7,19,39,.55)' }}>
      <div className={`absolute inset-x-0 bottom-0 ${small ? 'p-3' : 'p-4'}`} style={{ color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,.45)' }}>
        <p className={`${small ? 'text-xs' : 'text-[15px]'} font-mono tracking-[0.16em]`}>{number}</p>
        <div className="flex items-end gap-4 mt-1.5 pr-[28%]">
          <p className={`${small ? 'text-[11px]' : 'text-xs'} font-semibold uppercase tracking-wide truncate`}>{name}</p>
          {!small && <p className="text-[11px] font-semibold tabular-nums whitespace-nowrap"><span className="opacity-60 mr-1">EXP</span>09/29</p>}
          {!small && reveal && <p className="text-[11px] font-semibold tabular-nums whitespace-nowrap"><span className="opacity-60 mr-1">CVV</span>804</p>}
        </div>
      </div>
    </div>
  );
}

// Konfime PIN anvan montre detay kat la (sèvè a verifye PIN lan).
function PinGate({ ctx, onOk, onClose }) {
  const { t, apiFetch, token } = ctx;
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (v) => {
    setBusy(true); setErr('');
    try { await apiFetch('/pin/verify', { method: 'POST', body: { pin: v }, token }); onOk(); }
    catch (e) { setErr(e.message); setPin(''); }
    finally { setBusy(false); }
  };
  return (
    <Modal onClose={onClose} width="max-w-sm">
      <div className="text-center">
        <span className="mx-auto w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: K.skySoft, color: K.navy }}><ShieldCheck size={22} /></span>
        <p className="text-lg font-bold mt-3">{t('gate_title')}</p>
        <p className="text-sm mt-1" style={{ color: K.muted }}>{t('gate_sub')}</p>
        <input autoFocus value={pin} disabled={busy} inputMode="numeric" type="password" maxLength={4} placeholder="••••"
          onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setPin(v); if (v.length === 4) submit(v); }}
          className="mt-5 w-40 h-14 rounded-2xl border text-center text-2xl font-bold tracking-[0.5em] outline-none" style={{ borderColor: err ? K.danger : K.border, background: K.bg, color: K.ink }} />
        {err && <p className="text-xs font-medium mt-3" style={{ color: K.danger }}>{err}</p>}
        <button onClick={onClose} className="mt-5 block mx-auto text-sm font-semibold" style={{ color: K.muted }}>{t('cancel')}</button>
      </div>
    </Modal>
  );
}

// Resi detaye yon operasyon (ka enprime oswa anrejistre an PDF).
function ReceiptModal({ ctx, op, onClose }) {
  const { t, describe, dateFmt, timeFmt, user, lang } = ctx;
  const d = describe(op);
  const plus = op.kind === 'deposit' || op.kind === 'in';
  const ref = `BP-${String(op.id).slice(-8).toUpperCase()}`;
  const rows = [
    [t('r_type'), d.title], [t('col_party'), d.sub || '—'], [t('col_date'), `${dateFmt(op.date)} · ${timeFmt(op.date)}`],
    [t('col_status'), t(`st_${op.status}`)], [t('r_ref'), ref], [t('r_account'), `${user?.fullName || ''} · ${user?.clientId || ''}`],
  ];
  const print = () => {
    const w = window.open('', '_blank', 'width=520,height=720');
    if (!w) return;
    const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(t('r_title'))} ${esc(ref)}</title><style>body{font-family:Inter,Arial,sans-serif;color:#0B1B33;margin:40px}h1{font-size:18px;margin:16px 0 2px}.amt{font-size:32px;font-weight:700;margin:18px 0}.row{display:flex;justify-content:space-between;padding:10px 0;border-top:1px solid #E5EAF2;font-size:13px}.row span:first-child{color:#6B7684}.foot{margin-top:28px;font-size:11px;color:#6B7684}</style></head><body><img src="${location.origin}/brand/logo-full.png" style="height:40px"><h1>${esc(t('r_title'))}</h1><div style="color:#6B7684;font-size:12px">${esc(ref)}</div><div class="amt">${plus ? '+' : '−'}${esc(htg(op.amount))}</div>${rows.map(([k, v]) => `<div class="row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}<div class="foot">${esc(t('r_foot'))}</div></body></html>`);
    w.document.close();
    // Pa gen script anndan fenèt la (CSP a entèdi script inline) — nou lanse enpresyon an depi isit la.
    const go = () => { try { w.focus(); w.print(); } catch { /* fenèt fèmen */ } };
    const img = w.document.querySelector('img');
    if (img && !img.complete) { img.onload = go; img.onerror = go; } else setTimeout(go, 150);
  };
  return (
    <Modal onClose={onClose}>
      <div className="flex items-start justify-between">
        <OpIcon kind={op.kind} method={op.method} />
        <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: K.bg }} aria-label="close"><X size={16} /></button>
      </div>
      <p className="text-sm font-semibold mt-4" style={{ color: K.muted }}>{d.title}</p>
      <p className="text-[32px] font-bold tabular-nums tracking-tight" style={{ color: plus ? K.mint : K.ink }}>{plus ? '+' : '−'}{htg(op.amount)}</p>
      <div className="mt-1"><StatusPill status={op.status} t={t} /></div>
      <div className="mt-5 rounded-2xl border" style={{ borderColor: K.border }}>
        {rows.map(([k, v], i) => (
          <div key={k} className={`flex justify-between gap-4 px-4 py-3 text-sm ${i ? 'border-t' : ''}`} style={{ borderColor: K.border }}>
            <span style={{ color: K.muted }}>{k}</span><span className="font-semibold text-right">{v}</span>
          </div>
        ))}
      </div>
      <button onClick={print} className="mt-5 w-full h-12 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white" style={{ background: K.navy }}>
        <Printer size={16} />{t('r_print')}
      </button>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Konpozan prensipal
// ---------------------------------------------------------------------------

// Ikòn: kare ak koulè dous (fon klè + ikòn koulè) — stil sobre, pwofesyonèl.
const TILE_TONES = {
  mint: ['#E7F6EF', '#12976B'], rose: ['#FDECEF', '#D6304C'], amber: ['#FEF4E2', '#C77A12'],
  violet: ['#F1ECFE', '#6D28D9'], slate: ['#EEF1F5', '#475569'],
};
const TILE_TONES_DARK = {
  mint: ['rgba(18,151,107,.16)', '#34D399'], rose: ['rgba(214,48,76,.16)', '#FB7185'], amber: ['rgba(232,144,28,.16)', '#FFC85A'],
  violet: ['rgba(109,40,217,.18)', '#A78BFA'], slate: ['rgba(148,163,184,.14)', '#CBD5E1'],
};
function Tile({ icon: Icon, tone = 'brand', size = 36 }) {
  const tones = K.isDark ? TILE_TONES_DARK : TILE_TONES;
  const [bg, fg] = tone === 'brand' ? [K.skySoft, K.navy] : tones[tone] || tones.slate;
  // Marque: kontou ble nwit + aksan syan (de koulè). Lòt yo: menm koulè, aksan dous.
  const acc = tone === 'brand' ? K.sky : fg;
  return (
    <span className="inline-flex items-center justify-center shrink-0 relative"
      style={{
        width: size, height: size, borderRadius: Math.round(size * 0.34), color: fg,
        background: `linear-gradient(150deg, ${bg} 0%, ${bg} 55%, ${K.isDark ? 'rgba(255,255,255,.04)' : '#fff'} 140%)`,
        boxShadow: `inset 0 0 0 1px ${K.isDark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.9)'}, 0 1px 2px rgba(11,27,51,.06)`,
        '--bp-acc': acc, '--bp-acc-o': tone === 'brand' ? 0.55 : 0.28,
      }}>
      <Icon size={Math.round(size * 0.56)} strokeWidth={1.8} />
    </span>
  );
}

// Dekorasyon kat fonse yo: senbòl BLICPay an filigràn + sèk fen (ranplase imaj 3D yo).
function BrandDeco({ size = 170, style }) {
  return (
    <div aria-hidden="true" className="absolute pointer-events-none select-none" style={{ width: size, height: size, ...style }}>
      <div className="absolute inset-0 rounded-full" style={{ border: '1px solid rgba(255,255,255,.10)' }} />
      <div className="absolute rounded-full" style={{ inset: size * 0.16, border: '1px solid rgba(255,255,255,.14)' }} />
      <div className="absolute rounded-full flex items-center justify-center" style={{ inset: size * 0.32, background: 'rgba(255,255,255,.08)' }}>
        <img src="/brand/logo-symbol.png" alt="" draggable="false" style={{ width: '62%', height: '62%', objectFit: 'contain', opacity: 0.9 }} />
      </div>
    </div>
  );
}


function DashboardPage({ ctx }) {
  const { personal, usd, theme } = ctx;
  const { t, lang, user, token, apiFetch, flash, balance, ops, months, stats, recentPeople, types, biz, profile, bizStatus, approved, bizName, loading, load, search, setSearch, setPage, setShowReceive, describe, dateFmt, timeFmt, hello, firstName, isIn, isOut, pageHeader, onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout } = ctx;
  const [mode, setMode] = useState('in');
  const recent = ops.slice(0, 6);
  const { hidden, setHidden, setReceipt } = ctx;
  const skel = loading && ops.length === 0;
  const today0 = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const today = today0.charAt(0).toUpperCase() + today0.slice(1);
  const spark = (k) => months.slice(-6).map((m) => m[k]);
  return (
    <>
      {pageHeader(
        <>{hello}, {firstName}</>,
        <>{today} · {t('subtitle')}</>,
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: K.muted }} />
            <input id="bp-search" value={search} onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') setPage('activity'); }}
              placeholder={t('search')} className="w-full h-11 pl-10 pr-10 rounded-full border text-sm outline-none focus:ring-2"
              style={{ borderColor: K.border, background: K.card, color: K.ink }} />
            <kbd className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md border text-[11px] font-semibold items-center justify-center" style={{ borderColor: K.border, color: K.muted }}>/</kbd>
          </div>
          <button onClick={load} className="w-11 h-11 rounded-full border flex items-center justify-center shrink-0" style={{ borderColor: K.border, background: K.card }} aria-label="refresh">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>,
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Kolòn goch */}
        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Pòtfèy */}
            <div className="md:col-span-5 rounded-3xl p-5 text-white relative overflow-hidden" style={{ background: `linear-gradient(145deg, ${K.navy} 0%, ${K.navyDeep} 100%)`, boxShadow: `0 20px 40px -24px ${K.navyDeep}`, '--bp-acc': '#5FD3F5', '--bp-acc-o': 0.45 }}>
              <div className="absolute -right-16 -top-20 w-56 h-56 rounded-full" style={{ background: `radial-gradient(circle, ${K.sky}33 0%, transparent 70%)` }} />
              <BrandDeco size={150} style={{ right: -28, top: 26 }} />
              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold">{t('wallet')}</p>
                  <p className="text-[11px] opacity-70">{t('wallet_sub')}</p>
                </div>
                <button onClick={() => setHidden(!hidden)} className="w-9 h-9 rounded-full flex items-center justify-center transition hover:bg-white/20" style={{ background: 'rgba(255,255,255,.1)' }} title={hidden ? t('show_balance') : t('hide_balance')} aria-label={hidden ? t('show_balance') : t('hide_balance')}>
                  {hidden ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
              <p className="relative mt-5">{skel ? <Skel w={180} h={34} r={10} className="bp-skel-dark" /> : <Money value={balance} hidden={hidden} lang={lang} />}</p>
              {usd(balance) && !skel && <p className="relative mt-1"><span className="inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold tabular-nums" style={{ background: 'rgba(255,255,255,.12)' }}>≈ {hidden ? '•••' : usd(balance)} $ US</span></p>}
              <div className="relative mt-2 flex items-center gap-2 text-xs">
                <BizStatusBadge status={bizStatus} t={t} />
              </div>
              <button onClick={onDeposit} className="relative mt-5 w-full h-11 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition hover:opacity-95" style={{ background: '#fff', color: K.navyDeep }}>
                <Plus size={17} />{t('add_funds')}
              </button>
              <div className={`relative grid ${ctx.onServices ? 'grid-cols-4' : 'grid-cols-3'} gap-2 mt-3`}>
                {[[ArrowDownLeft, t('deposit'), onDeposit], [ArrowUpRight, t('withdraw'), onWithdraw], [Send, t('transfer'), onTransfer], ...(ctx.onServices ? [[Smartphone, { ht: 'Sèvis', fr: 'Services', en: 'Services' }[lang] || 'Services', ctx.onServices]] : [])].map(([Icon, label, fn]) => (
                  <button key={label} onClick={fn} className="rounded-2xl py-2.5 flex flex-col items-center gap-1 text-[11px] font-semibold transition hover:bg-white/20" style={{ background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.12)' }}>
                    <Icon size={20} />{label}
                  </button>
                ))}
              </div>
            </div>

            {/* Estatistik */}
            <div className="md:col-span-7 grid grid-cols-2 gap-4">
              {[
                // Ikòn nan stil sit la: kare an gradyan + ikòn blan (koulè tèm kont lan pou balans lan).
                { label: t('balance'), value: balance, icon: Wallet, tone: 'brand', pct: undefined, foot: user?.clientId, mask: true },
                { label: t('money_in'), value: stats.inCur, icon: ArrowDownLeft, tone: 'mint', pct: stats.inPct, spark: spark('in'), color: '#12976B' },
                { label: t('money_out'), value: stats.outCur, icon: ArrowUpRight, tone: 'rose', pct: stats.outPct, spark: spark('out'), color: '#D6304C' },
                { label: t('pending'), value: stats.pendingAmount, icon: Clock, tone: 'amber', foot: t('pending_sub', { n: stats.pendingCount }) },
              ].map((s) => (
                <Card key={s.label} className="p-4 flex flex-col">
                  <div className="flex items-center justify-between">
                    <Tile icon={s.icon} tone={s.tone} size={42} />
                    {s.spark && !skel && <Spark values={s.spark} color={s.color} />}
                  </div>
                  <p className="text-xs font-medium mt-3" style={{ color: K.muted }}>{s.label}</p>
                  <p className="mt-0.5 truncate">{skel ? <Skel w="70%" h={24} /> : <Money value={s.value} hidden={hidden && s.mask} lang={lang} big="text-lg sm:text-xl" curCls="text-xs" />}</p>
                  <div className="mt-auto pt-2 flex items-center gap-1.5 text-[11px]" style={{ color: K.muted }}>
                    {s.pct !== undefined ? (<>{s.pct === null ? <span>—</span> : <Pct value={s.pct} />}<span className="truncate">{t('vs_prev')}</span></>) : <span className="truncate">{s.foot}</span>}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Flux lajan */}
          <Card className="p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold">{t('cash_flow')}</h2>
                <p className="text-xs" style={{ color: K.muted }}>{t('period_12m')}</p>
              </div>
              <div className="flex p-1 rounded-full self-start" style={{ background: K.bg }}>
                {[['in', t('tab_in')], ['out', t('tab_out')], ['net', t('tab_net')]].map(([id, label]) => (
                  <button key={id} onClick={() => setMode(id)} className="px-4 py-1.5 rounded-full text-xs font-semibold"
                    style={mode === id ? { background: K.card, color: K.ink, boxShadow: '0 1px 3px rgba(0,0,0,.08)' } : { color: K.muted }}>{label}</button>
                ))}
              </div>
            </div>
            {skel ? (
              <div className="flex items-end gap-2 h-[230px] pt-6">{[30, 45, 25, 60, 40, 55, 35, 70, 50, 65, 45, 80].map((h, i) => <Skel key={i} w="100%" h={`${h}%`} r={8} />)}</div>
            ) : <CashFlowChart months={months} mode={mode} t={t} />}
          </Card>

          {/* Dènye aktivite */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold">{t('nav_activity')}</h2>
              <button onClick={() => setPage('activity')} className="text-sm font-semibold flex items-center gap-0.5" style={{ color: K.navy }}>
                {t('f_all')} <ChevronRight size={16} />
              </button>
            </div>
            {skel ? (
              <div className="space-y-4 py-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3"><Skel w={36} h={36} r={12} /><div className="flex-1 space-y-2"><Skel w="40%" h={12} /><Skel w="25%" h={10} /></div><Skel w={90} h={14} /></div>
                ))}
              </div>
            ) : recent.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: K.muted }}>{t('no_results')}</p>
            ) : (
              groupByDay(recent, t, lang).map((g) => (
                <div key={g.label}>
                  <p className="text-[11px] font-bold uppercase tracking-wider pt-3 pb-1" style={{ color: K.muted }}>{g.label}</p>
                  {g.rows.map((o) => {
                    const d = describe(o);
                    const plus = o.kind === 'deposit' || o.kind === 'in';
                    return (
                      <button key={o.kind + o.id} onClick={() => setReceipt(o)} className="w-full text-left flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-xl transition bp-row">
                        <OpIcon kind={o.kind} method={o.method} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{d.title}</p>
                          <p className="text-xs truncate" style={{ color: K.muted }}>{d.sub} • {timeFmt(o.date)}</p>
                        </div>
                        <div className="hidden sm:block"><StatusPill status={o.status} t={t} /></div>
                        <p className="text-sm font-bold tabular-nums text-right w-32" style={{ color: plus ? K.mint : K.ink }}>{plus ? '+' : '−'}{htg(o.amount)}</p>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </Card>
        </div>

        {/* Kolòn dwat */}
        <div className="lg:col-span-4 space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">{t('quick_send')}</h2>
                <p className="text-xs" style={{ color: K.muted }}>{t('quick_send_sub')}</p>
              </div>
              <button onClick={onTransfer} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: K.skySoft, color: K.navy }}><Plus size={17} /></button>
            </div>
            <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
              {skel ? (
                [0, 1, 2].map((i) => <div key={i} className="flex flex-col items-center gap-1.5 w-16"><Skel w={48} h={48} r={24} /><Skel w={36} h={8} /></div>)
              ) : recentPeople.length === 0 ? (
                <div className="flex items-center gap-3 py-1"><Tile icon={Send} size={42} /><p className="text-xs" style={{ color: K.muted }}>{t('quick_send_empty')}</p></div>
              ) : recentPeople.map((p) => (
                <button key={p.party} onClick={onTransfer} className="flex flex-col items-center gap-1.5 w-16 shrink-0">
                  <span className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: p.partyBiz ? K.navy : K.skySoft, color: p.partyBiz ? '#fff' : K.navy }}>{initials(p.party)}</span>
                  <span className="text-[11px] font-medium truncate w-full text-center">{p.party.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </Card>

          <button onClick={onTransfer} className="w-full text-left rounded-3xl p-5 relative overflow-hidden text-white transition hover:-translate-y-0.5" style={{ background: `linear-gradient(135deg, ${K.navy} 0%, ${K.navyDeep} 100%)` }}>
            <div className="absolute -left-10 -bottom-14 w-40 h-40 rounded-full" style={{ background: `radial-gradient(circle, ${K.sky}2E 0%, transparent 70%)` }} />
            <div aria-hidden="true" className="absolute right-5 top-1/2 -translate-y-1/2 w-[72px] h-[72px] rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)' }}>
              <span className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: '#fff', color: K.navyDeep, boxShadow: `0 10px 24px -10px ${K.sky}` }}><Send size={21} strokeWidth={2.2} /></span>
            </div>
            <p className="relative text-base font-bold pr-24">{t('promo_send_title')}</p>
            <p className="relative text-xs mt-1 opacity-80 pr-24">{t('promo_send_body')}</p>
            <span className="relative inline-flex items-center gap-1 mt-3 h-8 px-3 rounded-full text-xs font-bold" style={{ background: '#fff', color: K.navyDeep }}>{t('transfer')}<ChevronRight size={14} /></span>
          </button>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold">{t('nav_card')}</h2>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ background: K.skySoft, color: K.navy }}>{t('card_soon')}</span>
            </div>
            <BizCard variant={ctx.theme.card} name={bizName} reveal={ctx.cardReveal} />
            <button onClick={ctx.toggleCard} className="mt-3 w-full h-9 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border" style={{ borderColor: K.border, color: K.navy }}>
              {ctx.cardReveal ? <EyeOff size={14} /> : <Eye size={14} />}{ctx.cardReveal ? t('card_hide') : t('card_show')}
            </button>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button onClick={onDeposit} className="h-10 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 text-white" style={{ background: K.navy }}><Plus size={15} />{t('deposit')}</button>
              <button onClick={onTransfer} className="h-10 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 border" style={{ borderColor: K.border }}><Send size={15} />{t('transfer')}</button>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-bold mb-3">{t('quick_action')}</h2>
            <div className="grid grid-cols-3 gap-2">
              {[[QrCode, t('receive'), () => setShowReceive(true), 'brand'], [ArrowUpRight, t('withdraw'), onWithdraw, 'rose'], [MoreHorizontal, t('more'), () => setPage('account'), 'slate']].map(([Icon, label, fn, tone]) => (
                <button key={label} onClick={fn} className="rounded-2xl py-3.5 flex flex-col items-center gap-1.5 text-xs font-semibold border hover:shadow-sm transition" style={{ borderColor: K.border }}>
                  <Tile icon={Icon} tone={tone} size={38} />{label}
                </button>
              ))}
            </div>
          </Card>

          <div className="rounded-3xl p-5 relative overflow-hidden" style={{ background: bizStatus === 'approved' ? K.mintSoft : K.skySoft }}>
            <div aria-hidden="true" className="absolute -right-6 -top-6 w-28 h-28 rounded-full flex items-center justify-center" style={{ background: K.isDark ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.55)' }}>
              {bizStatus === 'approved' ? <ShieldCheck size={40} color={K.mint} strokeWidth={1.6} /> : <Lock size={38} color={K.navy} strokeWidth={1.6} />}
            </div>
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center text-white" style={{ background: (personal ? bizStatus === 'approved' : approved) ? K.mint : K.navy }}>{(personal ? bizStatus === 'approved' : approved) ? <ShieldCheck size={17} /> : personal ? <User size={17} /> : <Building2 size={17} />}</span>
              <div>
                <p className="text-sm font-bold">{t('plan_title')}</p>
                <BizStatusBadge status={bizStatus} t={t} />
              </div>
            </div>
            {(() => {
              const steps = personal
                ? [[t('ps_account'), true], [t('ps_email'), !!user?.email], [t('ps_id_sent'), bizStatus !== 'draft'], [t('ps_id_ok'), bizStatus === 'approved']]
                : [[t('ps_info'), bizStatus !== 'draft'], [t('ps_docs'), bizStatus !== 'draft'], [t('ps_review'), bizStatus === 'approved' || bizStatus === 'submitted'], [t('ps_ok'), bizStatus === 'approved']];
              const done = steps.filter((x) => x[1]).length;
              const pct = Math.round((done / steps.length) * 100);
              return (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold"><span>{t('ps_progress', { p: pct })}</span><span style={{ color: K.muted }}>{done}/{steps.length}</span></div>
                  <div className="h-2 rounded-full mt-1.5 overflow-hidden" style={{ background: K.isDark ? 'rgba(255,255,255,.08)' : 'rgba(11,27,51,.08)' }}><div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: pct === 100 ? K.mint : K.navy }} /></div>
                  <ul className="mt-3 space-y-1.5">
                    {steps.map(([label, ok]) => (
                      <li key={label} className="flex items-center gap-2 text-xs" style={{ color: ok ? K.ink : K.muted }}>
                        {ok ? <CheckCircle2 size={15} color={K.mint} /> : <Circle size={15} />}{label}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}
            <p className="text-sm mt-3 pr-16" style={{ color: K.ink }}>
              {personal
                ? (bizStatus === 'approved' ? t('plan_active', { d: fmt(types?.caps?.personal?.daily ?? 80000), m: fmt(types?.caps?.personal?.monthly ?? 500000) }) : bizStatus === 'submitted' ? t('plan_review') : t('plan_todo'))
                : approved
                ? t('plan_active', { d: fmt(types?.caps?.[profile?.legalForm === 'pro' ? 'pro' : 'business']?.daily ?? 500000), m: fmt(types?.caps?.[profile?.legalForm === 'pro' ? 'pro' : 'business']?.monthly ?? 5000000) })
                : bizStatus === 'submitted' ? t('plan_review') : t('plan_todo')}
            </p>
            <button onClick={() => (personal && bizStatus === 'draft' ? onKyc?.() : setPage('account'))} className="mt-4 h-10 px-4 rounded-xl text-sm font-bold flex items-center gap-1.5 text-white" style={{ background: bizStatus === 'approved' ? K.mint : K.navy }}>
              {bizStatus === 'approved' || bizStatus === 'submitted' ? t('plan_cta_view') : t('plan_cta_todo')}<ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function AnalyticsPage({ ctx }) {
  const { t, lang, user, token, apiFetch, flash, balance, ops, months, stats, recentPeople, types, biz, profile, bizStatus, approved, bizName, loading, load, search, setSearch, setPage, setShowReceive, describe, dateFmt, timeFmt, hello, firstName, isIn, isOut, pageHeader, onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout } = ctx;
  const totalIn = months.reduce((s, m) => s + m.in, 0);
  const totalOut = months.reduce((s, m) => s + m.out, 0);
  const confirmed = ops.filter((o) => o.status === 'confirmed');
  const avg = confirmed.length ? confirmed.reduce((s, o) => s + o.amount, 0) / confirmed.length : 0;
  const byMethod = {};
  for (const o of ops) {
    if (!isIn(o)) continue;
    const k = o.kind === 'in' ? t('transfers_in') : o.method === 'biwo' ? t('m_biwo') : METHOD_NAMES[o.method] || o.method;
    byMethod[k] = (byMethod[k] || 0) + o.amount;
  }
  const group = (kind) => {
    const g = {};
    for (const o of ops) if (o.kind === kind && o.party) g[o.party] = (g[o.party] || 0) + o.amount;
    return Object.entries(g).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 5);
  };
  const kpis = [
    { label: t('an_total_in'), value: totalIn, icon: ArrowDownLeft, tone: K.mint, soft: K.mintSoft },
    { label: t('an_total_out'), value: totalOut, icon: ArrowUpRight, tone: K.navy, soft: K.skySoft },
    { label: t('an_net'), value: totalIn - totalOut, icon: Activity, tone: totalIn - totalOut >= 0 ? K.mint : K.danger, soft: totalIn - totalOut >= 0 ? K.mintSoft : K.dangerSoft },
    { label: t('an_avg'), value: avg, icon: BarChart3, tone: K.amber, soft: K.amberSoft, foot: t('an_count', { n: confirmed.length }) },
  ];
  return (
    <>
      {pageHeader(t('an_title'), t('an_sub'))}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: k.soft, color: k.tone }}><k.icon size={17} /></span>
            <p className="text-xs font-medium mt-3" style={{ color: K.muted }}>{k.label}</p>
            <p className="text-lg sm:text-xl font-bold tabular-nums truncate" style={{ color: k.label === t('an_net') ? k.tone : K.ink }}>{k.value < 0 ? '−' : ''}{htg(Math.abs(k.value))}</p>
            <p className="text-[11px] mt-1" style={{ color: K.muted }}>{k.foot || t('period_12m')}</p>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-lg font-bold mb-5">{t('an_in_vs_out')}</h2>
          <GroupedBars months={months} t={t} />
        </Card>
        <Card className="p-5">
          <h2 className="text-lg font-bold mb-5">{t('an_by_method')}</h2>
          <BarList rows={Object.entries(byMethod).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)} color={K.navy} t={t} />
        </Card>
        <Card className="p-5">
          <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><Users size={18} />{t('an_top_payers')}</h2>
          <BarList rows={group('in')} color={K.mint} t={t} />
        </Card>
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-lg font-bold mb-5 flex items-center gap-2"><Send size={18} />{t('an_top_payees')}</h2>
          <BarList rows={group('out')} color={K.sky} t={t} />
        </Card>
      </div>
    </>
  );
}

function ActivityPage({ ctx }) {
  const { t, lang, user, token, apiFetch, flash, balance, ops, months, stats, recentPeople, types, biz, profile, bizStatus, approved, bizName, loading, load, search, setSearch, setPage, setShowReceive, describe, dateFmt, timeFmt, hello, firstName, isIn, isOut, pageHeader, onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout } = ctx;
  const [filter, setFilter] = useState('all');
  const [period, setPeriod] = useState(365);
  const [q, setQ] = useState(search);
  const since = Date.now() - period * DAY;
  const rows = ops.filter((o) => {
    if (o.date < since) return false;
    if (filter === 'in' && !(o.kind === 'deposit' || o.kind === 'in')) return false;
    if (filter === 'out' && !(o.kind === 'withdraw' || o.kind === 'out')) return false;
    if (filter === 'deposit' && o.kind !== 'deposit') return false;
    if (filter === 'withdraw' && o.kind !== 'withdraw') return false;
    if (filter === 'transfer' && !(o.kind === 'in' || o.kind === 'out')) return false;
    if (filter === 'pending' && o.status !== 'pending') return false;
    if (q.trim()) {
      const d = describe(o);
      const hay = `${d.title} ${d.sub || ''} ${o.amount} ${o.id}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  function exportCsv() {
    const head = [t('col_date'), t('col_desc'), t('col_party'), t('col_status'), t('col_amount')];
    const lines = rows.map((o) => {
      const d = describe(o);
      const sign = o.kind === 'deposit' || o.kind === 'in' ? '' : '-';
      return [o.date.toISOString(), d.title, d.sub || '', t(`st_${o.status}`), `${sign}${o.amount}`];
    });
    const csv = [head, ...lines].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `blicpay-${user?.clientId || 'export'}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const chips = [['all', t('f_all')], ['in', t('f_in')], ['out', t('f_out')], ['deposit', t('f_deposit')], ['withdraw', t('f_withdraw')], ['transfer', t('f_transfer')], ['pending', t('f_pending')]];
  return (
    <>
      {pageHeader(t('act_title'), t('act_sub'),
        <button onClick={exportCsv} className="h-11 px-4 rounded-full text-sm font-semibold flex items-center gap-2 text-white self-start" style={{ background: K.navy }}>
          <Download size={16} />{t('export_csv')}
        </button>)}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between mb-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {chips.map(([id, label]) => (
              <button key={id} onClick={() => setFilter(id)} className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border"
                style={filter === id ? { background: K.navy, color: '#fff', borderColor: K.navy } : { borderColor: K.border, color: K.muted }}>{label}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1 lg:w-60">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: K.muted }} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} className="w-full h-10 pl-9 pr-3 rounded-xl border text-sm outline-none" style={{ borderColor: K.border, background: K.card, color: K.ink }} />
            </div>
            <select value={period} onChange={(e) => setPeriod(Number(e.target.value))} className="h-10 px-3 rounded-xl border text-sm font-medium" style={{ borderColor: K.border, background: K.card, color: K.ink }}>
              <option value={30}>{t('p_30')}</option>
              <option value={90}>{t('p_90')}</option>
              <option value={365}>{t('p_365')}</option>
            </select>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="text-sm py-12 text-center" style={{ color: K.muted }}>{t('no_results')}</p>
        ) : (
          <>
            {/* Tablo (gwo ekran) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs" style={{ color: K.muted }}>
                    <th className="font-semibold py-2.5 px-2">{t('col_desc')}</th>
                    <th className="font-semibold py-2.5 px-2">{t('col_party')}</th>
                    <th className="font-semibold py-2.5 px-2">{t('col_time')}</th>
                    <th className="font-semibold py-2.5 px-2">{t('col_status')}</th>
                    <th className="font-semibold py-2.5 px-2 text-right">{t('col_amount')}</th>
                  </tr>
                </thead>
                <tbody>
                  {groupByDay(rows, t, lang).map((g) => (<React.Fragment key={g.label}>
                  <tr><td colSpan={5} className="pt-5 pb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: K.muted }}>{g.label}</td></tr>
                  {g.rows.map((o) => {
                    const d = describe(o);
                    const plus = o.kind === 'deposit' || o.kind === 'in';
                    return (
                      <tr key={o.kind + o.id} onClick={() => ctx.setReceipt(o)} className="border-t cursor-pointer bp-row" style={{ borderColor: K.border }}>
                        <td className="py-3 px-2"><div className="flex items-center gap-3"><OpIcon kind={o.kind} method={o.method} /><span className="font-semibold">{d.title}</span></div></td>
                        <td className="py-3 px-2" style={{ color: K.muted }}>{d.sub}</td>
                        <td className="py-3 px-2 whitespace-nowrap" style={{ color: K.muted }}>{timeFmt(o.date)}</td>
                        <td className="py-3 px-2"><StatusPill status={o.status} t={t} /></td>
                        <td className="py-3 px-2 text-right font-bold tabular-nums whitespace-nowrap" style={{ color: plus ? K.mint : K.ink }}>{plus ? '+' : '−'}{htg(o.amount)}</td>
                      </tr>
                    );
                  })}
                  </React.Fragment>))}
                </tbody>
              </table>
            </div>
            {/* Lis (telefòn) */}
            <div className="md:hidden">
              {groupByDay(rows, t, lang).map((g) => (<div key={g.label}>
              <p className="text-[11px] font-bold uppercase tracking-wider pt-4 pb-1" style={{ color: K.muted }}>{g.label}</p>
              {g.rows.map((o) => {
                const d = describe(o);
                const plus = o.kind === 'deposit' || o.kind === 'in';
                return (
                  <div key={o.kind + o.id} onClick={() => ctx.setReceipt(o)} className="flex items-center gap-3 py-3 cursor-pointer">
                    <OpIcon kind={o.kind} method={o.method} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{d.title}</p>
                      <p className="text-xs truncate" style={{ color: K.muted }}>{d.sub} • {dateFmt(o.date)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold tabular-nums" style={{ color: plus ? K.mint : K.ink }}>{plus ? '+' : '−'}{fmt(o.amount)}</p>
                      <StatusPill status={o.status} t={t} />
                    </div>
                  </div>
                );
              })}
              </div>))}
            </div>
          </>
        )}
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------------
// KAT JETAB (apèsi) — menm fonksyònman ak app la: yon sèl peman, montan
// limite, sit chwazi, validite. Nimewo yo se egzanp jiskaske emetè a branche.
// ---------------------------------------------------------------------------
const DC_AMOUNTS = [10, 25, 50, 100];
const DC_LOCKS = [['any', null], ['netflix', '/brands/netflix.png'], ['amazon', '/brands/amazon.png'], ['ebay', '/brands/ebay.png']];
const DC_VALID = ['1h', '24h', '7d'];
const DC_HISTORY = [
  { id: 'h1', amount: 15.49, lock: 'netflix', status: 'used', last4: '8812', when: 'yesterday' },
  { id: 'h2', amount: 25, lock: 'any', status: 'expired', last4: '3307', when: 'dc_last_week' },
];

function DisposableFace({ c, reveal, name }) {
  const dead = c && c.status !== 'ready';
  const num = c ? (reveal ? '4921 7731 5094 2268' : `•••• •••• •••• ${c.last4 || '2268'}`) : '•••• •••• •••• ••••';
  return (
    <div className="relative w-full overflow-hidden rounded-2xl text-white p-5 flex flex-col justify-between" style={{ aspectRatio: '1.586', background: dead ? 'linear-gradient(135deg,#3B4556,#596577)' : 'linear-gradient(135deg,#0A1526,#0F2547 55%,#123468)', boxShadow: '0 18px 36px -18px rgba(7,19,39,.6)' }}>
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'repeating-linear-gradient(125deg,#fff 0 1px,transparent 1px 26px)' }} />
      {!dead && <div aria-hidden="true" className="absolute -right-20 -bottom-24 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(0,198,255,.35), transparent 70%)' }} />}
      <div className="relative flex items-center justify-between">
        <span className="flex items-center gap-2"><img src="/brand/logo-symbol.png" alt="" className="h-6 w-auto" /><span className="font-bold">BLICPay</span></span>
        <Globe size={16} className="opacity-70" />
      </div>
      <p className="relative text-[10px] font-semibold tracking-[0.18em] opacity-70 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full" style={{ background: '#2FC4F0' }} />VIRTUELLE · USAGE UNIQUE</p>
      <p className="relative font-mono text-[17px] tracking-[0.14em]">{num}</p>
      <div className="relative flex items-end gap-5 text-[11px]">
        <div className="flex-1 min-w-0"><p className="opacity-50 text-[9px] tracking-wider">TITULAIRE</p><p className="font-semibold uppercase truncate">{name || '—'}</p></div>
        <div><p className="opacity-50 text-[9px] tracking-wider">EXP</p><p className="font-semibold">{c ? '01/27' : '••/••'}</p></div>
        <div><p className="opacity-50 text-[9px] tracking-wider">CVV</p><p className="font-semibold">{c && reveal ? '804' : '•••'}</p></div>
        <p className="text-2xl font-black italic leading-none">VISA</p>
      </div>
      {dead && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="px-4 py-1.5 border-2 border-white/85 rounded-lg font-black tracking-[0.2em] -rotate-6">{c.status === 'used' ? 'UTILISÉE' : 'EXPIRÉE'}</span>
        </div>
      )}
    </div>
  );
}

function DisposableSection({ ctx }) {
  const { t, bizName } = ctx;
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(25);
  const [custom, setCustom] = useState('');
  const [lock, setLock] = useState('any');
  const [valid, setValid] = useState('24h');
  const [created, setCreated] = useState(null);
  const [reveal, setReveal] = useState(false);
  const [gate, setGate] = useState(null); // 'create' | 'reveal'
  const [copied, setCopied] = useState(null);
  const value = custom ? Number(custom.replace(',', '.')) || 0 : amount;
  const lockLabel = (l) => (l === 'any' ? t('dc_any') : { netflix: 'Netflix', amazon: 'Amazon', ebay: 'eBay' }[l]);
  const lockLogo = (l) => DC_LOCKS.find((x) => x[0] === l)?.[1];
  useEffect(() => { if (!reveal) return undefined; const id = setTimeout(() => setReveal(false), 30000); return () => clearTimeout(id); }, [reveal]);
  const copy = (k, v) => { navigator.clipboard?.writeText(v).catch(() => {}); setCopied(k); setTimeout(() => setCopied(null), 1400); };
  const reset = () => { setOpen(false); setCreated(null); setReveal(false); };
  const chip = (on) => ({ background: on ? K.navy : K.card, color: on ? '#fff' : K.ink, borderColor: on ? K.navy : K.border });

  return (
    <Card className="p-5 mb-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Tile icon={Zap} size={44} />
          <div>
            <h2 className="text-lg font-bold">{t('dc_title')}</h2>
            <p className="text-xs" style={{ color: K.muted }}>{t('dc_sub')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ background: K.skySoft, color: K.navy }}>{t('card_soon')}</span>
          <button onClick={() => { setOpen(true); setCreated(null); }} className="h-10 px-4 rounded-full text-sm font-semibold flex items-center gap-2 text-white" style={{ background: K.navy }}><Plus size={16} />{t('dc_create_btn')}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
        {[[Zap, t('dc_f1')], [Gauge, t('dc_f2')], [Flame, t('dc_f3')]].map(([Icon, label]) => (
          <div key={label} className="flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-sm font-medium" style={{ background: K.bg }}>
            <Icon size={16} style={{ color: K.navy }} />{label}
          </div>
        ))}
      </div>

      <h3 className="text-sm font-bold mt-6 mb-2">{t('dc_mine')}</h3>
      <div className="rounded-2xl border" style={{ borderColor: K.border }}>
        {DC_HISTORY.map((h, i) => (
          <div key={h.id} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t' : ''}`} style={{ borderColor: K.border }}>
            {lockLogo(h.lock) ? <img src={lockLogo(h.lock)} alt="" className="w-9 h-9 rounded-xl object-contain p-1 border" style={{ borderColor: K.border, background: "#fff" }} /> : <Tile icon={Globe} size={36} tone="slate" />}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{lockLabel(h.lock)}</p>
              <p className="text-xs" style={{ color: K.muted }}>•••• {h.last4} · {t(h.when)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold tabular-nums">${h.amount}</p>
              <p className="text-[11px] font-semibold flex items-center gap-1 justify-end" style={{ color: h.status === 'used' ? K.mint : K.muted }}><span className="w-1.5 h-1.5 rounded-full" style={{ background: h.status === 'used' ? K.mint : K.muted }} />{h.status === 'used' ? t('dc_used') : t('dc_expired')}</p>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <Modal onClose={reset} width="max-w-lg">
          {!created ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{t('dc_title')}</h2>
                <button onClick={reset} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: K.bg }} aria-label="close"><X size={16} /></button>
              </div>
              <DisposableFace name={bizName} />
              <p className="text-xs font-bold uppercase tracking-wider mt-5 mb-2" style={{ color: K.muted }}>{t('dc_max')}</p>
              <div className="grid grid-cols-4 gap-2">
                {DC_AMOUNTS.map((a) => (
                  <button key={a} onClick={() => { setCustom(''); setAmount(a); }} className="h-12 rounded-xl border text-base font-bold" style={chip(!custom && amount === a)}>${a}</button>
                ))}
              </div>
              <div className="relative mt-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold" style={{ color: K.muted }}>$</span>
                <input value={custom} onChange={(e) => setCustom(e.target.value.replace(/[^\d.,]/g, ''))} placeholder={t('dc_custom')} inputMode="decimal"
                  className="w-full h-12 pl-8 pr-3 rounded-xl border text-sm outline-none" style={{ borderColor: custom ? K.navy : K.border, background: K.card, color: K.ink }} />
              </div>
              <p className="text-xs font-bold uppercase tracking-wider mt-5 mb-2" style={{ color: K.muted }}>{t('dc_where')}</p>
              <div className="grid grid-cols-2 gap-2">
                {DC_LOCKS.map(([l, logo]) => (
                  <button key={l} onClick={() => setLock(l)} className="h-14 rounded-xl border-2 px-3 flex items-center gap-2.5 text-sm font-semibold"
                    style={{ borderColor: lock === l ? K.navy : K.border, background: lock === l ? K.skySoft : K.card, color: K.ink }}>
                    {logo ? <img src={logo} alt="" className="w-8 h-8 rounded-lg object-contain p-0.5 border" style={{ borderColor: K.border, background: "#fff" }} /> : <Tile icon={Globe} size={32} />}
                    <span className="flex-1 text-left">{lockLabel(l)}</span>
                    <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center" style={{ borderColor: lock === l ? K.navy : K.border }}>{lock === l && <span className="w-2 h-2 rounded-full" style={{ background: K.navy }} />}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs font-bold uppercase tracking-wider mt-5 mb-2" style={{ color: K.muted }}>{t('dc_validity')}</p>
              <div className="flex p-1 rounded-xl" style={{ background: K.bg }}>
                {DC_VALID.map((v) => (
                  <button key={v} onClick={() => setValid(v)} className="flex-1 h-10 rounded-lg text-sm font-semibold"
                    style={valid === v ? { background: K.card, color: K.ink, boxShadow: '0 1px 4px rgba(0,0,0,.1)' } : { color: K.muted }}>{t(`dc_v_${v}`)}</button>
                ))}
              </div>
              <button disabled={!value} onClick={() => setGate('create')} className="mt-6 w-full h-12 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white disabled:opacity-50" style={{ background: K.navy }}>
                <Zap size={16} />{t('dc_create', { a: `$${value || 0}` })}
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">{t('dc_ready')}</h2>
                <button onClick={reset} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: K.bg }} aria-label="close"><X size={16} /></button>
              </div>
              <DisposableFace c={created} reveal={reveal} name={bizName} />
              <div className="grid grid-cols-3 rounded-2xl border mt-4" style={{ borderColor: K.border }}>
                {[[t('dc_cap'), `$${created.amount}`], [t('dc_site'), lockLabel(created.lock)], [t('dc_validity'), t(`dc_v_${created.valid}`)]].map(([k, v], i) => (
                  <div key={k} className={`px-4 py-3 ${i ? 'border-l' : ''}`} style={{ borderColor: K.border }}>
                    <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: K.muted }}>{k}</p>
                    <p className="text-sm font-bold mt-0.5 truncate">{v}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border mt-3" style={{ borderColor: K.border }}>
                {[['num', t('dc_number'), '4921 7731 5094 2268'], ['exp', 'EXP', '01/27'], ['cvv', 'CVV', '804']].map(([k, label, v], i) => (
                  <div key={k} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t' : ''}`} style={{ borderColor: K.border }}>
                    <span className="w-28 text-sm" style={{ color: K.muted }}>{label}</span>
                    <span className="flex-1 font-mono font-semibold tracking-wider">{reveal ? v : k === 'num' ? `•••• ${v.slice(-4)}` : '•••'}</span>
                    <button onClick={() => (reveal ? copy(k, v.replace(/\s/g, '')) : setGate('reveal'))} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: copied === k ? K.mintSoft : K.bg, color: copied === k ? K.mint : K.navy }} aria-label="copy">
                      {copied === k ? <CheckCircle2 size={15} /> : <Copy size={15} />}
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => (reveal ? setReveal(false) : setGate('reveal'))} className="mt-3 w-full h-11 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2" style={{ borderColor: K.border, color: K.navy }}>
                {reveal ? <EyeOff size={15} /> : <Eye size={15} />}{reveal ? t('card_hide') : t('card_show')}
              </button>
              <div className="flex items-center gap-3 mt-3 rounded-2xl p-3.5 text-sm" style={{ background: K.bg }}>
                <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ background: '#F97316' }}><Flame size={16} /></span>
                {t('dc_burn')}
              </div>
              <button onClick={reset} className="mt-4 w-full h-12 rounded-2xl text-sm font-bold text-white" style={{ background: K.navy }}>{t('dc_done')}</button>
            </>
          )}
        </Modal>
      )}
      {gate && (
        <PinGate ctx={ctx} onClose={() => setGate(null)} onOk={() => {
          if (gate === 'create') { setCreated({ amount: value, lock, valid, status: 'ready', last4: '2268' }); setReveal(true); }
          else setReveal(true);
          setGate(null);
        }} />
      )}
    </Card>
  );
}

function CardPage({ ctx }) {
  const { personal } = ctx;
  const { t, lang, user, token, apiFetch, flash, balance, ops, months, stats, recentPeople, types, biz, profile, bizStatus, approved, bizName, loading, load, search, setSearch, setPage, setShowReceive, describe, dateFmt, timeFmt, hello, firstName, isIn, isOut, pageHeader, onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout } = ctx;
  const allCaps = types?.caps || { personal: { daily: 80000, weekly: 300000, monthly: 500000 }, pro: { daily: 200000, weekly: 800000, monthly: 1500000 }, business: { daily: 500000, weekly: 2000000, monthly: 5000000 } };
  const isPro = profile?.legalForm === 'pro';
  const caps = { personal: allCaps.personal, business: (isPro ? allCaps.pro : allCaps.business) || allCaps.business };
  return (
    <>
      {pageHeader(t('card_title'), t('card_sub'),
        <button onClick={ctx.toggleCard} className="h-11 px-4 rounded-full text-sm font-semibold flex items-center gap-2 text-white self-start" style={{ background: K.navy }}>
          {ctx.cardReveal ? <EyeOff size={16} /> : <Eye size={16} />}{ctx.cardReveal ? t('card_hide') : t('card_show')}
        </button>)}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
        {[['ocean', 'Basic'], ['world', 'Standard'], ['shield', 'Premium']].map(([v, label]) => (
          <Card key={v} className="p-4">
            <BizCard variant={v} name={bizName} reveal={ctx.cardReveal} />
            <div className="flex items-center justify-between mt-4">
              <div>
                <p className="font-bold">{label}</p>
                <p className="text-xs" style={{ color: K.muted }}>{v === 'shield' ? 'Mastercard' : 'Visa'}</p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full" style={{ background: K.skySoft, color: K.navy }}>{t('card_soon')}</span>
            </div>
          </Card>
        ))}
      </div>
      <DisposableSection ctx={ctx} />
      <Card className="p-5">
        <h2 className="text-lg font-bold mb-4">{t('card_limits')}</h2>
        <div className={`grid ${personal ? 'grid-cols-2' : 'grid-cols-3'} gap-3 text-sm`}>
          <div />
          {!personal && <p className="text-xs font-semibold" style={{ color: K.muted }}>{t('personal_limits')}</p>}
          <p className="text-xs font-semibold" style={{ color: K.navy }}>{personal ? t('personal_limits') : isPro ? t('pro_limits') : t('business_limits')}</p>
          {[['daily', t('per_day')], ['weekly', t('per_week')], ['monthly', t('per_month')]].map(([k, label]) => (
            <React.Fragment key={k}>
              <p className="font-medium py-2 border-t" style={{ borderColor: K.border }}>{label}</p>
              {!personal && <p className="py-2 border-t tabular-nums" style={{ borderColor: K.border, color: K.muted }}>{htg(caps.personal[k])}</p>}
              <p className="py-2 border-t font-bold tabular-nums" style={{ borderColor: K.border, color: K.navy }}>{htg(personal ? caps.personal[k] : caps.business[k])}</p>
            </React.Fragment>
          ))}
        </div>
        <div className="mt-4"><BizStatusBadge status={bizStatus} t={t} /></div>
      </Card>
    </>
  );
}

function AccountPage({ ctx }) {
  const { t, lang, user, token, apiFetch, flash, balance, ops, months, stats, recentPeople, types, biz, profile, bizStatus, approved, bizName, loading, load, search, setSearch, setPage, setShowReceive, describe, dateFmt, timeFmt, hello, firstName, isIn, isOut, pageHeader, onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout } = ctx;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => ({ ...(profile || {}) }));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null);
  const fileRef = useRef(null);
  const pendingDoc = useRef(null);
  const editable = !!biz?.editable;
  const docs = biz?.documents || [];
  const req = biz?.requirements || { required: [], optional: [] };
  const missing = biz?.missing || [];

  const isPro = profile?.legalForm === 'pro';
  const PRO_MODES = { physical: { label: { ht: t('mode_physical'), fr: t('mode_physical'), en: t('mode_physical') } }, online: { label: { ht: t('mode_online'), fr: t('mode_online'), en: t('mode_online') } } };
  const PRO_FIELDS = ['legalName', 'proCategory', 'proMode', 'proPageUrl', 'nif', 'activityDescription', 'expectedMonthlyVolume', 'sourceOfFunds', 'address', 'city', 'businessPhone', 'businessEmail'];
  const COMPANY_FIELDS = ['legalName', 'tradeName', 'legalForm', 'nif', 'patenteNumber', 'incorporationDate', 'sector', 'activityDescription', 'employeesRange', 'turnoverRange', 'expectedMonthlyVolume', 'sourceOfFunds', 'accountPurpose', 'address', 'city', 'businessPhone', 'businessEmail', 'website', 'repTitle'];
  const FIELDS = isPro ? PRO_FIELDS.filter((k) => k !== 'proPageUrl' || profile?.proMode === 'online') : COMPANY_FIELDS;
  const SELECTS = { proCategory: [types?.proCategories, true], proMode: [PRO_MODES, true], legalForm: [types?.legalForms, true], turnoverRange: [types?.turnoverRanges], employeesRange: [types?.employeeRanges], expectedMonthlyVolume: [types?.monthlyVolumes], sourceOfFunds: [types?.fundSources], accountPurpose: [types?.accountPurposes] };

  function valueLabel(k, v) {
    if (!v) return '—';
    if (k === 'incorporationDate') return new Date(v).toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { timeZone: 'UTC' });
    if (SELECTS[k]) { const [map, isForm] = SELECTS[k]; const o = map?.[v]; return (isForm ? loc(o?.label, lang) : loc(o, lang)) || v; }
    return v;
  }

  async function save() {
    setSaving(true);
    try {
      const body = {};
      for (const k of FIELDS) body[k] = form[k] ?? '';
      await apiFetch('/business/me', { method: 'PUT', body, token });
      flash(t('saved'));
      setEditing(false);
      await load();
    } catch (e) { flash(e.message, 'error'); } finally { setSaving(false); }
  }

  function pick(docType) {
    pendingDoc.current = docType;
    fileRef.current?.click();
  }

  async function readFile(file) {
    if (file.type === 'application/pdf') {
      const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
      return { data: String(dataUrl).split(',')[1], mimeType: 'application/pdf' };
    }
    // Imaj: diminye l (1600px maks, JPEG) pou l pa twò lou.
    const url = URL.createObjectURL(file);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    return { data: c.toDataURL('image/jpeg', 0.85).split(',')[1], mimeType: 'image/jpeg' };
  }

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    const docType = pendingDoc.current;
    if (!file || !docType) return;
    if (file.size > 5 * 1024 * 1024) { flash(t('doc_too_big'), 'error'); return; }
    setUploading(docType);
    try {
      const { data, mimeType } = await readFile(file);
      await apiFetch('/business/me/documents', { method: 'POST', body: { docType, data, mimeType, fileName: file.name }, token });
      flash(t('doc_uploaded'));
      await load();
    } catch (err) { flash(err.message, 'error'); } finally { setUploading(null); }
  }

  const [kybBusy, setKybBusy] = useState(false);
  async function payKybWithBalance() {
    setKybBusy(true);
    try {
      await apiFetch('/business/me/kyb/pay', { method: 'POST', body: { method: 'balance' }, token });
      flash(t('kyb_paid'));
      await load();
    } catch (e) { flash(e.message, 'error'); } finally { setKybBusy(false); }
  }

  async function startKyb() {
    setKybBusy(true);
    try {
      const r = await apiFetch('/business/me/kyb/start', { method: 'POST', token });
      if (r.url) window.location.href = r.url;
    } catch (e) { flash(e.message, 'error'); await load(); } finally { setKybBusy(false); }
  }

  async function submit() {
    try {
      await apiFetch('/business/me/submit', { method: 'POST', token });
      flash(t('submitted_ok'));
      await load();
    } catch (e) { flash(e.message, 'error'); }
  }

  const docStatus = (d) => {
    if (!d) return null;
    if (d.status === 'accepted') return [K.mintSoft, K.mint, t('doc_ok'), CheckCircle2];
    if (d.status === 'rejected') return [K.dangerSoft, K.danger, t('doc_bad'), X];
    return [K.skySoft, K.navy, t('doc_review'), Clock];
  };

  const missingLabels = missing.map((m) => {
    const [kind, key] = m.split(':');
    if (key === 'activity_proof') return t('doc_activity_proof');
    return kind === 'field' ? t(`field_${key}`) : loc(types?.documents?.[key], lang) || key;
  });

  if (!profile) {
    return (
      <>
        {pageHeader(t('acc_title'), t('acc_sub'))}
        <Card className="p-8 text-center"><p style={{ color: K.muted }}>{loading ? '…' : t('an_empty')}</p></Card>
      </>
    );
  }

  return (
    <>
      {pageHeader(bizName, `${loc(types?.legalForms?.[profile.legalForm]?.label, lang) || ''} • ${user?.clientId || ''}`, <BizStatusBadge status={bizStatus} t={t} />)}

      {profile.adminNote && (bizStatus === 'needs_info' || bizStatus === 'rejected') && (
        <div className="rounded-2xl p-4 mb-5 flex gap-3" style={{ background: K.amberSoft }}>
          <AlertCircle size={20} style={{ color: K.amber }} className="shrink-0 mt-0.5" />
          <div><p className="text-sm font-bold">{t('admin_note')}</p><p className="text-sm mt-0.5">{profile.adminNote}</p></div>
        </div>
      )}
      {!editable && bizStatus === 'submitted' && (
        <div className="rounded-2xl p-4 mb-5 flex gap-3 text-sm" style={{ background: K.skySoft, color: K.navy }}>
          <Lock size={18} className="shrink-0 mt-0.5" />{t('locked')}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Enfòmasyon legal */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">{t('legal_info')}</h2>
              {editable && !editing && <button onClick={() => { setForm({ ...profile }); setEditing(true); }} className="text-sm font-semibold px-3 py-1.5 rounded-full border" style={{ borderColor: K.border, color: K.navy }}>{t('edit')}</button>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              {FIELDS.map((k) => (
                <div key={k}>
                  <p className="text-xs font-medium mb-1" style={{ color: K.muted }}>{t(isPro && k === 'legalName' ? 'field_tradeName' : `field_${k}`)}</p>
                  {editing ? (
                    SELECTS[k] ? (
                      <select value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full h-10 px-3 rounded-xl border text-sm bg-white" style={{ borderColor: K.border }}>
                        <option value="">—</option>
                        {Object.entries(SELECTS[k][0] || {}).map(([id, v]) => (
                          <option key={id} value={id}>{loc(SELECTS[k][1] ? v.label : v, lang)}</option>
                        ))}
                      </select>
                    ) : k === 'incorporationDate' ? (
                      <input type="date" value={(form[k] || '').slice(0, 10)} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full h-10 px-3 rounded-xl border text-sm" style={{ borderColor: K.border }} />
                    ) : k === 'activityDescription' ? (
                      <textarea rows={2} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-sm" style={{ borderColor: K.border }} />
                    ) : (
                      <input value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full h-10 px-3 rounded-xl border text-sm outline-none focus:ring-2" style={{ borderColor: K.border }} />
                    )
                  ) : (
                    <p className="text-sm font-semibold break-words">{valueLabel(k, profile[k])}</p>
                  )}
                </div>
              ))}
            </div>
            {editing && (
              <div className="flex gap-2 mt-5 justify-end">
                <button onClick={() => setEditing(false)} className="h-10 px-4 rounded-xl text-sm font-semibold border" style={{ borderColor: K.border }}>{t('cancel')}</button>
                <button onClick={save} disabled={saving} className="h-10 px-5 rounded-xl text-sm font-bold text-white disabled:opacity-60" style={{ background: K.navy }}>{saving ? '…' : t('save')}</button>
              </div>
            )}
          </Card>

          {/* Dokiman */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-bold">{t('documents')}</h2>
            </div>
            <p className="text-xs mb-4" style={{ color: K.muted }}>{t('doc_formats')}</p>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,application/pdf" className="hidden" onChange={onFile} />
            <div className="space-y-2.5">
              {[...req.required.map((d) => [d, true]), ...(req.anyOf || []).map((d, i) => [d, 'any', i]), ...req.optional.map((d) => [d, false])].map(([docType, isReq, anyIdx]) => {
                const d = docs.find((x) => x.docType === docType);
                const st = docStatus(d);
                return (
                  <React.Fragment key={docType}>
                  {isReq === 'any' && anyIdx === 0 && (
                    <div className="pt-3 pb-1">
                      <p className="text-sm font-bold">{t('pro_proofs')}</p>
                      <p className="text-xs" style={{ color: K.muted }}>{t('pro_proofs_sub')}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-3 p-3 rounded-2xl border" style={{ borderColor: K.border }}>
                    <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: d ? K.skySoft : K.bg, color: d ? K.navy : K.muted }}><FileText size={18} /></span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{loc(types?.documents?.[docType], lang) || docType}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-[11px] font-semibold" style={{ color: isReq === 'any' ? K.amber : isReq ? K.danger : K.muted }}>{isReq === 'any' ? t('pro_one_of') : isReq ? t('required') : t('optional')}</span>
                        {st && <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-1.5 py-0.5 rounded-md" style={{ background: st[0], color: st[1] }}>{React.createElement(st[3], { size: 11 })}{st[2]}</span>}
                        {d?.note && <span className="text-[11px]" style={{ color: K.danger }}>{d.note}</span>}
                      </div>
                    </div>
                    {editable && d?.status !== 'accepted' && (
                      <button onClick={() => pick(docType)} disabled={uploading === docType} className="h-9 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 disabled:opacity-60"
                        style={d ? { border: `1px solid ${K.border}`, color: K.navy } : { background: K.navy, color: '#fff' }}>
                        {uploading === docType ? <RefreshCw size={14} className="animate-spin" /> : <Upload size={14} />}{d ? t('replace') : t('upload')}
                      </button>
                    )}
                  </div>
                  </React.Fragment>
                );
              })}
            </div>
            {editable && (
              <div className="mt-5 pt-5 border-t" style={{ borderColor: K.border }}>
                {missingLabels.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-bold mb-2" style={{ color: K.amber }}>{t('missing')}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {missingLabels.map((m) => <span key={m} className="text-[11px] font-medium px-2 py-1 rounded-full" style={{ background: K.amberSoft, color: K.amber }}>{m}</span>)}
                    </div>
                  </div>
                )}
                <button onClick={submit} disabled={missingLabels.length > 0} className="w-full sm:w-auto h-11 px-6 rounded-xl text-sm font-bold text-white disabled:opacity-40" style={{ background: K.navy }}>
                  {t('submit_file')}
                </button>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="text-base font-bold mb-4">{isPro ? t('pro_holder') : t('representative')}</h2>
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white" style={{ background: K.navy }}>{initials(user?.fullName)}</span>
              <div className="min-w-0">
                <p className="font-semibold truncate">{user?.fullName}</p>
                <p className="text-xs" style={{ color: K.muted }}>{isPro ? t('pro_holder') : profile.repTitle || '—'} • {user?.phone}</p>
              </div>
            </div>
            {biz?.repVerified ? (
              <p className="mt-4 text-sm font-semibold flex items-center gap-1.5" style={{ color: K.mint }}><ShieldCheck size={16} />{t('rep_verified')}</p>
            ) : (
              <button onClick={onKyc} className="mt-4 w-full h-10 rounded-xl text-sm font-bold text-white" style={{ background: K.navy }}>{t('rep_verify')}</button>
            )}
          </Card>
          {isPro && profile.proMode === 'online' && profile.proVerifyCode && bizStatus !== 'approved' && (
            <Card className="p-5">
              <h2 className="text-base font-bold mb-2">{t('pro_code_title')}</h2>
              <div className="rounded-xl py-3 text-center text-xl font-bold tracking-widest" style={{ background: K.skySoft, color: K.navy }}>{profile.proVerifyCode}</div>
              <p className="text-xs mt-2.5" style={{ color: K.muted }}>{t('pro_code_desc', { 0: profile.proPageUrl || '' })}</p>
            </Card>
          )}
          {(biz?.kyb?.enabled || isPro) && bizStatus === 'draft' && (
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-2"><ShieldCheck size={18} style={{ color: K.navy }} /><h2 className="text-base font-bold">{isPro ? t('pro_fee_title') : t('kyb_title')}</h2></div>
              <p className="text-sm" style={{ color: K.muted }}>{isPro ? t('pro_need_file') : t('kyb_need_file')}</p>
            </Card>
          )}
          {(biz?.kyb?.enabled || isPro) && bizStatus !== 'draft' && !(isPro && bizStatus === 'approved') && (
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-2"><ShieldCheck size={18} style={{ color: K.navy }} /><h2 className="text-base font-bold">{isPro ? t('pro_fee_title') : t('kyb_title')}</h2></div>
              {isPro && biz.kyb.feePaid ? (
                <p className="text-sm flex items-start gap-1.5" style={{ color: K.mint }}><CheckCircle2 size={16} className="shrink-0 mt-0.5" />{t('pro_paid_review')}</p>
              ) : biz.kyb.status === 'Approved' ? (
                <p className="text-sm font-semibold flex items-center gap-1.5" style={{ color: K.mint }}><CheckCircle2 size={16} />{t('kyb_done')}</p>
              ) : biz.kyb.status === 'Declined' ? (
                <p className="text-sm" style={{ color: K.danger }}>{t('kyb_declined')}</p>
              ) : biz.kyb.status && !biz.kyb.url ? (
                <p className="text-sm" style={{ color: K.muted }}>{t('kyb_review')}</p>
              ) : (
                <>
                  <p className="text-sm" style={{ color: K.muted }}>{isPro ? t('pro_fee_desc') : t('kyb_desc')}</p>
                  {!biz.kyb.feePaid && biz.kyb.fee > 0 ? (
                    <>
                      <div className="mt-3 rounded-xl p-3 flex items-center justify-between text-sm" style={{ background: K.skySoft }}>
                        <span style={{ color: K.navy }}>{isPro ? t('pro_fee_title') : t('kyb_fee')}</span>
                        <span className="text-right" style={{ color: K.navy }}>
                          <span className="block font-bold">{biz.kyb.feeUsd ? `${biz.kyb.feeUsd} $ US` : `${biz.kyb.fee.toLocaleString('fr-FR')} HTG`}</span>
                          {biz.kyb.feeUsd ? <span className="block text-xs">≈ {biz.kyb.fee.toLocaleString('fr-FR')} HTG</span> : null}
                        </span>
                      </div>
                      {biz.kyb.pendingPayment ? (
                        <p className="mt-3 text-sm rounded-xl p-3 flex items-start gap-2" style={{ background: K.amberSoft }}><Clock size={16} className="shrink-0 mt-0.5" style={{ color: K.amber }} />{t('kyb_pending_payment')}</p>
                      ) : (
                        <>
                          <p className="mt-4 text-xs font-bold uppercase tracking-wide" style={{ color: K.muted }}>{t('kyb_pay_with')}</p>
                          <div className="mt-2 space-y-2">
                            {[
                              ['balance', t('kyb_pay_balance'), `${t('kyb_balance')} : ${Number(balance || 0).toLocaleString('fr-FR')} HTG`, Wallet, () => payKybWithBalance(), Number(balance || 0) < biz.kyb.fee],
                              ['moncash', 'MonCash', t('kyb_pay_mobile'), null, () => onDeposit({ amount: biz.kyb.fee, purpose: 'kyb_fee' }), false],
                              ['natcash', 'NatCash', t('kyb_pay_mobile'), null, () => onDeposit({ amount: biz.kyb.fee, purpose: 'kyb_fee' }), false],
                            ].map(([id, label, sub, Icon, fn, disabled]) => (
                              <button key={id} onClick={fn} disabled={kybBusy || disabled} className="w-full flex items-center gap-3 p-3 rounded-xl border text-left" style={{ borderColor: K.border, opacity: disabled ? 0.5 : 1 }}>
                                <span className="w-9 h-9 rounded-lg flex items-center justify-center overflow-hidden shrink-0" style={{ background: K.skySoft, color: K.navy }}>
                                  {Icon ? <Icon size={17} /> : <img src={`/logos/${id}-icon.png`} alt="" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
                                </span>
                                <span className="flex-1 min-w-0"><span className="block text-sm font-semibold">{label}</span><span className="block text-xs" style={{ color: K.muted }}>{disabled ? t('kyb_low_balance') : sub}</span></span>
                                <ChevronRight size={16} style={{ color: K.muted }} />
                              </button>
                            ))}
                          </div>
                          <p className="text-xs mt-2" style={{ color: K.muted }}>{t('kyb_fee_note')}</p>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      {biz.kyb.feePaid && biz.kyb.fee > 0 && <p className="mt-3 text-sm font-semibold flex items-center gap-1.5" style={{ color: K.mint }}><CheckCircle2 size={15} />{t('kyb_paid')}</p>}
                      <button onClick={startKyb} disabled={kybBusy} className="mt-3 w-full h-10 rounded-xl text-sm font-bold text-white" style={{ background: K.navy, opacity: kybBusy ? 0.7 : 1 }}>
                        {kybBusy ? '…' : biz.kyb.url ? t('kyb_continue') : t('kyb_start')}
                      </button>
                    </>
                  )}
                </>
              )}
            </Card>
          )}
          <Card className="p-5">
            <h2 className="text-base font-bold mb-3">{t('receive')}</h2>
            <button onClick={() => setShowReceive(true)} className="w-full flex items-center gap-3 p-3 rounded-2xl border" style={{ borderColor: K.border }}>
              <Tile icon={QrCode} size={40} />
              <span className="text-sm font-semibold flex-1 text-left">{t('recv_title')}</span><ChevronRight size={16} style={{ color: K.muted }} />
            </button>
          </Card>
          <Card className="p-2">
            <p className="text-base font-bold px-3 pt-3 pb-2">{t('security')}</p>
            {[[Lock, t('change_password'), onChangePassword], [Smartphone, t('dev_title'), () => ctx.setShowDevices(true)], [Settings, t('settings'), onSettings], [HelpCircle, t('support'), onSupport]].map(([Icon, label, fn]) => (
              <button key={label} onClick={fn} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium hover:bg-slate-50">
                <Icon size={17} style={{ color: K.muted }} /><span className="flex-1 text-left">{label}</span><ChevronRight size={16} style={{ color: K.muted }} />
              </button>
            ))}
            <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-red-50" style={{ color: K.danger }}>
              <LogOut size={17} /><span className="flex-1 text-left">{t('logout')}</span>
            </button>
          </Card>
        </div>
      </div>
    </>
  );
}

function PersonalAccountPage({ ctx }) {
  const { t, user, bizStatus, pageHeader, onKyc, onSettings, onSupport, onChangePassword, onLogout, setShowReceive, flash } = ctx;
  const rows = [
    [User, t('pa_name'), user?.fullName],
    [Wallet, t('pa_client_id'), user?.clientId],
    [Phone, t('pa_phone'), user?.phone],
    [Mail, t('pa_email'), user?.email],
  ].filter(([, , v]) => v);
  return (
    <>
      {pageHeader(t('pa_title'), t('pa_sub'))}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-5">
            <div className="flex items-center gap-4">
              <span className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-white" style={{ background: `linear-gradient(135deg, ${K.navy}, ${K.sky})` }}>{initials(user?.fullName || '')}</span>
              <div className="min-w-0">
                <p className="text-lg font-bold truncate flex items-center gap-1.5">{user?.fullName}{bizStatus === 'approved' && <BadgeCheck size={18} style={{ color: K.sky }} />}</p>
                <BizStatusBadge status={bizStatus} t={t} />
              </div>
            </div>
            <div className="mt-5 divide-y" style={{ borderColor: K.border }}>
              {rows.map(([Icon, label, v]) => (
                <div key={label} className="flex items-center gap-3 py-3">
                  <Tile icon={Icon} tone={{ [t('pa_name')]: 'brand', [t('pa_client_id')]: 'violet', [t('pa_phone')]: 'mint', [t('pa_email')]: 'amber' }[label] || 'brand'} size={36} />
                  <p className="text-sm flex-1" style={{ color: K.muted }}>{label}</p>
                  <p className="text-sm font-semibold">{v}</p>
                  {label === t('pa_client_id') && (
                    <button onClick={() => { navigator.clipboard?.writeText(v); flash(t('copied')); }} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ color: K.muted }} aria-label="copy"><Copy size={15} /></button>
                  )}
                </div>
              ))}
            </div>
          </Card>
          {bizStatus !== 'approved' && (
            <div className="rounded-3xl p-5" style={{ background: K.amberSoft }}>
              <p className="font-bold flex items-center gap-2" style={{ color: K.amber }}><ShieldCheck size={18} />{bizStatus === 'submitted' ? t('plan_review') : t('pa_verify_title')}</p>
              {bizStatus !== 'submitted' && <p className="text-sm mt-1.5">{t('plan_todo')}</p>}
              {bizStatus !== 'submitted' && <button onClick={onKyc} className="mt-4 h-10 px-4 rounded-xl text-sm font-bold text-white" style={{ background: K.navy }}>{t('plan_cta_todo')}</button>}
            </div>
          )}
        </div>
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5">
            <h2 className="text-base font-bold mb-3">{t('pa_receive')}</h2>
            <p className="text-sm" style={{ color: K.muted }}>{t('recv_body')}</p>
            <button onClick={() => setShowReceive(true)} className="mt-4 h-11 w-full rounded-xl text-sm font-bold flex items-center justify-center gap-2 text-white" style={{ background: K.navy }}><QrCode size={17} />{t('pa_show_qr')}</button>
          </Card>
          <Card className="p-2">
            {[[Settings, t('settings'), onSettings, 'slate'], [KeyRound, t('change_password'), onChangePassword, 'violet'], [Smartphone, t('dev_title'), () => ctx.setShowDevices(true), 'brand'], [HelpCircle, t('support'), onSupport, 'amber']].map(([Icon, label, fn, tone]) => (
              <button key={label} onClick={fn} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-slate-50">
                <Tile icon={Icon} tone={tone} size={36} />
                <span className="flex-1 text-left">{label}</span><ChevronRight size={16} style={{ color: K.muted }} />
              </button>
            ))}
            <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold hover:bg-red-50" style={{ color: K.danger }}>
              <Tile icon={LogOut} tone="rose" size={36} />{t('logout')}
            </button>
          </Card>
        </div>
      </div>
    </>
  );
}

function ReceiveModal({ ctx }) {
  const { t, lang, user, token, apiFetch, flash, balance, ops, months, stats, recentPeople, types, biz, profile, bizStatus, approved, bizName, loading, load, search, setSearch, setPage, setShowReceive, describe, dateFmt, timeFmt, hello, firstName, isIn, isOut, pageHeader, onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout } = ctx;
  const [amount, setAmount] = useState('');
  const [qr, setQr] = useState('');
  const link = `blicpay://pay?to=${encodeURIComponent(user?.clientId || '')}${Number(amount) > 0 ? `&amount=${Math.round(Number(amount))}` : ''}`;
  useEffect(() => {
    if (!approved) return;
    QRCode.toDataURL(link, { width: 520, margin: 1, color: { dark: K.navyDeep, light: '#FFFFFF' } }).then(setQr).catch(() => setQr(''));
  }, [link]);
  return (
    <Modal onClose={() => setShowReceive(false)}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold">{t('recv_title')}</h3>
          <p className="text-sm mt-0.5" style={{ color: K.muted }}>{t('recv_body')}</p>
        </div>
        <button onClick={() => setShowReceive(false)} className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: K.bg }}><X size={17} /></button>
      </div>
      {!approved ? (
        <div className="rounded-2xl p-5 text-center" style={{ background: K.amberSoft }}>
          <Lock size={26} className="mx-auto" style={{ color: K.amber }} />
          <p className="text-sm mt-2 font-medium">{t('recv_locked')}</p>
          <button onClick={() => { setShowReceive(false); setPage('account'); }} className="mt-4 h-10 px-4 rounded-xl text-sm font-bold text-white" style={{ background: K.navy }}>{t('plan_cta_todo')}</button>
        </div>
      ) : (
        <>
          <div className="rounded-3xl p-5 text-center" style={{ background: K.bg }}>
            <p className="font-bold flex items-center justify-center gap-1.5"><ShieldCheck size={16} style={{ color: K.mint }} />{bizName}</p>
            <p className="text-xs" style={{ color: K.muted }}>{ctx.personal && !ctx.verified ? user?.clientId : `${t('verified_business')} • ${user?.clientId}`}</p>
            {qr ? <img src={qr} alt="QR" className="w-56 h-56 mx-auto mt-4 rounded-2xl bg-white p-2" /> : <div className="w-56 h-56 mx-auto mt-4" />}
            {Number(amount) > 0 && <p className="text-xl font-bold mt-3">{htg(Number(amount))}</p>}
          </div>
          <label className="block text-xs font-semibold mt-4 mb-1.5" style={{ color: K.muted }}>{t('recv_amount')}</label>
          <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ''))} placeholder="0" className="w-full h-11 px-3 rounded-xl border text-sm outline-none" style={{ borderColor: K.border }} />
          <div className="grid grid-cols-2 gap-2 mt-4">
            <a href={qr || undefined} download={`blicpay-qr-${user?.clientId}.png`} className="h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 text-white" style={{ background: K.navy }}><Download size={16} />{t('recv_download')}</a>
            <button onClick={() => { navigator.clipboard?.writeText(user?.clientId || ''); flash(t('copied')); }} className="h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 border" style={{ borderColor: K.border }}><Copy size={16} />{t('recv_copy')}</button>
          </div>
        </>
      )}
    </Modal>
  );
}


export default function BusinessApp({
  token, user, lang, setLang, balance, apiFetch, flash,
  notifications = [], unreadCount = 0, showNotif = false, onToggleNotif,
  onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout, onServices, onToken,
  // Kont patikilye sou òdinatè: menm tablo bò lajè a, san pati antrepriz yo.
  personal = false, verified = false, kycPending = false,
  // shell: sèlman ba anwo + ray la, ak `children` kòm kontni (lòt ekran sit la sou òdinatè).
  shell = false, children = null, initialPage = 'dashboard', onPage, onMode,
}) {
  const [biz, setBiz] = useState(null); // repons /business/me
  // Mòd: 'personal' | 'pro' | 'company' — tèks yo chanje dapre mòd la ("personal:wallet", "pro:wallet"...).
  const mode = personal ? 'personal' : biz?.business?.legalForm === 'pro' ? 'pro' : 'company';
  useEffect(() => { onMode?.(mode); }, [mode]); // App.jsx aplike menm koulè yo sou lòt ekran yo
  // Aplike tèm kont lan (K se palèt tout paj yo itilize).
  const theme = THEMES[mode];
  // Mòd fonse: chwa kliyan an (memorize), sinon menm jan ak òdinatè a.
  const [dark, setDarkState] = useState(() => {
    try { const v = localStorage.getItem('bp_theme'); if (v) return v === 'dark'; } catch { /* */ }
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  });
  const setDark = (v) => { setDarkState(v); try { localStorage.setItem('bp_theme', v ? 'dark' : 'light'); } catch { /* */ } };
  Object.assign(K, dark ? DARK : LIGHT, { navy: theme.navy, navyDeep: theme.navyDeep, sky: theme.sky, skySoft: dark ? '#17284A' : theme.skySoft, bg: dark ? DARK.bg : theme.bg });
  // Sou fon fonse, ble nwit la vin twò fonse pou tèks → yon ble pi klè.
  if (dark) Object.assign(K, { navy: mode === 'pro' ? '#D9A443' : '#4A82D6', isDark: true }); else K.isDark = false;
  // Kache balans lan (memorize sou òdinatè sa a).
  const [hidden, setHiddenState] = useState(() => { try { return localStorage.getItem('bp_hide_balance') === '1'; } catch { return false; } });
  const setHidden = (v) => { setHiddenState(v); try { localStorage.setItem('bp_hide_balance', v ? '1' : '0'); } catch { /* */ } };
  const [receipt, setReceipt] = useState(null);
  const [cardReveal, setCardReveal] = useState(false);
  const [cardGate, setCardGate] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const toggleCard = () => (cardReveal ? setCardReveal(false) : setCardGate(true));
  useEffect(() => { if (!cardReveal) return undefined; const id = setTimeout(() => setCardReveal(false), 30000); return () => clearTimeout(id); }, [cardReveal]);
  const t = useMemo(() => {
    const base = makeT(lang);
    return (key, vars) => { const k = `${mode}:${key}`; const v = base(k, vars); return v !== k ? v : base(key, vars); };
  }, [lang, mode]);
  const [page, setPageState] = useState(initialPage || 'dashboard');
  const setPage = (id) => (shell ? onPage?.(id) : setPageState(id));
  const activePage = shell ? null : page;
  const [ops, setOps] = useState([]);
  const [usdRate, setUsdRate] = useState(null);
  const [types, setTypes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReceive, setShowReceive] = useState(false);
  const [showDevices, setShowDevices] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [search, setSearch] = useState('');

  async function load() {
    if (shell) {
      // Mòd "shell": sèlman non antrepriz la pou ba anwo a.
      if (!personal) { try { const me = await apiFetch('/business/me', { token }); setBiz(me?.business ? me : null); } catch { /* */ } }
      setLoading(false);
      return;
    }
    setLoading(true);
    const to = new Date();
    const from = new Date(to.getFullYear(), to.getMonth() - 11, 1);
    const q = `?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`;
    const skip = Promise.resolve(null);
    const [w, tr, me, ty, bal] = await Promise.allSettled([
      apiFetch(`/wallet/transactions${q}`, { token }),
      apiFetch(`/transfers/my${q}`, { token }),
      personal ? skip : apiFetch('/business/me', { token }),
      apiFetch('/business/types', { token }),
      apiFetch('/wallet/balance', { token }),
    ]);
    if (bal.status === 'fulfilled' && bal.value?.usdRate) setUsdRate(bal.value.usdRate);
    const list = [];
    if (w.status === 'fulfilled') {
      for (const x of w.value.transactions || []) {
        list.push({
          id: x.id, kind: x.type === 'depo' ? 'deposit' : 'withdraw', amount: x.amount,
          status: statusOf(x.status), date: new Date(x.createdAt), method: x.method, party: null,
        });
      }
    }
    if (tr.status === 'fulfilled') {
      for (const x of tr.value.transfers || []) {
        const incoming = x.toUserId === user?.id;
        const other = incoming ? x.fromUser : x.toUser;
        list.push({
          id: x.id, kind: incoming ? 'in' : 'out', amount: x.amount, status: 'confirmed',
          date: new Date(x.createdAt), method: 'blicpay', party: other?.fullName || other?.phone || '—',
          partyPhone: other?.phone, partyBiz: other?.isBusiness,
        });
      }
    }
    list.sort((a, b) => b.date - a.date);
    setOps(list);
    if (me.status === 'fulfilled' && me.value) setBiz(me.value.business ? me.value : null);
    if (ty.status === 'fulfilled') setTypes(ty.value);
    setLoading(false);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token]);

  // Rakousi klavye (sèlman sou paj tablo bò yo, pa lè w ap tape nan yon chan).
  useEffect(() => {
    if (shell) return undefined;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) {
        if (e.key === 'Escape') el.blur();
        return;
      }
      if (receipt || cardGate || showReceive) return;
      // Pa janm reyaji pandan ekran PIN lan oswa yon lòt fenèt ouvè.
      if (document.querySelector('[data-bp-modal], [role="dialog"]')) return;
      const k = e.key.toLowerCase();
      if (k === '/') { e.preventDefault(); if (page !== 'dashboard') setPage('dashboard'); setTimeout(() => document.getElementById('bp-search')?.focus(), 50); }
      else if (k === 'd') onDeposit?.();
      else if (k === 'r') onWithdraw?.();
      else if (k === 't') onTransfer?.();
      else if (k === 'h') setHidden(!hidden);
      else if (k === '?') setShowKeys(true);
      else if (['1', '2', '3', '4', '5'].includes(k)) setPage(['dashboard', 'analytics', 'activity', 'card', 'account'][Number(k) - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => { window.scrollTo?.(0, 0); }, [page, shell]);

  // ---------- Kalkil ----------
  const profile = biz?.business;
  // Kont patikilye: "estati" a se verifikasyon idantite a (KYC).
  const bizStatus = personal ? (verified ? 'approved' : kycPending ? 'submitted' : 'draft') : profile?.status || 'draft';
  const approved = personal ? true : bizStatus === 'approved';
  const bizName = personal ? user?.fullName || '' : profile?.tradeName || profile?.legalName || user?.fullName || '';
  const usd = (v) => (usdRate ? (v / usdRate).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : null);

  const isIn = (o) => (o.kind === 'deposit' || o.kind === 'in') && o.status === 'confirmed';
  const isOut = (o) => (o.kind === 'withdraw' || o.kind === 'out') && o.status === 'confirmed';

  const stats = useMemo(() => {
    const now = Date.now();
    const sum = (from, to, pred) => ops.filter((o) => o.date >= from && o.date < to && pred(o)).reduce((s, o) => s + o.amount, 0);
    const a = now - 30 * DAY, b = now - 60 * DAY;
    const inCur = sum(a, now + DAY, isIn), inPrev = sum(b, a, isIn);
    const outCur = sum(a, now + DAY, isOut), outPrev = sum(b, a, isOut);
    const pend = ops.filter((o) => o.status === 'pending');
    const pct = (c, p) => (p > 0 ? ((c - p) / p) * 100 : c > 0 ? null : null);
    return {
      inCur, outCur, inPct: pct(inCur, inPrev), outPct: pct(outCur, outPrev),
      pendingAmount: pend.reduce((s, o) => s + o.amount, 0), pendingCount: pend.length,
    };
  }, [ops]);

  const months = useMemo(() => {
    const names = t('months').split(',');
    const now = new Date();
    const out = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      out.push({ key: `${d.getFullYear()}-${d.getMonth()}`, y: d.getFullYear(), m: d.getMonth(), label: names[d.getMonth()], in: 0, out: 0 });
    }
    for (const o of ops) {
      const b = out.find((x) => x.y === o.date.getFullYear() && x.m === o.date.getMonth());
      if (!b) continue;
      if (isIn(o)) b.in += o.amount;
      else if (isOut(o)) b.out += o.amount;
    }
    return out;
  }, [ops, t]);

  const recentPeople = useMemo(() => {
    const seen = new Map();
    for (const o of ops) {
      if (o.kind !== 'out' || !o.party || seen.has(o.party)) continue;
      seen.set(o.party, o);
      if (seen.size >= 5) break;
    }
    return [...seen.values()];
  }, [ops]);

  function describe(o) {
    const m = o.method === 'biwo' ? t('m_biwo') : METHOD_NAMES[o.method] || o.method || '';
    if (o.kind === 'deposit') return { title: t('tx_deposit', { m }), sub: m };
    if (o.kind === 'withdraw') return { title: t('tx_withdraw', { m }), sub: m };
    if (o.kind === 'in') return { title: t('tx_in'), sub: o.party };
    return { title: t('tx_out'), sub: o.party };
  }

  const dateFmt = (d) => d.toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeFmt = (d) => d.toLocaleTimeString(lang === 'en' ? 'en-US' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });

  const hour = new Date().getHours();
  const hello = hour < 12 ? t('hello_morning') : hour < 18 ? t('hello_afternoon') : t('hello_evening');
  const firstName = (user?.fullName || '').split(' ')[0];

  const NAV = [
    { id: 'dashboard', icon: LayoutGrid, label: t('nav_dashboard') },
    { id: 'analytics', icon: BarChart3, label: t('nav_analytics') },
    { id: 'activity', icon: ListOrdered, label: t('nav_activity') },
    { id: 'card', icon: CreditCard, label: t('nav_card') },
    { id: 'account', icon: personal ? User : Building2, label: t('nav_account') },
  ];

  const LANGS = [['ht', 'Kreyòl'], ['fr', 'Français'], ['en', 'English']];

  // ---------- Ba anwo ----------
  const topBar = (
    <header className="sticky top-0 z-40 border-b backdrop-blur" style={{ background: dark ? 'rgba(17,26,43,.92)' : 'rgba(255,255,255,.92)', borderColor: K.border }}>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center gap-3">
        {dark ? (
          <span className="flex items-center gap-2"><img src="/brand/logo-symbol.png" alt="" className="h-8 w-auto" /><span className="text-[19px] font-extrabold tracking-tight" style={{ color: '#fff' }}>BLIC<span style={{ color: '#5FD3F5' }}>Pay</span></span></span>
        ) : <img src="/brand/logo-full.png" alt="BLICPay" className="h-8 w-auto" />}
        <span className="hidden sm:inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-bold"
          style={mode === 'personal' ? { background: K.skySoft, color: K.navy } : mode === 'pro' ? { background: 'linear-gradient(135deg,#FFC85A,#E8901C)', color: '#2A1A00' } : { background: K.navy, color: '#fff' }}>
          {mode === 'personal' ? <User size={13} /> : mode === 'pro' ? <BadgeCheck size={13} /> : <Building2 size={13} />}
          {theme.label[{ ht: 0, fr: 1, en: 2 }[lang] ?? 1]}
        </span>
        <nav className="hidden md:flex mx-auto items-center gap-1 p-1 rounded-full" style={{ background: K.bg }}>
          {NAV.map((n) => (
            <button key={n.id} onClick={() => setPage(n.id)}
              className="px-4 py-2 rounded-full text-sm font-semibold transition"
              style={activePage === n.id ? { background: K.navy, color: '#fff' } : { color: K.muted }}>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto md:ml-0 flex items-center gap-1.5">
          <div className="relative">
            <button onClick={() => { setLangOpen((v) => !v); setMenuOpen(false); }} className="h-10 px-3 rounded-full border flex items-center gap-1.5 text-sm font-semibold" style={{ borderColor: K.border }}>
              <Globe size={16} /> <span className="uppercase">{lang}</span>
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-40 rounded-2xl border shadow-xl p-1.5 z-50" style={{ background: K.card, borderColor: K.border }}>
                {LANGS.map(([code, name]) => (
                  <button key={code} onClick={() => { setLang(code); setLangOpen(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium flex justify-between"
                    style={lang === code ? { background: K.skySoft, color: K.navy } : {}}>
                    {name}{lang === code && <CheckCircle2 size={15} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative">
            <button onClick={() => { onToggleNotif?.(); setMenuOpen(false); setLangOpen(false); }} className="relative w-10 h-10 rounded-full border flex items-center justify-center" style={{ borderColor: K.border }} aria-label={t('notifications')}>
              <Bell size={17} />
              {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white" style={{ background: K.danger }}>{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </button>
            {showNotif && (
              <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl border shadow-xl p-2 z-50" style={{ background: K.card, borderColor: K.border }}>
                <p className="px-2 py-1.5 text-sm font-bold">{t('notifications')}</p>
                {notifications.length === 0 ? (
                  <p className="px-2 py-6 text-sm text-center" style={{ color: K.muted }}>{t('no_notifications')}</p>
                ) : notifications.slice(0, 20).map((n, i) => (
                  <div key={n.id || i} className="px-2 py-2.5 rounded-xl" style={!n.read ? { background: K.skySoft } : {}}>
                    <p className="text-sm font-semibold">{n.title}</p>
                    {n.body && <p className="text-xs mt-0.5" style={{ color: K.muted }}>{n.body}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => setDark(!dark)} className="w-10 h-10 rounded-full border flex items-center justify-center" style={{ borderColor: K.border }} title={dark ? t('theme_light') : t('theme_dark')} aria-label={dark ? t('theme_light') : t('theme_dark')}>
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button onClick={onSettings} className="hidden sm:flex w-10 h-10 rounded-full border items-center justify-center" style={{ borderColor: K.border }} aria-label={t('settings')}>
            <Settings size={17} />
          </button>
          <div className="relative">
            <button onClick={() => { setMenuOpen((v) => !v); setLangOpen(false); }} className="flex items-center gap-2 pl-1 pr-1 sm:pr-3 h-10 rounded-full border" style={{ borderColor: K.border }}>
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: `linear-gradient(135deg, ${K.navy}, ${K.sky})` }}>{initials(bizName)}</span>
              <span className="hidden lg:block text-left leading-tight">
                <span className="block text-sm font-semibold max-w-[150px] truncate">{bizName}</span>
                <span className="block text-[11px]" style={{ color: K.muted }}>{user?.clientId}</span>
              </span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border shadow-xl p-1.5 z-50" style={{ background: K.card, borderColor: K.border }}>
                <div className="px-3 py-2.5">
                  <p className="text-sm font-bold truncate">{bizName}</p>
                  <p className="text-xs" style={{ color: K.muted }}>{personal ? user?.email || user?.phone : user?.fullName} • {user?.clientId}</p>
                </div>
                {[
                  [personal ? User : Building2, t('nav_account'), () => setPage('account')],
                  [Settings, t('settings'), onSettings],
                  [Lock, t('change_password'), onChangePassword],
                  [HelpCircle, t('support'), onSupport],
                  ...(shell ? [] : [[Keyboard, t('keys_title'), () => setShowKeys(true)]]),
                ].map(([Icon, label, fn]) => (
                  <button key={label} onClick={() => { setMenuOpen(false); fn?.(); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium bp-row">
                    <Icon size={16} style={{ color: K.muted }} />{label}
                  </button>
                ))}
                <button onClick={onLogout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold bp-row" style={{ color: K.danger }}>
                  <LogOut size={16} />{t('logout')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );

  // ---------- Ray goch (gwo ekran) ----------
  const sideRail = (
    <aside className="hidden xl:flex flex-col items-center gap-2 w-[72px] shrink-0 pt-6 sticky top-16 h-[calc(100vh-64px)]">
      {NAV.map((n) => (
        <button key={n.id} onClick={() => setPage(n.id)} title={n.label}
          className="w-11 h-11 rounded-2xl flex items-center justify-center transition"
          style={activePage === n.id ? { background: K.navy, color: '#fff' } : { color: K.muted, background: K.card, border: `1px solid ${K.border}` }}>
          <n.icon size={19} />
        </button>
      ))}
      <div className="mt-auto mb-6 flex flex-col gap-2">
        <button onClick={onSupport} title={t('support')} className="w-11 h-11 rounded-2xl flex items-center justify-center border" style={{ color: K.muted, background: K.card, borderColor: K.border }}><HelpCircle size={19} /></button>
        <button onClick={onLogout} title={t('logout')} className="w-11 h-11 rounded-2xl flex items-center justify-center border" style={{ color: K.danger, background: K.card, borderColor: K.border }}><LogOut size={19} /></button>
      </div>
    </aside>
  );

  // ---------- Nav anba (telefòn) ----------
  const bottomNav = (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t px-2 pb-[env(safe-area-inset-bottom)]" style={{ background: K.card, borderColor: K.border }}>
      <div className="flex">
        {NAV.map((n) => (
          <button key={n.id} onClick={() => setPage(n.id)} className="flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold"
            style={{ color: activePage === n.id ? K.navy : K.muted }}>
            <span className="w-10 h-7 rounded-full flex items-center justify-center" style={activePage === n.id ? { background: K.skySoft } : {}}><n.icon size={18} /></span>
            {n.label}
          </button>
        ))}
      </div>
    </nav>
  );

  const pageHeader = (title, sub, right) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight" style={{ color: K.ink }}>{title}</h1>
        {sub && <p className="text-sm mt-1" style={{ color: K.muted }}>{sub}</p>}
      </div>
      {right}
    </div>
  );







  const ctx = { hidden, setHidden, setReceipt, cardReveal, toggleCard, dark, personal, mode, theme, usd, verified, kycPending, t, lang, user, token, apiFetch, flash, balance, ops, months, stats, recentPeople, types, biz, profile, bizStatus, approved, bizName, loading, load, search, setSearch, setPage, setShowReceive, describe, dateFmt, timeFmt, hello, firstName, isIn, isOut, pageHeader, onDeposit, onWithdraw, onTransfer, onKyc, onSettings, onSupport, onChangePassword, onLogout, onServices, onToken, setShowDevices };

  return (
    <div className="min-h-screen w-full" style={{ background: K.bg, color: K.ink }} onClick={() => { if (menuOpen) setMenuOpen(false); if (langOpen) setLangOpen(false); }}>
      <style>{`
        @keyframes bpShimmer { 0% { background-position: -200px 0; } 100% { background-position: 200px 0; } }
        .bp-skel { background: linear-gradient(90deg, ${K.border} 0%, ${dark ? '#24324D' : '#F3F6FA'} 50%, ${K.border} 100%); background-size: 400px 100%; animation: bpShimmer 1.2s ease-in-out infinite; }
        .bp-skel-dark { background: linear-gradient(90deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.22) 50%, rgba(255,255,255,.10) 100%); background-size: 400px 100%; }
        .bp-row:hover { background: ${K.hover}; }
        @media (prefers-reduced-motion: reduce) { .bp-skel { animation: none; } }
      `}</style>
      {topBar}
      <div className="max-w-[1440px] mx-auto flex">
        {sideRail}
        <main className="flex-1 min-w-0 px-4 lg:px-6 xl:pl-2 pt-6 pb-28 md:pb-10">
          {shell && <div className="max-w-2xl mx-auto">{children}</div>}
          {!shell && page === 'dashboard' && <DashboardPage ctx={ctx} />}
          {!shell && page === 'analytics' && <AnalyticsPage ctx={ctx} />}
          {!shell && page === 'activity' && <ActivityPage ctx={ctx} />}
          {!shell && page === 'card' && <CardPage ctx={ctx} />}
          {!shell && page === 'account' && (personal ? <PersonalAccountPage ctx={ctx} /> : <AccountPage ctx={ctx} />)}
        </main>
      </div>
      {bottomNav}
      {showReceive && <ReceiveModal ctx={ctx} />}
      {showDevices && <DevicesModal ctx={ctx} onClose={() => setShowDevices(false)} />}
      {receipt && <ReceiptModal ctx={ctx} op={receipt} onClose={() => setReceipt(null)} />}
      {cardGate && <PinGate ctx={ctx} onClose={() => setCardGate(false)} onOk={() => { setCardGate(false); setCardReveal(true); }} />}
      {showKeys && (
        <Modal onClose={() => setShowKeys(false)} width="max-w-sm">
          <p className="text-lg font-bold flex items-center gap-2"><Keyboard size={18} />{t('keys_title')}</p>
          <div className="mt-4 space-y-2">
            {[['/', t('k_search')], ['D', t('deposit')], ['R', t('withdraw')], ['T', t('transfer')], ['H', t('k_hide')], ['1 – 5', t('k_pages')], ['?', t('keys_title')]].map(([k, label]) => (
              <div key={k} className="flex items-center justify-between text-sm">
                <span>{label}</span>
                <kbd className="min-w-[28px] h-7 px-2 rounded-lg border text-xs font-bold flex items-center justify-center" style={{ borderColor: K.border, background: K.bg }}>{k}</kbd>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
