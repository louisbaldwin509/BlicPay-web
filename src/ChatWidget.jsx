import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Loader2, MessageCircle, Send, ShieldCheck, X } from 'lucide-react';

// Bul chat BLICPay (stil Zendesk) — an bas a dwat sou tout paj piblik yo.
// Konvèsasyon yo anrejistre sou sèvè BLICPay (/chat) epi ekip la reponn nan panno admin lan.

const API = 'https://api.blicpayht.com';
const STORE = 'blicpay_chat_v1';
const C = { navy: '#143A73', deep: '#0A1F45', night: '#06122B', cyan: '#22D3EE', sky: '#0891B2', ink: '#0B1B33', muted: '#5D6B7E', border: '#E6EAF1', bg: '#F5F8FC' };
const font = { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" };

const L = {
  hello: ['Bonjou 👋', 'Bonjour 👋', 'Hi there 👋'],
  how: ['Kijan nou ka ede w jodi a?', 'Comment pouvons-nous vous aider ?', 'How can we help you today?'],
  send: ['Voye yon mesaj ba nou', 'Envoyez-nous un message', 'Send us a message'],
  sendSub: ['Ekip BLICPay la ap reponn ou isit la', 'L’équipe BLICPay vous répond ici', 'The BLICPay team replies right here'],
  resume: ['Kontinye konvèsasyon an', 'Reprendre la conversation', 'Continue the conversation'],
  faq: ['Kesyon moun poze plis', 'Questions fréquentes', 'Frequently asked questions'],
  faqSub: ['Jwenn repons rapid', 'Trouvez une réponse rapide', 'Find a quick answer'],
  wa: ['Ekri nou sou WhatsApp', 'Écrivez-nous sur WhatsApp', 'Message us on WhatsApp'],
  team: ['Sipò BLICPay', 'Support BLICPay', 'BLICPay Support'],
  teamSub: ['Ekip la reponn isit la', 'L’équipe vous répond ici', 'The team replies here'],
  name: ['Non konplè', 'Nom complet', 'Full name'],
  email: ['Adrès imèl', 'Adresse e-mail', 'Email address'],
  msg: ['Mesaj ou', 'Votre message', 'Your message'],
  formT: ['Anvan nou kòmanse', 'Avant de commencer', 'Before we start'],
  formS: ['Ban nou non ou ak imèl ou pou nou ka reponn ou, menm si ou fèmen paj la.', 'Indiquez votre nom et votre e-mail pour que nous puissions vous répondre, même si vous quittez la page.', 'Share your name and email so we can reply, even if you leave the page.'],
  start: ['Kòmanse konvèsasyon an', 'Démarrer la conversation', 'Start the conversation'],
  errName: ['Tanpri mete non ou.', 'Veuillez indiquer votre nom.', 'Please enter your name.'],
  errEmail: ['Tanpri mete yon adrès imèl valab.', 'Veuillez indiquer une adresse e-mail valide.', 'Please enter a valid email address.'],
  errMsg: ['Ekri mesaj ou.', 'Écrivez votre message.', 'Write your message.'],
  teaser: ['Bonjou 👋 Ou gen yon kesyon? Ekri nou isit la.', 'Bonjour 👋 Une question ? Écrivez-nous ici.', 'Hi 👋 Got a question? Message us here.'],
  ph: ['Ekri mesaj ou…', 'Écrivez votre message…', 'Write your message…'],
  intro: ['Poze kesyon ou — nou la pou ede w.', 'Posez votre question — nous sommes là pour vous aider.', 'Ask your question — we’re here to help.'],
  agent: ['Ekip BLICPay', 'Équipe BLICPay', 'BLICPay team'],
  you: ['Ou', 'Vous', 'You'],
  err: ['Mesaj la pa pase. Eseye ankò.', 'Le message n’est pas parti. Réessayez.', 'Message not sent. Try again.'],
  closed: ['Konvèsasyon sa a fèmen. Ekri ankò pou relouvri l.', 'Cette conversation est terminée. Écrivez pour la rouvrir.', 'This conversation was closed. Write to reopen it.'],
  powered: ['Chat sekirize pa BLICPay', 'Chat sécurisé par BLICPay', 'Secure chat by BLICPay'],
  open: ['Louvri chat la', 'Ouvrir le chat', 'Open chat'],
  on: ['An liy · n ap reponn ou nan kèk minit', 'En ligne · réponse en quelques minutes', 'Online · we reply in minutes'],
  off: ['Pa an liy · repons pa imèl', 'Hors ligne · réponse par e-mail', 'Offline · reply by email'],
  offForm: ['Nou pa an liy kounye a. Kite mesaj ou: n ap reponn ou pa imèl depi nou tounen.', 'Nous sommes hors ligne pour le moment. Laissez votre message : nous vous répondrons par e-mail dès notre retour.', 'We’re offline right now. Leave a message and we’ll reply by email as soon as we’re back.'],
  privacy: ['Pa janm voye kòd PIN ou oswa modpas ou nan chat la.', 'N’envoyez jamais votre code PIN ni votre mot de passe dans le chat.', 'Never send your PIN or password in the chat.'],
};
const IDX = { ht: 0, fr: 1, en: 2 };

const readStore = () => { try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { return null; } };
const writeStore = (v) => { try { v ? localStorage.setItem(STORE, JSON.stringify(v)) : localStorage.removeItem(STORE); } catch { /* navigatè prive */ } };

const timeOf = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function ChatWidget({ lang = 'fr', onFaq }) {
  const i = IDX[lang] ?? 1;
  const t = (k) => (L[k] || [k])[i];
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('home'); // home | chat
  const [conv, setConv] = useState(() => readStore()); // { id, key }
  const [msgs, setMsgs] = useState([]);
  const [status, setStatus] = useState('open');
  const [unread, setUnread] = useState(0);
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const listRef = useRef(null);
  const [shown, setShown] = useState(false); // bouton an parèt apre paj la chaje
  const [hide, setHide] = useState(false); // kache pandan w ap desann paj la
  const [teaser, setTeaser] = useState(false);
  const [online, setOnline] = useState(true);

  // Èske ekip la an liy? (dapre orè a nan panèl admin lan)
  useEffect(() => {
    let stop = false;
    const check = () => fetch(`${API}/chat/status`).then((r) => r.json()).then((j) => { if (!stop && typeof j.online === 'boolean') setOnline(j.online); }).catch(() => {});
    check(); const id = setInterval(check, open ? 60000 : 300000);
    return () => { stop = true; clearInterval(id); };
  }, [open]);

  useEffect(() => {
    const a = setTimeout(() => setShown(true), 1200);
    let seen = false; try { seen = sessionStorage.getItem('bp_chat_teaser') === '1'; } catch { /* */ }
    const b = seen || readStore() ? null : setTimeout(() => setTeaser(true), 7000);
    return () => { clearTimeout(a); if (b) clearTimeout(b); };
  }, []);
  useEffect(() => {
    let last = window.scrollY; let idle;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 6 && y > 200) setHide(true); else if (y < last - 6) setHide(false);
      last = y; clearTimeout(idle); idle = setTimeout(() => setHide(false), 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); clearTimeout(idle); };
  }, []);
  const closeTeaser = () => { setTeaser(false); try { sessionStorage.setItem('bp_chat_teaser', '1'); } catch { /* */ } };
  const away = !open && (!shown || hide);

  // Rale mesaj yo (vit lè panèl la louvri, dousman lè li fèmen pou badj la)
  useEffect(() => {
    if (!conv) return undefined;
    let stop = false;
    const pull = async () => {
      try {
        const reading = open && view === 'chat';
        const r = await fetch(`${API}/chat/conversations/${conv.id}?key=${conv.key}${reading ? '&read=1' : ''}`);
        if (r.status === 404) { writeStore(null); setConv(null); setMsgs([]); return; }
        const j = await r.json();
        if (stop) return;
        setMsgs(j.messages || []); setStatus(j.status); setUnread(reading ? 0 : j.unread || 0);
      } catch { /* rezo — n ap eseye ankò */ }
    };
    pull();
    const id = setInterval(pull, open && view === 'chat' ? 4000 : 30000);
    return () => { stop = true; clearInterval(id); };
  }, [conv, open, view]);

  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [msgs, view, open]);

  const send = async () => {
    const body = text.trim();
    if (busy) return;
    if (!conv) {
      if (name.trim().length < 2) return setErr(t('errName'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setErr(t('errEmail'));
    }
    if (!body) return setErr(conv ? '' : t('errMsg'));
    setBusy(true); setErr('');
    try {
      if (!conv) {
        const r = await fetch(`${API}/chat/conversations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: body, name: name.trim(), email: email.trim(), lang, page: window.location.pathname }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        const c = { id: j.id, key: j.key }; writeStore(c); setConv(c); setMsgs(j.messages); setStatus('open');
      } else {
        const r = await fetch(`${API}/chat/conversations/${conv.id}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: conv.key, message: body }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        setMsgs((m) => [...m, j.message]); setStatus('open');
      }
      setText('');
    } catch (e) { setErr(e.message || t('err')); } finally { setBusy(false); }
  };

  const last = [...msgs].reverse().find((m) => m.sender !== 'system');
  const Avatar = ({ size = 36 }) => (
    <span className="relative inline-flex items-center justify-center rounded-full bg-white shrink-0" style={{ width: size, height: size, boxShadow: '0 0 0 2px rgba(255,255,255,.25)' }}>
      <img src="/brand/logo-symbol.png" alt="" style={{ width: size * 0.7, height: size * 0.7 }} className="object-contain" />
      <span className="absolute -right-0.5 -bottom-0.5 w-3 h-3 rounded-full border-2 border-white" style={{ background: online ? '#10B981' : '#94A3B8' }} />
    </span>
  );

  return (
    <div style={font}>
      {/* panèl la */}
      {open && (
        <div className="fixed z-[60] inset-0 sm:inset-auto sm:right-6 sm:bottom-24 sm:w-[380px] sm:h-[min(640px,calc(100vh-130px))] sm:rounded-[22px] bg-white flex flex-col overflow-hidden" style={{ boxShadow: '0 30px 80px -20px rgba(6,18,43,.45), 0 0 0 1px rgba(11,27,51,.06)', animation: 'bpChatIn .22s cubic-bezier(.22,1,.36,1)' }}>
          {view === 'home' ? (
            <>
              <div className="relative px-6 pt-6 pb-16 text-white" style={{ background: `radial-gradient(400px 220px at 90% -20%, rgba(34,211,238,.35), transparent 60%), linear-gradient(160deg, ${C.night}, ${C.deep} 55%, ${C.navy})` }}>
                <div className="flex items-center justify-between">
                  <img src="/brand/logo-full.png" alt="BLICPay" className="h-7 w-auto brightness-0 invert" />
                  <button onClick={() => setOpen(false)} aria-label="Fermer" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"><X size={18} /></button>
                </div>
                <p className="mt-7 text-[26px] font-extrabold leading-tight">{t('hello')}</p>
                <p className="text-[19px] font-bold leading-snug text-white/80">{t('how')}</p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-semibold" style={{ background: 'rgba(255,255,255,.12)', color: 'rgba(255,255,255,.9)' }}>
                  <span className="relative flex w-2 h-2">{online && <span className="absolute inset-0 rounded-full animate-ping" style={{ background: '#34D399', opacity: 0.7 }} />}<span className="relative w-2 h-2 rounded-full" style={{ background: online ? '#34D399' : '#CBD5E1' }} /></span>
                  {t(online ? 'on' : 'off')}
                </p>
              </div>
              <div className="relative z-10 flex-1 overflow-y-auto px-4 -mt-10 pb-4 space-y-3" style={{ background: 'transparent' }}>
                <button onClick={() => setView('chat')} className="w-full text-left rounded-2xl bg-white p-4 flex items-center gap-3 hover:shadow-md transition" style={{ boxShadow: '0 10px 30px -14px rgba(11,27,51,.35)', border: `1px solid ${C.border}` }}>
                  {conv && last ? (
                    <>
                      <Avatar size={40} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14.5px] font-bold" style={{ color: C.ink }}>{t('resume')}</p>
                        <p className="text-[13px] truncate" style={{ color: C.muted }}>{last.sender === 'visitor' ? `${t('you')} : ` : ''}{last.body}</p>
                      </div>
                      {unread ? <span className="min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold text-white flex items-center justify-center" style={{ background: '#E11D48' }}>{unread}</span> : <ChevronRight size={18} color={C.muted} />}
                    </>
                  ) : (
                    <>
                      <div className="flex-1">
                        <p className="text-[14.5px] font-bold" style={{ color: C.ink }}>{t('send')}</p>
                        <p className="text-[13px]" style={{ color: C.muted }}>{t('sendSub')}</p>
                      </div>
                      <span className="w-9 h-9 rounded-full flex items-center justify-center text-white" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.sky})` }}><Send size={16} /></span>
                    </>
                  )}
                </button>
                {onFaq && (
                  <button onClick={() => { setOpen(false); onFaq(); }} className="w-full text-left rounded-2xl bg-white p-4 flex items-center gap-3 hover:shadow-md transition" style={{ border: `1px solid ${C.border}` }}>
                    <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#EAF6FA' }}><BookOpen size={17} color={C.sky} /></span>
                    <div className="flex-1"><p className="text-[14.5px] font-bold" style={{ color: C.ink }}>{t('faq')}</p><p className="text-[13px]" style={{ color: C.muted }}>{t('faqSub')}</p></div>
                    <ChevronRight size={18} color={C.muted} />
                  </button>
                )}
                <a href="https://wa.me/13073460474" target="_blank" rel="noopener noreferrer" className="w-full text-left rounded-2xl bg-white p-4 flex items-center gap-3 hover:shadow-md transition" style={{ border: `1px solid ${C.border}` }}>
                  <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#E7F8EE' }}><MessageCircle size={17} color="#16A34A" /></span>
                  <div className="flex-1"><p className="text-[14.5px] font-bold" style={{ color: C.ink }}>{t('wa')}</p><p className="text-[13px]" style={{ color: C.muted }}>+1 307 346 0474</p></div>
                  <ArrowRight size={17} color={C.muted} />
                </a>
              </div>
              <p className="py-3 flex items-center justify-center gap-1.5 text-[11.5px] font-medium border-t" style={{ color: C.muted, borderColor: C.border }}><ShieldCheck size={13} strokeWidth={2.2} color={C.sky} />{t('powered')}</p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 px-3 py-3 text-white" style={{ background: `linear-gradient(160deg, ${C.deep}, ${C.navy})` }}>
                <button onClick={() => setView('home')} aria-label="Retour" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"><ArrowLeft size={19} /></button>
                <Avatar size={38} />
                <div className="flex-1 min-w-0"><p className="text-[15px] font-bold leading-tight">{t('team')}</p><p className="text-[12px] text-white/70 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full" style={{ background: online ? '#34D399' : '#CBD5E1' }} />{t(online ? 'on' : 'off')}</p></div>
                <button onClick={() => setOpen(false)} aria-label="Fermer" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"><X size={18} /></button>
              </div>
              <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5" style={{ background: C.bg }}>
                {!conv && (
                  <div className="rounded-2xl bg-white p-4" style={{ border: `1px solid ${C.border}`, boxShadow: '0 10px 30px -18px rgba(11,27,51,.35)' }}>
                    <div className="flex items-center gap-2.5"><Avatar size={32} /><p className="text-[15px] font-bold" style={{ color: C.ink }}>{t('formT')}</p></div>
                    <p className="mt-2 text-[13px] leading-snug" style={{ color: C.muted }}>{t('formS')}</p>
                    {!online && <p className="mt-3 rounded-xl px-3 py-2 text-[12.5px] leading-snug" style={{ background: '#F1F5F9', color: C.ink }}>{t('offForm')}</p>}
                    <div className="mt-4 space-y-3">
                      {[['name', name, setName, 'text', 'name', 80], ['email', email, setEmail, 'email', 'email', 160]].map(([k, v, set, type, ac, max]) => (
                        <label key={k} className="block">
                          <span className="block text-[12px] font-semibold mb-1" style={{ color: C.ink }}>{t(k)} <span style={{ color: '#E11D48' }}>*</span></span>
                          <input value={v} onChange={(e) => { set(e.target.value); setErr(''); }} type={type} autoComplete={ac} maxLength={max} required className="w-full h-10 rounded-xl px-3 text-[14px] outline-none focus:ring-2 focus:ring-cyan-200" style={{ border: `1px solid ${C.border}`, color: C.ink }} />
                        </label>
                      ))}
                      <label className="block">
                        <span className="block text-[12px] font-semibold mb-1" style={{ color: C.ink }}>{t('msg')} <span style={{ color: '#E11D48' }}>*</span></span>
                        <textarea value={text} onChange={(e) => { setText(e.target.value); setErr(''); }} rows={3} maxLength={2000} className="w-full rounded-xl px-3 py-2 text-[14px] outline-none resize-none focus:ring-2 focus:ring-cyan-200" style={{ border: `1px solid ${C.border}`, color: C.ink }} />
                      </label>
                    </div>
                    {err && <p className="mt-2 text-[12.5px]" style={{ color: '#E11D48' }}>{err}</p>}
                    <button onClick={send} disabled={busy} className="mt-4 w-full h-11 rounded-xl font-bold text-[14px] text-white flex items-center justify-center gap-2 disabled:opacity-60" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.sky})` }}>
                      {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}{t('start')}
                    </button>
                  </div>
                )}
                {msgs.map((m, n) => {
                  const mine = m.sender === 'visitor';
                  const showAv = !mine && (n === msgs.length - 1 || msgs[n + 1]?.sender === 'visitor');
                  return (
                    <div key={m.id} className={`flex gap-2 items-end ${mine ? 'justify-end' : ''}`}>
                      {!mine && (showAv ? <Avatar size={28} /> : <span className="w-7 shrink-0" />)}
                      <div className={`max-w-[80%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                        {m.sender === 'agent' && <span className="text-[11px] font-semibold mb-0.5 ml-1" style={{ color: C.muted }}>{m.agentName || t('agent')}</span>}
                        <div className={`px-3.5 py-2.5 text-[14px] leading-snug whitespace-pre-wrap break-words rounded-2xl ${mine ? 'rounded-br-md text-white' : 'rounded-bl-md bg-white'}`} style={mine ? { background: `linear-gradient(135deg, ${C.navy}, #1E5AA8)` } : { color: C.ink, border: `1px solid ${C.border}` }}>{m.body}</div>
                        <span className="text-[10.5px] mt-0.5 mx-1" style={{ color: '#94A3B8' }}>{timeOf(m.createdAt)}</span>
                      </div>
                    </div>
                  );
                })}
                {status === 'closed' && <p className="text-center text-[12px] py-2" style={{ color: C.muted }}>{t('closed')}</p>}
              </div>
              {conv && <div className="border-t bg-white px-3 pt-2.5 pb-3" style={{ borderColor: C.border }}>
                {err && <p className="text-[12px] mb-1.5" style={{ color: '#E11D48' }}>{err}</p>}
                <div className="flex items-end gap-2 rounded-2xl px-3 py-2" style={{ border: `1px solid ${C.border}`, background: '#FAFBFD' }}>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} rows={1} maxLength={2000} placeholder={t('ph')}
                    className="flex-1 resize-none bg-transparent outline-none text-[14px] leading-snug max-h-28 py-1.5" style={{ color: C.ink }} />
                  <button onClick={send} disabled={!text.trim() || busy} aria-label="Envoyer" className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 disabled:opacity-40 transition" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.sky})` }}>
                    {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  </button>
                </div>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-[10.5px]" style={{ color: '#94A3B8' }}><ShieldCheck size={12} strokeWidth={2.2} />{t('privacy')}</p>
              </div>}
            </>
          )}
        </div>
      )}

      {/* bouton bul la */}
      {teaser && !open && !away && (
        <div className="fixed z-[61] right-5 sm:right-6 bottom-[92px] sm:bottom-[96px] w-[250px] rounded-2xl bg-white p-3.5 pr-8 cursor-pointer" onClick={() => { closeTeaser(); setOpen(true); }} style={{ boxShadow: '0 18px 40px -16px rgba(6,18,43,.45), 0 0 0 1px rgba(11,27,51,.06)', animation: 'bpChatIn .3s cubic-bezier(.22,1,.36,1)' }}>
          <div className="flex items-start gap-2.5"><Avatar size={30} /><p className="text-[13.5px] leading-snug font-medium" style={{ color: C.ink }}>{t('teaser')}</p></div>
          <button onClick={(e) => { e.stopPropagation(); closeTeaser(); }} aria-label="Fermer" className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center hover:bg-slate-100"><X size={13} color={C.muted} /></button>
        </div>
      )}
      <button onClick={() => { closeTeaser(); setOpen((o) => !o); }} aria-label={t('open')} className={`fixed z-[61] right-5 bottom-5 sm:right-6 sm:bottom-6 w-[60px] h-[60px] rounded-full items-center justify-center text-white hover:scale-105 ${open ? 'hidden sm:flex' : 'flex'}`}
        style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.sky})`, boxShadow: '0 14px 34px -10px rgba(10,31,69,.65)', transform: away ? 'translateY(120px) scale(.6)' : 'none', opacity: away ? 0 : 1, transition: 'transform .45s cubic-bezier(.34,1.56,.64,1), opacity .3s' }}>
        <span className="transition-transform duration-200" style={{ transform: open ? 'rotate(90deg)' : 'none' }}>{open ? <X size={26} /> : <MessageCircle size={27} fill="rgba(255,255,255,.12)" />}</span>
        {!open && unread > 0 && <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full text-[12px] font-bold flex items-center justify-center border-2 border-white" style={{ background: '#E11D48' }}>{unread}</span>}
      </button>
      <style>{'@keyframes bpChatIn { from { opacity: 0; transform: translateY(14px) scale(.98); } to { opacity: 1; transform: none; } }'}</style>
    </div>
  );
}
