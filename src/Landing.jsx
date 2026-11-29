// Paj akèy piblik BLICPay — konsantre sou: kont rechajab, transfè BLICPay → BLICPay,
// peman (QR), ak kat vityèl/fizik. (Sòl, prè ak epay yo retire nan BLICPay.)
import React, { useEffect, useState } from 'react';
import {
  ArrowRight, ArrowLeftRight, BadgeCheck, Building2, Check, ChevronDown, CreditCard, Globe, Lock, Menu, KeyRound, Mail, AlertTriangle, MessageCircle, Target, Heart, Rocket, BookOpen,
  Phone, QrCode, ShieldCheck, Smartphone, Sparkles, Wallet, X, Fingerprint, Zap, ScanLine, Store,
  Briefcase, UserRound, ChevronRight, ArrowDownLeft, ArrowUpRight, Bell, Home, Clock, Banknote, LayoutGrid, Plus, Eye, Settings, Search, BarChart3, List, ChevronLeft, Copy, RefreshCw, UtensilsCrossed, Wrench, Bus, Users, FileText, Download } from 'lucide-react';
// Paj sit la ak adrès yo
const PAGE_PATH = { home: '/', plans: '/comptes', card: '/carte', topup: '/recharges', business: '/entreprises', bizapply: '/entreprises/demande', security: '/securite', help: '/aide', about: '/a-propos', terms: '/conditions', privacy: '/confidentialite' };
const API_BASE = 'https://api.blicpayht.com';
const PATH_PAGE = Object.fromEntries(Object.entries(PAGE_PATH).map(([k, v]) => [v, k]));
// Ikòn plan yo (Personnel / Pro / Entreprise)
// Foto paj Antrepriz: mete non fichye ki nan public/biz/ lè foto yo disponib
const BIZ_PHOTOS = {};
const PLAN_ICON = { personal: UserRound, pro: Store, business: Building2 };
const PLAN_GRAD = {
  personal: 'linear-gradient(135deg, #3CC4F0 0%, #1B78D6 100%)',
  pro: 'linear-gradient(135deg, #FFC85A 0%, #E8901C 100%)',
  business: 'linear-gradient(135deg, #2557A8 0%, #0A1F45 100%)',
};
const PLAN_SHADOW = {
  personal: '0 10px 22px -10px rgba(27,120,214,.7)',
  pro: '0 10px 22px -10px rgba(232,144,28,.8)',
  business: '0 10px 22px -10px rgba(10,31,69,.7)',
};

const C = {
  ink: '#0B1B33', muted: '#5D6B7E', border: '#E6EAF1', bg: '#F5F8FC',
  navy: '#143A73', navyDeep: '#0A1F45', night: '#06122B', sky: '#0891B2', cyan: '#22D3EE', mint: '#0E9F8A', amber: '#0891B2',
};
const display = { fontFamily: "'Manrope', sans-serif" };

// [kreyòl, français, english]
const D = {
  fxNewCard: ['Nouvo kat', 'Nouvelle carte', 'New card'],
  fxBasic: ['Esansyèl la', 'L’essentielle', 'The essential'],
  fxStandard: ['Pou chak jou', 'Pour tous les jours', 'For every day'],
  fxPremium: ['Eksklizif la', 'L’exclusive', 'The exclusive'],
  fxChoose: ['Chwazi', 'Choisir', 'Choose'],
  fxConfirm: ['Konfime', 'Confirmer', 'Confirm'],
  fxConfirmSub: ['Verifye nouvo kat ou anvan w kontinye.', 'Vérifiez votre nouvelle carte avant de continuer.', 'Review your new card before continuing.'],
  fxRowCard: ['Kat', 'Carte', 'Card'],
  fxRowNum: ['Nimewo', 'Numéro', 'Number'],
  fxRowExp: ['Ekspirasyon', 'Expiration', 'Expiry'],
  fxRowCvv: ['CVV', 'CVV', 'CVV'],
  fxRowHolder: ['Titilè', 'Titulaire', 'Holder'],
  fxRowType: ['Tip', 'Type', 'Type'],
  fxRowFrom: ['Rechaje ak', 'Rechargée par', 'Funded by'],
  fxVirtual: ['Vityèl', 'Virtuelle', 'Virtual'],
  fxBalance: ['Balans BLICPay', 'Solde BLICPay', 'BLICPay balance'],
  fxConfirmBtn: ['Konfime', 'Confirmer', 'Confirm'],
  fxDone: ['Kat ou pare!', 'Carte créée !', 'Card created!'],
  fxDoneSub: ['Kat Premium ou pare pou w peye an liy.', 'Votre carte Premium est prête pour vos paiements en ligne.', 'Your Premium card is ready for online payments.'],
  fxSeeCard: ['Wè kat mwen', 'Voir ma carte', 'See my card'],
  hpHi: ['Bonjou Isabelle', 'Bonjour Isabelle', 'Hello Isabelle'],
  hpTagline: ['Lajan w, an sekirite, toupatou.', 'Votre argent, en sécurité, partout.', 'Your money, safe, everywhere.'],
  hpWithdraw: ['Retrè', 'Retrait', 'Withdraw'],
  hpMore: ['Plis', 'Plus', 'More'],
  hpCardTitle: ['Kat vityèl BLICPay', 'Carte virtuelle BLICPay', 'BLICPay virtual card'],
  hpCardSoon: ['Byento disponib — peye an liy ak balans ou.', 'Bientôt disponible — payez en ligne avec votre solde.', 'Coming soon — pay online with your balance.'],
  hpSee: ['Wè', 'Voir', 'See'],
  hpHello: ['Bonjou 👋', 'Bonjour 👋', 'Hello 👋'],
  hpDeposit: ['Depoze', 'Déposer', 'Deposit'],
  hpSend: ['Voye', 'Envoyer', 'Send'],
  hpPay: ['Peye', 'Payer', 'Pay'],
  hpReceive: ['Resevwa', 'Recevoir', 'Receive'],
  hpRecent: ['Dènye tranzaksyon', 'Dernières transactions', 'Recent transactions'],
  hpAll: ['Wè tout', 'Tout voir', 'See all'],
  hpTx1: ['Rechaj MonCash', 'Recharge MonCash', 'MonCash top-up'],
  hpTx1s: ['Jodi a · 10:24', 'Aujourd’hui · 10:24', 'Today · 10:24'],
  hpTx2: ['Transfè bay Jean P.', 'Transfert à Jean P.', 'Transfer to Jean P.'],
  hpTx2s: ['Jodi a · 09:02', 'Aujourd’hui · 09:02', 'Today · 09:02'],
  hpTx3: ['Peman QR · Boutik Lakay', 'Paiement QR · Boutik Lakay', 'QR payment · Boutik Lakay'],
  hpTx3s: ['Yè · 17:40', 'Hier · 17:40', 'Yesterday · 17:40'],
  hpPaid: ['Peman QR', 'Paiement QR', 'QR payment'],
  hpPaidSub: ['Reyisi an 2 segonn', 'Réussi en 2 secondes', 'Done in 2 seconds'],
  dbNav1: ['Tablo bò', 'Tableau de bord', 'Dashboard'],
  dbNav2: ['Analiz', 'Analytique', 'Analytics'],
  dbNav3: ['Aktivite', 'Activité', 'Activity'],
  dbNav4: ['Kat', 'Carte', 'Card'],
  dbNav5: ['Kont', 'Compte', 'Account'],
  dbHello: ['Bon apremidi, Isabelle', 'Bon après-midi, Isabelle', 'Good afternoon, Isabelle'],
  dbSub: ['Swiv lajan aktivite w, peman kliyan w ak operasyon w an tan reyèl.', 'Suivez l’argent de votre activité, les paiements clients et vos opérations en temps réel.', 'Track your business money, customer payments and operations in real time.'],
  dbSearch: ['Chèche yon tranzaksyon', 'Rechercher une transaction', 'Search a transaction'],
  dbWallet: ['Bous Pwo', 'Portefeuille Pro', 'Pro wallet'],
  dbWalletSub: ['Lajan disponib pou operasyon w', 'Fonds disponibles pour vos opérations', 'Funds available for your operations'],
  dbVerified: ['Verifye', 'Vérifié', 'Verified'],
  dbAddFunds: ['Ajoute lajan', 'Ajouter des fonds', 'Add funds'],
  dbDeposit: ['Depoze', 'Déposer', 'Deposit'],
  dbWithdraw: ['Retire', 'Retirer', 'Withdraw'],
  dbTransfer: ['Transfè', 'Transfert', 'Transfer'],
  dbAvail: ['Balans disponib', 'Solde disponible', 'Available balance'],
  dbIn: ['Antre (30 jou)', 'Entrées (30 jours)', 'Inflows (30 days)'],
  dbInSub: ['+18 % sou 30 jou anvan', '+18 % vs 30 jours précédents', '+18% vs previous 30 days'],
  dbOut: ['Sòti (30 jou)', 'Sorties (30 jours)', 'Outflows (30 days)'],
  dbOutSub: ['−6 % sou 30 jou anvan', '−6 % vs 30 jours précédents', '−6% vs previous 30 days'],
  dbPending: ['Annatant', 'En attente', 'Pending'],
  dbPendingSub: ['2 operasyon', '2 opérations', '2 operations'],
  dbCard: ['Kat', 'Carte', 'Card'],
  dbCardSoon: ['Kat Pwo', 'Carte Pro', 'Pro card'],
  dbFlow: ['Flou trezori', 'Flux de trésorerie', 'Cash flow'],
  dbMonths: ['12 mwa', '12 mois', '12 months'],
  dbInTab: ['Antre', 'Entrées', 'In'],
  dbOutTab: ['Sòti', 'Sorties', 'Out'],
  dbNet: ['Nèt', 'Net', 'Net'],
  dbM: [['J', 'F', 'M', 'A', 'M', 'J', 'J', 'O', 'S', 'O', 'N', 'D'], ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']],
  dbLatest: ['Dènye peman', 'Derniers encaissements', 'Latest payments'],
  dbPay1: ['Peman QR · Marie J.', 'Paiement QR · Marie J.', 'QR payment · Marie J.'],
  dbPay1s: ['Jodi a · 14:32', 'Aujourd’hui · 14:32', 'Today · 14:32'],
  dbPay2: ['Peman QR · Jean-Robert', 'Paiement QR · Jean-Robert', 'QR payment · Jean-Robert'],
  dbPay2s: ['Jodi a · 11:05', 'Aujourd’hui · 11:05', 'Today · 11:05'],
  dbPay3: ['Peman QR · Nadège P.', 'Paiement QR · Nadège P.', 'QR payment · Nadège P.'],
  dbPay3s: ['Yè · 18:47', 'Hier · 18:47', 'Yesterday · 18:47'],
  dbPayQr: ['Peman QR', 'Paiement QR', 'QR payment'],
  dbNow: ['Kounye a', 'À l’instant', 'Just now'],
  dbLive: ['An dirèk', 'En direct', 'Live'],
  dbChip: ['Nouvo peman kliyan', 'Nouveau paiement client', 'New customer payment'],
  svAmount: ['Montan', 'Montant', 'Amount'],
  svTopUp: ['Rechaje', 'Recharger', 'Top up'],
  svCredited: ['Kont ou kredite', 'Compte crédité', 'Account credited'],
  svSpeed: ['pou yon transfè', 'par transfert', 'per transfer'],
  svFee: ['frè ant kliyan', 'de frais entre clients', 'fees between users'],
  svMerchant: ['Komèsan', 'Commerçant', 'Merchant'],
  svPaid: ['Peman reyisi', 'Paiement réussi', 'Payment successful'],
  svCards: ['Kat BLICPay', 'Cartes BLICPay', 'BLICPay cards'],
  svCardsD: ['Vityèl pou achte sou entènèt, fizik pou magazen — ak menm balans lan.', 'Virtuelle pour vos achats en ligne, physique en magasin — avec le même solde.', 'Virtual for online shopping, physical in stores — same balance.'],
  svSalesToday: ['Lavant semèn sa a', 'Ventes de la semaine', 'This week’s sales'],
  svThisMonth: ['mwa sa a', 'ce mois-ci', 'this month'],
  stA: ['pou voye lajan bay yon lòt kliyan', 'pour envoyer de l’argent à un client', 'to send money to another user'],
  stB: ['frè sou transfè BLICPay → BLICPay', 'de frais entre clients BLICPay', 'fees between BLICPay users'],
  stC: ['lang: Kreyòl, Franse, Angle', 'langues : créole, français, anglais', 'languages: Creole, French, English'],
  stD: ['aksè ak kont ou, sou telefòn ak òdinatè', 'accès à votre compte, mobile et web', 'access to your account, mobile and web'],
  secLead: ['Chak kont verifye, chak operasyon pwoteje pa PIN ou, epi ekip nou siveye retrè yo.', 'Chaque compte est vérifié, chaque opération est protégée par votre PIN, et notre équipe contrôle les retraits.', 'Every account is verified, every operation is protected by your PIN, and our team reviews withdrawals.'],
  bhBadge: ["Kont Pwo & Antrepriz", "Comptes Pro & Entreprise", "Pro & Business accounts"],
  bhTitleA: ["Fè biznis ou", "Faites encaisser", "Get your business"],
  bhTitleB: ["touche pi vit.", "votre commerce.", "paid faster."],
  bhSub: ["Resevwa peman QR, swiv lavant ou an tan reyèl epi jere kès ou nan yon sèl kote — pou ti komès kou pou gwo antrepriz.", "Recevez des paiements QR, suivez vos ventes en temps réel et gérez votre caisse au même endroit — du petit commerce à l’entreprise.", "Accept QR payments, track sales in real time and manage your cash in one place — from small shops to companies."],
  bhT1: ["Peman resevwa touswit", "Paiements reçus instantanément", "Payments received instantly"],
  bhT2: ["Badj verifye", "Badge vérifié", "Verified badge"],
  bhT3: ["Limit pi wo", "Plafonds plus élevés", "Higher limits"],
  bhPortfolio: ["Pòtfèy biznis", "Portefeuille professionnel", "Business wallet"],
  bhToday: ["Lavant jodi a", "Ventes du jour", "Today’s sales"],
  bhVsYesterday: ["pa rapò a yè", "vs hier", "vs yesterday"],
  bhScanPay: ["Eskane pou peye", "Scannez pour payer", "Scan to pay"],
  bwEyebrow: ["Pou ki moun", "Pour qui", "Who it’s for"],
  bwTitle: ["Fèt pou tout kalite biznis", "Pensé pour chaque type d’activité", "Built for every kind of business"],
  bw1t: ["Boutik & mache", "Boutiques & commerces", "Shops & stores"],
  bw1d: ["Kliyan yo peye ak QR, san monnen, san kach.", "Vos clients paient par QR, sans monnaie ni espèces.", "Customers pay by QR — no change, no cash."],
  bw2t: ["Restoran & manje", "Restaurants & snacks", "Restaurants & food"],
  bw2d: ["Kès rapid, menm lè gen anpil moun.", "Encaissement rapide, même aux heures de pointe.", "Fast checkout, even at rush hour."],
  bw3t: ["Vandè sou entènèt", "Vendeurs en ligne", "Online sellers"],
  bw3d: ["Voye yon lyen oswa yon QR sou WhatsApp, Instagram.", "Envoyez un QR ou un lien sur WhatsApp, Instagram.", "Share a QR or link on WhatsApp, Instagram."],
  bw4t: ["Atizan & sèvis", "Artisans & services", "Trades & services"],
  bw4d: ["Mekanisyen, kwafè, elektrisyen: touche apre travay la.", "Mécaniciens, coiffeurs, électriciens : payés sur place.", "Mechanics, barbers, electricians: paid on the spot."],
  bw5t: ["Transpò", "Transport", "Transport"],
  bw5d: ["Taksi, moto, livrezon: peman san kontak.", "Taxis, motos, livraisons : paiement sans contact.", "Taxis, motos, deliveries: contactless payment."],
  bw6t: ["Pwofesyon liberal", "Professions libérales", "Professionals"],
  bw6d: ["Doktè, avoka, konsiltan: fakti ak peman nan app la.", "Médecins, avocats, consultants : encaissez via l’app.", "Doctors, lawyers, consultants: get paid in the app."],
  bfEyebrow: ["Zouti pwo", "Outils pro", "Pro tools"],
  bfTitle: ["Tout sa biznis ou bezwen", "Tout ce dont votre activité a besoin", "Everything your business needs"],
  bf1t: ["Peman QR", "Paiements QR", "QR payments"],
  bf1d: ["Yon QR pou kès ou — kliyan an eskane, lajan an rantre sou kont ou touswit.", "Un QR pour votre caisse — le client scanne, l’argent arrive aussitôt sur votre compte.", "One QR for your counter — the customer scans, money lands instantly."],
  bf2t: ["Tablo lavant", "Tableau de bord des ventes", "Sales dashboard"],
  bf2d: ["Swiv lavant pa jou, semèn ak mwa, sou telefòn oswa sou òdinatè.", "Suivez vos ventes par jour, semaine et mois, sur mobile ou ordinateur.", "Track sales by day, week and month, on phone or desktop."],
  bf3t: ["Badj verifye", "Badge vérifié", "Verified badge"],
  bf3d: ["Non biznis ou parèt ak yon badj — kliyan yo konnen y ap peye bon moun.", "Votre nom s’affiche avec un badge — vos clients savent qu’ils paient la bonne personne.", "Your name shows a badge — customers know they’re paying the right business."],
  bf4t: ["Limit pi wo", "Plafonds plus élevés", "Higher limits"],
  bf4d: ["Resevwa ak voye plis lajan pase yon kont pèsonèl.", "Recevez et envoyez davantage qu’avec un compte personnel.", "Receive and send more than a personal account."],
  bf5t: ["Ekspò rapò", "Export des relevés", "Statement export"],
  bf5d: ["Telechaje tranzaksyon ou yo an CSV pou kontablite.", "Téléchargez vos transactions en CSV pour votre comptabilité.", "Download transactions as CSV for your accounting."],
  bf6t: ["Plizyè itilizatè", "Multi-utilisateurs", "Multiple users"],
  bf6d: ["Bay kesye ou yo aksè san yo pa wè tout kont lan (Antrepriz).", "Donnez accès à vos caissiers sans exposer tout le compte (Entreprise).", "Give cashiers access without exposing the whole account (Business)."],
  bsEyebrow: ["Kijan pou louvri", "Comment ouvrir", "How to open"],
  bsTitle: ["Kont ou pare an kèk etap", "Votre compte prêt en quelques étapes", "Your account in a few steps"],
  bsSub: ["Pwo: ouvè l dirèkteman nan app la. Antrepriz: ranpli fòmilè demann lan, yon konseye ap akonpaye w.", "Pro : ouverture directe dans l’app. Entreprise : remplissez le formulaire de demande, un conseiller vous accompagne.", "Pro: open it right in the app. Business: fill in the request form and an advisor will guide you."],
  bs1t: ["Chwazi kalite kont lan", "Choisissez le type de compte", "Choose the account type"],
  bs1d: ["Pwo pou travayè endepandan ak ti komès, Antrepriz pou sosyete.", "Pro pour indépendants et petits commerces, Entreprise pour les sociétés.", "Pro for freelancers and small shops, Business for companies."],
  bs2t: ["Ranpli enfòmasyon ak dokiman", "Renseignez infos et documents", "Add details and documents"],
  bs2d: ["Enfòmasyon biznis la ak dokiman ki nan lis la.", "Les informations de l’activité et les documents de la liste.", "Business information and the listed documents."],
  bs3t: ["Peye frè ouvèti a", "Réglez les frais d’ouverture", "Pay the opening fee"],
  bs3d: ["100 $ pou Pwo, 500 $ pou Antrepriz — yon sèl fwa.", "100 $ pour Pro, 500 $ pour Entreprise — une seule fois.", "$100 for Pro, $500 for Business — one time."],
  bs4t: ["Verifikasyon & aktivasyon", "Vérification & activation", "Review & activation"],
  bs4d: ["Nou verifye dosye a epi nou aktive kont ou — ou ka kòmanse touche.", "Nous vérifions le dossier puis activons votre compte — vous pouvez encaisser.", "We review your file and activate your account — start getting paid."],
  dcDocs: ["Dokiman pou bay", "Documents à fournir", "Documents required"],
  dcNif: ["Pyès idantite + NIF", "Pièce d’identité + NIF", "ID document + NIF"],
  dcAddr: ["Prèv adrès (mwens pase 3 mwa)", "Justificatif d’adresse (moins de 3 mois)", "Proof of address (under 3 months)"],
  dcBank: ["Relve bankè oswa mobil", "Relevé bancaire ou mobile", "Bank or mobile money statement"],
  dcProof: ["Prèv aktivite (foto boutik, kat biznis…)", "Preuve d’activité (photo du local, carte de visite…)", "Proof of activity (shop photo, business card…)"],
  dcProNote: ["Pou travayè endepandan ak ti komès.", "Pour indépendants et petits commerces.", "For freelancers and small shops."],
  dcStatuts: ["Estati sosyete a", "Statuts de la société", "Articles of incorporation"],
  dcNifPat: ["NIF ak patant sosyete a", "NIF et patente de la société", "Company NIF and trade licence (patente)"],
  dcMci: ["Enskripsyon MCI / Moniteur", "Immatriculation MCI / Moniteur", "MCI registration / Moniteur"],
  dcRep: ["Idantite reprezantan legal la", "Pièce d’identité du représentant légal", "Legal representative’s ID"],
  dcUbo: ["Lis benefisyè efektif yo (≥ 25 %)", "Liste des bénéficiaires effectifs (≥ 25 %)", "Beneficial owners list (≥ 25%)"],
  dcBizNote: ["Pou sosyete anrejistre (SA, SARL, LLC…).", "Pour les sociétés immatriculées (SA, SARL, LLC…).", "For registered companies (SA, SARL, LLC…)."],
  bcTitle: ["Pare pou touche ak BLICPay?", "Prêt à encaisser avec BLICPay ?", "Ready to get paid with BLICPay?"],
  bcSub: ["Louvri kont biznis ou jodi a, dirèkteman nan app la.", "Ouvrez votre compte professionnel dès aujourd’hui, directement dans l’app.", "Open your business account today, right in the app."],
  btr1t: ["Idantite verifye", "Identité vérifiée", "Verified identity"],
  btr1d: ["Chak kont verifye anvan aktivasyon", "Chaque compte vérifié avant activation", "Every account verified before activation"],
  btr2t: ["PIN sou chak peman", "PIN à chaque paiement", "PIN on every payment"],
  btr2d: ["Okenn operasyon san kòd ou", "Aucune opération sans votre code", "No operation without your code"],
  btr3t: ["Dokiman chifre", "Documents chiffrés", "Encrypted documents"],
  btr3d: ["Verifye pa ekip nou an", "Vérifiés par notre équipe", "Reviewed by our team"],
  btr4t: ["Peye an goud", "Payé en gourdes", "Paid in gourdes"],
  btr4d: ["Nan to BRH jou a", "Au taux BRH du jour", "At the daily BRH rate"],
  bpEyebrow: ["Kijan kliyan ou peye", "Comment vos clients paient", "How your customers pay"],
  bpTitle: ["3 segonn nan kès ou", "3 secondes à votre caisse", "3 seconds at your counter"],
  bpSub: ["Pa gen machin, pa gen monnen pou bay. Kliyan an sèvi ak app BLICPay li.", "Pas de terminal, pas de monnaie à rendre. Le client utilise son app BLICPay.", "No terminal, no change to give. Customers use their BLICPay app."],
  bp1t: ["Kliyan an eskane QR ou", "Le client scanne votre QR", "The customer scans your QR"],
  bp1d: ["Sou kontwa a, sou yon afich oswa voye l sou WhatsApp.", "Sur le comptoir, sur une affiche ou envoyé sur WhatsApp.", "On the counter, on a poster or sent on WhatsApp."],
  bp2t: ["Li wè non biznis ou", "Il voit le nom de votre commerce", "They see your business name"],
  bp2d: ["Ak badj verifye a, li konfime montan an ak PIN oswa Face ID.", "Avec le badge vérifié, il confirme le montant par PIN ou Face ID.", "With the verified badge, they confirm by PIN or Face ID."],
  bp3t: ["Ou resevwa lajan an touswit", "Vous êtes payé immédiatement", "You’re paid instantly"],
  bp3d: ["Notifikasyon sou telefòn ou, epi lavant lan parèt nan tablo a.", "Notification sur votre téléphone, et la vente apparaît dans votre tableau de bord.", "A notification on your phone, and the sale shows in your dashboard."],
  bpAmount: ["Montan pou peye", "Montant à payer", "Amount to pay"],
  bpConfirm: ["Konfime peman an", "Confirmer le paiement", "Confirm payment"],
  bpDate: ["Samdi 28 novanm", "Samedi 28 novembre", "Saturday, November 28"],
  bpNow: ["kounye a", "maintenant", "now"],
  bpNotif: ["Ou resevwa 1 250 HTG nan men Marie J.", "Vous avez reçu 1 250 HTG de Marie J.", "You received 1,250 HTG from Marie J."],
  bpReceipt: ["Resi anrejistre nan istorik ou", "Reçu enregistré dans votre historique", "Receipt saved to your history"],
  bqTitle: ["Sa biznis yo vle konnen", "Ce que les commerçants demandent", "What businesses ask"],
  bq1: ["Ki diferans ant kont Pwo ak kont Antrepriz?", "Quelle différence entre Pro et Entreprise ?", "What’s the difference between Pro and Business?"],
  ba1: ["Pwo se pou travayè endepandan ak ti komès ki pa anrejistre kòm sosyete. Antrepriz se pou sosyete anrejistre (SA, SARL, ONG, koperativ…) — li gen limit ki pi wo ak non sosyete a ki parèt.", "Pro s’adresse aux indépendants et petits commerces. Entreprise s’adresse aux sociétés enregistrées (S.A., SNC, ONG, coopératives…) avec les plafonds les plus élevés et le nom officiel de la société.", "Pro is for freelancers and small shops. Business is for registered companies (S.A., SNC, NGOs, co-ops…) with the highest limits and the official company name."],
  bq2: ["Konbyen sa koute?", "Combien ça coûte ?", "How much does it cost?"],
  ba2: ["Frè ouvèti a peye yon sèl fwa: 100 $ US pou Pwo, 500 $ US pou Antrepriz, an goud nan to BRH jou a. Pa gen abònman chak mwa.", "Les frais d’ouverture sont payés une seule fois : 100 $ US pour Pro, 500 $ US pour Entreprise, en gourdes au taux BRH du jour. Aucun abonnement mensuel.", "A one-time opening fee: US$100 for Pro, US$500 for Business, paid in gourdes at the daily BRH rate. No monthly subscription."],
  bq3: ["Èske kliyan mwen bezwen BLICPay?", "Mon client doit-il avoir BLICPay ?", "Does my customer need BLICPay?"],
  ba3: ["Wi. Kliyan an eskane QR ou ak app BLICPay li. Kreye yon kont pèsonèl gratis epi pran kèk minit.", "Oui. Le client scanne votre QR avec son app BLICPay. L’ouverture d’un compte personnel est gratuite et prend quelques minutes.", "Yes. Customers scan your QR with their BLICPay app. A personal account is free and takes a few minutes."],
  bq4: ["Ki dokiman mwen bezwen?", "Quels documents dois-je fournir ?", "Which documents do I need?"],
  ba4: ["Lis la plis anwo sou paj sa a. Pou Pwo: pyès idantite, NIF, prèv adrès, relve ak prèv aktivite. Pou Antrepriz: dokiman legal sosyete a ak benefisyè efektif yo.", "La liste complète figure plus haut sur cette page. Pro : pièce d’identité, NIF, justificatif d’adresse, relevé et preuve d’activité. Entreprise : documents légaux de la société et bénéficiaires effectifs.", "The full list is above on this page. Pro: ID, NIF, proof of address, statement and proof of activity. Business: company legal documents and beneficial owners."],
  bq5: ["Èske done mwen an sekirite?", "Mes données sont-elles protégées ?", "Is my data protected?"],
  ba5: ["Dokiman ou yo chifre epi se sèlman ekip konfòmite nou an ki verifye yo. Kont ou pwoteje ak PIN, Face ID ak kòd pa imèl.", "Vos documents sont chiffrés et vérifiés uniquement par notre équipe conformité. Votre compte est protégé par PIN, Face ID et code par e-mail.", "Your documents are encrypted and reviewed only by our compliance team. Your account is protected by PIN, Face ID and email code."],
  bhVerified: ["Antrepriz verifye", "Entreprise vérifiée", "Verified business"],
  bfSub: ["Sou telefòn oswa sou òdinatè, ou wè chak goud ki rantre — an tan reyèl.", "Sur téléphone ou sur ordinateur, vous voyez chaque gourde qui entre — en temps réel.", "On phone or desktop, see every gourde coming in — in real time."],
  bfChipT: ["Lavant semèn sa a", "Ventes cette semaine", "Sales this week"],
  bpSent: ["Peman voye · 1 250 HTG", "Paiement envoyé · 1 250 HTG", "Payment sent · 1,250 HTG"],
  bp0t: ["Kliyan ou gen BLICPay", "Votre client a BLICPay", "Your customer has BLICPay"],
  bp0d: ["Kont pèsonèl gratis, rechaje ak MonCash oswa NatCash.", "Compte personnel gratuit, rechargé avec MonCash ou NatCash.", "A free personal account, topped up with MonCash or NatCash."],
  shBadge: ["Sekirite BLICPay", "Sécurité BLICPay", "BLICPay security"],
  shTitleA: ["Lajan ou,", "Votre argent,", "Your money,"],
  shTitleB: ["byen pwoteje.", "bien protégé.", "well protected."],
  shCenter: ["Sant sekirite", "Centre de sécurité", "Security center"],
  shAllOn: ["Tout pwoteksyon yo aktive", "Toutes les protections actives", "All protections on"],
  shC1: ["Idantite verifye", "Identité vérifiée", "Identity verified"],
  shC2: ["PIN 4 chif", "Code PIN à 4 chiffres", "4-digit PIN"],
  shC3: ["Face ID / anprent", "Face ID / empreinte", "Face ID / fingerprint"],
  shC4: ["Kòd pa imèl", "Code par e-mail", "Email code"],
  shC5: ["Plafon aktif", "Plafonds actifs", "Limits active"],
  slEyebrow: ["4 nivo pwoteksyon", "4 niveaux de protection", "4 layers of protection"],
  slTitle: ["Pwoteje nan chak etap", "Protégé à chaque étape", "Protected at every step"],
  slSub: ["Depi ou louvri kont lan jiska chak goud ki soti.", "De l’ouverture du compte à chaque gourde qui sort.", "From account opening to every gourde that leaves."],
  sl1w: ["Lè w louvri kont", "À l’ouverture", "At sign-up"],
  sl1t: ["Verifikasyon idantite", "Vérification d’identité", "Identity verification"],
  sl1d: ["Pyès idantite + selfi an dirèk ak patnè nou Didit, epi yon admin valide.", "Pièce d’identité + selfie en direct avec notre partenaire Didit, puis validation par un admin.", "ID + live selfie with our partner Didit, then admin approval."],
  sl2w: ["Lè w konekte", "À la connexion", "At login"],
  sl2t: ["Doub verifikasyon", "Double vérification", "Two-step login"],
  sl2d: ["Modpas, kòd pa imèl ak Face ID oswa anprent sou telefòn ou.", "Mot de passe, code par e-mail et Face ID ou empreinte sur votre téléphone.", "Password, email code and Face ID or fingerprint on your phone."],
  sl3w: ["Nan chak operasyon", "À chaque opération", "On every operation"],
  sl3t: ["Kòd PIN", "Code PIN", "PIN code"],
  sl3d: ["Okenn transfè ni retrè san kòd PIN 4 chif ou.", "Aucun transfert ni retrait sans votre code PIN à 4 chiffres.", "No transfer or withdrawal without your 4-digit PIN."],
  sl4w: ["Toutan", "En continu", "Always"],
  sl4t: ["Siveyans ak plafon", "Surveillance et plafonds", "Monitoring and limits"],
  sl4d: ["Plafon pa jou, semèn ak mwa, epi ekip nou verifye retrè yo alamen.", "Plafonds par jour, semaine et mois, et contrôle manuel des retraits par notre équipe.", "Daily, weekly and monthly limits, and manual review of withdrawals."],
  stEyebrow: ["Bon reflèks", "Bons réflexes", "Good habits"],
  stTitle: ["Pwoteje tèt ou kont fwod", "Protégez-vous contre la fraude", "Protect yourself from fraud"],
  stAlertT: ["BLICPay p ap janm mande w PIN ou", "BLICPay ne vous demandera jamais votre PIN", "BLICPay will never ask for your PIN"],
  stAlertD: ["Ni pa telefòn, ni sou WhatsApp, ni pa imèl. Si yon moun mande w li, se yon fwod.", "Ni par téléphone, ni sur WhatsApp, ni par e-mail. Si quelqu’un vous le demande, c’est une fraude.", "Not by phone, WhatsApp or email. If someone asks for it, it’s a scam."],
  st1t: ["Kenbe PIN ak kòd ou pou ou sèl", "Gardez PIN et codes pour vous", "Keep your PIN and codes private"],
  st1d: ["Pa pataje yo ak pèsonn, menm yon fanmi.", "Ne les partagez avec personne, même un proche.", "Don’t share them with anyone, even family."],
  st2t: ["Verifye non an anvan ou peye", "Vérifiez le nom avant de payer", "Check the name before paying"],
  st2d: ["Non benefisyè a parèt anvan ou konfime — gade si se bon moun lan.", "Le nom du destinataire s’affiche avant de confirmer — vérifiez que c’est le bon.", "The recipient’s name shows before you confirm — make sure it’s right."],
  st3t: ["Telechaje app la nan bon kote", "Téléchargez l’app au bon endroit", "Get the app from the right place"],
  st3d: ["Sèlman nan lyen ofisyèl ki sou blicpayht.com.", "Uniquement via les liens officiels de blicpayht.com.", "Only via the official links on blicpayht.com."],
  st4t: ["Aktive Face ID oswa anprent", "Activez Face ID ou l’empreinte", "Turn on Face ID or fingerprint"],
  st4d: ["Pou yon lòt moun pa ka louvri app la sou telefòn ou.", "Pour que personne d’autre ne puisse ouvrir l’app sur votre téléphone.", "So nobody else can open the app on your phone."],
  st5t: ["Telefòn pèdi? Ekri nou touswit", "Téléphone perdu ? Écrivez-nous vite", "Lost your phone? Contact us fast"],
  st5d: ["Kontakte nou san pèdi tan pou nou ede w sekirize kont ou.", "Contactez-nous sans attendre pour que nous vous aidions à sécuriser votre compte.", "Contact us right away so we can help secure your account."],
  srTitle: ["Ou wè yon bagay ki pa nòmal?", "Vous avez remarqué quelque chose d’anormal ?", "Noticed something unusual?"],
  srSub: ["Yon tranzaksyon ou pa rekonèt, yon mesaj sispèk oswa yon telefòn pèdi — kontakte nou touswit.", "Une transaction inconnue, un message suspect ou un téléphone perdu — contactez-nous immédiatement.", "An unknown transaction, a suspicious message or a lost phone — contact us right away."],
  hhBadge: ["Sipò BLICPay", "Support BLICPay", "BLICPay support"],
  hhTitleA: ["Nou la", "Nous sommes là", "We’re here"],
  hhTitleB: ["pou ede w.", "pour vous aider.", "to help."],
  hhM1: ["Bonjou, kijan pou m rechaje kont mwen?", "Bonjour, comment recharger mon compte ?", "Hi, how do I top up my account?"],
  hhM2: ["Bonjou! Nan app la, peze « Rechaje », chwazi mwayen peman an epi swiv etap yo.", "Bonjour ! Dans l’app, touchez « Recharger », choisissez votre moyen de paiement et suivez les étapes.", "Hi! In the app, tap “Top up”, pick your payment method and follow the steps."],
  hhM3: ["Mèsi anpil, li mache!", "Merci beaucoup, c’est fait !", "Thanks a lot, done!"],
  htEyebrow: ["Sijè", "Sujets", "Topics"],
  htTitle: ["Ki sa w ap chèche?", "Que cherchez-vous ?", "What are you looking for?"],
  ht1t: ["Kont ak frè", "Comptes et frais", "Accounts & fees"],
  ht1d: ["Pèsonèl, Pwo, Antrepriz ak sa yo koute.", "Personnel, Pro, Entreprise et leurs tarifs.", "Personal, Pro, Business and pricing."],
  ht2t: ["Kat BLICPay", "Cartes BLICPay", "BLICPay cards"],
  ht2d: ["Basic, Standard, Premium ak kote pou itilize yo.", "Basic, Standard, Premium et où les utiliser.", "Basic, Standard, Premium and where to use them."],
  ht3t: ["Biznis", "Entreprises", "Business"],
  ht3d: ["Peman QR, tablo lavant ak dokiman.", "Paiements QR, tableau de bord et documents.", "QR payments, dashboard and documents."],
  ht4t: ["Sekirite", "Sécurité", "Security"],
  ht4d: ["Kijan nou pwoteje kont ou ak bon reflèks.", "Comment nous protégeons votre compte, et les bons réflexes.", "How we protect your account, and good habits."],
  htSee: ["Gade", "Voir", "See"],
  hqTitle: ["Kesyon moun poze plis", "Les questions les plus posées", "Most asked questions"],
  ahBadge: ["Konsènan nou", "À propos", "About us"],
  ahTitleA: ["Peman dijital,", "Le paiement numérique,", "Digital payments,"],
  ahTitleB: ["fèt pou Ayiti.", "pensé pour Haïti.", "built for Haiti."],
  ahSub: ["BLICPay ap fè peman yo pi senp, pi rapid e pi an sekirite pou tout Ayisyen — an Ayiti kou nan dyaspora.", "BLICPay rend le paiement plus simple, plus rapide et plus sûr pour tous les Haïtiens — en Haïti comme dans la diaspora.", "BLICPay makes payments simpler, faster and safer for every Haitian — at home and in the diaspora."],
  ahId1t: ["Pou Ayiti ak dyaspora a", "Pour Haïti et la diaspora", "For Haiti and the diaspora"],
  ahId1d: ["Kont, transfè, peman QR ak kat", "Compte, transferts, paiement QR et cartes", "Account, transfers, QR payments and cards"],
  ahId2t: ["Kreyòl · Français · English", "Kreyòl · Français · English", "Kreyòl · Français · English"],
  ahId2d: ["App la pale lang ou", "L’app parle votre langue", "The app speaks your language"],
  asEyebrow: ["Istwa nou", "Notre histoire", "Our story"],
  asTitle: ["Poukisa BLICPay egziste", "Pourquoi BLICPay existe", "Why BLICPay exists"],
  asP1: ["An Ayiti, peye ak resevwa lajan toujou twò konplike: monnen ki pa genyen, liy nan bank, kat entènasyonal ki prèske enposib pou jwenn.", "En Haïti, payer et se faire payer reste trop compliqué : pas de monnaie, des files à la banque, des cartes internationales presque impossibles à obtenir.", "In Haiti, paying and getting paid is still too hard: no change, bank queues, international cards that are nearly impossible to get."],
  asP2: ["BLICPay bay yon kont dijital ou rechaje fasil, transfè gratis e imedyat ant kliyan, peman QR pou moun ak biznis — epi byento kat vityèl ak fizik pou achte sou entènèt.", "BLICPay offre un compte numérique facile à recharger, des transferts gratuits et instantanés entre clients, le paiement par QR pour particuliers et entreprises — et bientôt des cartes virtuelles et physiques pour acheter en ligne.", "BLICPay offers an easy-to-top-up digital account, free instant transfers between users, QR payments for people and businesses — and soon virtual and physical cards to shop online."],
  avEyebrow: ["Valè nou", "Nos valeurs", "Our values"],
  avTitle: ["Sa ki gide nou", "Ce qui nous guide", "What guides us"],
  av1t: ["Senplisite", "Simplicité", "Simplicity"],
  av1d: ["Yon app klè, an kreyòl, franse ak anglè.", "Une app claire, en créole, français et anglais.", "A clear app, in Creole, French and English."],
  av2t: ["Konfyans", "Confiance", "Trust"],
  av2d: ["Kont verifye, PIN, chifreman ak siveyans.", "Comptes vérifiés, PIN, chiffrement et surveillance.", "Verified accounts, PIN, encryption and monitoring."],
  av3t: ["Pou Ayiti", "Pour Haïti", "For Haiti"],
  av3d: ["Fèt pou reyalite ti komès, travayè ak fanmi ayisyen.", "Pensé pour la réalité des commerces, travailleurs et familles haïtiennes.", "Built for the reality of Haitian shops, workers and families."],
  av4t: ["Transparans", "Transparence", "Transparency"],
  av4d: ["Frè yo toujou afiche anvan ou konfime.", "Les frais sont toujours affichés avant de confirmer.", "Fees are always shown before you confirm."],
  arEyebrow: ["Sa n ap bati", "Ce que nous construisons", "What we’re building"],
  arTitle: ["Jodi a, epi demen", "Aujourd’hui, et demain", "Today, and tomorrow"],
  arNow: ["Disponib kounye a", "Disponible maintenant", "Available now"],
  arSoon: ["Byento", "Bientôt", "Coming soon"],
  ar1: ["Kont dijital rechajab (MonCash, NatCash, kach)", "Compte numérique rechargeable (MonCash, NatCash, espèces)", "Rechargeable digital account (MonCash, NatCash, cash)"],
  ar2: ["Transfè gratis e imedyat ant kliyan BLICPay", "Transferts gratuits et instantanés entre clients BLICPay", "Free instant transfers between BLICPay users"],
  ar3: ["Peman QR pou moun ak biznis", "Paiement QR pour particuliers et commerces", "QR payments for people and businesses"],
  ar4: ["Kont Pwo ak Antrepriz ak tablo lavant", "Comptes Pro et Entreprise avec tableau de bord", "Pro and Business accounts with dashboard"],
  ar5: ["Kat vityèl Basic, Standard ak Premium", "Cartes virtuelles Basic, Standard et Premium", "Basic, Standard and Premium virtual cards"],
  ar6: ["Kat fizik", "Cartes physiques", "Physical cards"],
  chEyebrow: ["Kijan sa mache", "Comment ça marche", "How it works"],
  chTitle: ["Kat ou an 3 etap", "Votre carte en 3 étapes", "Your card in 3 steps"],
  ch1t: ["Chwazi kat ou", "Choisissez votre carte", "Choose your card"],
  ch1d: ["Basic, Standard oswa Premium dirèkteman nan app la.", "Basic, Standard ou Premium, directement dans l’app.", "Basic, Standard or Premium, right in the app."],
  ch2t: ["Rechaje balans ou", "Rechargez votre solde", "Top up your balance"],
  ch2d: ["Kat la sèvi ak balans BLICPay ou — pa gen kredi, pa gen sipriz.", "La carte utilise votre solde BLICPay — pas de crédit, pas de surprise.", "The card uses your BLICPay balance — no credit, no surprises."],
  ch3t: ["Peye toupatou sou entènèt", "Payez partout en ligne", "Pay anywhere online"],
  ch3d: ["Sou sit ak app ki aksepte kat entènasyonal yo.", "Sur les sites et applications qui acceptent les cartes internationales.", "On sites and apps that accept international cards."],
  cqTitle: ["Tout sa pou konnen sou kat yo", "Tout savoir sur les cartes", "All about the cards"],
  q200_1: ["Kilè kat yo ap disponib?", "Quand les cartes seront-elles disponibles ?", "When will the cards be available?"],
  a200_1: ["N ap lanse yo byento ak yon emetè patnè. Kliyan ki gen yon kont verifye ap premye resevwa yo.", "Elles seront lancées prochainement avec un émetteur partenaire. Les clients au compte vérifié seront les premiers servis.", "They’ll launch soon with a partner issuer. Verified customers will be first."],
  q200_2: ["Ki rezo chak kat?", "Quel réseau pour chaque carte ?", "Which network is each card on?"],
  a200_2: ["Basic ak Standard se Visa. Premium se Mastercard.", "Basic et Standard sont des cartes Visa. Premium est une carte Mastercard.", "Basic and Standard are Visa cards. Premium is a Mastercard."],
  q200_3: ["Èske mwen bezwen yon kont labank?", "Ai-je besoin d’un compte bancaire ?", "Do I need a bank account?"],
  a200_3: ["Non. Kat la konekte ak kont BLICPay ou, ou rechaje ak MonCash, NatCash oswa kach.", "Non. La carte est liée à votre compte BLICPay, que vous rechargez par MonCash, NatCash ou en espèces.", "No. The card is linked to your BLICPay account, topped up with MonCash, NatCash or cash."],
  q200_4: ["Èske se yon kat kredi?", "Est-ce une carte de crédit ?", "Is it a credit card?"],
  a200_4: ["Non. Ou depanse sèlman lajan ki sou balans ou — pa gen dèt.", "Non. Vous dépensez uniquement l’argent de votre solde — aucune dette.", "No. You only spend what’s in your balance — no debt."],
  q200_5: ["Si mwen pèdi telefòn mwen?", "Et si je perds mon téléphone ?", "What if I lose my phone?"],
  a200_5: ["Ou ka bloke kat la nan app la nenpòt ki lè, oswa ekri nou sou WhatsApp.", "Vous pouvez bloquer la carte dans l’app à tout moment, ou nous écrire sur WhatsApp.", "You can block the card in the app anytime, or message us on WhatsApp."],
  pnScanT: ["QR eskane", "QR scanné", "QR scanned"],
  pnScanD: ["Bella Cosmétiques · 1 250 HTG", "Bella Cosmétiques · 1 250 HTG", "Bella Cosmétiques · 1,250 HTG"],
  pnFaceT: ["Face ID konfime", "Face ID confirmé", "Face ID confirmed"],
  pnFaceD: ["Peman an sekirize", "Paiement sécurisé", "Payment secured"],
  pnRecT: ["Resi disponib", "Reçu disponible", "Receipt ready"],
  pnRecD: ["Sove nan istorik ou", "Enregistré dans votre historique", "Saved to your history"],
  pnSentT: ["Peman voye ✓", "Paiement envoyé ✓", "Payment sent ✓"],
  pnSentD: ["1 250 HTG bay Bella Cosmétiques", "1 250 HTG à Bella Cosmétiques", "1,250 HTG to Bella Cosmétiques"],
  pnMailT: ["Resi peman BLICPay", "Reçu de paiement BLICPay", "BLICPay payment receipt"],
  pnMailD: ["Resi peman: 1 250 HTG bay Bella Cosmétiques", "Reçu de paiement : 1 250 HTG à Bella Cosmétiques", "Payment receipt: 1,250 HTG to Bella Cosmétiques"],
  pnMailFrom: ["BLICPay", "BLICPay", "BLICPay"],
  baCrumb: ["Demann kont", "Demande de compte", "Account request"],
  baTitle: ["Ann pale de biznis ou", "Parlons de votre entreprise", "Let’s talk about your business"],
  baSub: ["Ranpli fòmilè sa a. Yon konseye BLICPay ap kontakte w pou prepare ouvèti kont Antrepriz ou.", "Remplissez ce formulaire. Un conseiller BLICPay vous contactera pour préparer l’ouverture de votre compte Entreprise.", "Fill in this form. A BLICPay advisor will contact you to prepare your Business account."],
  baNext: ["Sa k ap pase apre", "Ce qui se passe ensuite", "What happens next"],
  baN1t: ["Nou etidye demann ou", "Nous étudions votre demande", "We review your request"],
  baN1d: ["Ekip nou an gade enfòmasyon sou sosyete w la.", "Notre équipe examine les informations de votre société.", "Our team reviews your company details."],
  baN2t: ["Yon konseye kontakte w", "Un conseiller vous contacte", "An advisor contacts you"],
  baN2d: ["Pa imèl oswa telefòn, pou konprann bezwen w yo.", "Par e-mail ou téléphone, pour comprendre vos besoins.", "By email or phone, to understand your needs."],
  baN3t: ["Dokiman ak verifikasyon", "Documents et vérification", "Documents & verification"],
  baN3d: ["Nou verifye sosyete a ak benefisyè efektif yo (KYB).", "Nous vérifions la société et ses bénéficiaires effectifs (KYB).", "We verify the company and its beneficial owners (KYB)."],
  baN4t: ["Aktivasyon kont lan", "Activation du compte", "Account activation"],
  baN4d: ["Kont Antrepriz ou pare pou touche ak peye.", "Votre compte Entreprise est prêt à encaisser et payer.", "Your Business account is ready to get paid and pay."],
  baPrivacy: ["Enfòmasyon ou yo rete konfidansyèl.", "Vos informations restent confidentielles.", "Your information stays confidential."],
  baSecCompany: ["Sosyete a", "La société", "The company"],
  baSecContact: ["Moun pou kontakte", "Votre contact", "Your contact details"],
  baCompany: ["Non ofisyèl sosyete a", "Raison sociale", "Legal company name"],
  baLegal: ["Fòm jiridik", "Forme juridique", "Legal form"],
  baSector: ["Sektè aktivite", "Secteur d’activité", "Industry"],
  baCity: ["Vil", "Ville", "City"],
  baCountry: ["Peyi", "Pays", "Country"],
  baEmployees: ["Kantite anplwaye", "Nombre d’employés", "Employees"],
  baVolume: ["Volim chak mwa (estimasyon)", "Volume mensuel estimé", "Estimated monthly volume"],
  baWebsite: ["Sit entènèt", "Site web", "Website"],
  baName: ["Non konplè", "Nom complet", "Full name"],
  baJob: ["Fonksyon", "Fonction", "Job title"],
  baJobPh: ["Ex: Direktè finans", "Ex. : Directeur financier", "e.g. Finance Director"],
  baEmail: ["Imèl pwofesyonèl", "E-mail professionnel", "Work email"],
  baEmailPh: ["non@sosyete.com", "nom@entreprise.com", "name@company.com"],
  baEmailHint: ["Sèvi ak imèl sosyete w la — Gmail, Yahoo, Hotmail… pa aksepte.", "Utilisez l’e-mail de votre société — Gmail, Yahoo, Hotmail… ne sont pas acceptés.", "Use your company email — Gmail, Yahoo, Hotmail… are not accepted."],
  baPhone: ["Telefòn", "Téléphone", "Phone"],
  baMessage: ["Kijan nou ka ede w?", "Comment pouvons-nous vous aider ?", "How can we help?"],
  baMessagePh: ["Ex: peman QR nan 3 boutik, peye founisè…", "Ex. : encaissement QR dans 3 boutiques, paiement des fournisseurs…", "e.g. QR payments in 3 stores, paying suppliers…"],
  baOptional: ["opsyonèl", "facultatif", "optional"],
  baChoose: ["Chwazi…", "Choisir…", "Select…"],
  baLf1: ["S.A.", "S.A.", "S.A."],
  baLf2: ["SNC / SARL", "SNC / SARL", "SNC / LLC"],
  baLf3: ["Antrepriz endividyèl", "Entreprise individuelle", "Sole proprietorship"],
  baLf4: ["ONG", "ONG", "NGO"],
  baLf5: ["Koperativ", "Coopérative", "Cooperative"],
  baLf6: ["Asosyasyon / fondasyon", "Association / fondation", "Association / foundation"],
  baLf7: ["Lòt", "Autre", "Other"],
  baSc1: ["Komès an detay", "Commerce de détail", "Retail"],
  baSc2: ["Restoran & otèl", "Restauration & hôtellerie", "Food & hospitality"],
  baSc3: ["Transpò & lojistik", "Transport & logistique", "Transport & logistics"],
  baSc4: ["Enpòtasyon / ekspòtasyon", "Import / export", "Import / export"],
  baSc5: ["Sèvis pwofesyonèl", "Services professionnels", "Professional services"],
  baSc6: ["Sante", "Santé", "Healthcare"],
  baSc7: ["Edikasyon", "Éducation", "Education"],
  baSc8: ["Teknoloji & telekom", "Technologie & télécoms", "Technology & telecom"],
  baSc9: ["ONG & imanitè", "ONG & humanitaire", "NGO & humanitarian"],
  baSc10: ["Lòt", "Autre", "Other"],
  baEm1: ["1 – 10", "1 – 10", "1 – 10"],
  baEm2: ["11 – 50", "11 – 50", "11 – 50"],
  baEm3: ["51 – 200", "51 – 200", "51 – 200"],
  baEm4: ["Plis pase 200", "Plus de 200", "200+"],
  baVo1: ["Mwens pase 250 000 HTG", "Moins de 250 000 HTG", "Under 250,000 HTG"],
  baVo2: ["250 000 – 1 000 000 HTG", "250 000 – 1 000 000 HTG", "250,000 – 1,000,000 HTG"],
  baVo3: ["1 – 5 milyon HTG", "1 – 5 millions HTG", "1 – 5 million HTG"],
  baVo4: ["5 – 20 milyon HTG", "5 – 20 millions HTG", "5 – 20 million HTG"],
  baVo5: ["Plis pase 20 milyon HTG", "Plus de 20 millions HTG", "Over 20 million HTG"],
  baConsent: ["Mwen dakò pou BLICPay kontakte m sou demann sa a epi itilize enfòmasyon yo dapre", "J’accepte d’être contacté(e) par BLICPay au sujet de cette demande et que mes informations soient traitées selon la", "I agree to be contacted by BLICPay about this request and for my information to be processed under the"],
  baSubmit: ["Voye demann lan", "Envoyer la demande", "Submit request"],
  baSending: ["N ap voye…", "Envoi…", "Sending…"],
  baDoneT: ["Mèsi! Nou resevwa demann ou", "Merci ! Votre demande est envoyée", "Thank you! Your request is in"],
  baDoneD: ["Yon konseye BLICPay ap kontakte w byento. Nou voye yon konfimasyon sou imèl pwofesyonèl ou.", "Un conseiller BLICPay vous contactera prochainement. Une confirmation a été envoyée à votre e-mail professionnel.", "A BLICPay advisor will contact you shortly. A confirmation was sent to your work email."],
  baBack: ["Retounen nan paj Antrepriz", "Retour à la page Entreprises", "Back to Business"],
  baErrReq: ["Tanpri ranpli tout chan ki gen *.", "Veuillez remplir tous les champs marqués *.", "Please fill in all fields marked *."],
  baErrEmail: ["Adrès imèl la pa valab.", "Adresse e-mail invalide.", "Invalid email address."],
  baErrFree: ["Tanpri sèvi ak yon imèl pwofesyonèl (pa Gmail, Yahoo, Hotmail…).", "Veuillez utiliser un e-mail professionnel (pas Gmail, Yahoo, Hotmail…).", "Please use a work email (not Gmail, Yahoo, Hotmail…)."],
  baErrConsent: ["Tanpri aksepte pou nou kontakte w.", "Veuillez accepter d’être contacté(e).", "Please agree to be contacted."],
  baErrServer: ["Gen yon erè. Eseye ankò.", "Une erreur est survenue. Réessayez.", "Something went wrong. Please try again."],
  tuTitle: ["Rechaje yon telefòn. Ofri yon kat kado. An kèk segonn.", "Rechargez un téléphone. Offrez une carte cadeau. En quelques secondes.", "Top up a phone. Send a gift card. In seconds."],
  tuSub: ["Peye ak balans BLICPay ou — pa bezwen kat bankè.", "Payez avec votre solde BLICPay — pas besoin de carte bancaire.", "Pay with your BLICPay balance — no bank card needed."],
  tuAirT: ["Rechaj telefòn", "Recharge téléphone", "Phone top-up"],
  tuAirD: ["Rechaje nimewo pa w oswa pa yon fanmi, touswit.", "Rechargez votre numéro ou celui d’un proche, instantanément.", "Top up your number or a loved one’s, instantly."],
  tuGiftT: ["Kat kado", "Cartes cadeaux", "Gift cards"],
  tuGiftD: ["Achte sou Amazon ak eBay, peye Netflix. Kòd la rive touswit nan app la.", "Achetez sur Amazon et eBay, payez Netflix. Le code arrive tout de suite dans l’app.", "Shop on Amazon and eBay, pay for Netflix. The code arrives instantly in the app."],
  tuB1: ["Peman sekirize ak kòd PIN ou", "Paiement sécurisé par votre code PIN", "Secured with your PIN"],
  tuB2: ["Frè yo afiche anvan ou konfime", "Frais affichés avant de confirmer", "Fees shown before you confirm"],
  tuB3: ["Ranbousman otomatik si operasyon an echwe", "Remboursement automatique en cas d’échec", "Automatic refund if it fails"],
  tuCta: ["Kreye kont mwen gratis", "Créer mon compte gratuit", "Create my free account"],
  tuPhDone: ["Rechaj voye!", "Recharge envoyée !", "Top-up sent!"],
  tuPhRec: ["Sou telefòn nan", "Crédité", "Credited"],
  tuPhFee: ["Frè", "Frais", "Fee"],
  tuPhOk: ["Fini", "Terminer", "Done"],
  tuGiftReady: ["Kat ou pare ✓", "Votre carte est prête ✓", "Your card is ready ✓"],
  tuNetflix: ["Netflix peye ✓", "Netflix payé ✓", "Netflix paid ✓"],
  navTopup: ["Rechaj", "Recharges", "Top-ups"],
  tuEyebrow: ["Rechaj & kat kado", "Recharges & cartes cadeaux", "Top-ups & gift cards"],
  tzTopupBtn: ["Wè rechaj ak kat kado yo", "Voir les recharges et cartes cadeaux", "See top-ups & gift cards"],
  thTitleA: ["Rechaj ak kat kado,", "Recharges et cartes cadeaux,", "Top-ups and gift cards,"],
  thTitleB: ["nan app la.", "depuis l’app.", "right in the app."],
  thOps: ["Operatè", "Opérateurs", "Operators"],
  thGifts: ["Kat kado (USD)", "Cartes cadeaux (USD)", "Gift cards (USD)"],
  thPay: ["Peye ak balans BLICPay ou, ak kòd PIN ou", "Payé avec votre solde BLICPay, confirmé par votre PIN", "Paid from your BLICPay balance, confirmed with your PIN"],
  tsTitle: ["Fini an 3 etap", "C’est fait en 3 étapes", "Done in 3 steps"],
  ts1t: ["Louvri Sèvis", "Ouvrez Services", "Open Services"],
  ts1d: ["Nan app la oswa nan kont ou sou sit la.", "Dans l’app ou dans votre espace client sur le site.", "In the app or in your account on the website."],
  ts2t: ["Chwazi nimewo a oswa kat la", "Choisissez le numéro ou la carte", "Pick the number or the card"],
  ts2d: ["Operatè a detekte otomatikman. Pou kat yo, chwazi valè a an dola.", "L’opérateur est détecté automatiquement. Pour les cartes, choisissez la valeur en dollars.", "The operator is detected automatically. For cards, pick the value in dollars."],
  ts3t: ["Konfime ak PIN ou", "Confirmez avec votre PIN", "Confirm with your PIN"],
  ts3d: ["Rechaj la rive touswit; kòd kat la parèt nan app la.", "La recharge arrive tout de suite ; le code de la carte s’affiche dans l’app.", "The top-up lands instantly; the card code shows in the app."],
  tqTitle: ["Kesyon sou rechaj ak kat kado", "Questions sur les recharges et cartes", "Top-up & gift card questions"],
  q300_1: ["Ki operatè ki disponib?", "Quels opérateurs sont disponibles ?", "Which operators are available?"],
  a300_1: ["Digicel ak Natcom an Ayiti. Operatè a detekte otomatikman apati nimewo a.", "Digicel et Natcom en Haïti. L’opérateur est détecté automatiquement à partir du numéro.", "Digicel and Natcom in Haiti. The operator is detected automatically from the number."],
  q300_2: ["Ki kat kado mwen ka achte?", "Quelles cartes cadeaux puis-je acheter ?", "Which gift cards can I buy?"],
  a300_2: ["Kat Amazon US, eBay US ak Netflix an dola ameriken (USD). Kont Netflix ou dwe fakire an USD.", "Des cartes Amazon US, eBay US et Netflix en dollars américains (USD). Votre compte Netflix doit être facturé en USD.", "Amazon US, eBay US and Netflix cards in US dollars (USD). Your Netflix account must be billed in USD."],
  q300_3: ["Konbyen frè yo ye?", "Quels sont les frais ?", "What are the fees?"],
  a300_3: ["Frè a ak total la afiche klè anvan ou konfime — pa gen sipriz.", "Les frais et le total sont affichés clairement avant de confirmer — aucune surprise.", "Fees and the total are shown clearly before you confirm — no surprises."],
  q300_4: ["E si operasyon an pa pase?", "Et si l’opération échoue ?", "What if it fails?"],
  a300_4: ["Lajan an remèt otomatikman sou balans BLICPay ou.", "L’argent est remis automatiquement sur votre solde BLICPay.", "The money is automatically returned to your BLICPay balance."],
  q300_5: ["Ki kote mwen jwenn kòd kat kado a?", "Où trouver le code de ma carte cadeau ?", "Where do I find my gift card code?"],
  a300_5: ["Li parèt touswit apre acha a, epi ou ka jwenn li ankò nan « Dènye acha ».", "Il s’affiche juste après l’achat, et vous le retrouvez à tout moment dans « Achats récents ».", "It shows right after purchase, and you can find it anytime under “Recent purchases”."],
  thSub: ["Rechaje Digicel ak Natcom, achte kat Amazon, eBay ak Netflix — tout dirèkteman nan kont BLICPay ou.", "Rechargez Digicel et Natcom, achetez vos cartes Amazon, eBay et Netflix — directement depuis votre compte BLICPay.", "Top up Digicel and Natcom, buy Amazon, eBay and Netflix cards — straight from your BLICPay account."],
  taTitle: ["Rechaje nimewo pa w oswa pa yon moun ou renmen", "Rechargez votre numéro ou celui d’un proche", "Top up your number or a loved one’s"],
  taSub: ["Antre nimewo a, operatè a detekte otomatikman, chwazi montan an — rechaj la rive touswit.", "Entrez le numéro, l’opérateur est détecté automatiquement, choisissez le montant — la recharge arrive tout de suite.", "Enter the number, the operator is detected automatically, pick the amount — the top-up lands instantly."],
  taB1: ["Rechaj touswit, 24/24", "Recharge instantanée, 24h/24", "Instant top-up, 24/7"],
  taB2: ["Pou nenpòt nimewo Digicel oswa Natcom", "Pour n’importe quel numéro Digicel ou Natcom", "For any Digicel or Natcom number"],
  taNotifT: ["Rechaj resevwa", "Recharge reçue", "Top-up received"],
  tgTitle: ["Achte sou entènèt, menm san kat bankè", "Achetez en ligne, même sans carte bancaire", "Shop online, even without a bank card"],
  tgSub: ["Peye kat la an goud ak balans BLICPay ou, epi itilize kòd la sou Amazon, eBay oswa Netflix.", "Payez la carte en gourdes avec votre solde BLICPay, puis utilisez le code sur Amazon, eBay ou Netflix.", "Pay for the card in gourdes from your BLICPay balance, then use the code on Amazon, eBay or Netflix."],
  tgB1: ["Kòd la rive touswit nan app la", "Le code arrive tout de suite dans l’app", "The code arrives instantly in the app"],
  tgB2: ["Kopye kòd la an yon sèl klik", "Copiez le code en un clic", "Copy the code in one tap"],
  tgB3: ["Kat ameriken an dola (USD)", "Cartes américaines en dollars (USD)", "US cards in dollars (USD)"],
  phBadge: ["Kont BLICPay", "Comptes BLICPay", "BLICPay accounts"],
  phTitleA: ["Yon kont pou", "Un compte pour", "An account for"],
  phTitleB: ["chak bezwen.", "chaque besoin.", "every need."],
  phCtaFree: ["Louvri kont gratis mwen", "Ouvrir mon compte gratuit", "Open my free account"],
  phCtaCompare: ["Konpare kont yo", "Comparer les comptes", "Compare accounts"],
  phT1: ["Pa gen abònman", "Sans abonnement", "No subscription"],
  phT2: ["Pa gen frè kache", "Sans frais cachés", "No hidden fees"],
  phT3: ["Ouvè an 2 minit", "Ouvert en 2 minutes", "Open in 2 minutes"],
  phHot: ["Pi popilè", "Le plus choisi", "Most popular"],
  phFree: ["gratis pou tout tan", "gratuit pour toujours", "free forever"],
  phOnce: ["yon sèl fwa", "une seule fois", "one time"],
  phF1: ["Transfè gratis e imedyat", "Transferts gratuits et instantanés", "Free, instant transfers"],
  phF2: ["Rechaj, kat kado, peman QR", "Recharges, cartes cadeaux, QR", "Top-ups, gift cards, QR"],
  phF3: ["Kliyan peye w ak QR", "Vos clients paient par QR", "Customers pay you by QR"],
  phF4: ["Badj « Pro verifye »", "Badge « Pro vérifié »", "“Verified Pro” badge"],
  phF5: ["Plafon ki pi wo yo", "Plafonds les plus élevés", "Highest limits"],
  phF6: ["Non sosyete a ki parèt", "Nom de la société affiché", "Company name displayed"],
  pqTitle: ["Kesyon sou kont yo", "Questions sur les comptes", "Account questions"],
  q400_1: ["Èske kont pèsonèl la gratis toutbon?", "Le compte personnel est-il vraiment gratuit ?", "Is the personal account really free?"],
  a400_1: ["Wi. Ouvèti a gratis epi pa gen abònman chak mwa. Transfè ant kliyan BLICPay yo gratis tou.", "Oui. L’ouverture est gratuite et il n’y a aucun abonnement mensuel. Les transferts entre clients BLICPay sont aussi gratuits.", "Yes. Opening is free and there’s no monthly subscription. Transfers between BLICPay users are free too."],
  q400_2: ["Èske frè ouvèti Pwo ak Antrepriz la peye chak mwa?", "Les frais d’ouverture Pro et Entreprise sont-ils mensuels ?", "Are Pro and Business opening fees monthly?"],
  a400_2: ["Non. Ou peye yo yon sèl fwa: 100 $ US pou Pwo, 500 $ US pou Antrepriz.", "Non. Ils sont payés une seule fois : 100 $ US pour Pro, 500 $ US pour Entreprise.", "No. They’re paid once: US$100 for Pro, US$500 for Business."],
  q400_3: ["Kijan pou m peye frè ouvèti a?", "Comment payer les frais d’ouverture ?", "How do I pay the opening fee?"],
  a400_3: ["An goud, nan to BRH jou a — ak balans ou, MonCash oswa NatCash.", "En gourdes, au taux BRH du jour — par votre solde, MonCash ou NatCash.", "In gourdes at the daily BRH rate — from your balance, MonCash or NatCash."],
  q400_4: ["Ki dokiman mwen bezwen?", "Quels documents dois-je fournir ?", "Which documents do I need?"],
  a400_4: ["Pèsonèl: yon pyès idantite ak yon selfi. Pwo: NIF, prèv adrès, relve ak prèv aktivite. Antrepriz: dokiman legal sosyete a ak benefisyè efektif yo.", "Personnel : une pièce d’identité et un selfie. Pro : NIF, justificatif d’adresse, relevé et preuve d’activité. Entreprise : documents légaux de la société et bénéficiaires effectifs.", "Personal: an ID and a selfie. Pro: NIF, proof of address, statement and proof of activity. Business: company legal documents and beneficial owners."],
  q400_5: ["Kijan pou m louvri yon kont Antrepriz?", "Comment ouvrir un compte Entreprise ?", "How do I open a Business account?"],
  a400_5: ["Ranpli fòmilè demann lan sou paj Antrepriz la ak yon imèl pwofesyonèl. Yon konseye BLICPay ap kontakte w.", "Remplissez le formulaire de demande sur la page Entreprises avec votre e-mail professionnel. Un conseiller BLICPay vous contactera.", "Fill in the request form on the Business page with your work email. A BLICPay advisor will contact you."],
  phRecv: ["Peman resevwa", "Paiement reçu", "Payment received"],
  ph3acc: ["3 kont, 1 app", "3 comptes, 1 app", "3 accounts, 1 app"],
  navHome: ['Akèy', 'Accueil', 'Home'],
  navSecurity: ['Sekirite', 'Sécurité', 'Security'],
  navHelp: ['Èd', 'Aide', 'Help'],
  footProducts: ['Pwodwi', 'Produits', 'Products'],
  phPlansT: ['Yon kont pou chak bezwen', 'Un compte pour chaque besoin', 'An account for every need'],
  phPlansS: ['Pèsonèl, pwofesyonèl oswa antrepriz — pri klè, san abònman, san sipriz.', 'Personnel, professionnel ou entreprise — des tarifs clairs, sans abonnement ni surprise.', 'Personal, professional or business — clear pricing, no subscription, no surprises.'],
  phCardT: ['Kat BLICPay', 'La carte BLICPay', 'The BLICPay card'],
  phCardS: ['Peye sou entènèt toupatou nan mond lan ak lajan ki sou kont BLICPay ou.', 'Payez en ligne partout dans le monde avec l’argent de votre compte BLICPay.', 'Pay online worldwide with the money in your BLICPay account.'],
  phBizT: ['BLICPay pou biznis', 'BLICPay pour les professionnels', 'BLICPay for business'],
  phBizS: ['Resevwa peman kliyan w yo pa QR, swiv lavant ou epi bay kliyan w konfyans.', 'Encaissez vos clients par QR, suivez vos ventes et inspirez confiance.', 'Get paid by QR, track your sales and build trust.'],
  phSecT: ['Sekirite w se priyorite nou', 'Votre sécurité, notre priorité', 'Your security comes first'],
  phSecS: ['Lajan w ak done w pwoteje nan chak etap, depi ouvèti kont lan jiska chak peman.', 'Votre argent et vos données sont protégés à chaque étape, de l’ouverture du compte à chaque paiement.', 'Your money and data are protected at every step, from sign-up to every payment.'],
  phHelpT: ['Kijan nou ka ede w?', 'Comment pouvons-nous vous aider ?', 'How can we help?'],
  phHelpS: ['Repons pou kesyon yo poze plis, ak yon ekip ki la pou ou.', 'Les réponses aux questions fréquentes, et une équipe à votre écoute.', 'Answers to common questions, and a team that’s here for you.'],
  phAboutS: ['Kiyès nou ye ak sa n ap bati pou Ayiti.', 'Qui nous sommes et ce que nous construisons pour Haïti.', 'Who we are and what we’re building for Haiti.'],
  phLegalS: ['Dènye mizajou: novanm 2026', 'Dernière mise à jour : novembre 2026', 'Last updated: November 2026'],
  tzPlansT: ['Chwazi kont ki fè pou ou', 'Choisissez le compte qui vous ressemble', 'Choose the account that fits you'],
  tzSee: ['Wè detay yo', 'Voir le détail', 'See details'],
  tzComparePlans: ['Konpare kont yo', 'Comparer les comptes', 'Compare accounts'],
  tzCardBtn: ['Dekouvri kat la', 'Découvrir la carte', 'Discover the card'],
  tzSecBtn: ['Aprann plis sou sekirite', 'En savoir plus sur la sécurité', 'Learn more about security'],
  tzBizBtn: ['Dekouvri BLICPay biznis', 'Découvrir l’offre pro', 'Discover the business offer'],
  whereT: ['Kote w ka itilize l', 'Où l’utiliser', 'Where to use it'],
  whereH: ['Tout sit ak aplikasyon ou renmen yo', 'Tous vos sites et applications préférés', 'All your favorite sites and apps'],
  whereS: ['Sou sit ak aplikasyon ki aksepte kat entènasyonal, pa egzanp:', 'Sur les sites et applications qui acceptent les cartes internationales, par exemple :', 'On websites and apps that accept international cards, for example:'],
  whereNote: ['Non mak sa yo se pwopriyete mèt yo. BLICPay pa gen okenn lyen avèk yo. Kat la ap disponib byento.', 'Ces marques appartiennent à leurs propriétaires respectifs et ne sont pas affiliées à BLICPay. Carte disponible prochainement.', 'These brands belong to their respective owners and are not affiliated with BLICPay. Card coming soon.'],
  helpContactT: ['Ou pa jwenn repons ou?', 'Vous ne trouvez pas votre réponse ?', 'Can’t find your answer?'],
  navFeatures: ['Sèvis', 'Services', 'Services'],
  navCard: ['Kat', 'Carte', 'Card'],
  navHow: ['Kijan l mache', 'Comment ça marche', 'How it works'],
  navBusiness: ['Antrepriz', 'Entreprises', 'Business'],
  navFaq: ['FAQ', 'FAQ', 'FAQ'],
  navPlans: ['Kont yo', 'Comptes', 'Accounts'],
  plEyebrow: ['Kont BLICPay', 'Comptes BLICPay', 'BLICPay accounts'],
  plTitle: ['Yon kont pou chak bezwen.', 'Un compte pour chaque besoin.', 'An account for every need.'],
  plSub: ['Pou lavi chak jou, pou aktivite w oswa pou antrepriz ou — pri klè, san sipriz.', 'Pour le quotidien, pour votre activité ou pour votre entreprise — des tarifs clairs, sans surprise.', 'For everyday life, your trade or your company — clear pricing, no surprises.'],
  plPro: ['Pwofesyonèl', 'Professionnel', 'Professional'],
  plTagP: ['Pou ou', 'Pour vous', 'For you'],
  plTagPro: ['Pou aktivite w', 'Pour votre activité', 'For your trade'],
  plTagB: ['Pou sosyete w', 'Pour votre société', 'For your company'],
  plIncl: ['Sa ki ladan l', 'Ce qui est inclus', 'What’s included'],
  plPlusP: ['Tout kont Pèsonèl la, plis:', 'Tout le compte Personnel, plus :', 'Everything in Personal, plus:'],
  plPlusPro: ['Tout kont Pwo a, plis:', 'Tout le compte Pro, plus :', 'Everything in Pro, plus:'],
  plOnce: ['yon sèl fwa', 'une seule fois', 'one-time'],
  plForever: ['pou toujou', 'pour toujours', 'forever'],
  plNoSub: ['San abònman · san frè kache', 'Sans abonnement · sans frais cachés', 'No subscription · no hidden fees'],
  tr1: ['San abònman, san frè kache', 'Sans abonnement, sans frais cachés', 'No subscription, no hidden fees'],
  tr1s: ['Ou peye frè ouvèti a yon sèl fwa, se tout.', 'Vous payez l’ouverture une seule fois, c’est tout.', 'You pay the opening fee once, that’s it.'],
  tr2: ['Peye an goud', 'Payé en gourdes', 'Paid in gourdes'],
  tr2s: ['Selon to BRH jou a — ak balans ou, MonCash oswa NatCash.', 'Au taux BRH du jour — par solde, MonCash ou NatCash.', 'At the daily BRH rate — by balance, MonCash or NatCash.'],
  tr3: ['Verifikasyon sekirize', 'Vérification sécurisée', 'Secure verification'],
  tr3s: ['Dokiman w yo chifre epi verifye pa ekip nou.', 'Vos documents sont chiffrés et vérifiés par notre équipe.', 'Your documents are encrypted and reviewed by our team.'],
  gPrice: ['Pri', 'Tarifs', 'Pricing'],
  gPay: ['Peman', 'Paiements', 'Payments'],
  gTrust: ['Vizibilite ak konfyans', 'Visibilité & confiance', 'Visibility & trust'],
  gVerif: ['Verifikasyon', 'Vérification', 'Verification'],
  vNoneW: ['Okenn', 'Aucun', 'None'],
  plChoose: ['Chwazi', 'Choisir', 'Choose'],
  plProFor: ['Pou moun k ap vann oswa k ap bay yon sèvis pou kont yo.', 'Pour ceux qui vendent ou offrent un service à leur compte.', 'For anyone who sells or offers a service on their own.'],
  plProPrice: ['100 $ US', '100 $ US', 'US$100'],
  plOpenPro: ['Louvri yon kont pwo', 'Ouvrir un compte pro', 'Open a pro account'],
  pr1: ['Kliyan w peye w an eskanen QR ou — pa gen pwoblèm monnen ankò', 'Vos clients vous paient en scannant votre QR — fini les problèmes de monnaie', 'Customers pay by scanning your QR — no more change problems'],
  pr2: ['Kliyan w wè non biznis ou lè y ap peye, pa non pèsonèl ou', 'Vos clients voient le nom de votre activité, pas votre nom personnel', 'Customers see your business name, not your personal name'],
  pr3: ['Badj « Pro verifye » ki bay kliyan w konfyans', 'Badge « Pro vérifié » qui rassure vos clients', '“Verified Pro” badge that builds customer trust'],
  pr4: ['Tablo bò: vant jodi a, vant mwa a, pi bon kliyan w yo', 'Tableau de bord : ventes du jour, du mois, vos meilleurs clients', 'Dashboard: today’s and monthly sales, your best customers'],
  pr5: ['Plafon pi wo pou vant ou ak founisè w', 'Plafonds plus élevés pour vos ventes et vos fournisseurs', 'Higher limits for your sales and suppliers'],
  pr6: ['Menm san lokal: vandè Instagram/WhatsApp, chofè, atizan', 'Même sans local : vendeurs Instagram/WhatsApp, chauffeurs, artisans', 'Even without premises: Instagram/WhatsApp sellers, drivers, artisans'],
  vProQr: ['QR pwo', 'QR pro', 'Pro QR'],
  vProCheck: ['NIF + adrès + relve + prèv aktivite', 'NIF + adresse + relevé + preuve d’activité', 'NIF + address + statement + proof of activity'],
  r12: ['Plafon retrè', 'Plafonds de retrait', 'Withdrawal limits'],
  vStd: ['Estanda', 'Standard', 'Standard'],
  vHigh: ['Pi wo', 'Élevés', 'Higher'],
  vHighest: ['Pi wo nèt', 'Les plus élevés', 'Highest'],
  plPersonal: ['Pèsonèl', 'Personnel', 'Personal'],
  plPersonalFor: ['Pou jere lajan w chak jou, san tèt chaje.', 'Pour gérer votre argent au quotidien, sans tracas.', 'To manage your everyday money, hassle-free.'],
  plFree: ['Gratis', 'Gratuit', 'Free'],
  plFreeSub: ['Pa gen frè ouvèti, pa gen abònman', 'Ni frais d’ouverture, ni abonnement', 'No opening fee, no subscription'],
  plBusiness: ['Antrepriz', 'Entreprise', 'Business'],
  plBusinessFor: ['Pou sosyete anrejistre ki vle grandi.', 'Pour les sociétés enregistrées qui voient grand.', 'For registered companies ready to grow.'],
  plBizPrice: ['500 $ US', '500 $ US', 'US$500'],
  plBizPriceSub: ['Frè ouvèti yon sèl fwa — pa gen abònman', 'Frais d’ouverture unique — sans abonnement', 'One-time opening fee — no subscription'],
  plPopular: ['Pi popilè', 'Le plus choisi', 'Most popular'],
  plOpenPersonal: ['Louvri yon kont pèsonèl', 'Ouvrir un compte personnel', 'Open a personal account'],
  plOpenBusiness: ["Mande yon kont antrepriz", "Demander un compte entreprise", "Request a business account"],
  p1: ['Voye lajan bay fanmi w an 2 segonn — gratis', 'Envoyez de l’argent à vos proches en 2 secondes — gratuitement', 'Send money to loved ones in 2 seconds — free'],
  p2: ['Rechaje ak MonCash, NatCash oswa nan ajans', 'Rechargez avec MonCash, NatCash ou en agence', 'Top up with MonCash, NatCash or at a branch'],
  p3: ['Resevwa lajan ak kòd QR pèsonèl ou', 'Recevez de l’argent avec votre QR code personnel', 'Receive money with your personal QR code'],
  p4: ['Swiv chak goud: istorik detaye chak operasyon', 'Suivez chaque gourde : historique détaillé de chaque opération', 'Track every gourde: detailed history of every transaction'],
  p5: ['Kont pwoteje pa PIN, Face ID ak kòd pa imèl', 'Compte protégé par PIN, Face ID et code par e-mail', 'Protected by PIN, Face ID and email codes'],
  p6: ['Kat BLICPay vityèl ak fizik — byento', 'Carte BLICPay virtuelle et physique — bientôt', 'Virtual and physical BLICPay card — coming soon'],
  b1: ['Tout sa kont Pwo a bay, sou non sosyete w', 'Tout le compte Pro, au nom de votre société', 'Everything in Pro, in your company’s name'],
  b2: ['Plafon ki pi wo yo pou gwo volim', 'Les plafonds les plus élevés, pour les gros volumes', 'Our highest limits, for large volumes'],
  b3: ['Verifikasyon ofisyèl (rejis + benefisyè) — kredibilite devan patnè ak founisè', 'Vérification officielle (registre + bénéficiaires) — crédibilité auprès de vos partenaires', 'Official verification (registry + owners) — credibility with partners'],
  b4: ['Badj « Antrepriz verifye » ki vizib pou tout kliyan', 'Badge « Entreprise vérifiée » visible par tous vos clients', '“Verified business” badge visible to all customers'],
  b5: ['Tablo bò konplè: lavant, analiz ak istorik', 'Tableau de bord complet : encaissements, analyses et historique', 'Full dashboard: payments, analytics and history'],
  b6: ['Pou S.A., SNC, ONG, asosyasyon ak kooperativ', 'Pour S.A., SNC, ONG, associations et coopératives', 'For S.A., SNC, NGOs, associations and cooperatives'],
  b7: ['Kat antrepriz — byento', 'Cartes entreprise — bientôt', 'Business cards — coming soon'],
  cmpTitle: ['Konpare kont yo', 'Comparer les comptes', 'Compare accounts'],
  cmpFeature: ['', '', ''],
  r1: ['Frè ouvèti', 'Frais d’ouverture', 'Opening fee'],
  r2: ['Abònman pa mwa', 'Abonnement mensuel', 'Monthly fee'],
  r3: ['Transfè ant kliyan BLICPay', 'Transferts entre clients BLICPay', 'Transfers between BLICPay clients'],
  r4: ['Depo minimòm', 'Dépôt minimum', 'Minimum deposit'],
  r5: ['Plafon retrè pa jou', 'Plafond de retrait par jour', 'Daily withdrawal limit'],
  r6: ['Plafon retrè pa semèn', 'Plafond de retrait par semaine', 'Weekly withdrawal limit'],
  r7: ['Plafon retrè pa mwa', 'Plafond de retrait par mois', 'Monthly withdrawal limit'],
  r9: ['Resevwa peman pa QR', 'Encaissement par QR code', 'QR payments'],
  r10: ['Tablo bò lavant', 'Tableau de bord des ventes', 'Sales dashboard'],
  r11: ['Verifikasyon', 'Vérification', 'Verification'],
  vNone: ['0 HTG', '0 HTG', '0 HTG'],
  vFreeInstant: ['Gratis • enstantane', 'Gratuits • instantanés', 'Free • instant'],
  vPersonalQr: ['QR pèsonèl', 'QR personnel', 'Personal QR'],
  vBizQr: ['QR antrepriz', 'QR entreprise', 'Business QR'],
  vKyc: ['Pyès idantite + selfi', 'Pièce d’identité + selfie', 'ID + selfie'],
  vKyb: ['Dokiman legal + rejis + benefisyè', 'Documents légaux + registre + bénéficiaires', 'Legal docs + registry + owners'],
  plIdealP: ['Ideyal si: ou vle voye ak resevwa lajan fasil', 'Idéal si : vous voulez envoyer et recevoir de l’argent facilement', 'Ideal if: you want to send and receive money easily'],
  plIdealPro: ['Ideyal si: ou gen yon ti biznis, yon metye oswa ou vann sou rezo sosyal', 'Idéal si : vous avez un petit commerce, un métier ou vous vendez sur les réseaux', 'Ideal if: you run a small business, a trade or sell on social media'],
  plIdealB: ['Ideyal si: ou gen yon sosyete anrejistre, yon ONG oswa yon kooperativ', 'Idéal si : vous avez une société enregistrée, une ONG ou une coopérative', 'Ideal if: you have a registered company, NGO or cooperative'],
  r13: ['Non kliyan w wè lè y ap peye', 'Nom affiché quand on vous paie', 'Name shown when you get paid'],
  r14: ['Badj verifye', 'Badge vérifié', 'Verified badge'],
  vNameP: ['Non pèsonèl ou', 'Votre nom', 'Your name'],
  vNamePro: ['Non biznis ou', 'Nom de votre activité', 'Your business name'],
  vNameB: ['Non sosyete a', 'Nom de la société', 'Company name'],
  plNote: ['Frè ouvèti kont Pwo ak Antrepriz yo peye yon sèl fwa, an goud selon tal BRH jou a. Plafon kont ou yo parèt nan espas kliyan an apre ouvèti a.', 'Les frais d’ouverture des comptes Pro et Entreprise sont payés une seule fois, en gourdes au taux BRH du jour. Les plafonds de votre compte sont affichés dans votre espace client après l’ouverture.', 'Pro and Business opening fees are paid once, in gourdes at the daily BRH rate. Your account limits are shown in your client area once the account is open.'],
  login: ['Konekte', 'Se connecter', 'Sign in'],
  signup: ['Kreye kont', 'Créer un compte', 'Create account'],
  badge: ['Kont dijital • Kat • Transfè', 'Compte numérique • Carte • Transferts', 'Digital account • Card • Transfers'],
  h1a: ['Lajan ou,', 'Votre argent,', 'Your money,'],
  h1b: ['toujou avè w.', 'toujours avec vous.', 'always with you.'],
  sub: ['Rechaje kont BLICPay ou ak MonCash, NatCash oswa nan biwo, voye lajan bay lòt kliyan BLICPay an segonn, epi peye ak kat ou.', 'Rechargez votre compte BLICPay par MonCash, NatCash ou en agence, envoyez de l’argent aux autres clients BLICPay en quelques secondes et payez avec votre carte.', 'Top up your BLICPay account with MonCash, NatCash or at a branch, send money to other BLICPay users in seconds, and pay with your card.'],
  start: ['Kòmanse gratis', 'Commencer gratuitement', 'Get started free'],
  trust1: ['Idantite verifye (KYC)', 'Identité vérifiée (KYC)', 'Verified identity (KYC)'],
  trust2: ['Kòd PIN sou chak operasyon', 'Code PIN à chaque opération', 'PIN on every operation'],
  trust3: ['Done chifre', 'Données chiffrées', 'Encrypted data'],
  heroBalance: ['Balans disponib', 'Solde disponible', 'Available balance'],
  heroReceived: ['Transfè resevwa', 'Transfert reçu', 'Transfer received'],
  soon: ['Byento', 'Bientôt', 'Coming soon'],

  featEyebrow: ['Sèvis yo', 'Nos services', 'What you get'],
  featTitle: ['Tout sa w bezwen pou peye, voye ak resevwa.', 'Tout pour payer, envoyer et recevoir.', 'Everything to pay, send and receive.'],
  featSub: ['Yon sèl kont, yon sèl aplikasyon — sou telefòn ak sou òdinatè.', 'Un seul compte, une seule application — sur téléphone et ordinateur.', 'One account, one app — on your phone and your computer.'],
  f1t: ['Rechaje kont ou', 'Rechargez votre compte', 'Top up your account'],
  f1d: ['MonCash, NatCash oswa kach nan youn nan biwo BLICPay yo.', 'MonCash, NatCash ou espèces dans une agence BLICPay.', 'MonCash, NatCash or cash at a BLICPay branch.'],
  f2t: ['Transfè BLICPay → BLICPay', 'Transferts BLICPay → BLICPay', 'BLICPay → BLICPay transfers'],
  f2d: ['Voye lajan bay nenpòt kliyan BLICPay ak ID li — imedyat e san frè.', 'Envoyez de l’argent à tout client BLICPay avec son ID — instantané et sans frais.', 'Send money to any BLICPay user with their ID — instant and free.'],
  f3t: ['Peye ak resevwa pa QR', 'Payez et encaissez par QR', 'Pay and get paid by QR'],
  f3d: ['Chak kont gen pwòp kòd QR li. Eskane, konfime ak PIN — fini.', 'Chaque compte a son propre QR code. Scannez, confirmez avec le PIN — c’est fait.', 'Every account has its own QR code. Scan, confirm with your PIN — done.'],
  f4t: ['Kat vityèl', 'Carte virtuelle', 'Virtual card'],
  f4d: ['Pou achte sou entènèt ak balans BLICPay ou.', 'Pour acheter en ligne avec votre solde BLICPay.', 'Shop online with your BLICPay balance.'],
  f5t: ['Kat fizik', 'Carte physique', 'Physical card'],
  f5d: ['Peye nan magazen ak menm kont lan.', 'Payez en magasin avec le même compte.', 'Pay in stores from the same account.'],
  f6t: ['Kont antrepriz', 'Comptes entreprise', 'Business accounts'],
  f6d: ['Resevwa peman kliyan, plafon pi wo ak yon tablo bò konplè.', 'Encaissez vos clients, plafonds plus élevés et tableau de bord complet.', 'Collect customer payments, higher limits and a full dashboard.'],

  cardEyebrow: ['Kat BLICPay', 'Carte BLICPay', 'BLICPay card'],
  cardTitle: ['Twa kat, yon sèl kont.', 'Trois cartes, un seul compte.', 'Three cards, one account.'],
  cardSub: ['Basic, Standard ak Premium — kat la itilize balans BLICPay ou dirèkteman. Ou rechaje, ou peye: pa gen kredi, pa gen sipriz.', 'Basic, Standard et Premium — la carte utilise directement votre solde BLICPay. Vous rechargez, vous payez : pas de crédit, pas de surprise.', 'Basic, Standard and Premium — the card spends your BLICPay balance directly. Top up, then pay: no credit, no surprises.'],
  card1: ['Kat vityèl lan disponib tousuit nan aplikasyon an', 'Carte virtuelle disponible immédiatement dans l’application', 'Virtual card available instantly in the app'],
  card2: ['Bloke / debloke kat ou nenpòt lè', 'Bloquez / débloquez votre carte à tout moment', 'Freeze / unfreeze your card anytime'],
  card3: ['Chak peman parèt an tan reyèl nan istorik ou', 'Chaque paiement apparaît en temps réel dans l’historique', 'Every payment shows up in real time in your history'],
  cardNote: ['Kat yo ap lanse byento ak yon emetè patnè — enskri kounye a pou w pami premye yo.', 'Les cartes seront lancées prochainement avec un émetteur partenaire — inscrivez-vous pour être parmi les premiers.', 'Cards launch soon with a partner issuer — sign up now to be among the first.'],

  howEyebrow: ['Kijan l mache', 'Comment ça marche', 'How it works'],
  howTitle: ['Twa etap pou kòmanse.', 'Trois étapes pour commencer.', 'Three steps to get started.'],
  s1t: ['Kreye kont ou', 'Créez votre compte', 'Create your account'],
  s1d: ['Nimewo telefòn ak yon modpas, epi verifye idantite w an kèk minit.', 'Numéro de téléphone et mot de passe, puis vérifiez votre identité en quelques minutes.', 'Phone number and a password, then verify your identity in minutes.'],
  s2t: ['Rechaje', 'Rechargez', 'Top up'],
  s2d: ['Ajoute lajan ak MonCash, NatCash oswa nan biwo.', 'Ajoutez de l’argent par MonCash, NatCash ou en agence.', 'Add money with MonCash, NatCash or at a branch.'],
  s3t: ['Peye ak voye', 'Payez et envoyez', 'Pay and send'],
  s3d: ['Transfere bay lòt kliyan, peye pa QR, epi byento ak kat ou.', 'Transférez à d’autres clients, payez par QR, et bientôt avec votre carte.', 'Transfer to other users, pay by QR, and soon with your card.'],
  methods: ['Fason pou rechaje', 'Moyens de recharge', 'Ways to top up'],
  branch: ['Biwo BLICPay', 'Agence BLICPay', 'BLICPay branch'],

  secEyebrow: ['Sekirite', 'Sécurité', 'Security'],
  secTitle: ['Konstwi pou pwoteje lajan ou.', 'Conçu pour protéger votre argent.', 'Built to protect your money.'],
  sec1t: ['Verifikasyon idantite', 'Vérification d’identité', 'Identity verification'],
  sec1d: ['Pyès idantite + selfi vivan ak patnè nou Didit, epi yon admin konfime.', 'Pièce d’identité + selfie en direct avec notre partenaire Didit, puis validation par un admin.', 'ID document + live selfie with our partner Didit, then admin approval.'],
  sec2t: ['PIN sou chak operasyon', 'PIN à chaque opération', 'PIN on every operation'],
  sec2d: ['Okenn transfè ni retrè san kòd PIN 4 chif ou.', 'Aucun transfert ni retrait sans votre code PIN à 4 chiffres.', 'No transfer or withdrawal without your 4-digit PIN.'],
  sec3t: ['Plafon ak siveyans', 'Plafonds et surveillance', 'Limits and monitoring'],
  sec3d: ['Plafon jounen/semèn/mwa ak verifikasyon manyèl sou retrè yo.', 'Plafonds par jour, semaine et mois, et contrôle manuel des retraits.', 'Daily/weekly/monthly limits and manual review of withdrawals.'],
  sec4t: ['Done chifre', 'Données chiffrées', 'Encrypted data'],
  sec4d: ['Modpas ak PIN chifre; nou pa janm vann done ou.', 'Mots de passe et PIN chiffrés ; nous ne vendons jamais vos données.', 'Passwords and PINs are encrypted; we never sell your data.'],

  bizEyebrow: ['Pou antrepriz', 'Pour les entreprises', 'For businesses'],
  bizTitle: ['Resevwa peman kliyan ou yo ak BLICPay.', 'Encaissez vos clients avec BLICPay.', 'Get paid by your customers with BLICPay.'],
  bizSub: ['Louvri yon kont antrepriz, voye dokiman legal ou yo, epi resevwa peman pa QR ak yon tablo bò pwofesyonèl.', 'Ouvrez un compte entreprise, envoyez vos documents légaux, puis encaissez par QR avec un tableau de bord professionnel.', 'Open a business account, upload your legal documents, then collect payments by QR with a professional dashboard.'],
  biz1: ['QR pou chak antrepriz', 'QR code par entreprise', 'A QR code for every business'],
  biz2: ['Plafon antrepriz pi wo', 'Plafonds entreprise plus élevés', 'Higher business limits'],
  biz3: ['Analiz ak ekspòtasyon CSV', 'Analyses et export CSV', 'Analytics and CSV export'],
  bizCta: ['Louvri yon kont antrepriz', 'Ouvrir un compte entreprise', 'Open a business account'],

  faqTitle: ['Kesyon moun poze', 'Questions fréquentes', 'Frequently asked questions'],
  q1: ['Kisa BLICPay ye?', 'Qu’est-ce que BLICPay ?', 'What is BLICPay?'],
  a1: ['BLICPay se yon kont dijital ou rechaje, ki pèmèt ou voye lajan bay lòt kliyan BLICPay, peye pa QR, epi byento peye ak yon kat vityèl oswa fizik.', 'BLICPay est un compte numérique rechargeable qui permet d’envoyer de l’argent aux autres clients BLICPay, de payer par QR et, bientôt, de payer avec une carte virtuelle ou physique.', 'BLICPay is a rechargeable digital account to send money to other BLICPay users, pay by QR and, soon, pay with a virtual or physical card.'],
  q2: ['Kijan pou m rechaje kont mwen?', 'Comment recharger mon compte ?', 'How do I top up my account?'],
  a2: ['Ak MonCash, NatCash, oswa an kach nan youn nan biwo BLICPay yo. Balans ou ajou depi depo a konfime.', 'Par MonCash, NatCash, ou en espèces dans une agence BLICPay. Votre solde est mis à jour dès que le dépôt est confirmé.', 'With MonCash, NatCash, or cash at a BLICPay branch. Your balance updates as soon as the deposit is confirmed.'],
  q3: ['Èske transfè ant kliyan BLICPay gen frè?', 'Les transferts entre clients BLICPay sont-ils payants ?', 'Are transfers between BLICPay users free?'],
  a3: ['Non. Transfè BLICPay → BLICPay yo gratis e imedyat. Retrè yo gen yon ti frè ki toujou afiche anvan ou konfime.', 'Non. Les transferts BLICPay → BLICPay sont gratuits et instantanés. Les retraits ont de petits frais, toujours affichés avant confirmation.', 'No. BLICPay → BLICPay transfers are free and instant. Withdrawals carry a small fee, always shown before you confirm.'],
  q4: ['Kilè kat yo ap disponib?', 'Quand les cartes seront-elles disponibles ?', 'When will the cards be available?'],
  a4: ['N ap lanse kat yo byento ak yon emetè patnè. Kliyan ki gen yon kont verifye ap premye resevwa yo.', 'Les cartes seront lancées prochainement avec un émetteur partenaire. Les clients au compte vérifié les recevront en premier.', 'Cards launch soon with a partner issuer. Customers with a verified account will get them first.'],
  q5: ['Èske lajan m an sekirite?', 'Mon argent est-il en sécurité ?', 'Is my money safe?'],
  a5: ['Chak kont verifye (KYC), chak operasyon mande PIN ou, epi retrè yo verifye pa ekip nou an anvan yo soti.', 'Chaque compte est vérifié (KYC), chaque opération demande votre PIN, et les retraits sont contrôlés par notre équipe.', 'Every account is verified (KYC), every operation requires your PIN, and withdrawals are reviewed by our team.'],

  ctaTitle: ['Kòmanse ak BLICPay jodi a.', 'Commencez avec BLICPay aujourd’hui.', 'Start with BLICPay today.'],
  ctaSub: ['Kreye kont ou an 2 minit — gratis.', 'Créez votre compte en 2 minutes — gratuit.', 'Create your account in 2 minutes — free.'],

  footDesc: ['Kont dijital, transfè ak kat pou Ayisyen.', 'Compte numérique, transferts et cartes pour les Haïtiens.', 'Digital account, transfers and cards for Haitians.'],
  footCompany: ['Konpayi', 'Entreprise', 'Company'],
  footLegal: ['Legal', 'Mentions légales', 'Legal'],
  about: ['Konsènan nou', 'À propos', 'About us'],
  support: ['Sipò', 'Support', 'Support'],
  terms: ['Kondisyon itilizasyon', 'Conditions d’utilisation', 'Terms of use'],
  privacy: ['Konfidansyalite', 'Confidentialité', 'Privacy'],
  rights: ['Tout dwa rezève.', 'Tous droits réservés.', 'All rights reserved.'],
  disclaimer: ["BLICPay pa yon bank. Kat yo ap emèt pa yon emetè patnè ki gen otorizasyon, lè yo disponib.", "BLICPay n’est pas une banque. Les cartes seront émises par un émetteur partenaire agréé lorsqu’elles seront disponibles.", "BLICPay is not a bank. Cards will be issued by a licensed partner issuer once available."],
  aboutBody: ['BLICPay se yon platfòm fentèk ki fèt pou Ayisyen. Nou bay yon kont dijital ou ka rechaje fasilman, transfè imedyat ant kliyan BLICPay, peman pa QR pou moun ak antrepriz, epi byento kat vityèl ak fizik. Misyon nou: fè peman dijital vin senp, rapid e sekirize pou tout moun.', 'BLICPay est une plateforme fintech conçue pour les Haïtiens. Nous offrons un compte numérique facile à recharger, des transferts instantanés entre clients BLICPay, des paiements par QR pour particuliers et entreprises, et bientôt des cartes virtuelles et physiques. Notre mission : rendre le paiement numérique simple, rapide et sûr pour tous.', 'BLICPay is a fintech platform built for Haitians. We offer an easy-to-fund digital account, instant transfers between BLICPay users, QR payments for people and businesses, and soon virtual and physical cards. Our mission: make digital payments simple, fast and safe for everyone.'],
  supportBody: ['Ou gen yon kesyon oswa yon pwoblèm ak kont ou? Kontakte nou dirèkteman:', 'Une question ou un problème avec votre compte ? Contactez-nous directement :', 'A question or an issue with your account? Contact us directly:'],
  call: ['Rele nou', 'Appelez-nous', 'Call us'],
  whatsapp: ['Ekri nou sou WhatsApp', 'Écrivez-nous sur WhatsApp', 'Message us on WhatsApp'],
  termsBody: [
    '1. Akseptasyon\nAn kreye oswa itilize yon kont BLICPay, ou aksepte kondisyon sa yo.\n\n2. Kalifikasyon\nOu dwe gen omwen 18 an epi bay enfòmasyon egzat. Yon verifikasyon idantite (KYC) obligatwa pou sèten operasyon.\n\n3. Kont ou\nOu responsab konfidansyalite modpas ak kòd PIN ou. Kontakte nou imedyatman si ou sispèk yon aksè san otorizasyon.\n\n4. Rechaj, transfè ak retrè\nBalans ou se lajan ou rechaje. Transfè BLICPay → BLICPay yo gratis. Retrè yo gen frè ki toujou afiche anvan konfimasyon, epi yo sijè a plafon.\n\n5. Kat\nKat BLICPay yo ap emèt pa yon emetè patnè ki gen otorizasyon, sijè a kondisyon pa l, lè yo disponib.\n\n6. Itilizasyon entèdi\nOkenn aktivite ilegal, fwod oswa blanchi lajan.\n\n7. Sispansyon\nBLICPay ka sispann oswa fèmen yon kont ki vyole kondisyon sa yo.\n\n8. Chanjman\nNou ka modifye kondisyon sa yo — n ap enfòme w de chanjman enpòtan.',
    '1. Acceptation\nEn créant ou en utilisant un compte BLICPay, vous acceptez ces conditions.\n\n2. Éligibilité\nVous devez avoir au moins 18 ans et fournir des informations exactes. Une vérification d’identité (KYC) est obligatoire pour certaines opérations.\n\n3. Votre compte\nVous êtes responsable de la confidentialité de votre mot de passe et de votre PIN. Contactez-nous immédiatement en cas d’accès non autorisé.\n\n4. Recharges, transferts et retraits\nVotre solde correspond à l’argent que vous avez rechargé. Les transferts BLICPay → BLICPay sont gratuits. Les retraits comportent des frais toujours affichés avant confirmation et sont soumis à des plafonds.\n\n5. Cartes\nLes cartes BLICPay seront émises par un émetteur partenaire agréé, selon ses propres conditions, lorsqu’elles seront disponibles.\n\n6. Usages interdits\nAucune activité illégale, fraude ou blanchiment d’argent.\n\n7. Suspension\nBLICPay peut suspendre ou fermer un compte qui enfreint ces conditions.\n\n8. Modifications\nNous pouvons modifier ces conditions — vous serez informé des changements importants.',
    '1. Acceptance\nBy creating or using a BLICPay account, you accept these terms.\n\n2. Eligibility\nYou must be at least 18 and provide accurate information. Identity verification (KYC) is required for some operations.\n\n3. Your account\nYou are responsible for keeping your password and PIN confidential. Contact us immediately if you suspect unauthorized access.\n\n4. Top-ups, transfers and withdrawals\nYour balance is the money you have added. BLICPay → BLICPay transfers are free. Withdrawals carry fees always shown before you confirm and are subject to limits.\n\n5. Cards\nBLICPay cards will be issued by a licensed partner issuer, under its own terms, once available.\n\n6. Prohibited use\nNo illegal activity, fraud or money laundering.\n\n7. Suspension\nBLICPay may suspend or close an account that breaches these terms.\n\n8. Changes\nWe may update these terms — we will tell you about important changes.',
  ],
  privacyBody: [
    '1. Enfòmasyon nou kolekte\nNon, telefòn, adrès, dokiman idantite (pou KYC) ak istorik tranzaksyon ou.\n\n2. Poukisa\nPou jere kont ou, verifye idantite ou (obligasyon regilasyon), trete tranzaksyon ak ofri sipò.\n\n3. Pataj\nNou pa vann done ou. Nou ka pataje enfòmasyon ak patnè ki nesesè pou sèvis la (verifikasyon idantite, emetè patnè kat yo) oswa ak otorite si lalwa mande sa.\n\n4. Sekirite\nModpas ak PIN chifre; aksè entèn limite.\n\n5. Konsèvasyon\nNou kenbe done ou pandan kont ou aktif epi pou peryòd lalwa mande apre fèmti.\n\n6. Dwa ou\nOu ka mande wè, korije oswa efase done ou — kontakte sipò.',
    '1. Données collectées\nNom, téléphone, adresse, pièces d’identité (pour le KYC) et historique de vos transactions.\n\n2. Finalités\nGérer votre compte, vérifier votre identité (obligation réglementaire), traiter les transactions et offrir un support.\n\n3. Partage\nNous ne vendons pas vos données. Nous pouvons les partager avec les partenaires nécessaires au service (vérification d’identité, émetteur partenaire des cartes) ou avec les autorités si la loi l’exige.\n\n4. Sécurité\nMots de passe et PIN chiffrés ; accès interne limité.\n\n5. Conservation\nNous conservons vos données tant que votre compte est actif, puis pendant la durée exigée par la loi.\n\n6. Vos droits\nVous pouvez demander l’accès, la correction ou la suppression de vos données — contactez le support.',
    '1. Data we collect\nName, phone, address, identity documents (for KYC) and your transaction history.\n\n2. Why\nTo run your account, verify your identity (a regulatory requirement), process transactions and provide support.\n\n3. Sharing\nWe do not sell your data. We may share it with partners needed to provide the service (identity verification, the card-issuing partner) or with authorities where the law requires.\n\n4. Security\nPasswords and PINs are encrypted; internal access is limited.\n\n5. Retention\nWe keep your data while your account is active and for the period required by law afterwards.\n\n6. Your rights\nYou can ask to access, correct or delete your data — contact support.',
  ],
};

const IDX = { ht: 0, fr: 1, en: 2 };
const LANGS = [['ht', 'Kreyòl', '🇭🇹'], ['fr', 'Français', '🇫🇷'], ['en', 'English', '🇺🇸']];

function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs><linearGradient id="lpl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#29B6E8" /><stop offset="1" stopColor="#143A73" /></linearGradient></defs>
      <path d="M24 3 L42 10 V22 C42 33 34.5 41.5 24 45 C13.5 41.5 6 33 6 22 V10 Z" fill="url(#lpl)" />
      <path d="M16 25 l6 6 l11 -12" stroke="#fff" strokeWidth="4.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Tablo konparezon kont yo: tablo sou òdinatè, onglè pa plan sou telefòn
function PlanCompare({ t, onStart }) {
  const [plan, setPlan] = useState('pro');
  const groups = [
                    ['gPrice', [['r1', t('plFree'), t('plProPrice'), t('plBizPrice')], ['r2', t('vNoneW'), t('vNoneW'), t('vNoneW')], ['r4', '100 HTG', '100 HTG', '100 HTG']]],
                    ['gPay', [['r3', t('vFreeInstant'), t('vFreeInstant'), t('vFreeInstant')], ['r9', t('vPersonalQr'), t('vProQr'), t('vBizQr')], ['r12', t('vStd'), t('vHigh'), t('vHighest')]]],
                    ['gTrust', [['r13', t('vNameP'), t('vNamePro'), t('vNameB')], ['r14', null, true, true], ['r10', null, true, true]]],
                    ['gVerif', [['r11', t('vKyc'), t('vProCheck'), t('vKyb')]]],
                  ];
  const PLANS = [['personal', 'plPersonal', 'register'], ['pro', 'plPro', 'register-pro'], ['business', 'plBusiness', 'register-business']];
  const cell = (v) => v === true
    ? <span className="w-6 h-6 rounded-full inline-flex items-center justify-center" style={{ background: '#E3F5EE' }}><Check size={14} color={C.mint} strokeWidth={3.2} /></span>
    : v === null ? <span className="w-6 h-6 rounded-full inline-flex items-center justify-center" style={{ background: '#F1F3F7' }}><X size={12} color="#A7B0BF" strokeWidth={3} /></span> : v;
  const idx = PLANS.findIndex(([k]) => k === plan);
  return (
    <>
      {/* Telefòn: chwazi yon plan */}
      <div className="sm:hidden mt-7">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl" style={{ background: '#E9EEF5' }}>
          {PLANS.map(([k, name]) => (
            <button key={k} onClick={() => setPlan(k)} className="h-10 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition"
              style={plan === k ? { background: '#fff', color: C.ink, boxShadow: '0 2px 8px -2px rgba(11,27,51,.18)' } : { color: C.muted }}>
              <span className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: PLAN_GRAD[k] }}>{React.createElement(PLAN_ICON[k], { size: 11, color: '#fff', strokeWidth: 2.2 })}</span>
              {t(name).replace('Professionnel', 'Pro').replace('Pwofesyonèl', 'Pwo').replace('Professional', 'Pro')}
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-[22px] bg-white overflow-hidden" style={{ border: `1px solid ${C.border}` }}>
          {groups.map(([g, rows]) => (
            <div key={g}>
              <div className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest" style={{ color: C.sky, background: '#F7F9FC', borderTop: `1px solid ${C.border}` }}>{t(g)}</div>
              {rows.map((r) => (
                <div key={r[0]} className="px-4 py-3.5 flex items-center justify-between gap-4 text-[14px]" style={{ borderTop: `1px solid ${C.border}` }}>
                  <span style={{ color: C.muted }}>{t(r[0])}</span>
                  <span className="font-semibold text-right" style={{ color: C.ink }}>{cell(r[idx + 1])}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="p-4" style={{ borderTop: `1px solid ${C.border}` }}>
            <button onClick={() => onStart(PLANS[idx][2])} className="w-full h-12 rounded-2xl font-bold inline-flex items-center justify-center gap-2 text-white" style={{ background: plan === 'pro' ? PLAN_GRAD.pro : C.navy, color: plan === 'pro' ? '#2A1A00' : '#fff' }}>
              {t(plan === 'personal' ? 'plOpenPersonal' : plan === 'pro' ? 'plOpenPro' : 'plOpenBusiness')}<ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
      {/* Òdinatè / tablèt: tablo */}
      <div className="hidden sm:block">
              <div className="mt-8 rounded-[24px] bg-white border overflow-x-auto" style={{ borderColor: C.border }}>
                <div className="min-w-[640px]">
                  <div className="grid grid-cols-[1.25fr_1fr_1fr_1fr] items-end" style={{ borderBottom: `1px solid ${C.border}` }}>
                    <div className="px-4 sm:px-6 py-5" />
                    {[['personal', 'plPersonal', 'register'], ['pro', 'plPro', 'register-pro'], ['business', 'plBusiness', 'register-business']].map(([k, name, act]) => (
                      <div key={k} className="px-3 sm:px-5 py-5" style={k === 'pro' ? { background: '#FFF8EC' } : undefined}>
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: PLAN_GRAD[k] }}>{React.createElement(PLAN_ICON[k], { size: 16, color: '#fff', strokeWidth: 2 })}</span>
                          <span className="text-[14.5px] font-bold" style={{ ...display }}>{t(name)}</span>
                        </div>
                        <button onClick={() => onStart(act)} className="mt-3 text-[12.5px] font-bold inline-flex items-center gap-1" style={{ color: k === 'pro' ? '#B86E0B' : C.navy }}>{t('plChoose')}<ArrowRight size={13} /></button>
                      </div>
                    ))}
                  </div>
                  {groups.map(([g, rows]) => (
                    <React.Fragment key={g}>
                      <div className="grid grid-cols-[1.25fr_1fr_1fr_1fr]" style={{ background: '#F7F9FC', borderTop: `1px solid ${C.border}` }}>
                        <div className="px-4 sm:px-6 py-2.5 text-[11.5px] font-bold uppercase tracking-widest" style={{ color: C.sky }}>{t(g)}</div>
                        <div /><div style={{ background: '#FFF3DD' }} /><div />
                      </div>
                      {rows.map(([k, a, b, c]) => (
                        <div key={k} className="grid grid-cols-[1.25fr_1fr_1fr_1fr] text-[13px] sm:text-[14px]" style={{ borderTop: `1px solid ${C.border}` }}>
                          <div className="px-4 sm:px-6 py-4 font-medium" style={{ color: C.muted }}>{t(k)}</div>
                          {[a, b, c].map((v, j) => (
                            <div key={j} className="px-3 sm:px-5 py-4 font-semibold flex items-center" style={{ color: C.ink, ...(j === 1 ? { background: '#FFF8EC' } : {}) }}>
                              {v === true ? <span className="w-6 h-6 rounded-full inline-flex items-center justify-center" style={{ background: '#E3F5EE' }}><Check size={14} color={C.mint} strokeWidth={3.2} /></span> : v === null ? <span className="w-6 h-6 rounded-full inline-flex items-center justify-center" style={{ background: '#F1F3F7' }}><X size={12} color="#A7B0BF" strokeWidth={3} /></span> : v}
                            </div>
                          ))}
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
      </div>
    </>
  );
}

function Reveal({ children, delay = 0, className = '' }) {
  const ref = React.useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(18px)', transition: `opacity .7s ease ${delay}ms, transform .7s cubic-bezier(.16,1,.3,1) ${delay}ms` }}>
      {children}
    </div>
  );
}

// Telefòn ak ekran akèy aplikasyon BLICPay la — menm jan ak app la (kat anpile,
// balans sou kat la, bouton « Depoze », aksyon, kat vityèl, tranzaksyon, ba glass).
function HeroPhone({ t, bare = false }) {
  const A = { canvas: '#F2F4F8', alt: '#F1F5F9', ink: '#0B1B33', muted: '#64748B', navy: '#0B1B33', cyan: '#00B4D8' };
  const jak = { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" };
  const W = 278, H = Math.round(W / (1438 / 905)), R = 14;
  const SW = 310, SH = Math.round(SW * 852 / 393); // ekran iPhone 15 Pro (393 × 852)
  const emboss = { color: '#FFFFFF', textShadow: '0 1px 1px rgba(0,0,0,.38)' };
  const r = Math.round;
  const acts = [[ArrowUpRight, 'hpSend'], [ArrowDownLeft, 'hpReceive'], [Banknote, 'hpWithdraw'], [LayoutGrid, 'hpMore']];
  const tx = [
    ['hpTx1', 'hpTx1s', '+2 500 HTG', true, ArrowDownLeft],
  ];
  const CARDS3 = [['/cards/card-ocean.jpg', 'Basic'], ['/cards/card-world.jpg', 'Standard'], ['/cards/card-shield.jpg', 'Premium']];
  const [front, setFront] = useState(0);
  // Senaryo telefòn lan: 0 akèy, 1 chwazi kat, 2 konfime, 3 siksè
  const [scene, setScene] = useState(0);
  const [pick, setPick] = useState(0);
  const [press, setPress] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const T = [];
    const at = (ms, fn) => T.push(setTimeout(fn, ms));
    const run = () => {
      setScene(0); setPick(0); setPress(false); setLoading(false);
      at(4200, () => setScene(1));
      at(5800, () => setPick(1));
      at(7200, () => setPick(2));
      at(8400, () => setPress(true));
      at(8600, () => { setPress(false); setScene(2); });
      at(10200, () => setLoading(true));
      at(11600, () => { setLoading(false); setScene(3); });
      at(15200, run);
    };
    run();
    return () => T.forEach(clearTimeout);
  }, []);
  const [leaving, setLeaving] = useState(-1); // kat ki sot devan an: li disparèt pandan l ap pase dèyè
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let tm;
    const id = setInterval(() => {
      setFront((f) => { setLeaving(f); return (f + 1) % 3; });
      clearTimeout(tm); tm = setTimeout(() => setLeaving(-1), 620);
    }, 3200);
    return () => { clearInterval(id); clearTimeout(tm); };
  }, []);
  return (
    <div className={bare ? "lp2-crisp relative w-[330px]" : "lp2-phone lp2-crisp relative w-[330px] mx-auto lg:mr-28 lg:ml-0 my-4"} style={jak}>
      {!bare && <div className="absolute -inset-16 rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(34,211,238,.28), transparent 62%)' }} />}
      {/* bouton akote (aksyon, volim, kouran) */}
      <span className="absolute -left-[3px] top-[118px] w-[4px] h-[30px] rounded-l-[3px]" style={{ background: 'linear-gradient(90deg, #9EA2A8, #E6E8EB 60%, #C4C7CB)', boxShadow: '0 0 0 .5px rgba(0,0,0,.25)' }} />
      <span className="absolute -left-[3px] top-[172px] w-[4px] h-[56px] rounded-l-[3px]" style={{ background: 'linear-gradient(90deg, #9EA2A8, #E6E8EB 60%, #C4C7CB)', boxShadow: '0 0 0 .5px rgba(0,0,0,.25)' }} />
      <span className="absolute -left-[3px] top-[240px] w-[4px] h-[56px] rounded-l-[3px]" style={{ background: 'linear-gradient(90deg, #9EA2A8, #E6E8EB 60%, #C4C7CB)', boxShadow: '0 0 0 .5px rgba(0,0,0,.25)' }} />
      <span className="absolute -right-[3px] top-[196px] w-[4px] h-[88px] rounded-r-[3px]" style={{ background: 'linear-gradient(270deg, #9EA2A8, #E6E8EB 60%, #C4C7CB)', boxShadow: '0 0 0 .5px rgba(0,0,0,.25)' }} />
      {/* kad titàn */}
      <div className="relative rounded-[58px] p-[5px]" style={{ background: 'linear-gradient(150deg, #FFFFFF 0%, #D9DBDF 18%, #A7ABB1 38%, #F4F5F6 55%, #B9BCC1 76%, #EEF0F2 100%)', boxShadow: '0 60px 100px -36px rgba(0,0,0,.75), 0 0 0 1px rgba(0,0,0,.45), inset 0 0 0 1px rgba(255,255,255,.7)' }}>
        {/* bezèl nwa fen */}
        <div className="rounded-[53px] p-[6px]" style={{ background: '#0A0B0D', boxShadow: '0 0 0 1px rgba(0,0,0,.5)' }}>
        <div className="relative rounded-[47px] overflow-hidden" style={{ background: scene === 0 ? A.canvas : '#fff', transition: 'background .5s', width: SW, height: SH }}>
          {/* Dynamic Island */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[11px] w-[104px] h-[30px] rounded-full bg-black z-20 flex items-center justify-end pr-3">
            <span className="w-[9px] h-[9px] rounded-full" style={{ background: 'radial-gradient(circle at 35% 35%, #2B3A55, #0A0F18 70%)' }} />
          </div>
          {/* ba estati */}
          <div className="relative z-10 h-[50px] flex items-center justify-between px-[26px] pt-[3px]" style={{ color: A.ink }}>
            <span className="text-[14px] font-semibold" style={{ letterSpacing: '-.01em' }}>9:41</span>
            <span className="flex items-center gap-[5px]">
              <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx=".8" fill="currentColor"/><rect x="4.6" y="5" width="3" height="6" rx=".8" fill="currentColor"/><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8" fill="currentColor"/><rect x="13.8" y="0" width="3" height="11" rx=".8" fill="currentColor"/></svg>
              <svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 2.3c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.4 9.4 0 0 0 7.5.7 9.4 9.4 0 0 0 .9 3.3L2 4.4a7.8 7.8 0 0 1 5.5-2.1Zm0 3.2c1.2 0 2.3.4 3.2 1.2l1.1-1.1a6.4 6.4 0 0 0-8.6 0l1.1 1.1c.9-.8 2-1.2 3.2-1.2Zm0 3.2c.4 0 .8.2 1.1.4L7.5 10.2 6.4 9.1c.3-.2.7-.4 1.1-.4Z" fill="currentColor"/></svg>
              <span className="relative w-[25px] h-[12px] rounded-[4px] border" style={{ borderColor: 'rgba(11,27,51,.4)' }}>
                <span className="absolute inset-[1.5px] right-[5px] rounded-[2px]" style={{ background: A.ink }} />
                <span className="absolute -right-[3px] top-[3.5px] w-[1.5px] h-[4px] rounded-r" style={{ background: 'rgba(11,27,51,.4)' }} />
              </span>
            </span>
          </div>
          {/* Senaryo k ap jwe otomatikman: akèy → chwazi kat → konfime → siksè */}
          <div className="absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: 50 }}>
          <div className="absolute inset-0" style={{ transform: `translateX(${scene === 0 ? 0 : -100}%)`, opacity: scene === 0 ? 1 : 0, transition: 'transform .6s cubic-bezier(.22,1,.36,1), opacity .6s' }}>
          <div className="px-4 pt-0">
            {/* antèt */}
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-[18px] leading-tight truncate" style={{ fontWeight: 800, color: A.ink, letterSpacing: '-.02em' }}>{t('hpHi')}</p>
                <p className="text-[11px] mt-0.5" style={{ color: A.muted }}>{t('hpTagline')}</p>
              </div>
              <span className="w-[34px] h-[34px] rounded-full bg-white flex items-center justify-center" style={{ boxShadow: '0 4px 10px rgba(11,27,51,.06)' }}><Bell size={15} color={A.ink} /></span>
              <span className="w-[34px] h-[34px] rounded-full p-[2px] bg-white" style={{ boxShadow: '0 4px 10px rgba(11,27,51,.08)' }}>
                <span className="w-full h-full rounded-full flex items-center justify-center text-[11px] font-bold text-white" style={{ background: 'linear-gradient(135deg, #1B78D6, #0A3D7A)' }}>IP</span>
              </span>
            </div>
            {/* kat anpile — yo chanje plas otomatikman (Basic → Standard → Premium) */}
            <div className="relative mt-2" style={{ height: 56 + H }}>
              {CARDS3.map(([src, label], i) => {
                const role = (i - front + 3) % 3; // 0 = devan, 1 = mitan, 2 = dèyè
                const sc = [1, 0.95, 0.9][role];
                const isFront = role === 0;
                return (
                  <div key={label} className="absolute overflow-hidden" style={{
                    top: [56, 28, 0][role], left: r(W * (1 - sc) / 2), width: r(W * sc), height: r(H * sc), borderRadius: R, background: '#0B1B33', zIndex: 3 - role,
                    boxShadow: isFront ? '0 12px 22px -8px rgba(11,42,92,.55)' : 'none',
                    opacity: leaving === i ? 0 : 1,
                    transition: (leaving === i ? '' : 'opacity .45s ease-out, ') + 'top .55s cubic-bezier(.22,1,.36,1), left .55s cubic-bezier(.22,1,.36,1), width .55s cubic-bezier(.22,1,.36,1), height .55s cubic-bezier(.22,1,.36,1), box-shadow .55s',
                  }}>
                    <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div style={{ opacity: isFront ? 1 : 0, transition: isFront ? 'opacity .25s ease-out .12s' : 'none' }}>
                      <div className="absolute" style={{ left: r(W * 0.07), top: r(H * 0.475) }}>
                        <div className="flex items-end gap-1">
                          <span style={{ ...emboss, fontWeight: 800, fontSize: Math.round(W * 0.082), lineHeight: 1 }}>48 750</span>
                          <span style={{ ...emboss, fontWeight: 700, fontSize: Math.round(W * 0.036) }}>HTG</span>
                          <Eye size={11} color="rgba(255,255,255,.85)" style={{ marginBottom: 2 }} />
                        </div>
                        <p style={{ ...emboss, fontWeight: 700, fontSize: Math.round(W * 0.036), marginTop: 1 }}>≈ 371,85 $ US</p>
                      </div>
                      <span className="absolute" style={{ ...emboss, left: r(W * 0.506), top: r(H * 0.695), fontWeight: 800, fontSize: Math.round(W * 0.05), letterSpacing: 1 }}>12/29</span>
                      <span className="absolute truncate" style={{ ...emboss, left: r(W * 0.075), right: r(W * 0.42), bottom: r(H * 0.09), fontWeight: 500, fontSize: Math.round(W * 0.042), letterSpacing: '.05em' }}>ISABELLE PIERRE</span>
                    </div>
                  </div>
                );
              })}
              {/* bouton « Depoze » nan kwen kat devan an */}
              <div className="absolute right-0 pl-1.5 pt-1.5 z-10" style={{ top: 56 + H - 38, background: A.canvas, borderTopLeftRadius: 16 }}>
                <span className="h-8 pl-1.5 pr-3 rounded-full flex items-center gap-1.5 text-[11px] font-bold text-white" style={{ background: A.navy }}>
                  <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center"><Plus size={11} color={A.navy} strokeWidth={3} /></span>{t('hpDeposit')}
                </span>
              </div>
            </div>
            {/* aksyon */}
            <div className="mt-3 rounded-[20px] bg-white py-3 px-1 flex justify-around">
              {acts.map(([Ic, k]) => (
                <div key={k} className="flex flex-col items-center gap-1.5 w-[58px]">
                  <span className="w-[38px] h-[38px] rounded-full flex items-center justify-center" style={{ background: A.alt }}><Ic size={16} color={A.ink} /></span>
                  <span className="text-[10.5px] font-semibold" style={{ color: A.ink }}>{t(k)}</span>
                </div>
              ))}
            </div>
            {/* kat vityèl */}
            <div className="mt-2.5 rounded-[18px] bg-white p-2.5 flex items-center gap-2">
              <span className="relative w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0" style={{ background: A.alt }}>
                <CreditCard size={15} color={A.ink} /><span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ background: A.cyan }} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-bold truncate" style={{ color: A.ink }}>{t('hpCardTitle')}</p>
                <p className="text-[10px] truncate" style={{ color: A.muted }}>{t('hpCardSoon')}</p>
              </div>
              <span className="rounded-full px-3 py-1.5 text-[11px] font-bold text-white" style={{ background: A.navy }}>{t('hpSee')}</span>
            </div>
            {/* tranzaksyon */}
            <div className="mt-2.5 rounded-[18px] bg-white px-3 pt-2.5 pb-16">
              <div className="flex items-center justify-between">
                <p className="text-[12.5px] font-bold" style={{ color: A.ink }}>{t('hpRecent')}</p>
                <p className="text-[10.5px]" style={{ color: A.muted }}>{t('hpAll')}</p>
              </div>
              {tx.map(([k, sub, amt, inc, Ic]) => (
                <div key={k} className="flex items-center gap-2.5 py-2">
                  <span className="w-[30px] h-[30px] rounded-full flex items-center justify-center shrink-0" style={{ background: inc ? 'rgba(16,185,129,.12)' : A.alt }}><Ic size={13} color={inc ? '#059669' : A.ink} /></span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold truncate" style={{ color: A.ink }}>{t(k)}</p>
                    <p className="text-[10px]" style={{ color: A.muted }}>{t(sub)}</p>
                  </div>
                  <p className="text-[11px] font-bold whitespace-nowrap" style={{ color: inc ? '#059669' : A.ink }}>{amt}</p>
                </div>
              ))}
            </div>
          </div>
          {/* ba navigasyon glass */}
          <div className="pointer-events-none absolute left-0 right-0 bottom-0 h-[96px] z-[5]" style={{ background: `linear-gradient(180deg, rgba(242,244,248,0) 0%, ${A.canvas} 40%)` }} />
          <div className="absolute left-0 right-0 bottom-[26px] flex justify-center z-10">
            <div className="h-[50px] rounded-[26px] flex items-center gap-1.5 px-[6px]" style={{ background: '#0F2752', boxShadow: '0 12px 24px -10px rgba(9,32,74,.6)' }}>
              <span className="h-[38px] px-3.5 rounded-full bg-white flex items-center gap-1.5 text-[11px] font-bold" style={{ color: '#09204A' }}><Home size={14} />{t('navHome')}</span>
              {[CreditCard, null, Clock, UserRound].map((Ic, n) => Ic
                ? <span key={n} className="w-[38px] h-[38px] rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,.08)' }}><Ic size={15} color="rgba(255,255,255,.88)" /></span>
                : <span key={n} className="w-[38px] h-[38px] rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #29D3F5, #00A3D9)' }}><QrCode size={16} color="#fff" /></span>)}
            </div>
          </div>
          </div>

          {/* 2 — chwazi kat */}
          <div className="absolute inset-0" style={{ background: '#fff', transform: `translateX(${scene === 1 ? 0 : scene < 1 ? 100 : -100}%)`, transition: 'transform .6s cubic-bezier(.22,1,.36,1)' }}>
            <div className="flex items-center px-4 pt-1">
              <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: A.alt }}><ChevronLeft size={16} color={A.ink} /></span>
              <p className="flex-1 text-center text-[12.5px] font-bold pr-8" style={{ color: A.ink }}>{t('fxNewCard')}</p>
            </div>
            <p className="mt-4 text-center text-[21px] font-extrabold tracking-tight" style={{ color: A.ink }}>{CARDS3[pick][1]}</p>
            <p className="text-center text-[11px] mt-0.5" style={{ color: A.muted }}>{t(['fxBasic', 'fxStandard', 'fxPremium'][pick])}</p>
            <div className="relative mt-8 h-[176px]">
              <div className="absolute top-0 flex gap-3" style={{ left: '50%', transform: `translateX(${-118 - pick * 248}px)`, transition: 'transform .6s cubic-bezier(.22,1,.36,1)' }}>
                {CARDS3.map(([src], i) => (
                  <div key={src} className="relative w-[236px] h-[149px] rounded-[14px] overflow-hidden shrink-0" style={{ transform: `scale(${i === pick ? 1.06 : 0.9})`, opacity: i === pick ? 1 : 0.5, transition: 'transform .6s, opacity .6s', boxShadow: i === pick ? '0 20px 34px -14px rgba(11,27,51,.6)' : 'none', background: '#0B1B33', marginTop: 10 }}>
                    <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <span className="absolute left-[16px] top-[92px] text-[13px] font-bold text-white tracking-[.12em]" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>4821 •••• •••• {['9010', '3374', '7702'][i]}</span>
                    <span className="absolute left-[16px] bottom-[12px] text-[8.5px] font-semibold text-white/85 tracking-wider" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>ISABELLE PIERRE</span>
                    <span className="absolute left-[128px] bottom-[12px] text-[8.5px] font-bold text-white/90" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>12/29</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 flex justify-center gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="h-[5px] rounded-full" style={{ width: i === pick ? 16 : 5, background: i === pick ? A.ink : '#CBD5E1', transition: 'width .4s' }} />)}</div>
            <div className="mx-4 mt-4 space-y-2">
              {['card1', 'card2', 'card3'].map((k) => (
                <div key={k} className="flex items-center gap-2.5 text-[10.5px] leading-snug" style={{ color: A.ink }}>
                  <span className="w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(0,180,216,.12)' }}><Check size={10} color="#0891B2" strokeWidth={3} /></span>{t(k)}
                </div>
              ))}
            </div>
            <div className="absolute left-4 right-4 bottom-[30px]">
              <span className="h-[46px] rounded-full flex items-center justify-center text-[13px] font-bold text-white" style={{ background: A.navy, transform: press ? 'scale(.96)' : 'none', transition: 'transform .15s' }}>{t('fxChoose')} {CARDS3[pick][1]}</span>
            </div>
          </div>

          {/* 3 — konfime */}
          <div className="absolute inset-0" style={{ background: '#fff', transform: `translateX(${scene === 2 ? 0 : scene < 2 ? 100 : -100}%)`, transition: 'transform .6s cubic-bezier(.22,1,.36,1)' }}>
            <div className="flex items-center px-4 pt-1">
              <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: A.alt }}><ChevronLeft size={16} color={A.ink} /></span>
            </div>
            <div className="px-4">
              <p className="mt-3 text-[20px] font-extrabold tracking-tight" style={{ color: A.ink }}>{t('fxConfirm')}</p>
              <p className="text-[11px] mt-0.5" style={{ color: A.muted }}>{t('fxConfirmSub')}</p>
              <div className="relative mt-4 rounded-[14px] overflow-hidden" style={{ height: Math.round(278 / (1438 / 905)), boxShadow: '0 14px 26px -12px rgba(11,27,51,.5)' }}>
                <img src="/cards/card-shield.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
                <span className="absolute left-4 top-[98px] text-[15px] font-bold text-white tracking-[.14em]" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>4821 •••• •••• 7702</span>
                <span className="absolute left-4 bottom-3 text-[11px] font-semibold tracking-wider text-white" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>ISABELLE PIERRE</span>
                <span className="absolute left-[150px] bottom-3 text-[11px] font-bold text-white" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}><span className="text-[7px] opacity-70 mr-1 align-middle">EXP</span>12/29</span>
              </div>
              <div className="mt-4 rounded-[16px] px-3.5" style={{ border: '1px solid #E8ECF2' }}>
                {[['fxRowCard', 'Premium · ' + t('fxVirtual')], ['fxRowNum', '4821 •••• •••• 7702'], ['fxRowExp', '12/29'], ['fxRowCvv', '•••'], ['fxRowFrom', t('fxBalance')]].map(([k, v], n) => (
                  <div key={k} className="flex items-center justify-between py-2 text-[11.5px]" style={{ borderTop: n ? '1px solid #EEF1F5' : 'none' }}>
                    <span style={{ color: A.muted }}>{t(k)}</span><span className="font-bold" style={{ color: A.ink }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute left-4 right-4 bottom-[30px]">
              <span className="h-[46px] rounded-full flex items-center justify-center gap-2 text-[13px] font-bold text-white" style={{ background: A.navy }}>
                {loading ? <span className="lp2-spin w-[18px] h-[18px] rounded-full border-2" style={{ borderColor: 'rgba(255,255,255,.3)', borderTopColor: '#fff' }} /> : t('fxConfirmBtn')}
              </span>
            </div>
          </div>

          {/* 4 — siksè */}
          <div className="absolute inset-0 flex flex-col items-center" style={{ background: '#fff', transform: `translateX(${scene === 3 ? 0 : 100}%)`, transition: scene === 0 ? 'none' : 'transform .6s cubic-bezier(.22,1,.36,1)' }}>
            <div className="mt-[70px] relative w-[96px] h-[96px] rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #22D3EE, #0E9F8A)', boxShadow: '0 18px 36px -14px rgba(14,159,138,.7)' }}>
              {scene === 3 && <span className="lp2-ring absolute inset-0 rounded-full" />}
              <svg width="46" height="46" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.2 4.2L19 7" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={scene === 3 ? 'lp2-draw' : ''} style={{ strokeDasharray: 24, strokeDashoffset: scene === 3 ? 0 : 24 }} /></svg>
            </div>
            <p className="mt-6 text-[20px] font-extrabold tracking-tight" style={{ color: A.ink }}>{t('fxDone')}</p>
            <p className="mt-1 px-8 text-center text-[11.5px] leading-snug" style={{ color: A.muted }}>{t('fxDoneSub')}</p>
            <div className="mt-6 rounded-[12px] overflow-hidden" style={{ width: 200, height: Math.round(200 / (1438 / 905)), boxShadow: '0 16px 30px -14px rgba(11,27,51,.55)', transform: scene === 3 ? 'none' : 'translateY(18px)', opacity: scene === 3 ? 1 : 0, transition: 'transform .7s .25s cubic-bezier(.22,1,.36,1), opacity .7s .25s' }}>
              <img src="/cards/card-shield.jpg" alt="" className="w-full h-full object-cover" />
            </div>
            <div className="absolute left-4 right-4 bottom-[30px]">
              <span className="h-[46px] rounded-full flex items-center justify-center text-[13px] font-bold text-white" style={{ background: A.navy }}>{t('fxSeeCard')}</span>
            </div>
          </div>
          </div>
          <div className="absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[120px] h-[5px] rounded-full z-20" style={{ background: '#0B1B33' }} />
        </div>
        </div>
      </div>
      {!bare && (<>
      {/* notifikasyon k ap flote */}
      <div className="lp2-bob absolute hidden sm:flex -left-36 top-[64%] rounded-2xl bg-white px-3.5 py-3 items-center gap-3" style={{ boxShadow: '0 20px 40px -16px rgba(0,0,0,.45)', fontFamily: 'inherit' }}>
        <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#E0F7FB' }}><ArrowLeftRight size={16} color="#0E7490" /></span>
        <div>
          <p className="text-[10.5px]" style={{ color: C.muted }}>{t('heroReceived')}</p>
          <p className="text-[13px] font-bold" style={{ color: '#0E9F8A' }}>+ 2 500 HTG</p>
        </div>
      </div>
      <div className="lp2-bob absolute hidden sm:flex -right-52 top-[30%] rounded-2xl px-3.5 py-3 items-center gap-3 text-white" style={{ background: 'rgba(6,18,43,.9)', border: '1px solid rgba(34,211,238,.35)', backdropFilter: 'blur(8px)', boxShadow: '0 20px 40px -16px rgba(0,0,0,.6)', animationDelay: '1.6s' }}>
        <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: C.cyan }}><Check size={17} color={C.night} strokeWidth={3} /></span>
        <div>
          <p className="text-[10.5px] text-white/60">{t('hpPaid')}</p>
          <p className="text-[13px] font-bold">{t('hpPaidSub')}</p>
        </div>
      </div>
      </>)}
    </div>
  );
}

// Notifikasyon stil iPhone sou foto kliyan an (paj Antrepriz): BLICPay QR → BLICPay peman → Gmail resi
function PhotoNotifs({ t }) {
  const [step, setStep] = useState(-1);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setStep(2); return undefined; }
    const seq = [600, 2800, 5000, 8400]; let T = [];
    const run = () => { setStep(-1); T = seq.map((ms, n) => setTimeout(() => (n < 3 ? setStep(n) : run()), ms)); };
    run();
    return () => T.forEach(clearTimeout);
  }, []);
  const items = [
    ['blic', 'BLICPay', 'pnScanT', 'pnScanD'],
    ['blic', 'BLICPay', 'pnSentT', 'pnSentD'],
    ['gmail', 'Gmail', 'pnMailFrom', 'pnMailD'],
  ];
  return (
    <div className="absolute left-2 right-2" style={{ top: '63%' }}>
      {items.map(([ic, app, ti, bo], i) => {
        const d = step - i; // 0 = nouvo a, 1 = anba l, <0 = poko rive
        const st = d < 0 ? { opacity: 0, visibility: 'hidden', transform: 'translateY(-22px) scale(.97)', zIndex: 5 }
          : d === 0 ? { opacity: 1, transform: 'translateY(0) scale(1)', zIndex: 4 }
          : d === 1 ? { opacity: 1, transform: 'translateY(13px) scale(.93)', zIndex: 3, filter: 'brightness(.97)' }
          : { opacity: 0, visibility: 'hidden', transform: 'translateY(22px) scale(.86)', zIndex: 2 };
        return (
          <div key={i} className="absolute inset-x-0 top-0 rounded-[24px] px-3 py-2.5 flex items-start gap-2.5" style={{ background: 'linear-gradient(145deg, rgba(255,255,255,.26), rgba(255,255,255,.08) 55%, rgba(255,255,255,.14))', backdropFilter: 'blur(10px) saturate(1.8) brightness(.9)', WebkitBackdropFilter: 'blur(10px) saturate(1.8) brightness(.9)', border: '1px solid rgba(255,255,255,.42)', boxShadow: 'inset 0 1.5px 1px rgba(255,255,255,.9), inset 0 -1px 1px rgba(255,255,255,.3), inset 0 0 18px rgba(255,255,255,.08), 0 0 0 .5px rgba(0,0,0,.3), 0 12px 30px -12px rgba(0,0,0,.4)', transition: 'opacity .45s ease, transform .6s cubic-bezier(.22,1,.36,1), visibility .45s', ...st }}>
            <span className="w-[36px] h-[36px] rounded-[10px] bg-white flex items-center justify-center shrink-0 overflow-hidden" style={{ opacity: d === 0 ? 1 : 0, transition: 'opacity .3s', boxShadow: '0 2px 6px rgba(0,0,0,.18), inset 0 0 0 .5px rgba(0,0,0,.08)' }}>
              {ic === 'gmail' ? <img src="/brands/gmail.png" alt="" className="w-[22px] h-auto" /> : <img src="/brand/logo-symbol.png" alt="" className="w-[28px] h-[28px] object-contain" />}
            </span>
            <span className="flex-1 min-w-0" style={{ opacity: d === 0 ? 1 : 0, transition: 'opacity .3s', fontFamily: "-apple-system, 'SF Pro Text', 'Inter', sans-serif", textShadow: '0 1px 3px rgba(0,0,0,.45)' }}>
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[11.5px] font-semibold truncate text-white">{t(ti)}</span>
                <span className="text-[10px] shrink-0" style={{ color: 'rgba(255,255,255,.78)' }}>{t('bpNow')}</span>
              </span>
              <span className="block text-[11px] leading-snug" style={{ color: 'rgba(255,255,255,.95)' }}>{t(bo)}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

// Fòmilè demann kont Antrepriz (tankou "Contact sales" gwo antrepriz yo) — imèl pwofesyonèl obligatwa
const FREE_MAIL = ['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.fr', 'yahoo.ca', 'ymail.com', 'rocketmail.com', 'hotmail.com', 'hotmail.fr', 'hotmail.ca', 'outlook.com', 'outlook.fr', 'live.com', 'live.fr', 'msn.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com', 'protonmail.com', 'proton.me', 'pm.me', 'gmx.com', 'gmx.fr', 'mail.com', 'zoho.com', 'yandex.com', 'orange.fr', 'wanadoo.fr', 'free.fr', 'laposte.net', 'yopmail.com', 'mailinator.com', 'tutanota.com'];
function BizApplyForm({ t, lang, nav }) {
  const [f, setF] = useState({ companyName: '', legalForm: '', sector: '', city: '', country: 'Haïti', website: '', employeesRange: '', monthlyVolume: '', contactName: '', jobTitle: '', email: '', phone: '', message: '', company_site: '' });
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));
  const dom = f.email.trim().toLowerCase().split('@')[1] || '';
  const emailBad = f.email.includes('@') && dom.includes('.') ? (FREE_MAIL.includes(dom) ? 'free' : '') : '';
  const req = ['companyName', 'legalForm', 'sector', 'city', 'monthlyVolume', 'contactName', 'jobTitle', 'email', 'phone'];
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (req.some((k) => !String(f[k]).trim())) return setErr(t('baErrReq'));
    if (!/^[^\s@]+@([a-z0-9-]+\.)+[a-z]{2,}$/i.test(f.email.trim())) return setErr(t('baErrEmail'));
    if (emailBad) return setErr(t('baErrFree'));
    if (!consent) return setErr(t('baErrConsent'));
    setBusy(true);
    try {
      const r = await fetch(`${API_BASE}/business-leads`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, lang }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || t('baErrServer'));
      setDone(true); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (x) { setErr(x.message || t('baErrServer')); } finally { setBusy(false); }
  };
  const inp = 'w-full h-12 rounded-xl border px-3.5 text-[15px] outline-none transition focus:border-[#0891B2] focus:ring-4 focus:ring-[#0891B2]/10 bg-white';
  const Lbl = ({ k, opt }) => <span className="block text-[13px] font-semibold mb-1.5" style={{ color: C.ink }}>{t(k)}{opt ? <span className="font-normal" style={{ color: C.muted }}> · {t('baOptional')}</span> : <span style={{ color: '#E11D48' }}> *</span>}</span>;
  const Sel = ({ k, opts }) => (
    <select value={f[k]} onChange={set(k)} className={inp + ' appearance-none pr-10'} style={{ borderColor: C.border, color: f[k] ? C.ink : C.muted, backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%235D6B7E%27 stroke-width=%272%27%3E%3Cpath d=%27m4 6 4 4 4-4%27/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center' }}>
      <option value="">{t('baChoose')}</option>
      {opts.map((o) => <option key={o} value={t(o)}>{t(o)}</option>)}
    </select>
  );
  const steps = ['baN1', 'baN2', 'baN3', 'baN4'];
  return (
    <section className="relative" style={{ background: C.bg }}>
      <div className="absolute inset-x-0 top-0 h-[420px]" style={{ background: `radial-gradient(800px 420px at 85% -10%, rgba(34,211,238,.16), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 60%, #0E2E66 100%)` }} />
      <div className="relative max-w-6xl mx-auto px-5 pt-10 pb-20 grid lg:grid-cols-[0.9fr_1.1fr] gap-10 items-start">
        {/* kolòn gòch */}
        <div className="text-white lg:sticky lg:top-24">
          <div className="flex items-center gap-2 text-[13px]" style={{ color: 'rgba(255,255,255,.65)' }}>
            <button onClick={() => nav('home')} className="hover:text-white">{t('navHome')}</button><ChevronRight size={14} />
            <button onClick={() => nav('business')} className="hover:text-white">{t('navBusiness')}</button><ChevronRight size={14} />
            <span className="text-white font-semibold">{t('baCrumb')}</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold" style={{ background: 'rgba(34,211,238,.12)', color: C.cyan, border: '1px solid rgba(34,211,238,.3)' }}><Building2 size={14} />{t('plBusiness')}</span>
          <h1 className="mt-5 text-[34px] sm:text-[46px] leading-[1.06] tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('baTitle')}</h1>
          <p className="mt-4 text-[17px] leading-relaxed" style={{ color: 'rgba(255,255,255,.74)' }}>{t('baSub')}</p>
          <div className="mt-8 lg:mt-14 rounded-[24px] p-6 bg-white" style={{ color: C.ink, border: `1px solid ${C.border}`, boxShadow: '0 30px 60px -36px rgba(11,27,51,.35)' }}>
            <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: C.sky }}>{t('baNext')}</p>
            <ol className="mt-4 space-y-4">
              {steps.map((k, n) => (
                <li key={k} className="flex gap-3.5">
                  <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[13px] font-extrabold text-white" style={{ background: n === 3 ? `linear-gradient(135deg, ${C.cyan}, ${C.navy})` : C.navyDeep }}>{n + 1}</span>
                  <div><p className="text-[15px] font-bold" style={display}>{t(`${k}t`)}</p><p className="text-[13.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p></div>
                </li>
              ))}
            </ol>
            <div className="mt-5 pt-5 border-t flex items-center gap-2.5 text-[13px]" style={{ borderColor: C.border, color: C.muted }}><Lock size={15} color={C.sky} />{t('baPrivacy')}</div>
          </div>
        </div>
        {/* fòmilè */}
        <div className="rounded-[28px] bg-white p-6 sm:p-9 border" style={{ borderColor: C.border, boxShadow: '0 40px 80px -40px rgba(11,27,51,.4)' }}>
          {done ? (
            <div className="py-10 text-center">
              <span className="mx-auto w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,.12)' }}><Check size={30} color="#0E9F6E" strokeWidth={3} /></span>
              <h2 className="mt-6 text-[28px] tracking-tight" style={{ ...display, fontWeight: 800, color: C.ink }}>{t('baDoneT')}</h2>
              <p className="mt-3 text-[16px] leading-relaxed max-w-md mx-auto" style={{ color: C.muted }}>{t('baDoneD')}</p>
              <button onClick={() => nav('business')} className="lp2-btn mt-8 h-12 px-6 rounded-full font-bold text-white inline-flex items-center gap-2" style={{ background: C.navyDeep }}>{t('baBack')}<ArrowRight size={18} /></button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: C.sky }}>{t('baSecCompany')}</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-4">
                <label className="sm:col-span-2"><Lbl k="baCompany" /><input className={inp} style={{ borderColor: C.border }} value={f.companyName} onChange={set('companyName')} autoComplete="organization" /></label>
                <label><Lbl k="baLegal" /><Sel k="legalForm" opts={['baLf1', 'baLf2', 'baLf3', 'baLf4', 'baLf5', 'baLf6', 'baLf7']} /></label>
                <label><Lbl k="baSector" /><Sel k="sector" opts={['baSc1', 'baSc2', 'baSc3', 'baSc4', 'baSc5', 'baSc6', 'baSc7', 'baSc8', 'baSc9', 'baSc10']} /></label>
                <label><Lbl k="baCity" /><input className={inp} style={{ borderColor: C.border }} value={f.city} onChange={set('city')} autoComplete="address-level2" /></label>
                <label><Lbl k="baCountry" opt /><input className={inp} style={{ borderColor: C.border }} value={f.country} onChange={set('country')} autoComplete="country-name" /></label>
                <label><Lbl k="baEmployees" opt /><Sel k="employeesRange" opts={['baEm1', 'baEm2', 'baEm3', 'baEm4']} /></label>
                <label><Lbl k="baVolume" /><Sel k="monthlyVolume" opts={['baVo1', 'baVo2', 'baVo3', 'baVo4', 'baVo5']} /></label>
                <label className="sm:col-span-2"><Lbl k="baWebsite" opt /><input className={inp} style={{ borderColor: C.border }} value={f.website} onChange={set('website')} placeholder="https://" autoComplete="url" /></label>
              </div>
              <p className="mt-9 text-[12px] font-bold uppercase tracking-wider" style={{ color: C.sky }}>{t('baSecContact')}</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-4">
                <label><Lbl k="baName" /><input className={inp} style={{ borderColor: C.border }} value={f.contactName} onChange={set('contactName')} autoComplete="name" /></label>
                <label><Lbl k="baJob" /><input className={inp} style={{ borderColor: C.border }} value={f.jobTitle} onChange={set('jobTitle')} autoComplete="organization-title" placeholder={t('baJobPh')} /></label>
                <label className="sm:col-span-2"><Lbl k="baEmail" />
                  <input type="email" className={inp} style={{ borderColor: emailBad ? '#E11D48' : C.border }} value={f.email} onChange={set('email')} autoComplete="email" placeholder={t('baEmailPh')} />
                  <span className="mt-1.5 flex items-center gap-1.5 text-[12.5px]" style={{ color: emailBad ? '#E11D48' : C.muted }}>{emailBad ? <AlertTriangle size={14} /> : <Mail size={14} />}{emailBad ? t('baErrFree') : t('baEmailHint')}</span>
                </label>
                <label className="sm:col-span-2"><Lbl k="baPhone" /><input type="tel" className={inp} style={{ borderColor: C.border }} value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="+509" /></label>
                <label className="sm:col-span-2"><Lbl k="baMessage" opt /><textarea rows={4} className={inp + ' h-auto py-3 resize-y'} style={{ borderColor: C.border }} value={f.message} onChange={set('message')} placeholder={t('baMessagePh')} /></label>
                <input tabIndex={-1} autoComplete="off" value={f.company_site} onChange={set('company_site')} className="absolute -left-[9999px] w-px h-px opacity-0" aria-hidden="true" />
              </div>
              <label className="mt-6 flex items-start gap-3 text-[13.5px] leading-relaxed cursor-pointer" style={{ color: C.muted }}>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 w-4 h-4 accent-[#0891B2] shrink-0" />
                <span>{t('baConsent')} <button type="button" onClick={() => nav('privacy')} className="font-semibold underline" style={{ color: C.navy }}>{t('privacy')}</button>.</span>
              </label>
              {err && <p className="mt-5 rounded-xl px-4 py-3 text-[14px] flex items-start gap-2" style={{ background: '#FFF1F2', color: '#BE123C' }}><AlertTriangle size={17} className="shrink-0 mt-0.5" />{err}</p>}
              <button type="submit" disabled={busy} className="lp2-btn mt-6 w-full h-13 py-3.5 rounded-full font-bold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.navyDeep})`, boxShadow: '0 16px 34px -14px rgba(10,31,69,.6)' }}>{busy ? t('baSending') : t('baSubmit')}{!busy && <ArrowRight size={18} />}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// Menm kad iPhone titàn ak paj akèy la, men nan nenpòt gwosè (tout mezi yo pwopòsyonèl, san transform → tèks yo rete klè)
function IPhoneFrame({ w = 220, dark = false, screenBg = '#fff', children }) {
  const k = w / 330, px = (v) => Math.round(v * k * 10) / 10;
  const SW = Math.round(w - px(22)), SH = Math.round(SW * 852 / 393);
  const ink = dark ? '#fff' : '#0B1B33';
  const btn = (side, top, h) => <span className={`absolute ${side === 'l' ? 'rounded-l-[3px]' : 'rounded-r-[3px]'}`} style={{ [side === 'l' ? 'left' : 'right']: -px(3), top: px(top), width: px(4), height: px(h), background: `linear-gradient(${side === 'l' ? 90 : 270}deg, #9EA2A8, #E6E8EB 60%, #C4C7CB)`, boxShadow: '0 0 0 .5px rgba(0,0,0,.25)' }} />;
  return (
    <div className="lp2-crisp relative mx-auto" style={{ width: w, fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
      {btn('l', 118, 30)}{btn('l', 172, 56)}{btn('l', 240, 56)}{btn('r', 196, 88)}
      <div className="relative" style={{ borderRadius: px(58), padding: px(5), background: 'linear-gradient(150deg, #FFFFFF 0%, #D9DBDF 18%, #A7ABB1 38%, #F4F5F6 55%, #B9BCC1 76%, #EEF0F2 100%)', boxShadow: '0 40px 70px -30px rgba(11,27,51,.55), 0 0 0 1px rgba(0,0,0,.45), inset 0 0 0 1px rgba(255,255,255,.7)' }}>
        <div style={{ borderRadius: px(53), padding: px(6), background: '#0A0B0D', boxShadow: '0 0 0 1px rgba(0,0,0,.5)' }}>
          <div className="relative overflow-hidden" style={{ borderRadius: px(47), width: SW, height: SH, background: screenBg }}>
            <div className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black z-20 flex items-center justify-end" style={{ top: px(11), width: px(104), height: px(30), paddingRight: px(12) }}>
              <span className="rounded-full" style={{ width: px(9), height: px(9), background: 'radial-gradient(circle at 35% 35%, #2B3A55, #0A0F18 70%)' }} />
            </div>
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between font-semibold" style={{ height: px(50), padding: `${px(3)}px ${px(26)}px 0`, color: ink, fontSize: px(14) }}>
              <span>9:41</span>
              <span className="flex items-center" style={{ gap: px(5) }}>
                <svg width={px(17)} height={px(11)} viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx=".8" fill="currentColor"/><rect x="4.6" y="5" width="3" height="6" rx=".8" fill="currentColor"/><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8" fill="currentColor"/><rect x="13.8" y="0" width="3" height="11" rx=".8" fill="currentColor"/></svg>
                <svg width={px(15)} height={px(11)} viewBox="0 0 15 11"><path d="M7.5 2.3c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.4 9.4 0 0 0 7.5.7 9.4 9.4 0 0 0 .9 3.3L2 4.4a7.8 7.8 0 0 1 5.5-2.1Zm0 3.2c1.2 0 2.3.4 3.2 1.2l1.1-1.1a6.4 6.4 0 0 0-8.6 0l1.1 1.1c.9-.8 2-1.2 3.2-1.2Zm0 3.2c.4 0 .8.2 1.1.4L7.5 10.2 6.4 9.1c.3-.2.7-.4 1.1-.4Z" fill="currentColor"/></svg>
                <span className="relative border" style={{ width: px(25), height: px(12), borderRadius: px(4), borderColor: dark ? 'rgba(255,255,255,.5)' : 'rgba(11,27,51,.4)' }}>
                  <span className="absolute" style={{ inset: px(1.5), right: px(5), borderRadius: px(2), background: ink }} />
                </span>
              </span>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

// MacBook Pro ak tablo bò Pwo a (desine an kòd)
function HeroLaptop({ t }) {
  const P = { bg: '#F7F5F0', line: '#ECE6DA', ink: '#16181D', muted: '#7A7468', char: '#1F2329', gold: 'linear-gradient(135deg, #FFC85A, #E8901C)', goldSoft: '#FFF1D6', goldInk: '#9A5B00' };
  const jak = { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" };
  const SW = 872, SH = Math.round(872 / 1.54);
  const tile = (Ic) => <span className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Ic size={13} color="#fff" /></span>;
  // Animasyon: yon nouvo peman kliyan rive chak kèk segonn — balans yo monte an dirèk
  const POOL = [['Boutik Lakay', 2150], ['Wilner D.', 950], ['Sabine M.', 1800], ['Ricardo T.', 600], ['Marie J.', 1250], ['Jean-Robert', 3400], ['Nadège P.', 780]];
  const fmt = (n) => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');
  const START = { bal: 56782, inflow: 21370, n: 0, rows: [['Marie J.', 1250, 'dbPay1s', 'a'], ['Jean-Robert', 3400, 'dbPay2s', 'b'], ['Nadège P.', 780, 'dbPay3s', 'c']] };
  const [live, setLive] = useState(START);
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setLive((L) => {
      if (L.n >= 6) return { ...START, n: 0 }; // rekòmanse bouk la pou chif yo pa monte san fen
      const [name, amt] = POOL[L.n % POOL.length];
      return { bal: L.bal + amt, inflow: L.inflow + amt, n: L.n + 1, rows: [[name, amt, 'dbNow', `p${L.n}`], ...L.rows].slice(0, 3) };
    }), 4200);
    return () => clearInterval(id);
  }, []);
  const stats = [
    [Wallet, 'dbAvail', fmt(live.bal), 'BP-482913'],
    [ArrowDownLeft, 'dbIn', fmt(live.inflow), 'dbInSub'],
    [ArrowUpRight, 'dbOut', '8 620', 'dbOutSub'],
    [Clock, 'dbPending', '1 250', 'dbPendingSub'],
  ];
  const bars = [18, 24, 22, 30, 27, 34, 32, 39, 36, 42, 46, 52];
  const pays = [['dbPay1', 'dbPay1s', '+1 250'], ['dbPay2', 'dbPay2s', '+3 400'], ['dbPay3', 'dbPay3s', '+780']];
  return (
    <div className="lp2-crisp relative" style={{ width: 1000, ...jak }}>
      {/* kouvèti */}
      <div className="relative mx-auto rounded-t-[22px] p-[14px] pb-[20px]" style={{ width: 900, background: '#0A0B0E', boxShadow: '0 0 0 2px #B9BDC2, 0 0 0 3px #6E7278, 0 60px 120px -40px rgba(0,0,0,.8)' }}>
        <div className="absolute left-1/2 -translate-x-1/2 top-[14px] w-[150px] h-[18px] rounded-b-[10px] z-20 flex items-center justify-center" style={{ background: '#0A0B0E' }}>
          <span className="w-[6px] h-[6px] rounded-full" style={{ background: 'radial-gradient(circle at 35% 35%, #2B3A55, #0A0F18 70%)' }} />
        </div>
        <div className="relative overflow-hidden rounded-[6px]" style={{ width: SW, height: SH, background: P.bg, color: P.ink }}>
          {/* fenèt navigatè */}
          <div className="h-[48px] flex items-end px-3 pb-[6px] gap-3" style={{ background: '#E9EAEE', borderBottom: '1px solid #D5D7DC' }}>
            <span className="flex gap-[6px] pb-[4px]">{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} className="w-[9px] h-[9px] rounded-full" style={{ background: c }} />)}</span>
            <span className="ml-auto mr-auto h-[20px] w-[300px] rounded-[6px] bg-white flex items-center justify-center gap-1.5 text-[9.5px] font-medium" style={{ color: '#3A3F47' }}><Lock size={9} />blicpayht.com</span>
            <span className="w-[39px]" />
          </div>
          {/* ba anwo */}
          <div className="h-[44px] bg-white flex items-center px-4 gap-3" style={{ borderBottom: `1px solid ${P.line}` }}>
            <img src="/brand/logo-full.png" alt="" className="h-[22px] w-auto" />
            <span className="h-[20px] px-2 rounded-full flex items-center gap-1 text-[9.5px] font-bold" style={{ background: P.goldSoft, color: P.goldInk }}><Store size={10} />Pro</span>
            <div className="mx-auto flex items-center gap-0.5 p-[3px] rounded-full" style={{ background: '#F2EFE8' }}>
              {['dbNav1', 'dbNav2', 'dbNav3', 'dbNav4', 'dbNav5'].map((k, n) => (
                <span key={k} className="h-[24px] px-3 rounded-full flex items-center text-[10px] font-semibold" style={n === 0 ? { background: P.char, color: '#fff' } : { color: P.muted }}>{t(k)}</span>
              ))}
            </div>
            <span className="h-[26px] px-2 rounded-full border flex items-center gap-1 text-[9.5px] font-semibold" style={{ borderColor: P.line }}><Globe size={11} />FR</span>
            {[Bell, Settings].map((Ic, n) => <span key={n} className="w-[26px] h-[26px] rounded-full border flex items-center justify-center" style={{ borderColor: P.line }}><Ic size={12} color={P.ink} /></span>)}
            <span className="flex items-center gap-1.5 pl-1">
              <span className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[9.5px] font-bold text-white" style={{ background: 'linear-gradient(135deg, #6B4E2E, #2B2118)' }}>BC</span>
              <span className="leading-tight"><span className="block text-[10px] font-bold">Bella Cosmétiques</span><span className="block text-[8.5px]" style={{ color: P.muted }}>BP-482913</span></span>
            </span>
          </div>
          <div className="flex">
            {/* ray agòch */}
            <div className="w-[46px] pt-3 flex flex-col items-center gap-2">
              {[LayoutGrid, BarChart3, List, CreditCard, Building2].map((Ic, n) => (
                <span key={n} className="w-[28px] h-[28px] rounded-[9px] flex items-center justify-center" style={n === 0 ? { background: P.char } : { background: '#fff', border: `1px solid ${P.line}` }}><Ic size={13} color={n === 0 ? '#fff' : P.muted} /></span>
              ))}
            </div>
            <div className="flex-1 pr-4 pt-3">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[17px] font-extrabold tracking-tight">{t('dbHello')} 👋</p>
                  <p className="text-[10px] mt-0.5" style={{ color: P.muted }}>{t('dbSub')}</p>
                </div>
                <span className="h-[26px] w-[190px] rounded-full bg-white border flex items-center gap-1.5 px-2.5 text-[9.5px]" style={{ borderColor: P.line, color: P.muted }}><Search size={11} />{t('dbSearch')}</span>
              </div>
              <div className="mt-3 grid gap-2.5" style={{ gridTemplateColumns: '214px 1fr 236px' }}>
                {/* bous Pwo */}
                <div className="relative overflow-hidden rounded-[16px] p-3.5 text-white" style={{ background: `linear-gradient(160deg, #2A2F37, ${P.char} 60%, #14171C)` }}>
                  <div className="absolute -right-10 -top-10 w-[120px] h-[120px] rounded-full" style={{ background: 'rgba(255,200,90,.14)' }} />
                  <p className="relative text-[11px] font-bold">{t('dbWallet')}</p>
                  <p className="relative text-[8.5px] text-white/60">{t('dbWalletSub')}</p>
                  <p className="relative mt-3 text-[25px] font-extrabold leading-none tracking-tight">{fmt(live.bal)}<span className="text-[11px] font-bold text-white/70 ml-1">HTG</span></p>
                  <p className="relative text-[10px] font-semibold text-white/75 mt-1">≈ {(live.bal / 131.2).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $ US</p>
                  <span className="relative mt-1.5 inline-flex items-center gap-1 h-[18px] px-1.5 rounded-full text-[8.5px] font-bold" style={{ background: 'rgba(52,211,153,.16)', color: '#6EE7B7' }}><ShieldCheck size={9} />{t('dbVerified')}</span>
                  <span className="relative mt-2.5 h-[28px] rounded-[9px] flex items-center justify-center gap-1 text-[10px] font-bold" style={{ background: P.gold, color: '#2A1A00' }}><Plus size={11} strokeWidth={3} />{t('dbAddFunds')}</span>
                  <div className="relative mt-1.5 grid grid-cols-3 gap-1.5">
                    {[[ArrowDownLeft, 'dbDeposit'], [ArrowUpRight, 'dbWithdraw'], [ArrowLeftRight, 'dbTransfer']].map(([Ic, k]) => (
                      <span key={k} className="h-[34px] rounded-[9px] flex flex-col items-center justify-center gap-0.5 text-[8.5px] font-semibold" style={{ background: 'rgba(255,255,255,.08)' }}><Ic size={10} />{t(k)}</span>
                    ))}
                  </div>
                </div>
                {/* estatistik */}
                <div className="grid grid-cols-2 gap-2.5">
                  {stats.map(([Ic, k, v, sub]) => (
                    <div key={k} className="rounded-[14px] bg-white p-2.5" style={{ border: `1px solid ${P.line}` }}>
                      <div className="flex items-center justify-between">{tile(Ic)}<span className="text-[10px]" style={{ color: P.muted }}>•••</span></div>
                      <p className="mt-2 text-[9.5px]" style={{ color: P.muted }}>{t(k)}</p>
                      <p key={v} className="lp2-tick text-[16px] font-extrabold leading-tight">{v}<span className="text-[9px] font-bold ml-1" style={{ color: P.muted }}>HTG</span></p>
                      <p className="text-[8.5px] mt-0.5" style={{ color: k === 'dbIn' ? '#0E9F6E' : P.muted }}>{sub.startsWith('BP') ? sub : t(sub)}</p>
                    </div>
                  ))}
                </div>
                {/* kat */}
                <div className="rounded-[14px] bg-white p-2.5" style={{ border: `1px solid ${P.line}` }}>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold">{t('dbCard')}</p>
                    <span className="h-[17px] px-1.5 rounded-full flex items-center text-[8.5px] font-bold" style={{ background: P.goldSoft, color: P.goldInk }}>{t('dbCardSoon')}</span>
                  </div>
                  <div className="relative mt-2 rounded-[10px] overflow-hidden" style={{ height: Math.round(214 / (1438 / 905)) }}>
                    <img src="/cards/card-world.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <span className="absolute left-3 top-[74px] text-[12px] font-bold text-white tracking-[.12em]" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>4821 •••• •••• 5530</span>
                    <span className="absolute left-3 bottom-2 text-[9.5px] font-semibold tracking-wider text-white" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>BELLA COSMÉTIQUES</span>
                    <span className="absolute left-[150px] bottom-2 text-[9.5px] font-bold text-white" style={{ textShadow: '0 1px 1px rgba(0,0,0,.4)' }}>12/29</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <span className="h-[26px] rounded-[8px] flex items-center justify-center gap-1 text-[9.5px] font-bold text-white" style={{ background: P.char }}><Plus size={10} strokeWidth={3} />{t('dbDeposit')}</span>
                    <span className="h-[26px] rounded-[8px] flex items-center justify-center gap-1 text-[9.5px] font-bold" style={{ border: `1px solid ${P.line}` }}><ArrowLeftRight size={10} />{t('dbTransfer')}</span>
                  </div>
                </div>
              </div>
              <div className="mt-2.5 grid gap-2.5" style={{ gridTemplateColumns: '1fr 236px' }}>
                {/* flux trezori */}
                <div className="rounded-[14px] bg-white p-3" style={{ border: `1px solid ${P.line}` }}>
                  <div className="flex items-center justify-between">
                    <div><p className="text-[11.5px] font-bold">{t('dbFlow')}</p><p className="text-[8.5px]" style={{ color: P.muted }}>{t('dbMonths')}</p></div>
                    <div className="flex p-[2px] rounded-full" style={{ background: '#F2EFE8' }}>
                      {['dbInTab', 'dbOutTab', 'dbNet'].map((k, n) => <span key={k} className="h-[20px] px-2.5 rounded-full flex items-center text-[9px] font-semibold" style={n === 0 ? { background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.08)' } : { color: P.muted }}>{t(k)}</span>)}
                    </div>
                  </div>
                  <div className="mt-2 h-[96px] flex items-end gap-[7px] relative">
                    {[0, 1, 2].map((n) => <div key={n} className="absolute left-0 right-0 border-t border-dashed" style={{ bottom: 18 + n * 24, borderColor: P.line }} />)}
                    {bars.map((h, n) => (
                      <div key={n} className="relative flex-1 flex flex-col items-center justify-end gap-1 h-full">
                        {n === 11 && <span className="absolute h-[17px] px-1.5 rounded-full flex items-center text-[8.5px] font-bold text-white whitespace-nowrap z-10" style={{ background: P.char, bottom: Math.min(60, Math.round(h * live.inflow / 21370)) + 18, transition: 'bottom .8s cubic-bezier(.22,1,.36,1)' }}>{fmt(live.inflow)} HTG</span>}
                        <div className="lp2-grow w-full rounded-t-[5px]" style={{ height: n === 11 ? Math.min(60, Math.round(h * live.inflow / 21370)) : h, background: n === 11 ? P.gold : 'linear-gradient(180deg, #F3D9A8, #EBC98A)', animationDelay: `${n * 70}ms`, transition: 'height .8s cubic-bezier(.22,1,.36,1)' }} />
                        <span className="text-[8px]" style={{ color: P.muted }}>{t('dbM')[n]}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* dènye peman */}
                <div className="rounded-[14px] bg-white p-3" style={{ border: `1px solid ${P.line}` }}>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold">{t('dbLatest')}</p>
                    <span className="flex items-center gap-1 text-[8.5px] font-bold" style={{ color: '#059669' }}><span className="lp2-pulse w-[6px] h-[6px] rounded-full" style={{ background: '#10B981' }} />{t('dbLive')}</span>
                  </div>
                  <div className="mt-1.5">
                    {live.rows.map(([name, v, when, id], n) => (
                      <div key={id} className={`flex items-center gap-2 py-[7px] px-1 -mx-1 rounded-[8px] ${when === 'dbNow' && n === 0 ? 'lp2-in' : ''}`} style={{ borderTop: n ? `1px solid ${P.line}` : `1px solid ${P.line}` }}>
                        <span className="w-[24px] h-[24px] rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,.12)' }}><QrCode size={11} color="#059669" /></span>
                        <div className="flex-1 min-w-0"><p className="text-[10px] font-bold truncate">{t('dbPayQr')} · {name}</p><p className="text-[8.5px]" style={{ color: P.muted }}>{t(when)}</p></div>
                        <span className="text-[10px] font-bold" style={{ color: '#059669' }}>+{fmt(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* baz aliminyòm */}
      <div className="relative mx-auto h-[20px] rounded-b-[22px]" style={{ width: 1000, background: 'linear-gradient(180deg, #E9EBEE 0%, #C3C6CB 45%, #8C9096 100%)', boxShadow: '0 30px 50px -20px rgba(0,0,0,.7)' }}>
        <div className="absolute left-1/2 -translate-x-1/2 top-0 w-[160px] h-[8px] rounded-b-[10px]" style={{ background: 'linear-gradient(180deg, #A4A8AE, #C9CCD1)' }} />
      </div>
    </div>
  );
}

// MacBook + iPhone ansanm (sou òdinatè/tablèt); telefòn sèl sou ti ekran
function HeroDevices({ t }) {
  return (
    <>
      <div className="md:hidden flex justify-center"><HeroPhone t={t} /></div>
      <div className="hidden md:flex justify-center">
        <div className="lp2-devices relative shrink-0" style={{ width: 1230, height: 690 }}>
          <div className="absolute right-0 top-0"><HeroLaptop t={t} /></div>
          <div className="absolute left-0 bottom-0" style={{ zoom: 0.86 }}><HeroPhone t={t} bare /></div>
        </div>
      </div>
    </>
  );
}

function CardImg({ src, style, className = '' }) {
  return (
    <div className={`absolute rounded-2xl overflow-hidden ${className}`} style={{ aspectRatio: '1.586', backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: 'center', boxShadow: '0 30px 60px -20px rgba(10,31,69,.55)', ...style }}>
    </div>
  );
}

export default function Landing({ onStart: onStartApp, lang, setLang }) {
  const i = IDX[lang] ?? 0;
  const t = (k) => (Array.isArray(D[k]) ? D[k][i] : k);
  const [menu, setMenu] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [faq, setFaq] = useState(0);
  const [modal, setModal] = useState(null);

  const FEATURES = [
    [Wallet, 'f1'],
    [ArrowLeftRight, 'f2'],
    [QrCode, 'f3'],
    [CreditCard, 'f4', null, null, true],
    [CreditCard, 'f5', null, null, true],
    [Store, 'f6'],
  ];
  // Paj yo: chak youn gen pwòp adrès li (blicpayht.com/comptes, /carte…)
  const [page, setPage] = useState(() => PATH_PAGE[window.location.pathname.replace(/\/+$/, '') || '/'] || 'home');
  useEffect(() => {
    const onPop = () => setPage(PATH_PAGE[window.location.pathname.replace(/\/+$/, '') || '/'] || 'home');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const nav = (p) => {
    setMenu(false); setLangOpen(false);
    const path = PAGE_PATH[p] || '/';
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  useEffect(() => {
    const titles = { home: 'BLICPay', plans: t('navPlans'), card: t('navCard'), topup: t('navTopup'), business: t('navBusiness'), bizapply: t('baCrumb'), security: t('navSecurity'), help: t('navHelp'), about: t('about'), terms: t('terms'), privacy: t('privacy') };
    document.title = page === 'home' ? 'BLICPay — ' + t('footDesc') : `${titles[page]} · BLICPay`;
  }, [page, lang]);
  // Kont Antrepriz pa ouvri dirèkteman ankò: fòmilè demann lan pito
  const onStart = (m) => (m === 'register-business' ? nav('bizapply') : onStartApp(m));
  const NAV = [['plans', 'navPlans'], ['card', 'navCard'], ['topup', 'navTopup'], ['business', 'navBusiness'], ['security', 'navSecurity'], ['help', 'navHelp']];

  // ---- Seksyon yo (chak paj itilize sa l bezwen)
  const heroSec = (<>
      {/* HERO */}
      <section id="top" className="relative overflow-hidden" style={{ background: `radial-gradient(1200px 600px at 85% -10%, rgba(34,211,238,.22), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 55%, #0E2E66 100%)`, color: '#fff' }}>
        <div className="absolute inset-0 lp2-grid opacity-60" style={{ filter: 'invert(1)', maskImage: 'linear-gradient(180deg, #000 20%, transparent 85%)' }} />
        <div className="absolute -bottom-48 -left-40 w-[560px] h-[560px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(34,211,238,.14), transparent 65%)' }} />
        <div className="relative max-w-6xl mx-auto px-5 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="text-center max-w-3xl mx-auto">
            <Reveal>
              <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border" style={{ borderColor: 'rgba(34,211,238,.35)', background: 'rgba(34,211,238,.1)', color: '#CFF7FD' }}>
                <Sparkles size={14} color={C.cyan} />{t('badge')}
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-5 text-[40px] leading-[1.05] sm:text-[60px] tracking-tight" style={{ ...display, fontWeight: 800 }}>
                {t('h1a')}<br />
                <span style={{ background: `linear-gradient(90deg, ${C.cyan}, #A5F3FC)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{t('h1b')}</span>
              </h1>
            </Reveal>
            <Reveal delay={160}><p className="mt-5 text-lg leading-relaxed max-w-2xl mx-auto" style={{ color: 'rgba(255,255,255,.74)' }}>{t('sub')}</p></Reveal>
            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap gap-3 justify-center">
                <button onClick={() => onStart('register')} className="lp2-btn h-12 px-6 rounded-full font-bold flex items-center gap-2" style={{ background: C.cyan, color: C.night, boxShadow: '0 14px 34px -12px rgba(34,211,238,.75)' }}>
                  {t('start')}<ArrowRight size={18} />
                </button>
                <button onClick={() => onStart('login')} className="lp2-btn h-12 px-6 rounded-full font-semibold border text-white" style={{ borderColor: 'rgba(255,255,255,.28)', background: 'rgba(255,255,255,.06)' }}>{t('login')}</button>
              </div>
            </Reveal>
            <Reveal delay={320}>
              <div className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm" style={{ color: 'rgba(255,255,255,.7)' }}>
                {[[BadgeCheck, 'trust1'], [Lock, 'trust2'], [ShieldCheck, 'trust3']].map(([Icon, k]) => (
                  <span key={k} className="inline-flex items-center gap-1.5"><Icon size={16} color={C.cyan} />{t(k)}</span>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Vizyèl: MacBook (tablo bò Pwo) + iPhone (app la) */}
          <Reveal delay={200} className="relative mt-14">
            <HeroDevices t={t} />
          </Reveal>
        </div>
      </section>
      </>);

  // ================= AKÈY: SEKSYON PRO =================
  const Eyebrow = ({ k, light }) => <p className="text-[13px] font-bold uppercase tracking-[.18em]" style={{ color: light ? C.cyan : C.sky }}>{t(k)}</p>;
  const H2 = ({ k, light, className = '' }) => <h2 className={`mt-3 text-[34px] sm:text-[46px] leading-[1.06] tracking-tight ${className}`} style={{ ...display, fontWeight: 800, color: light ? '#fff' : C.ink }}>{t(k)}</h2>;
  const QN = 21;
  const qrCells = Array.from({ length: QN * QN }, (_, i) => {
    const x = i % QN, y = Math.floor(i / QN);
    const inF = (fx, fy) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7;
    for (const [fx, fy] of [[0, 0], [14, 0], [0, 14]]) if (inF(fx, fy)) { const dx = x - fx, dy = y - fy; return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); }
    if ((x === 7 || y === 7) && (x < 8 && y < 8)) return false;
    if ((x === 13 || y === 7) && x > 12 && y < 8) return false;
    if ((x === 7 || y === 13) && x < 8 && y > 12) return false;
    return ((x * 31 + y * 17 + x * y * 7) % 11) < 5;
  });

  const servicesSec = (
    <section id="services" className="py-24 lg:py-32" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl"><Eyebrow k="featEyebrow" /><H2 k="featTitle" /></div>
          <p className="text-lg max-w-sm" style={{ color: C.muted }}>{t('featSub')}</p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-6 gap-5">
          {/* Rechaj */}
          <Reveal className="md:col-span-4">
            <div className="lp2-card h-full rounded-[28px] bg-white p-7 sm:p-9 overflow-hidden relative" style={{ border: `1px solid ${C.border}` }}>
              <div className="h-full grid sm:grid-cols-2 gap-8 items-center">
                <div>
                  <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Wallet size={22} color="#fff" /></span>
                  <h3 className="mt-5 text-[24px] leading-tight" style={{ ...display, fontWeight: 800 }}>{t('f1t')}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed" style={{ color: C.muted }}>{t('f1d')}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {[['/logos/moncash-wide.png', 'MonCash'], ['/logos/natcash-wide.png', 'NatCash']].map(([src, n]) => <span key={n} className="h-9 px-3 rounded-xl border flex items-center" style={{ borderColor: C.border }}><img src={src} alt={n} className="h-5 w-auto" /></span>)}
                    <span className="h-9 px-3 rounded-xl border flex items-center gap-1.5 text-[13px] font-semibold" style={{ borderColor: C.border }}><Building2 size={15} color={C.navy} />{t('branch')}</span>
                  </div>
                </div>
                {/* mini UI */}
                <div className="relative">
                  <div className="rounded-[22px] p-5" style={{ background: C.bg, border: `1px solid ${C.border}` }}>
                    <p className="text-[12px] font-semibold" style={{ color: C.muted }}>{t('svAmount')}</p>
                    <p className="mt-1 text-[32px] tracking-tight" style={{ ...display, fontWeight: 800 }}>5 000 <span className="text-[15px]" style={{ color: C.muted }}>HTG</span></p>
                    <div className="mt-3 flex gap-1.5">{['1 000', '2 500', '5 000'].map((v, n) => <span key={v} className="flex-1 h-8 rounded-lg text-[12px] font-bold flex items-center justify-center" style={n === 2 ? { background: C.navyDeep, color: '#fff' } : { background: '#fff', border: `1px solid ${C.border}` }}>{v}</span>)}</div>
                    <div className="mt-3 h-11 rounded-xl flex items-center justify-center gap-2 text-[14px] font-bold" style={{ background: C.cyan, color: C.night }}>{t('svTopUp')}<ArrowRight size={16} /></div>
                  </div>
                  <div className="lp2-bob absolute -right-3 -top-7 rounded-2xl bg-white px-3.5 py-2.5 flex items-center gap-2.5" style={{ boxShadow: '0 18px 36px -16px rgba(11,27,51,.35)', border: `1px solid ${C.border}` }}>
                    <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: '#E3F5EE' }}><Check size={15} color={C.mint} strokeWidth={3} /></span>
                    <div><p className="text-[11px]" style={{ color: C.muted }}>{t('svCredited')}</p><p className="text-[13px] font-bold" style={{ color: C.mint }}>+ 5 000 HTG</p></div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Transfè */}
          <Reveal delay={80} className="md:col-span-2">
            <div className="lp2-card h-full rounded-[28px] p-7 relative overflow-hidden text-white" style={{ background: `radial-gradient(400px 260px at 100% 0%, rgba(34,211,238,.28), transparent 60%), linear-gradient(160deg, ${C.night}, ${C.navyDeep} 60%, #0E2E66)` }}>
              <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: C.cyan }}><ArrowLeftRight size={22} color={C.night} /></span>
              <h3 className="mt-5 text-[22px] leading-tight" style={{ ...display, fontWeight: 800 }}>{t('f2t')}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/70">{t('f2d')}</p>
              <div className="mt-7 flex items-center justify-between">
                {[['IP', 'linear-gradient(135deg,#1B78D6,#0A3D7A)'], ['JP', 'linear-gradient(135deg,#22D3EE,#0E7490)']].map(([n, g], i) => (
                  <React.Fragment key={n}>
                    <span className="w-12 h-12 rounded-full flex items-center justify-center text-[14px] font-bold ring-4 ring-white/10" style={{ background: g }}>{n}</span>
                    {i === 0 && <div className="flex-1 mx-3 relative h-[2px] rounded" style={{ background: 'rgba(255,255,255,.15)' }}><span className="lp2-dash absolute -top-[5px] w-3 h-3 rounded-full" style={{ background: C.cyan, boxShadow: `0 0 12px ${C.cyan}` }} /></div>}
                  </React.Fragment>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl py-2.5" style={{ background: 'rgba(255,255,255,.06)' }}><p className="text-[20px]" style={{ ...display, fontWeight: 800 }}>2 s</p><p className="text-[11px] text-white/60">{t('svSpeed')}</p></div>
                <div className="rounded-xl py-2.5" style={{ background: 'rgba(255,255,255,.06)' }}><p className="text-[20px]" style={{ ...display, fontWeight: 800 }}>0 HTG</p><p className="text-[11px] text-white/60">{t('svFee')}</p></div>
              </div>
            </div>
          </Reveal>

          {/* QR */}
          <Reveal delay={60} className="md:col-span-2">
            <div className="lp2-card h-full rounded-[28px] bg-white p-7" style={{ border: `1px solid ${C.border}` }}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[22px] leading-tight" style={{ ...display, fontWeight: 800 }}>{t('f3t')}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t('f3d')}</p>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-4">
                <div className="relative p-3 rounded-2xl bg-white shrink-0" style={{ border: `1px solid ${C.border}`, boxShadow: '0 14px 30px -18px rgba(11,27,51,.4)' }}>
                  <div className="grid w-[110px] h-[110px]" style={{ gridTemplateColumns: `repeat(${QN}, 1fr)` }}>{qrCells.map((on, i) => <span key={i} style={{ background: on ? C.navyDeep : 'transparent' }} />)}</div>
                  <span className="lp2-scan absolute left-3 right-3 h-[2px] rounded" style={{ background: C.cyan, boxShadow: `0 0 10px ${C.cyan}` }} />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="rounded-xl px-3 py-2.5" style={{ background: C.bg }}><p className="text-[11px]" style={{ color: C.muted }}>{t('svMerchant')}</p><p className="text-[13.5px] font-bold">Boutik Lakay</p></div>
                  <div className="rounded-xl px-3 py-2.5 flex items-center gap-2" style={{ background: '#E3F5EE' }}><Check size={14} color={C.mint} strokeWidth={3} /><p className="text-[13px] font-bold" style={{ color: C.mint }}>{t('svPaid')}</p></div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Kat */}
          <Reveal delay={120} className="md:col-span-2">
            <div className="lp2-card h-full rounded-[28px] bg-white p-7 overflow-hidden relative" style={{ border: `1px solid ${C.border}` }}>
              <div className="flex items-center gap-2"><h3 className="text-[22px] leading-tight" style={{ ...display, fontWeight: 800 }}>{t('svCards')}</h3><span className="text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: '#E0F7FB', color: '#0E7490' }}>{t('soon')}</span></div>
              <p className="mt-2 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t('svCardsD')}</p>
              <div className="relative mt-6 h-[130px]">
                <img src="/cards/card-world.jpg" alt="" className="absolute left-[6%] top-[14px] w-[62%] rounded-[12px] rotate-[-8deg]" style={{ boxShadow: '0 16px 30px -14px rgba(11,27,51,.55)' }} />
                <img src="/cards/card-shield.jpg" alt="" className="absolute right-[4%] top-0 w-[62%] rounded-[12px] rotate-[6deg]" style={{ boxShadow: '0 18px 34px -14px rgba(11,27,51,.6)' }} />
              </div>
            </div>
          </Reveal>

          {/* Pro */}
          <Reveal delay={180} className="md:col-span-2">
            <div className="lp2-card h-full rounded-[28px] p-7 relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #FFF8EC, #FFEBC7)', border: '1px solid #F7DDB0' }}>
              <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: PLAN_GRAD.pro }}><Store size={22} color="#fff" /></span>
              <h3 className="mt-5 text-[22px] leading-tight" style={{ ...display, fontWeight: 800 }}>{t('f6t')}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed" style={{ color: '#6B5A3E' }}>{t('f6d')}</p>
              <div className="mt-5 rounded-2xl bg-white/80 p-3.5" style={{ border: '1px solid #F2D9A8' }}>
                <div className="flex items-center justify-between"><p className="text-[11.5px] font-semibold" style={{ color: '#8A6A2E' }}>{t('svSalesToday')}</p><p className="text-[11px] font-bold" style={{ color: C.mint }}>+18 %</p></div>
                <div className="mt-2 flex items-end gap-1.5 h-[46px]">{[30, 42, 36, 55, 48, 64, 80].map((h, i) => <span key={i} className="flex-1 rounded-t-[4px]" style={{ height: `${h}%`, background: i === 6 ? PLAN_GRAD.pro : '#F3D9A8' }} />)}</div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );

  const howSec = (
    <section id="how" className="py-24 lg:py-32 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="howEyebrow" /><H2 k="howTitle" /></Reveal>
        <div className="relative mt-16 grid md:grid-cols-3 gap-10 md:gap-6">
          <div className="hidden md:block absolute left-[16%] right-[16%] top-[34px] h-[2px]" style={{ background: `repeating-linear-gradient(90deg, ${C.border} 0 10px, transparent 10px 18px)` }} />
          {[[Fingerprint, 's1'], [Wallet, 's2'], [Zap, 's3']].map(([Icon, k], n) => (
            <Reveal key={k} delay={n * 120} className="relative text-center">
              <div className="relative mx-auto w-[70px] h-[70px] rounded-[22px] flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})`, boxShadow: '0 18px 34px -16px rgba(20,58,115,.7)' }}>
                <Icon size={28} color="#fff" />
                <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-white flex items-center justify-center text-[13px] font-extrabold" style={{ color: C.navyDeep, boxShadow: '0 4px 10px rgba(11,27,51,.15)' }}>{n + 1}</span>
              </div>
              <h3 className="mt-6 text-[20px]" style={{ ...display, fontWeight: 800 }}>{t(`${k}t`)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed max-w-xs mx-auto" style={{ color: C.muted }}>{t(`${k}d`)}</p>
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <div className="mt-16 rounded-[24px] px-6 py-5 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8" style={{ background: C.bg, border: `1px solid ${C.border}` }}>
            <p className="text-[12px] font-bold uppercase tracking-[.18em] shrink-0" style={{ color: C.muted }}>{t('methods')}</p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              {[['/logos/moncash-wide.png', 'MonCash'], ['/logos/natcash-wide.png', 'NatCash']].map(([src, name]) => <img key={name} src={src} alt={name} className="h-7 w-auto" />)}
              <span className="flex items-center gap-2 text-[15px] font-bold" style={{ color: C.ink }}><Building2 size={19} color={C.navy} />{t('branch')}</span>
              {[['Unibank', '/logos/unibank-icon.png'], ['Sogebank', '/logos/sogebank-icon.png']].map(([bank, logo]) => (
                <span key={bank} className="flex items-center gap-2 text-[15px] font-bold" style={{ color: C.ink }}><img src={logo} alt={bank} className="h-7 w-7 rounded-lg" />{bank}<span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: '#E0F7FB', color: '#0E7490' }}>{t('soon')}</span></span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );

  // Bann chif (sèlman bagay ki vre sou sèvis la)
  const statsBand = (
    <section className="py-14" style={{ background: `linear-gradient(165deg, ${C.night}, ${C.navyDeep})` }}>
      <div className="max-w-6xl mx-auto px-5 grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[['2 s', 'stA'], ['0 HTG', 'stB'], ['3', 'stC'], ['24/7', 'stD']].map(([v, k], n) => (
          <Reveal key={k} delay={n * 80} className="text-center lg:text-left lg:pl-6" >
            <div className={n ? 'lg:border-l lg:pl-6' : ''} style={{ borderColor: 'rgba(255,255,255,.12)' }}>
              <p className="text-[40px] sm:text-[48px] leading-none tracking-tight text-white" style={{ ...display, fontWeight: 800 }}>{v}</p>
              <p className="mt-2 text-[14px] text-white/65">{t(k)}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );

  const cardSec = (<>
      {/* KAT */}
      <section id="card" className="py-20 lg:py-28 relative overflow-hidden" style={{ background: `radial-gradient(900px 420px at 90% -20%, rgba(34,211,238,.2), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 55%, #0E2E66 100%)`, color: '#fff' }}>
        <div className="absolute -left-40 -bottom-40 w-[480px] h-[480px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(34,211,238,.2), transparent 65%)' }} />
        <div className="relative max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-14 items-center">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: C.cyan }}>{t('cardEyebrow')}</p>
            <h2 className="mt-3 text-3xl sm:text-[42px] leading-tight tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('cardTitle')}</h2>
            <p className="mt-4 text-lg leading-relaxed" style={{ color: 'rgba(255,255,255,.75)' }}>{t('cardSub')}</p>
            <ul className="mt-7 space-y-3.5">
              {['card1', 'card2', 'card3'].map((k) => (
                <li key={k} className="flex items-start gap-3">
                  <span className="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(34,211,238,.2)' }}><Check size={14} color="#7DE3FF" /></span>
                  <span style={{ color: 'rgba(255,255,255,.9)' }}>{t(k)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-7 text-sm inline-flex items-center gap-2 px-4 py-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)' }}>
              <Sparkles size={15} color="#F5C04A" />{t('cardNote')}
            </p>
          </Reveal>
          <Reveal delay={150}>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-5 max-w-md mx-auto">
              {[['/cards/card-ocean.jpg', 'Basic'], ['/cards/card-world.jpg', 'Standard'], ['/cards/card-shield.jpg', 'Premium']].map(([src, name], n) => (
                <div key={name} className="relative" style={{ marginLeft: `${n * 6}%` }}>
                  <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio: '1.586', backgroundImage: `url(${src})`, backgroundSize: 'cover', boxShadow: '0 24px 50px -20px rgba(0,0,0,.6)' }}>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
      </>);
  const securitySec = (<>
      {/* SEKIRITE */}
      <section className="py-20 lg:py-28" style={{ background: C.bg }}>
        <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[1fr_1.4fr] gap-12 items-start">
          <Reveal>
            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: C.sky }}>{t('secEyebrow')}</p>
            <h2 className="mt-3 text-3xl sm:text-[42px] leading-tight tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('secTitle')}</h2>
            <div className="mt-8 w-20 h-20 rounded-3xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})`, boxShadow: '0 20px 40px -16px rgba(20,58,115,.6)' }}>
              <ShieldCheck size={38} color="#fff" />
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-5">
            {[[ScanLine, 'sec1'], [Lock, 'sec2'], [BadgeCheck, 'sec3'], [ShieldCheck, 'sec4']].map(([Icon, k], n) => (
              <Reveal key={k} delay={n * 80}>
                <div className="lp2-card rounded-3xl bg-white border p-6 h-full" style={{ borderColor: C.border }}>
                  <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Icon size={20} color="#fff" /></span>
                  <h3 className="mt-4 font-bold" style={display}>{t(`${k}t`)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      </>);
  const plansSec = (<>
      {/* KONT YO — PÈSONÈL / ANTREPRIZ */}
      <section id="plans" className={page === 'plans' ? 'pt-10 pb-20 lg:pt-14 lg:pb-28' : 'py-20 lg:py-28'} style={{ background: C.bg }}>
        <div className="max-w-6xl mx-auto px-5">
          {page !== 'plans' && <Reveal className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: C.sky }}>{t('plEyebrow')}</p>
            <h2 className="mt-3 text-3xl sm:text-5xl leading-tight tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('plTitle')}</h2>
            <p className="mt-4 text-lg" style={{ color: C.muted }}>{t('plSub')}</p>
          </Reveal>}

          <div className={`${page === 'plans' ? 'mt-2' : 'mt-14'} grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 max-w-6xl mx-auto items-stretch`}>
            {[
              { k: 'personal', tag: 'plTagP', name: 'plPersonal', who: 'plPersonalFor', amount: null, ideal: 'plIdealP', head: 'plIncl', items: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'], cta: 'plOpenPersonal', action: 'register', icon: PLAN_ICON.personal, dark: false },
              { k: 'pro', tag: 'plTagPro', name: 'plPro', who: 'plProFor', amount: '100', ideal: 'plIdealPro', head: 'plPlusP', items: ['pr1', 'pr2', 'pr3', 'pr4', 'pr5', 'pr6'], cta: 'plOpenPro', action: 'register-pro', icon: PLAN_ICON.pro, dark: true },
              { k: 'business', tag: 'plTagB', name: 'plBusiness', who: 'plBusinessFor', amount: '500', ideal: 'plIdealB', head: 'plPlusPro', items: ['b2', 'b3', 'b4', 'b5', 'b6', 'b7'], cta: 'plOpenBusiness', action: 'register-business', icon: PLAN_ICON.business, dark: false },
            ].map((pl, n) => {
              const dk = pl.dark;
              const sub = dk ? 'rgba(255,255,255,.68)' : C.muted;
              const line = dk ? 'rgba(255,255,255,.12)' : C.border;
              return (
              <Reveal key={pl.k} delay={n * 120} className={dk ? 'lg:-my-4' : ''}>
                <div className="lp2-plan relative h-full rounded-[30px] flex flex-col overflow-hidden" style={dk
                  ? { background: `linear-gradient(165deg, ${C.navyDeep} 0%, #0E2E66 55%, #154C9C 100%)`, color: '#fff', boxShadow: '0 40px 80px -36px rgba(10,31,69,.75)', outline: '1.5px solid rgba(255,200,90,.55)', outlineOffset: -1.5 }
                  : { background: '#fff', border: `1px solid ${C.border}`, boxShadow: '0 1px 2px rgba(11,27,51,.04)' }}>
                  {/* liy koulè anwo */}
                  <div className="h-1.5 w-full" style={{ background: PLAN_GRAD[pl.k] }} />
                  {dk && <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,200,90,.22), transparent 70%)' }} />}
                  <div className="relative p-7 lg:p-8 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: PLAN_GRAD[pl.k], boxShadow: PLAN_SHADOW[pl.k] }}><pl.icon size={23} color="#fff" strokeWidth={1.8} /></span>
                      {dk
                        ? <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider rounded-full px-3 py-1.5" style={{ background: PLAN_GRAD.pro, color: '#3A2300' }}><Sparkles size={13} />{t('plPopular')}</span>
                        : <span className="text-[11.5px] font-bold uppercase tracking-wider rounded-full px-3 py-1.5" style={{ background: '#F1F5FA', color: C.muted }}>{t(pl.tag)}</span>}
                    </div>
                    <h3 className="mt-5 text-[26px] leading-tight" style={{ ...display, fontWeight: 800 }}>{t(pl.name)}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-snug min-h-[42px]" style={{ color: sub }}>{t(pl.who)}</p>

                    <div className="mt-6 flex items-end gap-2">
                      {pl.amount ? (
                        <>
                          <span className="text-[52px] leading-none tracking-tight" style={{ ...display, fontWeight: 800 }}>{pl.amount}<span className="text-[26px] align-top ml-1" style={{ fontWeight: 700 }}>$</span></span>
                          <span className="pb-1.5 text-sm leading-tight" style={{ color: sub }}>US<br />{t('plOnce')}</span>
                        </>
                      ) : (
                        <>
                          <span className="text-[52px] leading-none tracking-tight" style={{ ...display, fontWeight: 800 }}>0<span className="text-[26px] align-top ml-1" style={{ fontWeight: 700 }}>$</span></span>
                          <span className="pb-1.5 text-sm leading-tight" style={{ color: sub }}>{t('plFree')}<br />{t('plForever')}</span>
                        </>
                      )}
                    </div>
                    <p className="mt-2 text-[13px] flex items-center gap-1.5" style={{ color: sub }}><BadgeCheck size={14} color={dk ? '#FFC85A' : C.mint} />{t('plNoSub')}</p>

                    <button onClick={() => onStart(pl.action)} className="lp2-btn mt-6 h-12 rounded-2xl font-bold inline-flex items-center justify-center gap-2 text-[15px]"
                      style={dk ? { background: PLAN_GRAD.pro, color: '#2A1A00', boxShadow: '0 12px 24px -12px rgba(232,144,28,.9)' } : pl.k === 'business' ? { background: C.navyDeep, color: '#fff' } : { background: '#fff', color: C.navy, border: `1.5px solid ${C.navy}` }}>
                      {t(pl.cta)}<ArrowRight size={18} />
                    </button>

                    <p className="mt-6 text-[13px] font-semibold rounded-xl px-3.5 py-2.5 leading-snug" style={dk ? { background: 'rgba(255,255,255,.08)', color: '#E6F4FB' } : { background: '#F4F8FD', color: C.navy }}>{t(pl.ideal)}</p>

                    <div className="mt-6 pt-6" style={{ borderTop: `1px solid ${line}` }}>
                      <p className="text-[12px] font-bold uppercase tracking-widest" style={{ color: dk ? '#FFC85A' : C.sky }}>{t(pl.head)}</p>
                      <ul className="mt-4 space-y-3.5">
                        {pl.items.map((it) => (
                          <li key={it} className="flex items-start gap-3 text-[14.5px] leading-snug">
                            <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-px" style={{ background: dk ? 'rgba(255,200,90,.16)' : pl.k === 'business' ? '#E8EEF8' : '#E5F4FC' }}>
                              <Check size={12.5} color={dk ? '#FFC85A' : pl.k === 'business' ? C.navyDeep : '#1B78D6'} strokeWidth={3.2} />
                            </span>
                            <span style={{ color: dk ? 'rgba(255,255,255,.92)' : C.ink }}>{t(it)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </Reveal>
              );
            })}
          </div>

          {/* Bann konfyans */}
          <Reveal>
            <div className="mt-12 max-w-6xl mx-auto grid sm:grid-cols-3 gap-3">
              {[[BadgeCheck, 'tr1', 'tr1s', `linear-gradient(135deg, ${C.cyan}, ${C.navy})`], [Wallet, 'tr2', 'tr2s', `linear-gradient(135deg, ${C.cyan}, ${C.navy})`], [ShieldCheck, 'tr3', 'tr3s', `linear-gradient(135deg, ${C.cyan}, ${C.navy})`]].map(([Ic, a, b, g]) => (
                <div key={a} className="flex items-start gap-3 rounded-2xl bg-white p-4" style={{ border: `1px solid ${C.border}` }}>
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: g }}><Ic size={18} color="#fff" /></span>
                  <div><p className="text-[14.5px] font-bold" style={{ ...display }}>{t(a)}</p><p className="text-[13px] mt-0.5 leading-snug" style={{ color: C.muted }}>{t(b)}</p></div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <div className="mt-16 max-w-6xl mx-auto">
              <h3 className="text-2xl sm:text-3xl text-center tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('cmpTitle')}</h3>
              <PlanCompare t={t} onStart={onStart} />
            </div>
            <p className="mt-4 max-w-6xl mx-auto text-xs leading-relaxed" style={{ color: C.muted }}>{t('plNote')}</p>
          </Reveal>
        </div>
      </section>
      </>);
  const bizSec = (<>
      {/* ANTREPRIZ */}
      <section id="business" className="py-20 lg:py-28">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <div className="rounded-[32px] p-8 sm:p-12 grid lg:grid-cols-2 gap-10 items-center border" style={{ borderColor: C.border, background: 'linear-gradient(135deg, #FFFFFF 0%, #EEF6FD 100%)' }}>
              <div>
                <p className="text-sm font-bold uppercase tracking-widest" style={{ color: C.amber }}>{t('bizEyebrow')}</p>
                <h2 className="mt-3 text-3xl sm:text-4xl leading-tight tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('bizTitle')}</h2>
                <p className="mt-4 leading-relaxed" style={{ color: C.muted }}>{t('bizSub')}</p>
                <button onClick={() => onStart('register-business')} className="lp2-btn mt-7 h-12 px-6 rounded-full font-bold text-white inline-flex items-center gap-2" style={{ background: C.navy }}>
                  {t('bizCta')}<ArrowRight size={18} />
                </button>
              </div>
              <div className="space-y-3">
                {[[QrCode, 'biz1'], [Zap, 'biz2'], [Smartphone, 'biz3']].map(([Icon, k]) => (
                  <div key={k} className="flex items-center gap-4 rounded-2xl bg-white border p-4" style={{ borderColor: C.border }}>
                    <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Icon size={20} color="#fff" /></span>
                    <span className="font-semibold">{t(k)}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      </>);
  const faqSec = (<>
      {/* FAQ */}
      <section id="faq" className="py-20 lg:py-24" style={{ background: C.bg }}>
        <div className="max-w-3xl mx-auto px-5">
          <Reveal className="text-center"><h2 className="text-3xl sm:text-4xl tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('faqTitle')}</h2></Reveal>
          <div className="mt-10 space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="rounded-2xl bg-white border" style={{ borderColor: C.border }}>
                <button onClick={() => setFaq(faq === n ? 0 : n)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
                  {t(`q${n}`)}
                  <ChevronDown size={18} style={{ transform: faq === n ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
                </button>
                {faq === n && <p className="px-5 pb-5 text-sm leading-relaxed" style={{ color: C.muted }}>{t(`a${n}`)}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
      </>);
  const ctaSec = (<>
      {/* CTA */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-5">
          <Reveal>
            <div className="rounded-[32px] px-8 py-14 text-center text-white relative overflow-hidden" style={{ background: `radial-gradient(700px 300px at 50% -20%, rgba(34,211,238,.35), transparent 70%), linear-gradient(160deg, ${C.night}, ${C.navyDeep} 60%, #0E2E66)` }}>
              <div className="absolute inset-0 opacity-20 lp2-grid" />
              <h2 className="relative text-3xl sm:text-4xl tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('ctaTitle')}</h2>
              <p className="relative mt-3 opacity-85">{t('ctaSub')}</p>
              <button onClick={() => onStart('register')} className="lp2-btn relative mt-8 h-12 px-7 rounded-full font-bold inline-flex items-center gap-2" style={{ background: C.cyan, color: C.night, boxShadow: '0 14px 34px -12px rgba(34,211,238,.75)' }}>
                {t('signup')}<ArrowRight size={18} />
              </button>
            </div>
          </Reveal>
        </div>
      </section>
      </>);

  // ---- Tèt paj (paj entèn yo)
  const PageHero = ({ title, sub, eyebrow }) => (
    <section className="relative overflow-hidden" style={{ background: `radial-gradient(900px 420px at 90% -20%, rgba(34,211,238,.2), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 55%, #0E2E66 100%)`, color: '#fff' }}>
      <div className="absolute inset-0 opacity-[.12] lp2-grid" style={{ filter: 'invert(1)' }} />
      <div className="absolute -right-32 -top-32 w-[420px] h-[420px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(34,211,238,.25), transparent 65%)' }} />
      <div className="relative max-w-6xl mx-auto px-5 pt-12 pb-14 lg:pt-16 lg:pb-20">
        <div className="flex items-center gap-2 text-[13px]" style={{ color: 'rgba(255,255,255,.65)' }}>
          <button onClick={() => nav('home')} className="hover:text-white">{t('navHome')}</button>
          <ChevronRight size={14} />
          <span className="text-white font-semibold">{eyebrow || title}</span>
        </div>
        <h1 className="mt-4 text-[36px] sm:text-[52px] leading-[1.05] tracking-tight max-w-3xl" style={{ ...display, fontWeight: 800 }}>{title}</h1>
        {sub && <p className="mt-4 text-lg leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,.78)' }}>{sub}</p>}
      </div>
    </section>
  );

  // ---- Aperçu sou akèy la
  const SeeMore = ({ to, label, light }) => (
    <button onClick={() => nav(to)} className="lp2-btn mt-8 h-12 px-6 rounded-full font-bold inline-flex items-center gap-2"
      style={light ? { background: '#fff', color: C.navy } : { background: C.navy, color: '#fff' }}>{label}<ArrowRight size={18} /></button>
  );
  const plansTeaser = (
    <section className="py-20 lg:py-28" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest" style={{ color: C.sky }}>{t('plEyebrow')}</p>
            <h2 className="mt-3 text-3xl sm:text-[42px] leading-tight tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('tzPlansT')}</h2>
          </div>
          <button onClick={() => nav('plans')} className="text-[15px] font-bold inline-flex items-center gap-1.5 shrink-0" style={{ color: C.navy }}>{t('tzComparePlans')}<ArrowRight size={17} /></button>
        </Reveal>
        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {[['personal', 'plPersonal', 'plPersonalFor', 'plFree'], ['pro', 'plPro', 'plProFor', 'plProPrice'], ['business', 'plBusiness', 'plBusinessFor', 'plBizPrice']].map(([k, name, who, price], n) => (
            <Reveal key={k} delay={n * 90}>
              <button onClick={() => nav('plans')} className="lp2-card w-full h-full text-left rounded-3xl p-6 flex flex-col" style={k === 'pro'
                ? { background: `linear-gradient(160deg, ${C.navyDeep}, #154C9C)`, color: '#fff', outline: '1.5px solid rgba(255,200,90,.55)', outlineOffset: -1.5 }
                : { background: '#fff', border: `1px solid ${C.border}` }}>
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: PLAN_GRAD[k], boxShadow: PLAN_SHADOW[k] }}>{React.createElement(PLAN_ICON[k], { size: 21, color: '#fff', strokeWidth: 1.8 })}</span>
                  <span className="text-lg" style={{ ...display, fontWeight: 800 }}>{t(price)}</span>
                </div>
                <p className="mt-5 text-xl" style={{ ...display, fontWeight: 800 }}>{t(name)}</p>
                <p className="mt-1.5 text-sm leading-snug flex-1" style={{ color: k === 'pro' ? 'rgba(255,255,255,.72)' : C.muted }}>{t(who)}</p>
                <span className="mt-5 text-sm font-bold inline-flex items-center gap-1.5" style={{ color: k === 'pro' ? '#FFC85A' : C.navy }}>{t('tzSee')}<ArrowRight size={15} /></span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
  const cardTeaser = (
    <section className="relative overflow-hidden" style={{ background: `radial-gradient(900px 420px at 90% -20%, rgba(34,211,238,.2), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 55%, #0E2E66 100%)`, color: '#fff' }}>
      <div className="absolute -left-40 -bottom-40 w-[480px] h-[480px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(34,211,238,.2), transparent 65%)' }} />
      <div className="relative max-w-6xl mx-auto px-5 py-20 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <Reveal>
          <p className="text-sm font-bold uppercase tracking-widest" style={{ color: C.cyan }}>{t('cardEyebrow')}</p>
          <h2 className="mt-3 text-3xl sm:text-[42px] leading-tight tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('cardTitle')}</h2>
          <p className="mt-4 text-lg leading-relaxed" style={{ color: 'rgba(255,255,255,.75)' }}>{t('cardSub')}</p>
          <SeeMore to="card" label={t('tzCardBtn')} light />
        </Reveal>
        <Reveal delay={150} className="relative h-[260px] sm:h-[320px]">
          <CardImg src="/cards/card-ocean.jpg" className="lp2-float w-[58%] left-[4%] top-[6%]" style={{ '--r': '-8deg', transform: 'rotate(-8deg)' }} />
          <CardImg src="/cards/card-shield.jpg" className="lp2-float w-[62%] right-[4%] top-[26%]" style={{ '--r': '6deg', transform: 'rotate(6deg)', animationDelay: '.8s' }} />
        </Reveal>
      </div>
    </section>
  );
  const securityTeaser = (
    <section className="py-24 lg:py-32 bg-white">
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[1fr_1.15fr] gap-14 items-center">
        <Reveal>
          <Eyebrow k="secEyebrow" /><H2 k="secTitle" />
          <p className="mt-5 text-lg leading-relaxed max-w-md" style={{ color: C.muted }}>{t('secLead')}</p>
          <SeeMore to="security" label={t('tzSecBtn')} />
        </Reveal>
        <Reveal delay={120}>
          <div className="relative rounded-[32px] p-6 sm:p-8 overflow-hidden" style={{ background: `radial-gradient(500px 300px at 85% 0%, rgba(34,211,238,.22), transparent 60%), linear-gradient(160deg, ${C.night}, ${C.navyDeep} 60%, #0E2E66)` }}>
            <div className="absolute -right-10 -bottom-12 opacity-[.07]"><ShieldCheck size={260} color="#fff" strokeWidth={1} /></div>
            <div className="relative grid sm:grid-cols-2 gap-3">
              {[[ScanLine, 'sec1'], [Lock, 'sec2'], [BadgeCheck, 'sec3'], [ShieldCheck, 'sec4']].map(([Icon, k]) => (
                <div key={k} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.08)' }}>
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(34,211,238,.16)' }}><Icon size={19} color={C.cyan} /></span>
                  <p className="mt-3 text-[15px] font-bold text-white" style={display}>{t(`${k}t`)}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-white/60 break-words" style={{ overflowWrap: 'anywhere' }}>{t(`${k}d`)}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
  const bizTeaser = (
    <section className="pb-24 lg:pb-32 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal>
          <div className="rounded-[32px] overflow-hidden grid lg:grid-cols-2" style={{ background: 'linear-gradient(135deg, #FFF8EC, #FFEBC7)', border: '1px solid #F7DDB0' }}>
            <div className="p-8 sm:p-12">
              <p className="text-[13px] font-bold uppercase tracking-[.18em]" style={{ color: '#B86E0B' }}>{t('bizEyebrow')}</p>
              <h2 className="mt-3 text-[30px] sm:text-[40px] leading-[1.08] tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('bizTitle')}</h2>
              <p className="mt-4 text-[16px] leading-relaxed" style={{ color: '#6B5A3E' }}>{t('bizSub')}</p>
              <ul className="mt-6 space-y-2.5">
                {['biz1', 'biz2', 'biz3'].map((k) => <li key={k} className="flex items-center gap-2.5 text-[15px] font-semibold"><span className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: PLAN_GRAD.pro }}><Check size={13} color="#fff" strokeWidth={3} /></span>{t(k)}</li>)}
              </ul>
              <button onClick={() => nav('business')} className="lp2-btn mt-8 h-12 px-6 rounded-full font-bold inline-flex items-center gap-2" style={{ background: C.navyDeep, color: '#fff' }}>{t('tzBizBtn')}<ArrowRight size={18} /></button>
            </div>
            <div className="relative p-8 sm:p-12 flex items-center justify-center" style={{ background: 'linear-gradient(160deg, #23272E, #14171C)' }}>
              <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,200,90,.22), transparent 65%)' }} />
              <div className="relative w-full max-w-[340px] rounded-[22px] p-5 text-white" style={{ background: 'linear-gradient(160deg, #2A2F37, #1F2329)', border: '1px solid rgba(255,255,255,.08)' }}>
                <div className="flex items-center justify-between"><p className="text-[13px] font-bold">{t('dbWallet')}</p><span className="h-6 px-2 rounded-full flex items-center gap-1 text-[10.5px] font-bold" style={{ background: 'rgba(255,200,90,.16)', color: '#FFC85A' }}><Store size={11} />Pro</span></div>
                <p className="mt-4 text-[34px] leading-none tracking-tight" style={{ ...display, fontWeight: 800 }}>56 782<span className="text-[14px] text-white/60 ml-1.5">HTG</span></p>
                <p className="mt-1 text-[12px] font-semibold" style={{ color: '#6EE7B7' }}>+21 370 HTG · {t('svThisMonth')}</p>
                <div className="mt-5 flex items-end gap-1.5 h-[70px]">{[34, 46, 40, 58, 52, 66, 61, 74, 70, 86, 80, 100].map((h, i) => <span key={i} className="flex-1 rounded-t-[4px]" style={{ height: `${h}%`, background: i === 11 ? PLAN_GRAD.pro : 'rgba(243,217,168,.35)' }} />)}</div>
                <div className="mt-5 space-y-2">
                  {[['Marie J.', '+1 250'], ['Jean-Robert', '+3 400']].map(([n, v]) => (
                    <div key={n} className="flex items-center gap-2.5 rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,.05)' }}>
                      <span className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,.16)' }}><QrCode size={13} color="#6EE7B7" /></span>
                      <p className="flex-1 text-[12.5px] font-semibold">{t('dbPayQr')} · {n}</p><p className="text-[12.5px] font-bold" style={{ color: '#6EE7B7' }}>{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );

  // ---- Paj Kat: kote w ka itilize l
  const whereSec = (
    <section className="py-20 lg:py-24">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-widest" style={{ color: C.sky }}>{t('whereT')}</p>
          <h2 className="mt-3 text-3xl sm:text-[40px] leading-tight tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('whereH')}</h2>
          <p className="mt-3 text-lg" style={{ color: C.muted }}>{t('whereS')}</p>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[['Amazon', 'amazon'], ['Netflix', 'netflix'], ['Shein', 'shein'], ['eBay', 'ebay'], ['AliExpress', 'aliexpress'], ['Spotify', 'spotify'], ['YouTube Premium', 'youtube'], ['Canva', 'canva'], ['ChatGPT', 'chatgpt', true], ['Google Play', 'googleplay', true], ['App Store', 'apple', true], ['Temu', null]].map(([name, file, label]) => (
              <div key={name} className="lp2-card h-[76px] rounded-2xl bg-white border flex items-center justify-center gap-2.5 px-4" style={{ borderColor: C.border }} title={name}>
                {file ? <img src={`/brands/${file}.png`} alt={name} className={label ? 'h-[30px] w-auto' : file === 'youtube' ? 'h-[24px] w-auto max-w-[200px] object-contain' : 'h-[28px] w-auto max-w-[150px] object-contain'} loading="lazy" /> : null}
                {(label || !file) && <span className="text-[16px] font-bold whitespace-nowrap" style={{ ...display, color: name === 'Temu' ? '#FB7701' : C.ink }}>{name}</span>}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );

  // ---- Paj Èd: kontak
  const contactSec = (
    <section className="pb-20 lg:pb-24" style={{ background: C.bg }}>
      <div className="max-w-3xl mx-auto px-5">
        <Reveal>
          <div className="rounded-[28px] bg-white border p-7 sm:p-9" style={{ borderColor: C.border }}>
            <h2 className="text-2xl tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('helpContactT')}</h2>
            <p className="mt-2 text-[15px]" style={{ color: C.muted }}>{t('supportBody')}</p>
            <div className="mt-6 grid sm:grid-cols-2 gap-3">
              <a href="https://wa.me/13073460474" target="_blank" rel="noopener noreferrer" className="lp2-card flex items-center gap-3 rounded-2xl border p-4" style={{ borderColor: C.border }}>
                <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Smartphone size={19} color="#fff" /></span>
                <span><span className="block text-[15px] font-bold">{t('whatsapp')}</span><span className="block text-xs" style={{ color: C.muted }}>+1 307 346 0474</span></span>
              </a>
              <a href="tel:+13073460474" className="lp2-card flex items-center gap-3 rounded-2xl border p-4" style={{ borderColor: C.border }}>
                <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Phone size={19} color="#fff" /></span>
                <span><span className="block text-[15px] font-bold">{t('call')}</span><span className="block text-xs" style={{ color: C.muted }}>+1 307 346 0474</span></span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );

  // ---- Paj tèks (konsènan nou, kondisyon, konfidansyalite)
  const DocSec = ({ body }) => (
    <section className="py-16 lg:py-20">
      <div className="max-w-3xl mx-auto px-5">
        <div className="rounded-[28px] bg-white border p-7 sm:p-10" style={{ borderColor: C.border }}>
          {String(body).split(/\n\n/).map((para, n) => {
            const [first, ...rest] = para.split('\n');
            const isHead = rest.length > 0 && /^\d+\./.test(first);
            return isHead ? (
              <div key={n} className={n ? 'mt-7' : ''}>
                <h2 className="text-lg font-bold" style={display}>{first}</h2>
                <p className="mt-2 text-[15px] leading-relaxed" style={{ color: '#3B4A5E' }}>{rest.join(' ')}</p>
              </div>
            ) : <p key={n} className={`${n ? 'mt-5' : ''} text-[15.5px] leading-relaxed`} style={{ color: '#3B4A5E' }}>{para}</p>;
          })}
        </div>
      </div>
    </section>
  );


  // ================= PAJ ANTREPRIZ =================
  const bizHero = (
    <section className="relative overflow-hidden" style={{ background: `radial-gradient(900px 520px at 90% -10%, rgba(255,200,90,.16), transparent 60%), radial-gradient(800px 500px at 0% 110%, rgba(34,211,238,.14), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 60%, #0E2E66 100%)`, color: '#fff' }}>
      <div className="absolute inset-0 lp2-grid opacity-50" style={{ filter: 'invert(1)', maskImage: 'linear-gradient(180deg, #000 20%, transparent 85%)' }} />
      <div className="relative max-w-6xl mx-auto px-5 pt-12 pb-20 lg:pt-16 lg:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
        <Reveal>
          <div className="flex items-center gap-2 text-[13px]" style={{ color: 'rgba(255,255,255,.65)' }}>
            <button onClick={() => nav('home')} className="hover:text-white">{t('navHome')}</button><ChevronRight size={14} /><span className="text-white font-semibold">{t('navBusiness')}</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold" style={{ background: 'rgba(255,200,90,.12)', color: '#FFD58A', border: '1px solid rgba(255,200,90,.3)' }}><Store size={14} />{t('bhBadge')}</span>
          <h1 className="mt-5 text-[40px] sm:text-[56px] leading-[1.04] tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('bhTitleA')} <span style={{ background: 'linear-gradient(90deg,#FFC85A,#F59E0B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('bhTitleB')}</span></h1>
          <p className="mt-5 text-lg leading-relaxed max-w-xl" style={{ color: 'rgba(255,255,255,.74)' }}>{t('bhSub')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => onStart('register-pro')} className="lp2-btn h-12 px-6 rounded-full font-bold inline-flex items-center gap-2" style={{ background: PLAN_GRAD.pro, color: '#2A1A00', boxShadow: '0 14px 34px -12px rgba(232,144,28,.8)' }}>{t('plOpenPro')}<ArrowRight size={18} /></button>
            <button onClick={() => onStart('register-business')} className="lp2-btn h-12 px-6 rounded-full font-semibold border text-white" style={{ borderColor: 'rgba(255,255,255,.28)', background: 'rgba(255,255,255,.06)' }}>{t('plOpenBusiness')}</button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm" style={{ color: 'rgba(255,255,255,.72)' }}>
            {['bhT1', 'bhT2', 'bhT3'].map((k) => <span key={k} className="flex items-center gap-2"><Check size={16} color="#FFC85A" strokeWidth={3} />{t(k)}</span>)}
          </div>
        </Reveal>
        <Reveal delay={150} className="relative">
          <div className="relative mx-auto lg:mr-0 max-w-[480px] lg:h-[580px]">
            {/* foto */}
            <div className="relative ml-auto w-[74%] sm:w-[60%] lg:w-[330px] aspect-[736/990] rounded-[30px] overflow-hidden" style={{ background: '#F2F4F7', boxShadow: '0 40px 80px -30px rgba(0,0,0,.7)' }}>
              <img src="/biz/pro.jpg" alt="" className="w-full h-full object-cover" />
              <span className="absolute top-4 right-4 h-8 px-3 rounded-full flex items-center gap-1.5 text-[12px] font-bold bg-white" style={{ color: C.ink, boxShadow: '0 8px 20px -8px rgba(11,27,51,.35)' }}><BadgeCheck size={15} color="#E8A23A" />{t('bhVerified')}</span>
            </div>
            {/* tablo Pwo */}
            <div className="relative -mt-36 sm:-mt-48 lg:mt-0 lg:absolute lg:left-0 lg:bottom-0 w-[88%] sm:w-[340px] rounded-[24px] p-4 text-white" style={{ background: 'linear-gradient(160deg, #2A2F37, #1A1D23)', border: '1px solid rgba(255,255,255,.08)', boxShadow: '0 40px 80px -30px rgba(0,0,0,.75)' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold" style={{ background: 'linear-gradient(135deg,#6B4E2E,#2B2118)' }}>BC</span>
                <div className="flex-1 min-w-0"><p className="text-[13.5px] font-bold flex items-center gap-1.5">Bella Cosmétiques <BadgeCheck size={14} color="#FFC85A" /></p><p className="text-[11px] text-white/55">{t('bhPortfolio')}</p></div>
                <span className="h-6 px-2 rounded-full flex items-center gap-1 text-[10.5px] font-bold" style={{ background: 'rgba(255,200,90,.16)', color: '#FFC85A' }}><Store size={11} />Pro</span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div><p className="text-[11.5px] text-white/55">{t('bhToday')}</p>
                <p className="text-[32px] leading-none tracking-tight" style={{ ...display, fontWeight: 800 }}>18 450<span className="text-[13px] text-white/55 ml-1.5">HTG</span></p>
                <p className="mt-1 text-[11.5px] font-semibold" style={{ color: '#6EE7B7' }}>+24 % {t('bhVsYesterday')}</p></div>
                <div className="flex items-end gap-1 h-[58px] w-[110px]">{[35, 52, 46, 60, 55, 70, 82, 100].map((h, i) => <span key={i} className="lp2-grow flex-1 rounded-t-[4px]" style={{ height: `${h}%`, background: i === 7 ? PLAN_GRAD.pro : 'rgba(243,217,168,.32)', animationDelay: `${i * 60}ms` }} />)}</div>
              </div>
              <div className="mt-4 space-y-2">
                {[['Marie J.', '+1 250', '14:32'], ['Jean-Robert', '+3 400', '11:05']].map(([n, v, h]) => (
                  <div key={n} className="flex items-center gap-2.5 rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,.05)' }}>
                    <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(16,185,129,.16)' }}><QrCode size={14} color="#6EE7B7" /></span>
                    <div className="flex-1 min-w-0"><p className="text-[12.5px] font-semibold truncate">{t('dbPayQr')} · {n}</p><p className="text-[10.5px] text-white/45">{h}</p></div>
                    <p className="text-[12.5px] font-bold" style={{ color: '#6EE7B7' }}>{v}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* chevalet QR */}
            <div className="lp2-bob absolute left-2 top-6 w-[128px] rounded-[18px] bg-white p-2.5 text-center hidden lg:block" style={{ boxShadow: '0 30px 60px -24px rgba(0,0,0,.6)' }}>
              <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: C.muted }}>{t('bhScanPay')}</p>
              <div className="mt-1.5 mx-auto grid w-[96px] h-[96px]" style={{ gridTemplateColumns: `repeat(${QN}, 1fr)` }}>{qrCells.map((on, i) => <span key={i} style={{ background: on ? C.navyDeep : 'transparent' }} />)}</div>
              <p className="mt-1.5 text-[11px] font-bold" style={{ color: C.ink }}>Bella Cosmétiques</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );

  const bizWho = (
    <section className="py-20 lg:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="bwEyebrow" /><H2 k="bwTitle" /></Reveal>
        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 gap-4">
          {[[Store, 'bw1'], [UtensilsCrossed, 'bw2'], [Smartphone, 'bw3'], [Wrench, 'bw4'], [Bus, 'bw5'], [Briefcase, 'bw6']].map(([Icon, k], n) => (
            <Reveal key={k} delay={n * 60}>
              <div className="lp2-card h-full rounded-[22px] overflow-hidden border bg-white" style={{ borderColor: C.border }}>
                {BIZ_PHOTOS[k] && <img src={`/biz/${BIZ_PHOTOS[k]}`} alt="" loading="lazy" className="w-full h-36 sm:h-44 object-cover" />}
                <div className="p-5 sm:p-6">
                <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: '#FFF4E0' }}><Icon size={20} color="#C27A0E" /></span>
                <p className="mt-4 text-[16.5px]" style={{ ...display, fontWeight: 800 }}>{t(`${k}t`)}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );

  const bizFeatures = (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
          <Reveal><Eyebrow k="bfEyebrow" /><H2 k="bfTitle" /><p className="mt-5 text-lg leading-relaxed max-w-xl" style={{ color: C.muted }}>{t('bfSub')}</p></Reveal>
          <Reveal delay={120}>
            <div className="relative rounded-[28px] overflow-hidden h-[260px] sm:h-[320px]" style={{ background: '#F2F3F5' }}>
              <img src="/biz/laptop.jpg" alt="" loading="lazy" className="w-full h-full object-cover" style={{ objectPosition: '50% 35%' }} />
              <span className="absolute left-4 bottom-4 rounded-2xl bg-white px-3.5 py-2.5 flex items-center gap-2.5" style={{ boxShadow: '0 14px 30px -12px rgba(11,27,51,.4)' }}>
                <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: PLAN_GRAD.pro }}><BarChart3 size={15} color="#fff" /></span>
                <span><span className="block text-[11px]" style={{ color: C.muted }}>{t('bfChipT')}</span><span className="block text-[14px] font-extrabold" style={{ color: C.ink }}>+24 %</span></span>
              </span>
            </div>
          </Reveal>
        </div>
        <div className="mt-12 grid md:grid-cols-3 gap-5">
          {[[QrCode, 'bf1'], [BarChart3, 'bf2'], [BadgeCheck, 'bf3'], [Zap, 'bf4'], [Download, 'bf5'], [Users, 'bf6']].map(([Icon, k], n) => (
            <Reveal key={k} delay={n * 60}>
              <div className="lp2-card h-full rounded-[24px] bg-white p-7 border" style={{ borderColor: C.border }}>
                <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: n % 2 ? `linear-gradient(135deg, ${C.cyan}, ${C.navy})` : PLAN_GRAD.pro }}><Icon size={22} color="#fff" /></span>
                <h3 className="mt-5 text-[19px]" style={{ ...display, fontWeight: 800 }}>{t(`${k}t`)}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );

  const bizSteps = (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[1fr_1.2fr] gap-14">
        <Reveal>
          <Eyebrow k="bsEyebrow" /><H2 k="bsTitle" />
          <p className="mt-5 text-lg leading-relaxed" style={{ color: C.muted }}>{t('bsSub')}</p>
          <ol className="mt-8 space-y-5">
            {['bs1', 'bs2', 'bs3', 'bs4'].map((k, n) => (
              <li key={k} className="flex gap-4">
                <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-[14px] font-extrabold" style={{ background: n === 3 ? PLAN_GRAD.pro : C.navyDeep, color: n === 3 ? '#2A1A00' : '#fff' }}>{n + 1}</span>
                <div><p className="text-[16px] font-bold" style={display}>{t(`${k}t`)}</p><p className="mt-0.5 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p></div>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={120}>
          <div className="grid sm:grid-cols-2 gap-4 h-full">
            {[['pro', 'plPro', ['dcNif', 'dcAddr', 'dcBank', 'dcProof'], 'dcProNote'], ['business', 'plBusiness', ['dcStatuts', 'dcNifPat', 'dcMci', 'dcRep', 'dcUbo'], 'dcBizNote']].map(([k, name, docs, note]) => (
              <div key={k} className="rounded-[24px] p-6 flex flex-col" style={k === 'pro' ? { background: 'linear-gradient(160deg, #FFF8EC, #FFEBC7)', border: '1px solid #F7DDB0' } : { background: `linear-gradient(160deg, ${C.night}, ${C.navyDeep})`, color: '#fff' }}>
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: PLAN_GRAD[k] }}>{React.createElement(PLAN_ICON[k], { size: 19, color: '#fff' })}</span>
                  <div><p className="text-[16px] font-extrabold" style={display}>{t(name)}</p><p className="text-[12px]" style={{ color: k === 'pro' ? '#8A6A2E' : 'rgba(255,255,255,.6)' }}>{t('dcDocs')}</p></div>
                </div>
                <ul className="mt-5 space-y-3 flex-1">
                  {docs.map((d) => <li key={d} className="flex items-start gap-2.5 text-[14px] leading-snug"><FileText size={16} className="mt-0.5 shrink-0" color={k === 'pro' ? '#C27A0E' : C.cyan} />{t(d)}</li>)}
                </ul>
                <p className="mt-5 text-[12px] leading-relaxed" style={{ color: k === 'pro' ? '#8A6A2E' : 'rgba(255,255,255,.6)' }}>{t(note)}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );


  const bizTrust = (
    <section className="bg-white border-b" style={{ borderColor: C.border }}>
      <div className="max-w-6xl mx-auto px-5 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[[BadgeCheck, 'btr1'], [KeyRound, 'btr2'], [Lock, 'btr3'], [Banknote, 'btr4']].map(([Icon, k]) => (
          <div key={k} className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#EAF6FA' }}><Icon size={18} color={C.sky} /></span>
            <div><p className="text-[13.5px] font-bold leading-tight" style={{ color: C.ink }}>{t(`${k}t`)}</p><p className="text-[12px] leading-snug" style={{ color: C.muted }}>{t(`${k}d`)}</p></div>
          </div>
        ))}
      </div>
    </section>
  );

  const miniPhone = (children, dark = false, bg = '#fff') => <IPhoneFrame w={230} dark={dark} screenBg={bg}>{children}</IPhoneFrame>;

  const bizPayFlow = (
    <section className="py-20 lg:py-28" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="bpEyebrow" /><H2 k="bpTitle" /><p className="mt-5 text-lg leading-relaxed" style={{ color: C.muted }}>{t('bpSub')}</p></Reveal>
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* 0. foto kliyan */}
          <Reveal>
            <div className="relative mx-auto w-[230px] h-[481px] rounded-[40px] overflow-hidden" style={{ background: '#0F5E5E', boxShadow: '0 30px 60px -28px rgba(11,27,51,.45)' }}>
              <img src="/biz/phone.jpg" alt="" loading="lazy" className="w-full h-full object-cover" style={{ objectPosition: '50% 20%' }} />
              <PhotoNotifs t={t} />
            </div>
            <p className="mt-7 text-center text-[13px] font-extrabold" style={{ color: C.sky }}>00</p>
            <h3 className="mt-1 text-center text-[19px]" style={{ ...display, fontWeight: 800 }}>{t('bp0t')}</h3>
            <p className="mt-2 text-center text-[14.5px] leading-relaxed max-w-[300px] mx-auto" style={{ color: C.muted }}>{t('bp0d')}</p>
          </Reveal>
          {/* 1. eskane */}
          <Reveal>
            {miniPhone(
              <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: '#0B0F17' }}>
                <p className="text-white/80 text-[11px] font-semibold mb-4">{t('bhScanPay')}</p>
                <div className="relative w-[128px] h-[128px] p-2.5 bg-white rounded-xl">
                  <div className="grid w-full h-full" style={{ gridTemplateColumns: `repeat(${QN}, 1fr)` }}>{qrCells.map((on, i) => <span key={i} style={{ background: on ? C.navyDeep : 'transparent' }} />)}</div>
                  {['top-[-8px] left-[-8px] border-t-[3px] border-l-[3px] rounded-tl-xl', 'top-[-8px] right-[-8px] border-t-[3px] border-r-[3px] rounded-tr-xl', 'bottom-[-8px] left-[-8px] border-b-[3px] border-l-[3px] rounded-bl-xl', 'bottom-[-8px] right-[-8px] border-b-[3px] border-r-[3px] rounded-br-xl'].map((c) => <span key={c} className={`absolute w-6 h-6 ${c}`} style={{ borderColor: C.cyan }} />)}
                </div>
                <p className="mt-5 text-white text-[12px] font-bold">Bella Cosmétiques</p>
              </div>
            , true)}
            <p className="mt-7 text-center text-[13px] font-extrabold" style={{ color: C.sky }}>01</p>
            <h3 className="mt-1 text-center text-[19px]" style={{ ...display, fontWeight: 800 }}>{t('bp1t')}</h3>
            <p className="mt-2 text-center text-[14.5px] leading-relaxed max-w-[300px] mx-auto" style={{ color: C.muted }}>{t('bp1d')}</p>
          </Reveal>
          {/* 2. konfime */}
          <Reveal delay={120}>
            {miniPhone(
              <div className="absolute inset-0 px-4 pt-12 flex flex-col" style={{ background: C.bg }}>
                <div className="flex flex-col items-center">
                  <span className="w-12 h-12 rounded-full flex items-center justify-center text-[14px] font-bold text-white" style={{ background: 'linear-gradient(135deg,#6B4E2E,#2B2118)' }}>BC</span>
                  <p className="mt-2 text-[12.5px] font-bold flex items-center gap-1" style={{ color: C.ink }}>Bella Cosmétiques <BadgeCheck size={13} color="#E8A23A" /></p>
                  <p className="text-[10px]" style={{ color: C.muted }}>{t('bf3t')}</p>
                </div>
                <div className="mt-6 rounded-2xl bg-white py-5 text-center border" style={{ borderColor: C.border }}>
                  <p className="text-[10px]" style={{ color: C.muted }}>{t('bpAmount')}</p>
                  <p className="text-[28px] leading-none mt-1" style={{ ...display, fontWeight: 800, color: C.ink }}>1 250<span className="text-[11px] ml-1" style={{ color: C.muted }}>HTG</span></p>
                </div>
                <div className="mt-auto mb-6 h-11 rounded-full flex items-center justify-center gap-1.5 text-[11.5px] font-bold text-white whitespace-nowrap" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.navyDeep})` }}><Fingerprint size={15} />{t('bpConfirm')}</div>
              </div>
            )}
            <p className="mt-7 text-center text-[13px] font-extrabold" style={{ color: C.sky }}>02</p>
            <h3 className="mt-1 text-center text-[19px]" style={{ ...display, fontWeight: 800 }}>{t('bp2t')}</h3>
            <p className="mt-2 text-center text-[14.5px] leading-relaxed max-w-[300px] mx-auto" style={{ color: C.muted }}>{t('bp2d')}</p>
          </Reveal>
          {/* 3. resevwa */}
          <Reveal delay={240}>
            {miniPhone(
              <div className="absolute inset-0 px-3 pt-12" style={{ background: `linear-gradient(170deg, ${C.navyDeep}, #0E2E66)` }}>
                <p className="text-center text-white text-[40px] leading-none mt-3" style={{ ...display, fontWeight: 300 }}>9:41</p>
                <p className="text-center text-white/60 text-[10px] mt-1">{t('bpDate')}</p>
                <div className="mt-7 rounded-2xl p-3 flex gap-2.5" style={{ background: 'rgba(255,255,255,.92)' }}>
                  <img src="/brand/logo-symbol.png" alt="" className="w-8 h-8 rounded-lg object-contain bg-white" />
                  <div className="min-w-0"><p className="text-[10.5px] font-bold" style={{ color: C.ink }}>BLICPay · {t('bpNow')}</p><p className="text-[10.5px] leading-snug" style={{ color: C.ink }}>{t('bpNotif')}</p></div>
                </div>
                <div className="mt-2 rounded-2xl p-3 flex items-center gap-2.5" style={{ background: 'rgba(255,255,255,.14)' }}>
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,.25)' }}><Check size={15} color="#6EE7B7" strokeWidth={3} /></span>
                  <p className="text-[10.5px] text-white/85 leading-snug">{t('bpReceipt')}</p>
                </div>
              </div>
            , true)}
            <p className="mt-7 text-center text-[13px] font-extrabold" style={{ color: C.sky }}>03</p>
            <h3 className="mt-1 text-center text-[19px]" style={{ ...display, fontWeight: 800 }}>{t('bp3t')}</h3>
            <p className="mt-2 text-center text-[14.5px] leading-relaxed max-w-[300px] mx-auto" style={{ color: C.muted }}>{t('bp3d')}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );

  const bizFaq = (
    <section className="py-20 lg:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[0.8fr_1.2fr] gap-12 items-start">
        <Reveal className="hidden lg:block">
          <div className="relative rounded-[30px] overflow-hidden aspect-[736/1104]" style={{ background: '#E9E6E3' }}>
            <img src="/biz/bubble.jpg" alt="" className="w-full h-full object-cover" />
            <span className="absolute flex items-center justify-center text-[64px] leading-none" style={{ left: '48%', top: '23%', width: '43%', height: '20%', ...display, fontWeight: 800, color: C.navyDeep }}>?</span>
          </div>
        </Reveal>
        <div>
        <Reveal><Eyebrow k="faqTitle" /><H2 k="bqTitle" /></Reveal>
        <div className="mt-10 space-y-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="rounded-2xl border bg-white" style={{ borderColor: faq === 100 + n ? C.sky : C.border }}>
              <button onClick={() => setFaq(faq === 100 + n ? 0 : 100 + n)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold" style={{ color: C.ink }}>
                {t(`bq${n}`)}
                <ChevronDown size={18} className="shrink-0" style={{ transform: faq === 100 + n ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
              </button>
              {faq === 100 + n && <p className="px-5 pb-5 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`ba${n}`)}</p>}
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );

  const bizCta = (
    <section className="pb-24 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal>
          <div className="rounded-[32px] px-8 py-14 text-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #2A2F37, #14171C)', color: '#fff' }}>
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,200,90,.28), transparent 65%)' }} />
            <h2 className="relative text-[30px] sm:text-[40px] tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('bcTitle')}</h2>
            <p className="relative mt-3 text-white/70">{t('bcSub')}</p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <button onClick={() => onStart('register-pro')} className="lp2-btn h-12 px-7 rounded-full font-bold inline-flex items-center gap-2" style={{ background: PLAN_GRAD.pro, color: '#2A1A00' }}>{t('plOpenPro')}<ArrowRight size={18} /></button>
              <button onClick={() => onStart('register-business')} className="lp2-btn h-12 px-7 rounded-full font-semibold border text-white" style={{ borderColor: 'rgba(255,255,255,.28)' }}>{t('plOpenBusiness')}</button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );


  // ================= PAJ SEKIRITE / ÈD / KONSÈNAN NOU / KAT (nivo pwo) =================
  const DarkHero = ({ crumb, badge, BadgeIcon, titleA, titleB, sub, children, accent = C.cyan }) => (
    <section className="relative overflow-hidden" style={{ background: `radial-gradient(900px 520px at 90% -10%, rgba(34,211,238,.16), transparent 60%), radial-gradient(800px 500px at 0% 110%, rgba(34,211,238,.10), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 60%, #0E2E66 100%)`, color: '#fff' }}>
      <div className="absolute inset-0 lp2-grid opacity-50" style={{ filter: 'invert(1)', maskImage: 'linear-gradient(180deg, #000 20%, transparent 85%)' }} />
      <div className="relative max-w-6xl mx-auto px-5 pt-12 pb-20 lg:pt-16 lg:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
        <Reveal>
          <div className="flex items-center gap-2 text-[13px]" style={{ color: 'rgba(255,255,255,.65)' }}>
            <button onClick={() => nav('home')} className="hover:text-white">{t('navHome')}</button><ChevronRight size={14} /><span className="text-white font-semibold">{crumb}</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold" style={{ background: 'rgba(34,211,238,.12)', color: accent, border: '1px solid rgba(34,211,238,.3)' }}><BadgeIcon size={14} />{badge}</span>
          <h1 className="mt-5 text-[38px] sm:text-[54px] leading-[1.05] tracking-tight" style={{ ...display, fontWeight: 800 }}>{titleA} <span style={{ background: `linear-gradient(90deg, ${C.cyan}, #7DD3FC)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{titleB}</span></h1>
          <p className="mt-5 text-lg leading-relaxed max-w-xl" style={{ color: 'rgba(255,255,255,.74)' }}>{sub}</p>
        </Reveal>
        <Reveal delay={150}>{children}</Reveal>
      </div>
    </section>
  );

  const glass = { background: 'linear-gradient(160deg, rgba(255,255,255,.10), rgba(255,255,255,.04))', border: '1px solid rgba(255,255,255,.12)', boxShadow: '0 40px 80px -30px rgba(0,0,0,.7)', backdropFilter: 'blur(10px)' };

  // ---------- SEKIRITE ----------
  const secHero = (
    <DarkHero crumb={t('navSecurity')} badge={t('shBadge')} BadgeIcon={ShieldCheck} titleA={t('shTitleA')} titleB={t('shTitleB')} sub={t('phSecS')}>
      <div className="relative mx-auto lg:mr-0 max-w-[460px] pb-28 sm:pb-20">
      <div className="relative ml-auto w-[88%] rounded-[30px] overflow-hidden" style={{ boxShadow: '0 40px 80px -30px rgba(0,0,0,.75)', border: '1px solid rgba(255,255,255,.1)' }}>
        <img src="/securite/phone-shield.webp" alt="" className="block w-full h-auto" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 55%, rgba(6,18,43,.55))' }} />
      </div>
      <div className="lp2-bob absolute left-0 bottom-0 w-[300px] sm:w-[320px] rounded-[24px] p-5 text-white" style={{ ...glass, background: 'linear-gradient(160deg, rgba(16,38,77,.92), rgba(10,31,69,.88))' }}>
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><ShieldCheck size={22} color="#fff" /></span>
          <div><p className="text-[16px] font-bold" style={display}>{t('shCenter')}</p><p className="text-[12px] text-white/60">{t('shAllOn')}</p></div>
          <span className="ml-auto text-[20px] font-extrabold" style={{ ...display, color: '#6EE7B7' }}>4/4</span>
        </div>
        <div className="mt-4 space-y-2">
          {[[BadgeCheck, 'shC1'], [Lock, 'shC2'], [Fingerprint, 'shC3'], [Mail, 'shC4']].map(([Icon, k]) => (
            <div key={k} className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: 'rgba(255,255,255,.06)' }}>
              <Icon size={17} color={C.cyan} />
              <span className="flex-1 text-[13.5px] font-semibold">{t(k)}</span>
              <span className="w-9 h-5 rounded-full relative" style={{ background: '#10B981' }}><span className="absolute right-0.5 top-0.5 w-4 h-4 rounded-full bg-white" /></span>
            </div>
          ))}
        </div>
      </div>
      </div>
    </DarkHero>
  );

  const secLayers = (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="slEyebrow" /><H2 k="slTitle" /><p className="mt-5 text-lg leading-relaxed" style={{ color: C.muted }}>{t('slSub')}</p></Reveal>
        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[[BadgeCheck, 'sl1'], [KeyRound, 'sl2'], [Lock, 'sl3'], [Eye, 'sl4']].map(([Icon, k], n) => (
            <Reveal key={k} delay={n * 80}>
              <div className="lp2-card relative h-full rounded-[24px] p-7 border bg-white" style={{ borderColor: C.border }}>
                <span className="absolute top-6 right-6 text-[40px] leading-none font-extrabold" style={{ ...display, color: '#EEF2F7' }}>0{n + 1}</span>
                <span className="relative w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Icon size={22} color="#fff" /></span>
                <p className="relative mt-5 text-[12px] font-bold uppercase tracking-wider" style={{ color: C.sky }}>{t(`${k}w`)}</p>
                <h3 className="relative mt-1 text-[19px]" style={{ ...display, fontWeight: 800 }}>{t(`${k}t`)}</h3>
                <p className="relative mt-2 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );

  const secTips = (
    <section className="py-20 lg:py-28" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
        <Reveal>
          <Eyebrow k="stEyebrow" /><H2 k="stTitle" />
          <div className="mt-8 rounded-[24px] p-6 flex gap-4" style={{ background: '#FFF7ED', border: '1px solid #FED7AA' }}>
            <AlertTriangle size={24} color="#EA580C" className="shrink-0 mt-0.5" />
            <div><p className="text-[16px] font-extrabold" style={{ ...display, color: '#9A3412' }}>{t('stAlertT')}</p><p className="mt-1 text-[14.5px] leading-relaxed" style={{ color: '#9A3412' }}>{t('stAlertD')}</p></div>
          </div>
        </Reveal>
        <Reveal delay={120}>
          <ul className="space-y-3">
            {['st1', 'st2', 'st3', 'st4', 'st5'].map((k) => (
              <li key={k} className="flex gap-4 rounded-2xl bg-white border p-5" style={{ borderColor: C.border }}>
                <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(16,185,129,.12)' }}><Check size={16} color="#0E9F6E" strokeWidth={3} /></span>
                <div><p className="text-[15.5px] font-bold" style={{ ...display, color: C.ink }}>{t(`${k}t`)}</p><p className="mt-0.5 text-[14px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p></div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );

  const reportSec = (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal>
          <div className="rounded-[32px] p-8 sm:p-12 grid lg:grid-cols-[1.3fr_1fr] gap-8 items-center" style={{ background: `linear-gradient(135deg, ${C.night}, ${C.navyDeep})`, color: '#fff' }}>
            <div><h2 className="text-[28px] sm:text-[36px] tracking-tight leading-tight" style={{ ...display, fontWeight: 800 }}>{t('srTitle')}</h2><p className="mt-3 text-white/70 text-[15.5px] leading-relaxed">{t('srSub')}</p></div>
            <div className="grid gap-3">
              <a href="https://wa.me/13073460474" target="_blank" rel="noopener noreferrer" className="lp2-btn flex items-center gap-3 rounded-2xl p-4" style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)' }}>
                <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: '#25D366' }}><MessageCircle size={20} color="#fff" /></span>
                <span><span className="block text-[15px] font-bold">{t('whatsapp')}</span><span className="block text-xs text-white/60">+1 307 346 0474</span></span>
              </a>
              <a href="tel:+13073460474" className="lp2-btn flex items-center gap-3 rounded-2xl p-4" style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)' }}>
                <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Phone size={19} color="#fff" /></span>
                <span><span className="block text-[15px] font-bold">{t('call')}</span><span className="block text-xs text-white/60">+1 307 346 0474</span></span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );

  // ---------- ÈD ----------
  const helpHero = (
    <DarkHero crumb={t('navHelp')} badge={t('hhBadge')} BadgeIcon={MessageCircle} titleA={t('hhTitleA')} titleB={t('hhTitleB')} sub={t('phHelpS')}>
      <div className="relative mx-auto lg:mr-0 max-w-[400px] pt-24 sm:pt-28">
      <img src="/aide/bulles.webp" alt="" className="lp2-bob absolute z-10 -right-3 sm:-right-16 top-0 w-[140px] sm:w-[185px] h-auto pointer-events-none" style={{ filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.45))' }} />
      <div className="relative rounded-[28px] overflow-hidden" style={{ ...glass, background: '#0B141A' }}>
        <div className="flex items-center gap-3 px-5 py-4" style={{ background: '#1F2C33' }}>
          <img src="/brand/logo-symbol.png" alt="" className="w-10 h-10 rounded-full bg-white object-contain p-1" />
          <div><p className="text-[14.5px] font-bold text-white">BLICPay Support</p><p className="text-[11.5px]" style={{ color: '#8FA3AD' }}>WhatsApp · +1 307 346 0474</p></div>
        </div>
        <div className="p-4 space-y-2.5 text-[13.5px]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.04) 1px, transparent 1px)', backgroundSize: '14px 14px' }}>
          <div className="max-w-[80%] rounded-2xl rounded-tl-md px-3.5 py-2.5 text-white" style={{ background: '#1F2C33' }}>{t('hhM1')}<span className="block text-right text-[10px] mt-1" style={{ color: '#8FA3AD' }}>10:02</span></div>
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md px-3.5 py-2.5 text-white" style={{ background: '#005C4B' }}>{t('hhM2')}<span className="block text-right text-[10px] mt-1" style={{ color: '#9FD8CB' }}>10:03 ✓✓</span></div>
          <div className="max-w-[80%] rounded-2xl rounded-tl-md px-3.5 py-2.5 text-white" style={{ background: '#1F2C33' }}>{t('hhM3')} 🙏<span className="block text-right text-[10px] mt-1" style={{ color: '#8FA3AD' }}>10:05</span></div>
        </div>
      </div>
      </div>
    </DarkHero>
  );

  const helpTopics = (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="htEyebrow" /><H2 k="htTitle" /></Reveal>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[[Wallet, 'ht1', 'plans'], [CreditCard, 'ht2', 'card'], [Store, 'ht3', 'business'], [ShieldCheck, 'ht4', 'security']].map(([Icon, k, pg], n) => (
            <Reveal key={k} delay={n * 60}>
              <button onClick={() => nav(pg)} className="lp2-card group text-left w-full h-full rounded-[22px] p-6 border bg-white" style={{ borderColor: C.border }}>
                <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: n === 2 ? PLAN_GRAD.pro : `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Icon size={22} color="#fff" /></span>
                <p className="mt-5 text-[17px]" style={{ ...display, fontWeight: 800, color: C.ink }}>{t(`${k}t`)}</p>
                <p className="mt-1 text-[14px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-bold" style={{ color: C.sky }}>{t('htSee')}<ArrowRight size={15} /></span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );

  // ---------- KONSÈNAN NOU ----------
  const aboutHero = (
    <DarkHero crumb={t('about')} badge={t('ahBadge')} BadgeIcon={Heart} titleA={t('ahTitleA')} titleB={t('ahTitleB')} sub={t('ahSub')}>
      <div className="relative mx-auto lg:mr-0 max-w-[400px] rounded-[28px] p-7 text-white" style={glass}>
        <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center"><img src="/brand/logo-symbol.png" alt="" className="w-11 h-11 object-contain" /></div>
        <p className="mt-5 text-[22px]" style={{ ...display, fontWeight: 800 }}>BLICPay</p>
        <p className="text-[13px] text-white/60">Global · Secure · Digital</p>
        <div className="mt-6 space-y-3">
          {[['🇭🇹', 'ahId1t', 'ahId1d'], ['🌐', 'ahId2t', 'ahId2d']].map(([f, a, b]) => (
            <div key={a} className="flex items-center gap-3 rounded-2xl px-4 py-3.5" style={{ background: 'rgba(255,255,255,.06)' }}>
              <span className="text-[22px]">{f}</span>
              <div><p className="text-[14px] font-bold">{t(a)}</p><p className="text-[12px] text-white/60">{t(b)}</p></div>
            </div>
          ))}
        </div>
      </div>
    </DarkHero>
  );

  const aboutStory = (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-12 items-start">
        <Reveal><Eyebrow k="asEyebrow" /><H2 k="asTitle" /></Reveal>
        <Reveal delay={120}>
          <p className="text-[17px] leading-relaxed" style={{ color: C.ink }}>{t('asP1')}</p>
          <p className="mt-4 text-[17px] leading-relaxed" style={{ color: C.muted }}>{t('asP2')}</p>
        </Reveal>
      </div>
    </section>
  );

  const aboutValues = (
    <section className="py-20 lg:py-28" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="avEyebrow" /><H2 k="avTitle" /></Reveal>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[[Zap, 'av1'], [ShieldCheck, 'av2'], [Heart, 'av3'], [Target, 'av4']].map(([Icon, k], n) => (
            <Reveal key={k} delay={n * 60}>
              <div className="lp2-card h-full rounded-[24px] bg-white p-7 border" style={{ borderColor: C.border }}>
                <span className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Icon size={22} color="#fff" /></span>
                <h3 className="mt-5 text-[19px]" style={{ ...display, fontWeight: 800 }}>{t(`${k}t`)}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );

  const aboutRoadmap = (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="max-w-2xl"><Eyebrow k="arEyebrow" /><H2 k="arTitle" /></Reveal>
        <div className="mt-12 grid md:grid-cols-2 gap-5">
          {[['now', 'arNow', ['ar1', 'ar2', 'ar3', 'ar4'], Check], ['soon', 'arSoon', ['ar5', 'ar6'], Rocket]].map(([k, title, items, Icon]) => (
            <Reveal key={k}>
              <div className="h-full rounded-[26px] p-7" style={k === 'now' ? { background: C.bg, border: `1px solid ${C.border}` } : { background: `linear-gradient(160deg, ${C.night}, ${C.navyDeep})`, color: '#fff' }}>
                <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-bold" style={k === 'now' ? { background: 'rgba(16,185,129,.12)', color: '#0E9F6E' } : { background: 'rgba(34,211,238,.14)', color: C.cyan }}><span className="w-2 h-2 rounded-full" style={{ background: k === 'now' ? '#10B981' : C.cyan }} />{t(title)}</span>
                <ul className="mt-6 space-y-3.5">
                  {items.map((i) => <li key={i} className="flex items-start gap-3 text-[15px]"><Icon size={18} className="mt-0.5 shrink-0" color={k === 'now' ? '#0E9F6E' : C.cyan} />{t(i)}</li>)}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal><p className="mt-8 text-[13px] leading-relaxed max-w-3xl" style={{ color: C.muted }}>{t('disclaimer')}</p></Reveal>
      </div>
    </section>
  );

  // ---------- KAT ----------
  const cardHow = (
    <section className="py-20 lg:py-28" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="chEyebrow" /><H2 k="chTitle" /></Reveal>
        <div className="mt-14 grid md:grid-cols-3 gap-5">
          {[[CreditCard, 'ch1'], [Wallet, 'ch2'], [Globe, 'ch3']].map(([Icon, k], n) => (
            <Reveal key={k} delay={n * 80}>
              <div className="lp2-card relative h-full rounded-[24px] bg-white p-7 border" style={{ borderColor: C.border }}>
                <span className="absolute top-6 right-6 text-[40px] leading-none font-extrabold" style={{ ...display, color: '#EEF2F7' }}>0{n + 1}</span>
                <span className="relative w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Icon size={22} color="#fff" /></span>
                <h3 className="relative mt-5 text-[19px]" style={{ ...display, fontWeight: 800 }}>{t(`${k}t`)}</h3>
                <p className="relative mt-2 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );

  const QaSec = ({ base, n, eyebrow, title, img }) => (
    <section className="py-20 lg:py-24 bg-white">
      <div className={`max-w-${img ? '6xl' : '3xl'} mx-auto px-5 ${img ? 'grid lg:grid-cols-[0.8fr_1.2fr] gap-12 items-start' : ''}`}>
        {img}
        <div>
          <Reveal className={img ? '' : 'text-center'}><Eyebrow k={eyebrow} /><H2 k={title} /></Reveal>
          <div className="mt-10 space-y-3">
            {Array.from({ length: n }, (_, i) => i + 1).map((i) => {
              const id = base + i;
              return (
                <div key={i} className="rounded-2xl border bg-white" style={{ borderColor: faq === id ? C.sky : C.border }}>
                  <button onClick={() => setFaq(faq === id ? 0 : id)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold" style={{ color: C.ink }}>
                    {t(`${eyebrow === 'faqTitle' && base === 0 ? 'q' : `q${base}_`}${i}`)}
                    <ChevronDown size={18} className="shrink-0" style={{ transform: faq === id ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
                  </button>
                  {faq === id && <p className="px-5 pb-5 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${eyebrow === 'faqTitle' && base === 0 ? 'a' : `a${base}_`}${i}`)}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
  const bubbleImg = (
    <Reveal className="hidden lg:block">
      <div className="relative rounded-[30px] overflow-hidden aspect-[736/1104]" style={{ background: '#E9E6E3' }}>
        <img src="/biz/bubble.jpg" alt="" className="w-full h-full object-cover" />
        <span className="absolute flex items-center justify-center text-[64px] leading-none" style={{ left: '48%', top: '23%', width: '43%', height: '20%', ...display, fontWeight: 800, color: C.navyDeep }}>?</span>
      </div>
    </Reveal>
  );


  // ---------- Rechaj + kat kado (akèy) ----------
  const Logo = ({ k, round, h = 30 }) => (
    <span className="inline-flex items-center justify-center bg-white overflow-hidden" style={{ height: h + 14, minWidth: h + 14, padding: round ? 0 : '6px 10px', borderRadius: round ? 999 : 12, border: round ? 0 : `1px solid ${C.border}` }}>
      <img src={`/brands/${k}.png`} alt={k} style={{ height: round ? h + 14 : h, width: 'auto' }} />
    </span>
  );
  const topupBlock = (onHome) => (
    <section id="recharges" className="py-20 lg:py-28 scroll-mt-20" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[1.1fr_1fr] gap-14 items-center">
        <Reveal>
          <Eyebrow k="tuEyebrow" />
          <h2 className="mt-4 text-3xl sm:text-[42px] leading-[1.1] tracking-tight" style={{ ...display, fontWeight: 800, color: C.ink }}>{t('tuTitle')}</h2>
          <p className="mt-4 text-lg leading-relaxed" style={{ color: C.muted }}>{t('tuSub')}</p>
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            <div className="lp2-card rounded-[22px] bg-white p-5 border" style={{ borderColor: C.border }}>
              <div className="flex items-center gap-2"><Logo k="digicel" h={28} /><Logo k="natcom" round h={28} /></div>
              <p className="mt-4 text-[17px]" style={{ ...display, fontWeight: 800, color: C.ink }}>{t('tuAirT')}</p>
              <p className="mt-1 text-[14px] leading-relaxed" style={{ color: C.muted }}>{t('tuAirD')}</p>
            </div>
            <div className="lp2-card rounded-[22px] bg-white p-5 border" style={{ borderColor: C.border }}>
              <div className="flex items-center gap-2 flex-wrap"><Logo k="amazon" h={18} /><Logo k="ebay" h={18} /><Logo k="netflix" h={16} /></div>
              <p className="mt-4 text-[17px]" style={{ ...display, fontWeight: 800, color: C.ink }}>{t('tuGiftT')}</p>
              <p className="mt-1 text-[14px] leading-relaxed" style={{ color: C.muted }}>{t('tuGiftD')}</p>
            </div>
          </div>
          <ul className="mt-7 space-y-2.5">
            {[[Lock, 'tuB1'], [Eye, 'tuB2'], [RefreshCw, 'tuB3']].map(([Icon, k]) => (
              <li key={k} className="flex items-center gap-3 text-[15px]" style={{ color: C.ink }}><span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#EAF6FA' }}><Icon size={16} color={C.sky} /></span>{t(k)}</li>
            ))}
          </ul>
          {onHome ? <SeeMore to="topup" label={t('tzTopupBtn')} /> : <button onClick={() => onStart('register')} className="lp2-btn mt-8 h-12 px-7 rounded-full font-bold text-white inline-flex items-center gap-2" style={{ background: `linear-gradient(135deg, ${C.navy}, ${C.navyDeep})`, boxShadow: '0 14px 30px -14px rgba(10,31,69,.6)' }}>{t('tuCta')}<ArrowRight size={18} /></button>}
        </Reveal>
        <Reveal delay={150} className="relative flex justify-center">
          <div className="relative">
            <IPhoneFrame w={290} screenBg="#F2F4F8">
              <div className="absolute inset-0 pt-[60px] px-4 flex flex-col items-center text-center">
                <span className="mt-8 w-[86px] h-[86px] rounded-[24px] bg-white flex items-center justify-center" style={{ boxShadow: '0 12px 30px -14px rgba(11,27,51,.35)' }}><img src="/brands/digicel.png" alt="" className="h-[52px] w-auto" /></span>
                <p className="mt-6 text-[22px] leading-tight" style={{ ...display, fontWeight: 800, color: C.ink }}>{t('tuPhDone')}</p>
                <p className="mt-2 text-[13px]" style={{ color: C.muted }}>500 HTG · +509 3712 3456</p>
                <div className="mt-6 w-full rounded-2xl bg-white p-4 text-left space-y-2 text-[12.5px]" style={{ border: `1px solid ${C.border}` }}>
                  <div className="flex justify-between"><span style={{ color: C.muted }}>{t('tuPhRec')}</span><b>500 HTG</b></div>
                  <div className="flex justify-between"><span style={{ color: C.muted }}>{t('tuPhFee')}</span><b>30 HTG</b></div>
                  <div className="h-px" style={{ background: C.border }} />
                  <div className="flex justify-between text-[14px]"><span style={{ color: C.muted }}>Total</span><b style={display}>530 HTG</b></div>
                </div>
                <div className="mt-auto mb-7 w-full h-11 rounded-2xl flex items-center justify-center text-white text-[13.5px] font-bold" style={{ background: `linear-gradient(135deg, ${C.navyDeep}, ${C.navy})` }}>{t('tuPhOk')}</div>
              </div>
            </IPhoneFrame>
            {/* kat kado k ap flote */}
            <div className="lp2-bob absolute z-30 -left-16 sm:-left-36 -top-[4%] w-[240px] rounded-[20px] bg-white p-3.5 hidden sm:block" style={{ boxShadow: '0 30px 60px -26px rgba(11,27,51,.45)', border: `1px solid ${C.border}` }}>
              <div className="flex items-center gap-2.5"><Logo k="amazon" h={14} /><div><p className="text-[12.5px] font-bold" style={{ color: C.ink }}>Amazon US · $25</p><p className="text-[10.5px]" style={{ color: '#0E9F6E' }}>{t('tuGiftReady')}</p></div></div>
              <div className="mt-3 rounded-xl px-3 py-2 flex items-center justify-between" style={{ background: '#F1F5F9' }}><span className="text-[12.5px] font-extrabold tracking-[0.14em]" style={{ ...display, color: C.ink }}>X7KQ-••••-29TB</span><Copy size={13} color={C.navy} /></div>
            </div>
            <div className="lp2-bob absolute z-30 -right-6 sm:-right-16 bottom-[16%] rounded-2xl bg-white px-3.5 py-2.5 flex items-center gap-2.5 hidden sm:flex" style={{ boxShadow: '0 24px 50px -24px rgba(11,27,51,.45)', border: `1px solid ${C.border}`, animationDelay: '1s' }}>
              <Logo k="netflix" h={12} /><span className="text-[12px] font-bold" style={{ color: C.ink }}>{t('tuNetflix')}</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );


  // ---------- PAJ RECHAJ & KAT KADO ----------
  const topupHero = (
    <DarkHero crumb={t('navTopup')} badge={t('tuEyebrow')} BadgeIcon={Smartphone} titleA={t('thTitleA')} titleB={t('thTitleB')} sub={t('thSub')}>
      <div className="relative mx-auto lg:mr-0 max-w-[440px]">
        <div className="relative rounded-[30px] overflow-hidden" style={{ background: '#B9C0C6', boxShadow: '0 40px 80px -30px rgba(0,0,0,.7)' }}>
          <img src="/topup/hero.jpg" alt="" className="block w-full h-auto" />
          {/* ekran BLICPay sou telefòn li an */}
          <div className="absolute overflow-hidden flex flex-col items-center justify-center text-center" style={{ left: '13.9%', top: '30.6%', width: '15.6%', height: '22.8%', borderRadius: '9%/5%', transform: 'rotate(-2.4deg)', background: 'linear-gradient(170deg, #0A1F45, #143A73 60%, #0891B2)' }}>
            <span className="rounded-full flex items-center justify-center" style={{ width: '42%', aspectRatio: '1', background: 'rgba(16,185,129,.95)' }}><Check size={18} color="#fff" strokeWidth={3.5} /></span>
            <span className="mt-[8%] font-extrabold text-white leading-none" style={{ ...display, fontSize: 'clamp(9px, 1.05vw, 13px)' }}>+500 HTG</span>
            <span className="mt-[5%] text-white/70 leading-none" style={{ fontSize: 'clamp(6px, .6vw, 8px)' }}>Digicel</span>
          </div>
        </div>
        {/* notifikasyon an */}
        <div className="lp2-bob absolute z-10 -left-4 sm:-left-14 bottom-8 w-[250px] rounded-[20px] bg-white p-3.5 flex items-center gap-3" style={{ boxShadow: '0 30px 60px -24px rgba(0,0,0,.55)' }}>
          <span className="w-11 h-11 rounded-xl bg-white flex items-center justify-center shrink-0" style={{ border: `1px solid ${C.border}` }}><img src="/brands/digicel.png" alt="" className="h-7 w-auto" /></span>
          <div className="min-w-0"><p className="text-[13px] font-bold" style={{ color: C.ink }}>{t('tuPhDone')}</p><p className="text-[12px]" style={{ color: C.muted }}>500 HTG · +509 3712 3456</p></div>
        </div>
        <div className="lp2-bob absolute z-10 -right-3 sm:-right-8 top-8 rounded-2xl bg-white px-3 py-2.5 flex items-center gap-2" style={{ boxShadow: '0 24px 50px -24px rgba(0,0,0,.5)', animationDelay: '1.2s' }}>
          <img src="/brands/natcom.png" alt="" className="h-7 w-7 rounded-full" /><img src="/brands/digicel.png" alt="" className="h-6 w-auto" />
        </div>
      </div>
    </DarkHero>
  );

  const topupAir = (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-14 items-center">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative rounded-[30px] overflow-hidden" style={{ background: 'linear-gradient(180deg, #EAF6FA, #F5F8FC)' }}>
            <img src="/topup/friends.jpg" alt="" loading="lazy" className="block w-full h-auto mix-blend-multiply" />
          </div>
          <div className="lp2-bob absolute z-10 -top-5 right-4 sm:right-8 rounded-2xl bg-white px-3.5 py-3 flex items-center gap-3" style={{ boxShadow: '0 24px 50px -22px rgba(11,27,51,.45)', border: `1px solid ${C.border}` }}>
            <img src="/brands/natcom.png" alt="" className="h-9 w-9 rounded-full" />
            <div><p className="text-[12.5px] font-bold" style={{ color: C.ink }}>{t('taNotifT')}</p><p className="text-[11.5px]" style={{ color: '#0E9F6E' }}>+250 HTG · Natcom</p></div>
          </div>
        </Reveal>
        <Reveal delay={120} className="order-1 lg:order-2">
          <Eyebrow k="tuAirT" /><H2 k="taTitle" />
          <p className="mt-4 text-lg leading-relaxed" style={{ color: C.muted }}>{t('taSub')}</p>
          <div className="mt-6 flex items-center gap-3">
            <span className="h-12 px-4 rounded-2xl bg-white flex items-center gap-2.5" style={{ border: `1px solid ${C.border}` }}><img src="/brands/digicel.png" alt="" className="h-7 w-auto" /><b style={{ color: C.ink }}>Digicel</b></span>
            <span className="h-12 px-4 rounded-2xl bg-white flex items-center gap-2.5" style={{ border: `1px solid ${C.border}` }}><img src="/brands/natcom.png" alt="" className="h-7 w-7 rounded-full" /><b style={{ color: C.ink }}>Natcom</b></span>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {['100', '250', '500', '1 000', '2 500'].map((v, n) => <span key={v} className="px-4 py-2 rounded-full text-sm font-bold" style={n === 2 ? { background: C.navy, color: '#fff' } : { background: '#EEF3FA', color: C.navy }}>{v} HTG</span>)}
          </div>
          <ul className="mt-7 space-y-2.5">
            {[[Zap, 'taB1'], [Users, 'taB2'], [Eye, 'tuB2']].map(([Icon, k]) => (
              <li key={k} className="flex items-center gap-3 text-[15px]" style={{ color: C.ink }}><span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#EAF6FA' }}><Icon size={16} color={C.sky} /></span>{t(k)}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );

  const topupGift = (
    <section className="py-20 lg:py-28" style={{ background: C.bg }}>
      <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-2 gap-14 items-center">
        <Reveal>
          <Eyebrow k="tuGiftT" /><H2 k="tgTitle" />
          <p className="mt-4 text-lg leading-relaxed" style={{ color: C.muted }}>{t('tgSub')}</p>
          <div className="mt-6 flex items-center gap-3 flex-wrap">
            {['amazon', 'ebay', 'netflix'].map((k) => <span key={k} className="h-12 px-4 rounded-2xl bg-white flex items-center" style={{ border: `1px solid ${C.border}` }}><img src={`/brands/${k}.png`} alt={k} className="h-6 w-auto" /></span>)}
          </div>
          <ul className="mt-7 space-y-2.5">
            {[[Zap, 'tgB1'], [Copy, 'tgB2'], [Globe, 'tgB3']].map(([Icon, k]) => (
              <li key={k} className="flex items-center gap-3 text-[15px]" style={{ color: C.ink }}><span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: '#EAF6FA' }}><Icon size={16} color={C.sky} /></span>{t(k)}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={120} className="relative">
          <img src="/topup/laptop.jpg" alt="" loading="lazy" className="block w-full max-w-[560px] mx-auto h-auto mix-blend-multiply" />
          <div className="lp2-bob absolute z-10 left-0 sm:left-4 bottom-[12%] w-[240px] rounded-[20px] bg-white p-3.5" style={{ boxShadow: '0 30px 60px -26px rgba(11,27,51,.45)', border: `1px solid ${C.border}` }}>
            <div className="flex items-center gap-2.5"><span className="h-8 px-2 rounded-lg flex items-center" style={{ border: `1px solid ${C.border}` }}><img src="/brands/amazon.png" alt="" className="h-4 w-auto" /></span><div><p className="text-[12.5px] font-bold" style={{ color: C.ink }}>Amazon US · $25</p><p className="text-[10.5px]" style={{ color: '#0E9F6E' }}>{t('tuGiftReady')}</p></div></div>
            <div className="mt-3 rounded-xl px-3 py-2 flex items-center justify-between" style={{ background: '#F1F5F9' }}><span className="text-[12.5px] font-extrabold tracking-[0.14em]" style={{ ...display, color: C.ink }}>X7KQ-••••-29TB</span><Copy size={13} color={C.navy} /></div>
          </div>
          <div className="lp2-bob absolute z-10 right-0 sm:right-6 top-[10%] rounded-2xl bg-white px-3.5 py-2.5 flex items-center gap-2.5" style={{ boxShadow: '0 24px 50px -24px rgba(11,27,51,.45)', border: `1px solid ${C.border}`, animationDelay: '1s' }}>
            <img src="/brands/netflix.png" alt="" className="h-4 w-auto" /><span className="text-[12px] font-bold" style={{ color: C.ink }}>{t('tuNetflix')}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );

  const topupSteps = (
    <section className="py-20 lg:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="text-center max-w-2xl mx-auto"><Eyebrow k="chEyebrow" /><H2 k="tsTitle" /></Reveal>
        <div className="mt-14 grid md:grid-cols-3 gap-5">
          {[[LayoutGrid, 'ts1'], [Smartphone, 'ts2'], [Lock, 'ts3']].map(([Icon, k], n) => (
            <Reveal key={k} delay={n * 80}>
              <div className="lp2-card relative h-full rounded-[24px] p-7 border bg-white" style={{ borderColor: C.border }}>
                <span className="absolute top-6 right-6 text-[40px] leading-none font-extrabold" style={{ ...display, color: '#EEF2F7' }}>0{n + 1}</span>
                <span className="relative w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${C.cyan}, ${C.navy})` }}><Icon size={22} color="#fff" /></span>
                <h3 className="relative mt-5 text-[19px]" style={{ ...display, fontWeight: 800 }}>{t(`${k}t`)}</h3>
                <p className="relative mt-2 text-[14.5px] leading-relaxed" style={{ color: C.muted }}>{t(`${k}d`)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );


  // ---------- PAJ KONT (antèt pwo) ----------
  const plansHero = (
    <section className="relative overflow-hidden" style={{ background: `radial-gradient(900px 520px at 85% -10%, rgba(34,211,238,.18), transparent 60%), radial-gradient(700px 500px at 0% 110%, rgba(255,200,90,.10), transparent 60%), linear-gradient(165deg, ${C.night} 0%, ${C.navyDeep} 60%, #0E2E66 100%)`, color: '#fff' }}>
      <div className="absolute inset-0 lp2-grid opacity-50" style={{ filter: 'invert(1)', maskImage: 'linear-gradient(180deg, #000 20%, transparent 85%)' }} />
      <div className="relative max-w-6xl mx-auto px-5 pt-12 pb-20 lg:pt-16 lg:pb-24 grid lg:grid-cols-[1fr_1.05fr] gap-12 items-center">
        <Reveal>
          <div className="flex items-center gap-2 text-[13px]" style={{ color: 'rgba(255,255,255,.65)' }}>
            <button onClick={() => nav('home')} className="hover:text-white">{t('navHome')}</button><ChevronRight size={14} /><span className="text-white font-semibold">{t('navPlans')}</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold" style={{ background: 'rgba(34,211,238,.12)', color: C.cyan, border: '1px solid rgba(34,211,238,.3)' }}><Wallet size={14} />{t('phBadge')}</span>
          <h1 className="mt-5 text-[38px] sm:text-[54px] leading-[1.05] tracking-tight" style={{ ...display, fontWeight: 800 }}>{t('phTitleA')} <span style={{ background: `linear-gradient(90deg, ${C.cyan}, #7DD3FC)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t('phTitleB')}</span></h1>
          <p className="mt-5 text-lg leading-relaxed max-w-xl" style={{ color: 'rgba(255,255,255,.74)' }}>{t('phPlansS')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => onStart('register')} className="lp2-btn h-12 px-6 rounded-full font-bold inline-flex items-center gap-2" style={{ background: C.cyan, color: C.navyDeep, boxShadow: '0 14px 34px -12px rgba(34,211,238,.7)' }}>{t('phCtaFree')}<ArrowRight size={18} /></button>
            <button onClick={() => document.getElementById('plans-list')?.scrollIntoView({ behavior: 'smooth' })} className="lp2-btn h-12 px-6 rounded-full font-semibold border text-white" style={{ borderColor: 'rgba(255,255,255,.28)', background: 'rgba(255,255,255,.06)' }}>{t('phCtaCompare')}</button>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm" style={{ color: 'rgba(255,255,255,.72)' }}>
            {['phT1', 'phT2', 'phT3'].map((k) => <span key={k} className="flex items-center gap-2"><Check size={16} color={C.cyan} strokeWidth={3} />{t(k)}</span>)}
          </div>
        </Reveal>
        <Reveal delay={150}>
          {/* foto + kont yo k ap flote */}
          <div className="relative mx-auto max-w-[500px] h-[360px] sm:h-[500px]">
            <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] rounded-full" style={{ background: `radial-gradient(circle at 50% 40%, rgba(34,211,238,.55), rgba(20,58,115,.35) 55%, transparent 72%)` }} />
            <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[270px] h-[270px] sm:w-[380px] sm:h-[380px] rounded-full border" style={{ borderColor: 'rgba(255,255,255,.14)' }} />
            <img src="/comptes/personal.webp" alt="" className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[350px] sm:h-[490px] w-auto" style={{ maskImage: 'linear-gradient(180deg, #000 82%, transparent 100%)', WebkitMaskImage: 'linear-gradient(180deg, #000 82%, transparent 100%)' }} />
            {/* Pro */}
            <div className="lp2-bob absolute z-10 left-0 top-[18%] w-[190px] sm:w-[210px] rounded-[20px] p-3.5 hidden sm:block" style={{ background: 'linear-gradient(165deg, #FFFFFF, #FFF6E6)', color: C.ink, boxShadow: '0 30px 60px -24px rgba(0,0,0,.6)' }}>
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: PLAN_GRAD.pro, boxShadow: PLAN_SHADOW.pro }}><Store size={17} color="#fff" /></span>
                <div><p className="text-[13.5px] font-extrabold" style={display}>{t('plPro')}</p><p className="text-[11px]" style={{ color: '#B45309' }}>★ {t('phHot')}</p></div>
              </div>
              <p className="mt-2.5 text-[12px] flex items-center gap-1.5"><Check size={13} color="#E8901C" strokeWidth={3} />{t('phF3')}</p>
            </div>
            {/* notifikasyon */}
            <div className="lp2-bob absolute z-10 right-0 top-[8%] rounded-2xl bg-white px-3.5 py-2.5 flex items-center gap-2.5" style={{ boxShadow: '0 24px 50px -22px rgba(0,0,0,.55)', animationDelay: '1s' }}>
              <span className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,.14)' }}><ArrowDownLeft size={17} color="#0E9F6E" /></span>
              <div><p className="text-[12.5px] font-bold" style={{ color: C.ink }}>{t('phRecv')}</p><p className="text-[12px] font-extrabold" style={{ color: '#0E9F6E' }}>+2 500 HTG</p></div>
            </div>
            {/* Pèsonèl + Antrepriz */}
            <div className="lp2-bob absolute z-10 right-0 sm:-right-2 bottom-[16%] rounded-2xl px-3 py-2.5 flex items-center gap-2.5 hidden sm:flex" style={{ background: 'rgba(16,38,77,.85)', border: '1px solid rgba(255,255,255,.16)', backdropFilter: 'blur(10px)', boxShadow: '0 24px 50px -22px rgba(0,0,0,.6)', animationDelay: '.5s' }}>
              {['personal', 'pro', 'business'].map((k) => <span key={k} className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: PLAN_GRAD[k] }}>{React.createElement(PLAN_ICON[k], { size: 15, color: '#fff' })}</span>)}
              <span className="text-[12px] font-bold text-white pr-1">{t('ph3acc')}</span>
            </div>
            <div className="lp2-bob absolute z-10 left-2 sm:left-6 bottom-[10%] rounded-2xl bg-white px-3.5 py-2.5 hidden sm:flex items-center gap-2.5" style={{ boxShadow: '0 24px 50px -22px rgba(0,0,0,.55)', animationDelay: '1.6s' }}>
              <span className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: PLAN_GRAD.personal }}><UserRound size={16} color="#fff" /></span>
              <div><p className="text-[12.5px] font-bold" style={{ color: C.ink }}>{t('plPersonal')}</p><p className="text-[11.5px]" style={{ color: C.muted }}>0 $ · {t('phFree')}</p></div>
            </div>
          </div>
          {/* telefòn: lis senp */}
          <div className="sm:hidden space-y-3 mt-6">
            {[['pro', 'plPro', '100 $', 'phOnce', true], ['personal', 'plPersonal', '0 $', 'phFree'], ['business', 'plBusiness', '500 $', 'phOnce']].map(([k, name, price, sub, hot]) => (
              <div key={k} className="rounded-[20px] p-4 flex items-center gap-3.5" style={hot ? { background: 'linear-gradient(165deg, #FFFFFF, #FFF6E6)', color: C.ink } : { background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)', color: '#fff' }}>
                <span className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: PLAN_GRAD[k], boxShadow: PLAN_SHADOW[k] }}>{React.createElement(PLAN_ICON[k], { size: 20, color: '#fff' })}</span>
                <div className="flex-1"><p className="text-[16px]" style={{ ...display, fontWeight: 800 }}>{t(name)}</p><p className="text-[12px]" style={{ opacity: .65 }}>{t(sub)}</p></div>
                <p className="text-[22px]" style={{ ...display, fontWeight: 800 }}>{price}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );

  const proImg = (
    <Reveal className="hidden lg:block">
      <div className="relative rounded-[30px] overflow-hidden aspect-[4/5]" style={{ background: 'linear-gradient(165deg, #FFF6E2 0%, #FFE3A8 100%)' }}>
        <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: 'radial-gradient(circle at 50% 100%, rgba(232,144,28,.25), transparent 70%)' }} />
        <img src="/comptes/pro.webp" alt="" loading="lazy" className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[94%] w-auto" />
        <div className="lp2-bob absolute left-4 top-5 rounded-2xl bg-white px-3.5 py-2.5 flex items-center gap-2.5" style={{ boxShadow: '0 20px 40px -20px rgba(11,27,51,.45)' }}>
          <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: PLAN_GRAD.business }}><BadgeCheck size={15} color="#fff" /></span>
          <span className="text-[12.5px] font-bold" style={{ color: C.ink }}>{t('bhVerified')}</span>
        </div>
      </div>
    </Reveal>
  );

  const plansTrust = (
    <section className="bg-white border-b" style={{ borderColor: C.border }}>
      <div className="max-w-6xl mx-auto px-5 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[[BadgeCheck, 'btr1'], [KeyRound, 'btr2'], [Lock, 'btr3'], [Banknote, 'btr4']].map(([Icon, k]) => (
          <div key={k} className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#EAF6FA' }}><Icon size={18} color={C.sky} /></span>
            <div><p className="text-[13.5px] font-bold leading-tight" style={{ color: C.ink }}>{t(`${k}t`)}</p><p className="text-[12px] leading-snug" style={{ color: C.muted }}>{t(`${k}d`)}</p></div>
          </div>
        ))}
      </div>
    </section>
  );

  const PAGE_CONTENT = {
    topup: <>{topupHero}{topupAir}{topupGift}{topupSteps}<QaSec base={300} n={5} eyebrow="faqTitle" title="tqTitle" />{ctaSec}</>,
    bizapply: <BizApplyForm t={t} lang={lang} nav={nav} />,
    home: <>{heroSec}{statsBand}{servicesSec}{topupBlock(true)}{howSec}{plansTeaser}{cardTeaser}{securityTeaser}{bizTeaser}{ctaSec}</>,
    plans: <>{plansHero}{plansTrust}<div id="plans-list" className="scroll-mt-16">{plansSec}</div><QaSec base={400} n={5} eyebrow="faqTitle" title="pqTitle" img={proImg} />{ctaSec}</>,
    card: <>{cardSec}{whereSec}{cardHow}<QaSec base={200} n={5} eyebrow="faqTitle" title="cqTitle" />{ctaSec}</>,
    business: <>{bizHero}{bizTrust}{bizWho}{bizPayFlow}{bizFeatures}{bizSteps}{plansSec}{bizFaq}{bizCta}</>,
    security: <>{secHero}{secLayers}{secTips}{reportSec}{ctaSec}</>,
    help: <>{helpHero}{helpTopics}<QaSec base={0} n={5} eyebrow="faqTitle" title="hqTitle" img={bubbleImg} />{reportSec}</>,
    about: <>{aboutHero}{aboutStory}{aboutValues}{aboutRoadmap}{ctaSec}</>,
    terms: <><PageHero title={t('terms')} sub={t('phLegalS')} /><DocSec body={t('termsBody')} /></>,
    privacy: <><PageHero title={t('privacy')} sub={t('phLegalS')} /><DocSec body={t('privacyBody')} /></>,
  };

  return (
    <div style={{ background: '#fff', color: C.ink, overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
        html { scroll-behavior: smooth; }
        .lp2-btn { transition: transform .18s ease, box-shadow .18s ease, filter .18s ease; }
        .lp2-btn:hover { transform: translateY(-2px); filter: brightness(1.05); }
        .lp2-card { transition: transform .25s ease, box-shadow .25s ease; }
        .lp2-plan { transition: transform .25s ease, box-shadow .25s ease; }
        .lp2-plan:hover { transform: translateY(-6px); }
        .lp2-card:hover { transform: translateY(-4px); box-shadow: 0 18px 40px -18px rgba(11,27,51,.25); }
        @keyframes lp2Float { 0%,100% { transform: translateY(0) rotate(var(--r)); } 50% { transform: translateY(-12px) rotate(var(--r)); } }
        .lp2-float { animation: lp2Float 7s ease-in-out infinite; }
        @keyframes lp2PulseC { 0% { box-shadow: 0 0 0 0 rgba(34,211,238,.8); } 80%,100% { box-shadow: 0 0 0 14px rgba(34,211,238,0); } }
        @keyframes lp2Bob { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(0,-10px,0); } }
        .lp2-bob { animation: lp2Bob 5.5s ease-in-out infinite; }
        @keyframes lp2GrowK { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        .lp2-grow { transform-origin: bottom; animation: lp2GrowK .9s cubic-bezier(.22,1,.36,1) both; }
        @keyframes lp2InK { 0% { opacity: 0; transform: translateY(-8px); background: rgba(16,185,129,.22); } 35% { opacity: 1; transform: none; background: rgba(16,185,129,.18); } 100% { background: rgba(16,185,129,0); } }
        .lp2-in { animation: lp2InK 1.6s ease-out both; }
        @keyframes lp2TickK { 0% { color: #059669; } 100% { color: inherit; } }
        .lp2-tick { animation: lp2TickK 1.2s ease-out; }
        @keyframes lp2PulseK { 0%,100% { box-shadow: 0 0 0 0 rgba(16,185,129,.55); } 70% { box-shadow: 0 0 0 5px rgba(16,185,129,0); } }
        .lp2-pulse { animation: lp2PulseK 1.8s infinite; }
        @keyframes lp2DashK { 0% { left: 0; opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { left: calc(100% - 12px); opacity: 0; } }
        .lp2-dash { animation: lp2DashK 2.2s cubic-bezier(.65,0,.35,1) infinite; }
        @keyframes lp2ScanK { 0%,100% { top: 14px; } 50% { top: calc(100% - 16px); } }
        .lp2-scan { animation: lp2ScanK 2.6s ease-in-out infinite; }
        @keyframes lp2SpinK { to { transform: rotate(360deg); } }
        .lp2-spin { animation: lp2SpinK .8s linear infinite; }
        @keyframes lp2DrawK { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
        .lp2-draw { animation: lp2DrawK .55s .2s cubic-bezier(.65,0,.35,1) both; }
        @keyframes lp2RingK { 0% { box-shadow: 0 0 0 0 rgba(34,211,238,.5); } 100% { box-shadow: 0 0 0 26px rgba(34,211,238,0); } }
        .lp2-ring { animation: lp2RingK 1.2s ease-out 2; }
        @media (prefers-reduced-motion: reduce) { .lp2-grow, .lp2-in, .lp2-tick, .lp2-pulse, .lp2-bob, .lp2-float { animation: none !important; } }
        .lp2-crisp { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; font-variant-numeric: tabular-nums; }
        .lp2-crisp img { image-rendering: -webkit-optimize-contrast; }
        .lp2-devices { zoom: .6; }
        @media (min-width: 1024px) { .lp2-devices { zoom: .8; } }
        @media (min-width: 1280px) { .lp2-devices { zoom: .96; } }
        @media (min-width: 1440px) { .lp2-devices { zoom: 1.04; } }
        @media (min-width: 1280px) { .lp2-phone { zoom: 1.1; } }
        .lp2-grid { background-image: radial-gradient(rgba(20,58,115,.08) 1px, transparent 1px); background-size: 22px 22px; }
      `}</style>

      {/* NAV */}
      <header className="sticky top-0 z-40 border-b" style={{ background: 'rgba(255,255,255,.9)', backdropFilter: 'blur(12px)', borderColor: C.border, fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-5 h-16 flex items-center gap-3 sm:gap-6">
          <a href="/" className="flex items-center gap-2 shrink-0" onClick={(e) => { e.preventDefault(); nav('home'); }}>
            <img src="/brand/logo-full.png" alt="BLICPay" className="h-[34px] sm:h-[42px] w-auto" />
          </a>
          <nav className="hidden xl:flex absolute left-[47%] -translate-x-1/2 items-center gap-[18px] 2xl:gap-6 text-[14px] 2xl:text-[14.5px] font-semibold tracking-[-0.005em]" style={{ color: C.muted }}>
            {NAV.map(([id, k]) => (
              <a key={id} href={PAGE_PATH[id]} onClick={(e) => { e.preventDefault(); nav(id); }} className="relative py-5 hover:text-[#0B1B33] transition-colors" style={page === id ? { color: C.ink, fontWeight: 800 } : undefined}>
                {t(k)}
                {page === id && <span className="absolute left-0 right-0 -bottom-px h-[2.5px] rounded-full" style={{ background: C.cyan }} />}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <div className="relative">
              <button onClick={() => setLangOpen((v) => !v)} className="h-10 w-10 rounded-full border flex items-center justify-center text-sm font-semibold" style={{ borderColor: C.border }} aria-label="Language" title={lang.toUpperCase()}>
                <Globe size={17} />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-2xl border bg-white shadow-xl p-1.5 z-50" style={{ borderColor: C.border }}>
                  {LANGS.map(([code, label, flag]) => (
                    <button key={code} onClick={() => { setLang(code); setLangOpen(false); }} className="w-full text-left px-3 py-2 rounded-xl text-sm flex items-center gap-2" style={lang === code ? { background: '#E6F6FD', color: C.navy, fontWeight: 600 } : {}}>
                      <span>{flag}</span>{label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => onStart('login')} className="hidden sm:block h-10 px-4 rounded-full text-sm font-semibold" style={{ color: C.navy }}>{t('login')}</button>
            <button onClick={() => onStart('register')} className="lp2-btn h-10 px-4 sm:px-5 rounded-full text-[13px] sm:text-sm font-bold text-white whitespace-nowrap" style={{ background: C.navyDeep }}>{t('signup')}</button>
            <button onClick={() => setMenu((v) => !v)} className="xl:hidden w-10 h-10 shrink-0 rounded-full border flex items-center justify-center" style={{ borderColor: C.border }} aria-label="Menu">
              {menu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="xl:hidden border-t px-5 py-3 flex flex-col" style={{ borderColor: C.border }}>
            {[['home', 'navHome'], ...NAV].map(([id, k]) => (
              <a key={id} href={PAGE_PATH[id]} onClick={(e) => { e.preventDefault(); nav(id); }} className="flex items-center justify-between py-3 font-semibold border-b last:border-0" style={{ borderColor: C.border, color: page === id ? C.navy : C.ink }}>
                {t(k)}<ChevronRight size={16} color={page === id ? C.sky : '#B8C1CF'} />
              </a>
            ))}
            <button onClick={() => onStart('login')} className="sm:hidden mt-3 h-11 rounded-full border font-semibold" style={{ borderColor: C.border, color: C.navy }}>{t('login')}</button>
          </div>
        )}
      </header>

      <main key={page}>{PAGE_CONTENT[page] || PAGE_CONTENT.home}</main>

      {/* FOOTER */}
      <footer style={{ background: C.night, color: '#fff' }}>
        <div className="max-w-6xl mx-auto px-5 pt-14 pb-10 grid sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
          <div>
            <span className="inline-flex rounded-2xl bg-white px-3 py-2"><img src="/brand/logo-full.png" alt="BLICPay" style={{ height: 40, width: 'auto' }} /></span>
            <p className="mt-4 text-sm leading-relaxed max-w-xs" style={{ color: 'rgba(255,255,255,.7)' }}>{t('footDesc')}</p>
            <div className="mt-5 flex gap-2">
              <a href="https://wa.me/13073460474" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,.08)' }}><Smartphone size={17} /></a>
              <a href="tel:+13073460474" aria-label={t('call')} className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,.08)' }}><Phone size={17} /></a>
            </div>
          </div>
          {[
            ['footProducts', [['plans', 'navPlans'], ['card', 'navCard'], ['topup', 'navTopup'], ['business', 'navBusiness'], ['security', 'navSecurity']]],
            ['footCompany', [['about', 'about'], ['help', 'navHelp']]],
            ['footLegal', [['terms', 'terms'], ['privacy', 'privacy']]],
          ].map(([h, links]) => (
            <div key={h}>
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: C.cyan }}>{t(h)}</p>
              <div className="mt-4 flex flex-col gap-2.5 text-sm items-start">
                {links.map(([id, k]) => <a key={id} href={PAGE_PATH[id]} onClick={(e) => { e.preventDefault(); nav(id); }} style={{ color: 'rgba(255,255,255,.82)' }} className="hover:text-white">{t(k)}</a>)}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t" style={{ borderColor: 'rgba(255,255,255,.1)' }}>
          <div className="max-w-6xl mx-auto px-5 py-6 text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,.55)' }}>
            <p>{t('disclaimer')}</p>
            <p className="mt-2">© {new Date().getFullYear()} BLICPay. {t('rights')}</p>
          </div>
        </div>
      </footer>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" style={{ background: 'rgba(11,27,51,.5)' }} onClick={() => setModal(null)}>
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold" style={display}>{t(modal === 'about' ? 'about' : modal === 'support' ? 'support' : modal)}</h3>
              <button onClick={() => setModal(null)} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: C.bg }} aria-label="Close"><X size={17} /></button>
            </div>
            {modal === 'about' && <p className="text-sm leading-relaxed">{t('aboutBody')}</p>}
            {modal === 'support' && (
              <div className="flex flex-col gap-2.5">
                <p className="text-sm" style={{ color: C.muted }}>{t('supportBody')}</p>
                <a href="tel:+13073460474" className="flex items-center gap-3 rounded-xl border p-3.5" style={{ borderColor: C.border }}><Phone size={18} color={C.navy} /><span className="text-sm font-semibold">{t('call')} · +1 307 346 0474</span></a>
                <a href="https://wa.me/13073460474" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border p-3.5" style={{ borderColor: C.border }}><Smartphone size={18} color={C.mint} /><span className="text-sm font-semibold">{t('whatsapp')}</span></a>
              </div>
            )}
            {modal === 'terms' && <p className="text-sm leading-relaxed whitespace-pre-line">{t('termsBody')}</p>}
            {modal === 'privacy' && <p className="text-sm leading-relaxed whitespace-pre-line">{t('privacyBody')}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
