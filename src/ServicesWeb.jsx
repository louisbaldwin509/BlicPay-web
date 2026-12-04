import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Clock, Copy, Gift, Loader2, Lock, ShieldCheck, Smartphone } from 'lucide-react';

// Sèvis BLICPay sou sit la: rechaj telefòn (Digicel/Natcom) + kat kado (Amazon, eBay, Netflix)
// via backend /services (Reloadly). Kliyan an peye ak balans BLICPay li.

const C = { bg: '#F4F6FA', card: '#FFFFFF', border: '#E6E9F0', ink: '#0B1B33', muted: '#6B7684', navy: '#143A73', sky: '#29B6E8', mint: '#1E9E7C', amber: '#D98B1D', danger: '#D14343' };
const fontDisplay = { fontFamily: "'Manrope', sans-serif" };
const LOGOS = { digicel: '/brands/digicel.png', natcom: '/brands/natcom.png', amazon: '/brands/amazon.png', ebay: '/brands/ebay.png', netflix: '/brands/netflix.png' };
const brandKey = (n) => Object.keys(LOGOS).find((k) => String(n || '').toLowerCase().includes(k)) || null;
const money = (n) => Number(n || 0).toLocaleString('fr-FR').replace(/ /g, ' ');
const prettyPhone = (p) => { const d = String(p || '').replace(/^509/, ''); return d.length === 8 ? `${d.slice(0, 4)} ${d.slice(4)}` : d; };

const L = {
  title: ['Sèvis', 'Services', 'Services'],
  sub: ['Peye ak balans BLICPay ou', 'Payez avec votre solde BLICPay', 'Pay with your BLICPay balance'],
  back: ['Retounen', 'Retour', 'Back'],
  tabAir: ['Rechaj telefòn', 'Recharge téléphone', 'Phone top-up'],
  tabGift: ['Kat kado', 'Cartes cadeaux', 'Gift cards'],
  phone: ['NIMEWO TELEFÒN', 'NUMÉRO DE TÉLÉPHONE', 'PHONE NUMBER'],
  detecting: ['N ap chèche operatè a…', 'Détection de l’opérateur…', 'Detecting operator…'],
  detectFail: ['Nou pa rive idantifye operatè nimewo sa a.', 'Opérateur introuvable pour ce numéro.', 'Could not identify this number’s operator.'],
  amount: ['MONTAN RECHAJ LA', 'MONTANT DE LA RECHARGE', 'TOP-UP AMOUNT'],
  range: ['Ant {min} ak {max} HTG', 'Entre {min} et {max} HTG', 'Between {min} and {max} HTG'],
  received: ['Ap rive sou telefòn nan', 'Crédité sur le téléphone', 'Credited to the phone'],
  fee: ['Frè', 'Frais', 'Fee'],
  free: ['Gratis', 'Gratuit', 'Free'],
  total: ['Total pou peye', 'Total à payer', 'Total to pay'],
  available: ['Disponib: {amount} HTG', 'Disponible : {amount} HTG', 'Available: {amount} HTG'],
  cont: ['Kontinye', 'Continuer', 'Continue'],
  quoting: ['N ap kalkile pri a…', 'Calcul du prix…', 'Calculating price…'],
  pinTitle: ['Konfime ak kòd PIN ou', 'Confirmez avec votre code PIN', 'Confirm with your PIN'],
  pinPh: ['PIN 4 chif', 'PIN à 4 chiffres', '4-digit PIN'],
  pay: ['Peye {amount} HTG', 'Payer {amount} HTG', 'Pay {amount} HTG'],
  edit: ['Modifye', 'Modifier', 'Edit'],
  errBalance: ['Ou pa gen ase lajan sou balans ou.', 'Solde insuffisant.', 'Insufficient balance.'],
  errPin: ['Antre kòd PIN 4 chif ou.', 'Entrez votre code PIN à 4 chiffres.', 'Enter your 4-digit PIN.'],
  airDone: ['Rechaj voye!', 'Recharge envoyée !', 'Top-up sent!'],
  airDoneTo: ['{amount} HTG sou {phone} ({op})', '{amount} HTG sur le {phone} ({op})', '{amount} HTG to {phone} ({op})'],
  processing: ['N ap trete l…', 'En cours de traitement…', 'Processing…'],
  processingBody: ['Operasyon an ap fini. N ap voye yon notifikasyon ba ou. Si li pa pase, lajan an ap remèt sou balans ou.', 'L’opération est en cours. Vous recevrez une notification. En cas d’échec, l’argent sera remis sur votre solde.', 'Your order is processing. You’ll get a notification. If it fails, the money returns to your balance.'],
  done: ['Fini', 'Terminer', 'Done'],
  giftSub: ['Kat ameriken (USD)', 'Cartes américaines (USD)', 'US cards (USD)'],
  giftFail: ['Kat kado yo pa disponib kounye a.', 'Les cartes cadeaux sont indisponibles pour le moment.', 'Gift cards are unavailable right now.'],
  from: ['Apati {amount} HTG', 'À partir de {amount} HTG', 'From {amount} HTG'],
  value: ['VALÈ KAT LA', 'VALEUR DE LA CARTE', 'CARD VALUE'],
  other: ['Lòt valè', 'Autre valeur', 'Other value'],
  rangeUsd: ['Ant ${min} ak ${max}', 'Entre {min} $ et {max} $', 'Between ${min} and ${max}'],
  cardValue: ['Valè kat la', 'Valeur de la carte', 'Card value'],
  giftDone: ['Kat ou pare!', 'Votre carte est prête !', 'Your card is ready!'],
  code: ['KÒD KAT LA', 'CODE DE LA CARTE', 'CARD CODE'],
  cpin: ['PIN KAT LA', 'PIN DE LA CARTE', 'CARD PIN'],
  copy: ['Kopye', 'Copier', 'Copy'],
  copied: ['Kopye!', 'Copié !', 'Copied!'],
  howTo: ['KIJAN POU ITILIZE L', 'COMMENT L’UTILISER', 'HOW TO REDEEM'],
  keepSafe: ['Pa pataje kòd la ak pèsonn. Ou ka jwenn li ankò nan « Dènye acha ».', 'Ne partagez ce code avec personne. Vous le retrouverez dans « Achats récents ».', 'Don’t share this code. You can find it again under “Recent purchases”.'],
  codeLater: ['Kòd la ap parèt isit la depi li disponib.', 'Le code s’affichera ici dès qu’il sera disponible.', 'The code will appear here once available.'],
  recent: ['Dènye acha', 'Achats récents', 'Recent purchases'],
  st_success: ['Reyisi', 'Réussi', 'Successful'],
  st_processing: ['Ap trete', 'En cours', 'Processing'],
  st_refunded: ['Ranbouse', 'Remboursé', 'Refunded'],
  locale: ['fr-HT', 'fr-FR', 'en-US'],
  unavail: ['Pa disponib', 'Indisponible', 'Unavailable'],
  unavailBody: ['Sèvis sa a pa disponib pou kounye a. Eseye ankò pita.', 'Ce service est momentanément indisponible. Réessayez plus tard.', 'This service is temporarily unavailable. Please try again later.'],
  amountOff: ['Montan sa a pa disponib kounye a. Chwazi yon montan pi piti.', 'Ce montant est indisponible pour le moment. Choisissez un montant plus petit.', 'This amount is unavailable right now. Choose a smaller amount.'],
  maxNow: ['Maksimòm kounye a: {max} HTG', 'Maximum actuellement : {max} HTG', 'Current maximum: {max} HTG'],
  testMode: ['MÒD TÈS — Reloadly sandbox: kòd ak rechaj yo pa vre, men balans BLICPay ou ap debite. Se ekip la sèlman ki wè paj sa a.', 'MODE TEST — Reloadly sandbox : les codes et recharges sont fictifs, mais votre solde BLICPay est bien débité. Seule l’équipe voit cette page.', 'TEST MODE — Reloadly sandbox: codes and top-ups are not real, but your BLICPay balance is debited. Only the team sees this page.'],
  lockedT: ['Verifye kont ou anvan', 'Vérifiez d’abord votre compte', 'Verify your account first'],
  lockedD: ['Pou achte rechaj oswa kat kado, kont ou dwe verifye (KYC).', 'Pour acheter une recharge ou une carte cadeau, votre compte doit être vérifié (KYC).', 'To buy top-ups or gift cards, your account must be verified (KYC).'],
  verify: ['Verifye kont mwen', 'Vérifier mon compte', 'Verify my account'],
  n_amazon: ['Kat Amazon US — sèvi sou amazon.com sèlman.', 'Carte Amazon US — utilisable uniquement sur amazon.com.', 'Amazon US card — valid on amazon.com only.'],
  n_ebay: ['Kat eBay US — sèvi sou ebay.com sèlman.', 'Carte eBay US — utilisable uniquement sur ebay.com.', 'eBay US card — valid on ebay.com only.'],
  n_netflix: ['Kont Netflix ou dwe fakire an dola ameriken (USD) pou kat la mache.', 'Votre compte Netflix doit être facturé en dollars américains (USD) pour que la carte fonctionne.', 'Your Netflix account must be billed in US dollars (USD) for the card to work.'],
};
const IDX = { ht: 0, fr: 1, en: 2 };

function Brand({ name, uri, size = 44, Icon = Gift }) {
  const k = brandKey(name);
  const src = k ? LOGOS[k] : uri;
  const round = k === 'natcom';
  if (!src) return <span className="inline-flex items-center justify-center shrink-0 text-white" style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), background: `linear-gradient(135deg, ${C.sky}, ${C.navy})` }}><Icon size={Math.round(size * 0.46)} /></span>;
  return (
    <span className="inline-flex items-center justify-center shrink-0 overflow-hidden bg-white" style={{ width: size, height: size, borderRadius: round ? size : Math.round(size * 0.28), border: round ? 0 : `1px solid ${C.border}`, padding: round ? 0 : Math.round(size * 0.12) }}>
      <img src={src} alt="" className="w-full h-full object-contain" />
    </span>
  );
}

const Row = ({ label, value, strong }) => (
  <div className="flex items-center justify-between gap-3 text-sm">
    <span style={{ color: C.muted }}>{label}</span>
    <span className={strong ? 'font-extrabold text-[17px]' : 'font-semibold'} style={{ color: C.ink, ...(strong ? fontDisplay : {}) }}>{value}</span>
  </div>
);

function CopyBox({ label, value, t }) {
  const [ok, setOk] = useState(false);
  return (
    <div>
      <p className="text-[11px] font-bold tracking-wider mb-1.5" style={{ color: C.muted }}>{label}</p>
      <button onClick={() => { navigator.clipboard?.writeText(value); setOk(true); setTimeout(() => setOk(false), 1800); }} className="bp-btn w-full flex items-center gap-3 rounded-xl px-4 py-3.5 text-left" style={{ background: '#F1F5F9', border: `1px solid ${C.border}` }}>
        <span className="flex-1 font-extrabold tracking-[0.12em] text-[17px] select-all" style={{ ...fontDisplay, color: C.ink }}>{value}</span>
        <span className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: ok ? C.mint : C.navy }}>{ok ? <Check size={16} /> : <Copy size={16} />}{ok ? t('copied') : t('copy')}</span>
      </button>
    </div>
  );
}

export default function ServicesWeb({ token, apiFetch, lang = 'ht', balance = 0, verified, onBack, onKyc, onPaid, initialTab = 'airtime', sandbox = false }) {
  const i = IDX[lang] ?? 0;
  const t = (k, vars) => { let s = (L[k] || [k])[i] ?? L[k][0]; if (vars) Object.entries(vars).forEach(([a, b]) => { s = s.replace(`{${a}}`, b); }); return s; };
  const [tab, setTab] = useState(initialTab);
  const [step, setStep] = useState('form'); // form | pin | done
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pin, setPin] = useState('');
  const [result, setResult] = useState(null);

  // ---- Rechaj
  const [phone, setPhone] = useState('');
  const [det, setDet] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [detectErr, setDetectErr] = useState(false);
  const [amount, setAmount] = useState('');
  const [aQuote, setAQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const digits = phone.replace(/\D/g, '').replace(/^509(?=\d{8}$)/, '');
  const num = Math.round(Number(amount) || 0);
  const opts = det?.options;
  const inRange = !!opts && num > 0 && (opts.type === 'FIXED' ? opts.values.includes(num) : num >= opts.min && num <= opts.max);
  // Montan kont Reloadly BLICPay la pa ka kouvri kounye a
  const isOff = (v) => !!opts && (opts.type === 'FIXED' ? !!opts.unavailable?.includes(v) : opts.maxAvailable != null && v > opts.maxAvailable);
  const serviceOff = det?.available === false;
  const amountOff = inRange && isOff(num);

  useEffect(() => {
    setDet(null); setAQuote(null); setDetectErr(false);
    if (digits.length !== 8) return undefined;
    let off = false; setDetecting(true);
    const tm = setTimeout(() => {
      apiFetch(`/services/airtime/detect?phone=${digits}`, { token }).then((r) => !off && setDet(r)).catch(() => !off && setDetectErr(true)).finally(() => !off && setDetecting(false));
    }, 300);
    return () => { off = true; clearTimeout(tm); };
  }, [digits]);

  useEffect(() => {
    setAQuote(null);
    if (!det || !inRange || det.available === false || isOff(num)) return undefined;
    let off = false; setQuoting(true);
    const tm = setTimeout(() => {
      apiFetch('/services/airtime/quote', { method: 'POST', token, body: { operatorId: det.operator.id, amountHtg: num } })
        .then((r) => !off && setAQuote(r.quote)).catch((e) => !off && setError(e.message)).finally(() => !off && setQuoting(false));
    }, 350);
    return () => { off = true; clearTimeout(tm); };
  }, [det, num, inRange]);

  // ---- Kat kado
  const [products, setProducts] = useState(null);
  const [orders, setOrders] = useState([]);
  const [sel, setSel] = useState(null);
  const [value, setValue] = useState(null);
  const [custom, setCustom] = useState('');
  const [gQuote, setGQuote] = useState(null);
  const unitPrice = custom ? Number(custom.replace(',', '.')) : value;

  const loadGift = () => {
    apiFetch('/services/giftcards', { token }).then((r) => setProducts(r.products)).catch(() => setProducts([]));
    apiFetch('/services/orders', { token }).then((r) => setOrders(r.orders.filter((o) => o.kind === 'giftcard').slice(0, 8))).catch(() => {});
  };
  useEffect(() => { if (tab === 'gift' && products === null) loadGift(); }, [tab]);

  useEffect(() => {
    setGQuote(null);
    if (!sel || !unitPrice || unitPrice <= 0) return undefined;
    const known = sel.prices.find((p) => p.unitPrice === unitPrice);
    if (known?.available === false) return undefined;
    if (known) { setGQuote(known); return undefined; }
    const d = sel.denominations;
    if (d.type === 'RANGE' && (unitPrice < d.min || unitPrice > d.max)) return undefined;
    let off = false; setQuoting(true);
    const tm = setTimeout(() => {
      apiFetch('/services/giftcards/quote', { method: 'POST', token, body: { productId: sel.productId, unitPrice } })
        .then((r) => !off && setGQuote(r.quote)).catch((e) => !off && setError(e.message)).finally(() => !off && setQuoting(false));
    }, 400);
    return () => { off = true; clearTimeout(tm); };
  }, [sel, unitPrice]);

  const notice = (p) => { const k = brandKey(`${p.brand} ${p.name}`); return k && L[`n_${k}`] ? t(`n_${k}`) : p.notice; };
  const quote = tab === 'airtime' ? aQuote : gQuote;

  const goPin = () => {
    setError('');
    if (!quote) return;
    if (quote.totalHtg > balance) return setError(t('errBalance'));
    setPin(''); setStep('pin');
  };

  const pay = async () => {
    if (!/^\d{4}$/.test(pin)) return setError(t('errPin'));
    setBusy(true); setError('');
    try {
      await apiFetch('/pin/verify', { method: 'POST', token, body: { pin } });
      const r = tab === 'airtime'
        ? await apiFetch('/services/airtime', { method: 'POST', token, body: { phone: digits, operatorId: det.operator.id, amountHtg: num, pin } })
        : await apiFetch('/services/giftcards', { method: 'POST', token, body: { productId: sel.productId, unitPrice: gQuote.unitPrice, pin } });
      setResult(r.order);
      onPaid?.(r.order);
      setStep('done');
    } catch (e) {
      setError(e.message); setPin('');
    } finally { setBusy(false); }
  };

  const reset = () => { setStep('form'); setResult(null); setError(''); setPin(''); setAmount(''); setPhone(''); setSel(null); setCustom(''); if (tab === 'gift') loadGift(); };

  const chip = (on) => ({ background: on ? C.navy : C.card, color: on ? '#fff' : C.navy, border: `1px solid ${on ? C.navy : C.border}` });
  const card = { background: C.card, border: `1px solid ${C.border}` };

  if (!verified) {
    return (
      <div className="fadein px-5 pb-10 pt-2">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm mb-4" style={{ color: C.muted }}><ArrowLeft size={15} /> {t('back')}</button>
        <div className="rounded-2xl p-7 text-center" style={card}>
          <span className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: '#FBF0DE' }}><Lock size={24} color="#946115" /></span>
          <p className="mt-4 text-lg font-extrabold" style={fontDisplay}>{t('lockedT')}</p>
          <p className="mt-1.5 text-sm" style={{ color: C.muted }}>{t('lockedD')}</p>
          <button onClick={onKyc} className="bp-btn mt-5 w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.sky})` }}><ShieldCheck size={17} />{t('verify')}</button>
        </div>
      </div>
    );
  }

  // ---------- Rezilta ----------
  if (step === 'done' && result) {
    const ok = result.status === 'success';
    return (
      <div className="fadein px-5 pb-10 pt-8 text-center">
        <div className="flex justify-center">{ok ? <Brand name={result.operatorName || result.productName} size={76} Icon={tab === 'airtime' ? Smartphone : Gift} /> : <span className="w-[76px] h-[76px] rounded-3xl flex items-center justify-center" style={{ background: '#FBF0DE' }}><Clock size={34} color={C.amber} /></span>}</div>
        <h2 className="mt-5" style={{ ...fontDisplay, fontWeight: 800, fontSize: 24 }}>{ok ? (tab === 'airtime' ? t('airDone') : t('giftDone')) : t('processing')}</h2>
        {ok && tab === 'airtime' ? <p className="mt-2 text-[15px]" style={{ color: C.muted }}>{t('airDoneTo', { amount: money(num), phone: prettyPhone(digits), op: det?.operator.name || '' })}</p> : null}
        {ok && tab === 'gift' ? <p className="mt-2 text-[15px]" style={{ color: C.muted }}>{result.productName} · ${result.faceValueUsd}</p> : null}
        {!ok ? <p className="mt-2 text-sm" style={{ color: C.muted }}>{t('processingBody')}</p> : null}
        {ok && tab === 'gift' ? (
          <div className="mt-6 rounded-2xl p-5 space-y-4 text-left" style={card}>
            {result.cardNumber ? <CopyBox label={t('code')} value={result.cardNumber} t={t} /> : null}
            {result.pinCode ? <CopyBox label={t('cpin')} value={result.pinCode} t={t} /> : null}
            {!result.cardNumber && !result.pinCode ? <p className="text-sm" style={{ color: C.muted }}>{t('codeLater')}</p> : null}
            {result.redeemInstructions ? <div><p className="text-[11px] font-bold tracking-wider" style={{ color: C.muted }}>{t('howTo')}</p><p className="mt-1 text-sm" style={{ color: C.muted }}>{result.redeemInstructions}</p></div> : null}
            <p className="text-xs" style={{ color: C.amber }}>{t('keepSafe')}</p>
          </div>
        ) : null}
        <button onClick={reset} className="bp-btn mt-6 w-full py-3.5 rounded-xl font-bold text-white" style={{ background: C.navy }}>{t('done')}</button>
      </div>
    );
  }

  // ---------- PIN ----------
  if (step === 'pin' && quote) {
    return (
      <div className="fadein px-5 pb-10 pt-2">
        <button onClick={() => setStep('form')} className="flex items-center gap-1.5 text-sm mb-4" style={{ color: C.muted }}><ArrowLeft size={15} /> {t('edit')}</button>
        <div className="rounded-2xl p-5 space-y-2.5" style={card}>
          {tab === 'airtime' ? (
            <>
              <div className="flex items-center gap-3 pb-2"><Brand name={det.operator.name} uri={det.operator.logo} size={40} Icon={Smartphone} /><div><p className="font-bold">{det.operator.name}</p><p className="text-xs" style={{ color: C.muted }}>+509 {prettyPhone(digits)}</p></div></div>
              <Row label={t('received')} value={`${money(quote.amountHtg)} HTG`} />
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 pb-2"><Brand name={sel.brand || sel.name} uri={sel.logo} size={40} /><div><p className="font-bold">{sel.brand || sel.name}</p><p className="text-xs" style={{ color: C.muted }}>${quote.unitPrice} USD</p></div></div>
              <Row label={t('cardValue')} value={`${money(quote.faceHtg)} HTG`} />
            </>
          )}
          <Row label={t('fee')} value={quote.feeHtg ? `${money(quote.feeHtg)} HTG` : t('free')} />
          <div className="h-px" style={{ background: C.border }} />
          <Row label={t('total')} value={`${money(quote.totalHtg)} HTG`} strong />
        </div>
        <p className="mt-6 text-sm font-semibold text-center">{t('pinTitle')}</p>
        <input autoFocus type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} onKeyDown={(e) => e.key === 'Enter' && pay()} placeholder={t('pinPh')}
          className="mt-3 w-full text-center tracking-[0.8em] text-2xl font-extrabold py-3.5 rounded-xl outline-none focus:ring-4" style={{ ...card, ...fontDisplay }} />
        {error ? <p className="mt-3 text-sm text-center" style={{ color: C.danger }}>{error}</p> : null}
        <button onClick={pay} disabled={busy || pin.length !== 4} className="bp-btn mt-5 w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.sky})` }}>
          {busy ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}{t('pay', { amount: money(quote.totalHtg) })}
        </button>
      </div>
    );
  }

  // ---------- Fòm ----------
  const suggestions = !opts ? [] : opts.type === 'FIXED' ? opts.values.slice(0, 8) : [100, 250, 500, 1000, 2500].filter((v) => v >= opts.min && v <= opts.max);
  return (
    <div className="fadein px-5 pb-10 pt-2">
      <button onClick={sel && tab === 'gift' ? () => { setSel(null); setCustom(''); setError(''); } : onBack} className="flex items-center gap-1.5 text-sm mb-4" style={{ color: C.muted }}><ArrowLeft size={15} /> {t('back')}</button>
      <h2 style={{ ...fontDisplay, fontWeight: 800, fontSize: 22 }}>{t('title')}</h2>
      <p className="mt-1 text-sm" style={{ color: C.muted }}>{t('sub')}</p>
      {sandbox ? <p className="mt-3 rounded-xl px-4 py-3 text-xs font-semibold" style={{ background: '#FEF3C7', color: '#92400E', border: '1px solid #FCD34D' }}>{t('testMode')}</p> : null}
      <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-xl" style={{ background: '#E9EDF3' }}>
        {[['airtime', 'tabAir', Smartphone], ['gift', 'tabGift', Gift]].map(([k, l, Icon]) => (
          <button key={k} onClick={() => { setTab(k); setError(''); setSel(null); }} className="flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold" style={tab === k ? { background: '#fff', color: C.navy, boxShadow: '0 2px 8px -4px rgba(11,27,51,.3)' } : { color: C.muted }}><Icon size={16} />{t(l)}</button>
        ))}
      </div>
      {error ? <p className="mt-4 rounded-xl px-4 py-3 text-sm" style={{ background: '#FDECEC', color: C.danger }}>{error}</p> : null}

      {tab === 'airtime' ? (
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-xs font-semibold mb-1.5" style={{ color: C.muted }}>{t('phone')}</p>
            <div className="flex items-center rounded-xl overflow-hidden" style={card}>
              <span className="px-3.5 py-3.5 text-sm font-semibold" style={{ background: '#F1F5F9', borderRight: `1px solid ${C.border}` }}>🇭🇹 +509</span>
              <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, '').slice(0, 14))} placeholder="3712 3456" inputMode="tel" className="flex-1 min-w-0 px-4 py-3.5 text-lg font-bold tracking-wider outline-none" style={fontDisplay} />
            </div>
            {detecting ? <p className="mt-2 text-xs flex items-center gap-1.5" style={{ color: C.muted }}><Loader2 size={13} className="animate-spin" />{t('detecting')}</p>
              : detectErr ? <p className="mt-2 text-xs" style={{ color: C.danger }}>{t('detectFail')}</p>
              : det ? (
                <div className="mt-2.5 rounded-xl p-3 flex items-center gap-3" style={card}>
                  <Brand name={det.operator.name} uri={det.operator.logo} size={42} Icon={Smartphone} />
                  <div><p className="font-bold text-[15px]">{det.operator.name}</p><p className="text-xs" style={{ color: C.muted }}>+509 {prettyPhone(digits)}</p></div>
                </div>
              ) : null}
          </div>
          {det && opts ? (
            <div>
              <p className="text-xs font-semibold mb-1.5" style={{ color: C.muted }}>{t('amount')}</p>
              {opts.type === 'RANGE' ? (
                <div className="flex items-center rounded-xl px-4" style={card}>
                  <input value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} placeholder="0" inputMode="numeric" className="flex-1 min-w-0 py-3 text-3xl font-extrabold outline-none" style={fontDisplay} />
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: '#E4F6FC', color: C.navy }}>HTG</span>
                </div>
              ) : null}
              <div className="mt-2.5 flex flex-wrap gap-2">
                {suggestions.map((v) => { const off = isOff(v); return <button key={v} disabled={off} onClick={() => setAmount(String(v))} className="bp-btn px-4 py-2 rounded-full text-sm font-semibold disabled:cursor-not-allowed" style={off ? { background: '#F1F5F9', color: '#94A3B8', border: `1px solid ${C.border}`, textDecoration: 'line-through' } : chip(num === v)}>{money(v)}</button>; })}
              </div>
              {opts.type === 'RANGE' ? <p className="mt-2 text-xs" style={{ color: C.muted }}>{t('range', { min: money(opts.min), max: money(opts.max) })}</p> : null}
              {serviceOff ? <p className="mt-3 rounded-xl px-4 py-3 text-sm flex items-center gap-2" style={{ background: '#F1F5F9', color: C.ink }}><Clock size={16} color={C.muted} />{t('unavailBody')}</p>
                : amountOff ? <p className="mt-2 text-xs" style={{ color: C.danger }}>{t('amountOff')}{opts.type === 'RANGE' && opts.maxAvailable != null ? ` ${t('maxNow', { max: money(opts.maxAvailable) })}` : ''}</p> : null}
            </div>
          ) : null}
          {quoting ? <p className="text-xs flex items-center gap-1.5" style={{ color: C.muted }}><Loader2 size={13} className="animate-spin" />{t('quoting')}</p> : aQuote ? (
            <div className="rounded-2xl p-4 space-y-2.5" style={card}>
              <Row label={t('received')} value={`${money(aQuote.amountHtg)} HTG`} />
              <Row label={t('fee')} value={aQuote.feeHtg ? `${money(aQuote.feeHtg)} HTG` : t('free')} />
              <div className="h-px" style={{ background: C.border }} />
              <Row label={t('total')} value={`${money(aQuote.totalHtg)} HTG`} strong />
            </div>
          ) : null}
        </div>
      ) : !sel ? (
        <div className="mt-5">
          {products === null ? <div className="py-10 flex justify-center"><Loader2 className="animate-spin" color={C.navy} /></div>
            : products.length === 0 ? <p className="rounded-xl p-5 text-sm text-center" style={{ ...card, color: C.muted }}>{t('giftFail')}</p>
            : (
              <div className="space-y-2.5">
                {products.map((p) => { const off = p.available === false; return (
                  <button key={p.productId} disabled={off} onClick={() => { setSel(p); setValue((p.prices.find((x) => x.available !== false) || p.prices[0])?.unitPrice ?? null); setCustom(''); setError(''); }} className="bp-btn w-full rounded-2xl p-3.5 flex items-center gap-3.5 text-left disabled:cursor-not-allowed" style={{ ...card, opacity: off ? 0.55 : 1 }}>
                    <Brand name={p.brand || p.name} uri={p.logo} size={48} />
                    <div className="flex-1"><p className="font-bold">{p.brand || p.name}</p>{off ? <p className="text-xs" style={{ color: C.muted }}>{t('unavailBody')}</p> : p.prices[0] ? <p className="text-xs" style={{ color: C.muted }}>{t('from', { amount: money(Math.min(...p.prices.filter((x) => x.available !== false).map((x) => x.totalHtg))) })}</p> : null}</div>
                    {off ? <span className="px-2.5 py-1 rounded-full text-[11px] font-bold" style={{ background: '#F1F5F9', color: C.muted, border: `1px solid ${C.border}` }}>{t('unavail')}</span> : <ChevronRight size={17} color={C.muted} />}
                  </button>
                ); })}
              </div>
            )}
          {orders.length ? (
            <div className="mt-7">
              <p className="font-bold mb-2.5">{t('recent')}</p>
              <div className="rounded-2xl overflow-hidden" style={card}>
                {orders.map((o, n) => (
                  <OrderRow key={o.id} o={o} first={n === 0} t={t} token={token} apiFetch={apiFetch} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl p-4 flex items-center gap-3.5" style={card}>
            <Brand name={sel.brand || sel.name} uri={sel.logo} size={52} />
            <div><p className="font-bold">{sel.name}</p><p className="text-xs mt-0.5" style={{ color: C.amber }}>{notice(sel)}</p></div>
          </div>
          <div>
            <p className="text-xs font-semibold mb-1.5" style={{ color: C.muted }}>{t('value')}</p>
            <div className="flex flex-wrap gap-2">
              {(sel.denominations.type === 'FIXED' ? sel.denominations.values : sel.prices.map((p) => p.unitPrice)).map((v) => (
                <button key={v} disabled={sel.prices.find((x) => x.unitPrice === v)?.available === false} onClick={() => { setCustom(''); setValue(v); }} className="bp-btn px-4 py-2 rounded-full text-sm font-semibold disabled:cursor-not-allowed" style={sel.prices.find((x) => x.unitPrice === v)?.available === false ? { background: '#F1F5F9', color: '#94A3B8', border: `1px solid ${C.border}`, textDecoration: 'line-through' } : chip(!custom && value === v)}>${v}</button>
              ))}
            </div>
            {sel.denominations.type === 'RANGE' ? (
              <div className="mt-2.5">
                <div className="flex items-center gap-2 rounded-xl px-4" style={card}><span className="font-bold" style={{ color: C.muted }}>$</span><input value={custom} onChange={(e) => setCustom(e.target.value.replace(/[^\d.,]/g, ''))} placeholder={t('other')} inputMode="decimal" className="flex-1 min-w-0 py-3 text-lg font-bold outline-none" /></div>
                <p className="mt-1.5 text-xs" style={{ color: C.muted }}>{t('rangeUsd', { min: sel.denominations.min, max: sel.denominations.max })}</p>
              </div>
            ) : null}
          </div>
          {quoting ? <p className="text-xs flex items-center gap-1.5" style={{ color: C.muted }}><Loader2 size={13} className="animate-spin" />{t('quoting')}</p> : gQuote ? (
            <div className="rounded-2xl p-4 space-y-2.5" style={card}>
              <Row label={t('cardValue')} value={`$${gQuote.unitPrice} ≈ ${money(gQuote.faceHtg)} HTG`} />
              <Row label={t('fee')} value={`${money(gQuote.feeHtg)} HTG`} />
              <div className="h-px" style={{ background: C.border }} />
              <Row label={t('total')} value={`${money(gQuote.totalHtg)} HTG`} strong />
            </div>
          ) : null}
        </div>
      )}

      {(tab === 'airtime' || sel) ? (
        <>
          <p className="mt-4 text-xs" style={{ color: C.muted }}>{t('available', { amount: money(balance) })}</p>
          <button onClick={goPin} disabled={!quote || quoting} className="bp-btn mt-3 w-full py-3.5 rounded-xl font-bold text-white disabled:opacity-50" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.sky})` }}>{t('cont')}</button>
        </>
      ) : null}
    </div>
  );
}

// Yon acha nan lis la — klike pou wè kòd la.
function OrderRow({ o, first, t, token, apiFetch }) {
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(null);
  const tone = o.status === 'success' ? [C.mint, '#E3F5EF'] : o.status === 'refunded' ? [C.danger, '#FDECEC'] : [C.amber, '#FBF0DE'];
  const toggle = () => { setOpen(!open); if (!full && o.status === 'success') apiFetch(`/services/orders/${o.id}`, { token }).then((r) => setFull(r.order)).catch(() => {}); };
  return (
    <div style={{ borderTop: first ? 0 : `1px solid ${C.border}` }}>
      <button onClick={toggle} className="w-full flex items-center gap-3 p-3.5 text-left">
        <Brand name={o.productName} size={36} />
        <div className="flex-1 min-w-0"><p className="text-sm font-semibold truncate">{o.productName}{o.faceValueUsd ? ` · $${o.faceValueUsd}` : ''}</p><p className="text-xs" style={{ color: C.muted }}>{new Date(o.createdAt).toLocaleString(t('locale'), { dateStyle: 'medium', timeStyle: 'short' })}</p></div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ background: tone[1], color: tone[0] }}>{t(`st_${o.status}`)}</span>
      </button>
      {open && full ? (
        <div className="px-3.5 pb-4 space-y-3">
          {full.cardNumber ? <CopyBox label={t('code')} value={full.cardNumber} t={t} /> : null}
          {full.pinCode ? <CopyBox label={t('cpin')} value={full.pinCode} t={t} /> : null}
          {!full.cardNumber && !full.pinCode ? <p className="text-sm" style={{ color: C.muted }}>{t('codeLater')}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
