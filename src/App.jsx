import { useState, useEffect, useRef } from "react";

/* ─── Google Fonts ───────────────────────────────────────────────────────── */
const FontLink = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;900&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Mono:wght@400;500&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --green:      #1A4D2E;
      --green-mid:  #2D6A4F;
      --green-light:#52B788;
      --green-pale: #D8F3DC;
      --gold:       #C9A84C;
      --gold-light: #F5E6C0;
      --amber:      #E07B00;
      --amber-light:#FFF0DC;
      --amber-mid:  #B86200;
      --off-white:  #F8F5F0;
      --card-bg:    #FFFFFF;
      --charcoal:   #1E1E1E;
      --slate:      #4A5568;
      --muted:      #8A9BB0;
      --border:     #E8E3DC;
      --red:        #C0392B;
      --red-light:  #FDECEA;
    }

    body { font-family: 'DM Sans', sans-serif; background: var(--off-white); color: var(--charcoal); }
    h1, h2, h3 { font-family: 'Playfair Display', Georgia, serif; }
    code, .mono { font-family: 'DM Mono', monospace; }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: var(--off-white); }
    ::-webkit-scrollbar-thumb { background: var(--green-mid); border-radius: 3px; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    @keyframes spin  { to { transform: rotate(360deg); } }
    @keyframes shimmer {
      0%   { background-position: -400px 0; }
      100% { background-position: 400px 0; }
    }
    @keyframes hexPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(224,123,0,0.3); }
      50%       { box-shadow: 0 0 0 8px rgba(224,123,0,0); }
    }
    .fade-up  { animation: fadeUp 0.45s ease both; }
    .fade-up-2{ animation: fadeUp 0.45s 0.1s ease both; }
    .fade-up-3{ animation: fadeUp 0.45s 0.2s ease both; }
    .fade-up-4{ animation: fadeUp 0.45s 0.3s ease both; }
  `}</style>
);

/* ─── Colour tokens ──────────────────────────────────────────────────────── */
const C = {
  green:"#1A4D2E", greenMid:"#2D6A4F", greenLight:"#52B788", greenPale:"#D8F3DC",
  gold:"#C9A84C", goldLight:"#F5E6C0", amber:"#E07B00", amberLight:"#FFF0DC", amberMid:"#B86200",
  offWhite:"#F8F5F0", white:"#FFFFFF", charcoal:"#1E1E1E", slate:"#4A5568",
  muted:"#8A9BB0", border:"#E8E3DC", red:"#C0392B", redLight:"#FDECEA",
};

/* ─── Community Scout tier config ────────────────────────────────────────── */
const CS_TIERS = {
  registered: { label:"Registered", color:"#8A9BB0", bg:"#F0F2F5", order:1, icon:"◇" },
  verified:   { label:"Verified",   color:C.amber,   bg:C.amberLight, order:2, icon:"◆" },
  certified:  { label:"Certified",  color:"#C9760A", bg:"#FDE8C8", order:3, icon:"⬡" },
  elite:      { label:"Elite",      color:C.gold,    bg:C.goldLight,  order:4, icon:"★" },
};

const TierBadge = ({ tier, size = "sm" }) => {
  const t = CS_TIERS[tier] || CS_TIERS.registered;
  const isLg = size === "lg";
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap: isLg ? 6 : 4,
      padding: isLg ? "6px 14px" : "3px 10px",
      borderRadius: isLg ? 8 : 20,
      fontSize: isLg ? 13 : 11,
      fontWeight:700, letterSpacing:"0.03em",
      background: t.bg, color: t.color,
      border:`1.5px solid ${t.color}50`,
      clipPath: tier === "certified" || tier === "elite"
        ? undefined : undefined,
    }}>
      <span style={{ fontSize: isLg ? 16 : 12 }}>{t.icon}</span>
      {t.label}
    </span>
  );
};

/* ─── Mock Data ──────────────────────────────────────────────────────────── */
const PLAYERS = [
  { id:1, name:"Chukwuemeka Obi",    pos:"Attacking Midfielder", age:17, academy:"Lagos Elite FC Academy",   img:"CO", goals:14, assists:9,  rating:8.4, status:"available",  verified:true, country:"🇳🇬" },
  { id:2, name:"Taiwo Adeyemi",      pos:"Centre Forward",       age:19, academy:"Abuja Stars Academy",      img:"TA", goals:22, assists:5,  rating:8.7, status:"contracted", verified:true, country:"🇳🇬" },
  { id:3, name:"Koffi Mensah",       pos:"Central Midfielder",   age:18, academy:"Accra FC Youth",           img:"KM", goals:6,  assists:14, rating:8.1, status:"available",  verified:true, country:"🇬🇭" },
  { id:4, name:"Moussa Diallo",      pos:"Left Winger",          age:20, academy:"Dakar Academy",            img:"MD", goals:18, assists:11, rating:8.9, status:"available",  verified:true, country:"🇸🇳" },
  { id:5, name:"Emeka Nwosu",        pos:"Centre Back",          age:21, academy:"Enugu Rangers Youth",      img:"EN", goals:3,  assists:4,  rating:7.8, status:"expiring",   verified:true, country:"🇳🇬" },
  { id:6, name:"Seun Balogun",       pos:"Defensive Midfielder", age:18, academy:"Lagos Elite FC Academy",   img:"SB", goals:5,  assists:8,  rating:8.0, status:"available",  verified:true, country:"🇳🇬" },
];

const AGENTS = [
  { id:1, name:"Folake Adewale",  licNo:"FIFA-NG-2023-0142", firm:"Adewale Sports",       clients:14, deals:8,  score:96, verified:true, exp:"4 yrs", speciality:"West Africa",    territory:"Lagos/SW Nigeria" },
  { id:2, name:"Emmanuel Okafor", licNo:"FIFA-NG-2023-0089", firm:"EO Football Agency",   clients:9,  deals:5,  score:91, verified:true, exp:"3 yrs", speciality:"Nigeria/Ghana",  territory:"Abuja/North Nigeria" },
  { id:3, name:"Amara Diop",      licNo:"FIFA-SN-2023-0034", firm:"Diop Football Mgmt",   clients:6,  deals:3,  score:88, verified:true, exp:"2 yrs", speciality:"Francophone WA", territory:"Senegal/Ghana" },
  { id:4, name:"Bright Nnamdi",   licNo:"FIFA-NG-2023-0201", firm:"Pinnacle Sports Mgmt", clients:22, deals:15, score:98, verified:true, exp:"7 yrs", speciality:"Nigeria/Europe", territory:"All Nigeria" },
];

const COMMUNITY_SCOUTS = [
  {
    id:1, name:"Emeka Chukwu", initials:"EC", tier:"certified",
    territory:"Lagos & Ogun State", experience:"18 years",
    placements:3, activePlayers:5, completedDeals:3,
    attachedAgents:[1, 4], // agent ids
    commissionRate:35, // % above 30% floor
    codeSigned:true, modulesCompleted:3, modulesTotal:3,
    pursuingLicence:true, licenceProgress:40,
    bio:"Former NLO midfielder. Deep network across Lagos state leagues, Ogun academies, and community pitches.",
    joinDate:"Jan 2026",
    pipeline: [
      { playerId:1, playerName:"Chukwuemeka Obi",  agentId:1, agentName:"Folake Adewale",  stage:"agreement_signed", playerChose:true },
      { playerId:6, playerName:"Seun Balogun",      agentId:4, agentName:"Bright Nnamdi",   stage:"in_discussion",    playerChose:true },
      { playerId:5, playerName:"Emeka Nwosu",       agentId:1, agentName:"Folake Adewale",  stage:"introduced",       playerChose:false },
    ],
    commissions: [
      { deal:"Taiwo Adeyemi → FC Turku",    gross:8400,  scoutShare:2940, date:"Nov 2025", status:"paid" },
      { deal:"Koffi Mensah → Larnaca FC",   gross:6000,  scoutShare:2100, date:"Dec 2025", status:"paid" },
      { deal:"Emeka Osei → Riga FC",        gross:5200,  scoutShare:1820, date:"Jan 2026", status:"escrow" },
    ],
  },
];

const AGENT_PROPOSALS = [
  { id:1, agentId:2, agentName:"Emmanuel Okafor", firm:"EO Football Agency", licNo:"FIFA-NG-2023-0089", score:91, territory:"Abuja/North", proposed:35, status:"pending", note:"Looking to expand pipeline into Lagos. Your certification and track record are exactly what we need." },
  { id:2, agentId:3, agentName:"Amara Diop",      firm:"Diop Football Mgmt", licNo:"FIFA-SN-2023-0034", score:88, territory:"Senegal/Ghana", proposed:30, status:"pending", note:"Seeking scouts with Lagos connections for Francophone club placements." },
];

const INVITATIONALS = [
  { id:1, academy:"Lagos Elite FC Academy",   date:"Mar 8, 2026",  slots:12, taken:9,  ageGroup:"U17–U19", format:"Match + Individual Trials", fee:50, location:"Lagos, Nigeria" },
  { id:2, academy:"Abuja Stars Academy",      date:"Mar 15, 2026", slots:8,  taken:3,  ageGroup:"U18–U21", format:"Match Day Showcase",         fee:40, location:"Abuja, Nigeria" },
  { id:3, academy:"Enugu Rangers Youth",      date:"Mar 22, 2026", slots:15, taken:11, ageGroup:"U16–U20", format:"Training Session + Trials",   fee:35, location:"Enugu, Nigeria" },
];

const ALERTS = [
  { id:1, city:"Lagos", count:3, name:"'Agent Mike International'", days:2,  sev:"high" },
  { id:2, city:"Abuja", count:5, name:"'Euro Scouts Network'",       days:5,  sev:"high" },
  { id:3, city:"Kano",  count:2, name:"'Premier League Trials Co.'", days:8,  sev:"med"  },
  { id:4, city:"Warri", count:1, name:"'African Football Gateway'",  days:12, sev:"med"  },
];

/* ─── Shared Components ──────────────────────────────────────────────────── */
const Badge = ({ children, color = C.green, bg }) => (
  <span style={{
    display:"inline-flex", alignItems:"center", gap:4,
    padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:600,
    letterSpacing:"0.02em",
    background: bg || color + "18",
    color,
    border:`1px solid ${color}30`,
  }}>{children}</span>
);

const StatusBadge = ({ status }) => {
  const cfg = {
    available:  { label:"Available",  color:C.greenLight, bg:C.greenPale },
    contracted: { label:"Contracted", color:C.amber,      bg:C.amberLight },
    expiring:   { label:"Expiring",   color:C.red,        bg:C.redLight },
  }[status] || { label:status, color:C.muted };
  return <Badge color={cfg.color} bg={cfg.bg}>● {cfg.label}</Badge>;
};

const Avatar = ({ initials, size = 44, color = C.green }) => (
  <div style={{
    width:size, height:size, borderRadius:"50%",
    background:`linear-gradient(135deg, ${color}, ${color}CC)`,
    display:"flex", alignItems:"center", justifyContent:"center",
    fontFamily:"'Playfair Display', serif", fontWeight:700,
    fontSize: size * 0.33, color:"white", flexShrink:0,
    boxShadow:`0 2px 8px ${color}40`,
  }}>{initials}</div>
);

const Card = ({ children, style={}, className="" }) => (
  <div className={className} style={{
    background:C.white, borderRadius:12, border:`1px solid ${C.border}`,
    boxShadow:"0 2px 12px rgba(0,0,0,0.06)", ...style,
  }}>{children}</div>
);

const Btn = ({ children, variant="primary", onClick, style={}, disabled=false }) => {
  const base = {
    display:"inline-flex", alignItems:"center", gap:8,
    padding:"10px 20px", borderRadius:8, fontSize:13.5, fontWeight:600,
    cursor: disabled ? "not-allowed" : "pointer",
    border:"none", transition:"all 0.2s", fontFamily:"'DM Sans', sans-serif",
    opacity: disabled ? 0.6 : 1,
  };
  const variants = {
    primary:  { background:C.green,     color:"white" },
    gold:     { background:C.gold,      color:"white" },
    amber:    { background:C.amber,     color:"white" },
    outline:  { background:"transparent", color:C.green, border:`1.5px solid ${C.green}` },
    danger:   { background:C.red,       color:"white" },
    ghost:    { background:"transparent", color:C.slate, border:"none" },
    light:    { background:C.greenPale, color:C.green },
    amberOut: { background:"transparent", color:C.amber, border:`1.5px solid ${C.amber}` },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{...base, ...variants[variant], ...style}}>
      {children}
    </button>
  );
};

const StatBox = ({ label, value, sub, color = C.green, icon }) => (
  <Card style={{ padding:"20px 22px", flex:1, minWidth:130 }}>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
      <div>
        <div style={{ fontSize:28, fontWeight:700, fontFamily:"'Playfair Display',serif", color }}>{value}</div>
        <div style={{ fontSize:12, color:C.muted, marginTop:2, fontWeight:500 }}>{label}</div>
        {sub && <div style={{ fontSize:11, color:C.greenLight, marginTop:4, fontWeight:600 }}>{sub}</div>}
      </div>
      {icon && <div style={{ fontSize:22, opacity:0.7 }}>{icon}</div>}
    </div>
  </Card>
);

const ProgressBar = ({ pct, color = C.green, height = 8 }) => (
  <div style={{ background:C.border, borderRadius:99, height, overflow:"hidden" }}>
    <div style={{
      width:`${pct}%`, height:"100%", borderRadius:99,
      background:`linear-gradient(90deg, ${color}, ${color}CC)`,
      transition:"width 0.6s ease",
    }} />
  </div>
);

const SectionHeader = ({ title, subtitle, action }) => (
  <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24, gap:16 }}>
    <div>
      <h2 style={{ fontSize:26, fontWeight:700, color:C.green }}>{title}</h2>
      {subtitle && <p style={{ color:C.slate, marginTop:4, fontSize:14 }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

const TabBar = ({ tabs, active, onChange }) => (
  <div style={{ display:"flex", gap:4, borderBottom:`2px solid ${C.border}`, marginBottom:28 }}>
    {tabs.map(t => (
      <button key={t.id} onClick={() => onChange(t.id)} style={{
        padding:"10px 18px", border:"none", background:"transparent",
        fontSize:13, fontWeight: active === t.id ? 600 : 400,
        color: active === t.id ? C.green : C.slate,
        borderBottom: active === t.id ? `2px solid ${C.green}` : "2px solid transparent",
        cursor:"pointer", marginBottom:-2, fontFamily:"'DM Sans',sans-serif",
        transition:"all 0.15s",
      }}>{t.label}</button>
    ))}
  </div>
);
/* ─── Navigation ─────────────────────────────────────────────────────────── */
const NAV_ITEMS = [
  { id:"home",            label:"Home",             icon:"🏠" },
  { id:"verify",          label:"Verify Agent",     icon:"🛡️" },
  { id:"discovery",       label:"Talent Discovery", icon:"🔍" },
  { id:"player",          label:"Player Profile",   icon:"⚽" },
  { id:"agent",           label:"Agent Dashboard",  icon:"📋" },
  { id:"community-scout", label:"Community Scout",  icon:"🤝" },
  { id:"academy",         label:"Academy",          icon:"🏟️" },
  { id:"club-scout",      label:"Clubs & Scouts",   icon:"🔭" },
  { id:"education",       label:"Fraud Alerts",     icon:"⚠️" },
];

const Navbar = ({ active, setActive }) => (
  <nav style={{
    background:C.green, color:"white",
    display:"flex", alignItems:"center", justifyContent:"space-between",
    padding:"0 28px", height:62, position:"sticky", top:0, zIndex:100,
    boxShadow:"0 2px 16px rgba(0,0,0,0.25)",
  }}>
    <div style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }} onClick={() => setActive("home")}>
      <div style={{ fontSize:22 }}>⚽</div>
      <span style={{ fontFamily:"'Playfair Display', serif", fontSize:22, fontWeight:700, letterSpacing:"-0.01em" }}>
        Pitch<span style={{ color:C.gold }}>Pass</span>
      </span>
      <span style={{
        background:C.gold, color:"white", fontSize:9, fontWeight:700,
        padding:"2px 7px", borderRadius:10, letterSpacing:"0.05em", marginLeft:2,
      }}>BETA</span>
    </div>

    <div style={{ display:"flex", alignItems:"center", gap:2 }}>
      {NAV_ITEMS.slice(0,7).map(item => (
        <button key={item.id} onClick={() => setActive(item.id)} style={{
          background: active === item.id ? "rgba(255,255,255,0.15)" : "transparent",
          color: active === item.id ? "white" : "rgba(255,255,255,0.72)",
          border: item.id === "community-scout" ? "1px solid rgba(201,168,76,0.4)" : "none",
          borderRadius:7, padding:"7px 9px", fontSize:11.5,
          fontWeight: active === item.id ? 600 : 400,
          cursor:"pointer", transition:"all 0.15s",
          fontFamily:"'DM Sans', sans-serif",
        }}>
          {item.id === "community-scout" && <span style={{ marginRight:4, fontSize:10, color:C.gold }}>⬡</span>}
          {item.label}
        </button>
      ))}
    </div>

    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
      <Btn variant="outline" style={{ color:"white", border:"1.5px solid rgba(255,255,255,0.4)", fontSize:12, padding:"7px 14px" }}
        onClick={() => setActive("verify")}>
        🛡️ Verify
      </Btn>
      <Avatar initials="EC" size={36} color={C.amberMid} />
    </div>
  </nav>
);

/* ─── HOME PAGE ──────────────────────────────────────────────────────────── */
const HomePage = ({ setActive }) => (
  <div>
    {/* Hero */}
    <div style={{
      background:`linear-gradient(135deg, ${C.green} 0%, ${C.greenMid} 60%, ${C.greenLight}40 100%)`,
      color:"white", padding:"64px 40px 56px", position:"relative", overflow:"hidden",
    }}>
      <div style={{
        position:"absolute", top:-40, right:-40, width:320, height:320,
        borderRadius:"50%", border:"1px solid rgba(255,255,255,0.08)",
      }} />
      <div style={{
        position:"absolute", bottom:-80, right:80, width:200, height:200,
        borderRadius:"50%", border:"1px solid rgba(255,255,255,0.06)",
      }} />
      <div style={{ maxWidth:780, position:"relative" }} className="fade-up">
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
          <Badge color="white" bg="rgba(255,255,255,0.15)">🌍 Nigeria · Ghana · Senegal</Badge>
          <Badge color={C.gold} bg="rgba(201,168,76,0.2)">Version 2.0 — Now with Community Scouts</Badge>
        </div>
        <h1 style={{ fontSize:46, fontWeight:900, lineHeight:1.1, marginBottom:16, letterSpacing:"-0.02em" }}>
          Africa's Verified<br/>Football Ecosystem
        </h1>
        <p style={{ fontSize:17, opacity:0.88, maxWidth:560, lineHeight:1.65, marginBottom:32 }}>
          The trusted platform connecting players, academies, community scouts, licensed agents, and clubs — with compliance, transparency, and fair compensation for everyone in the game.
        </p>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
          <Btn variant="gold" onClick={() => setActive("verify")} style={{ fontSize:15, padding:"12px 28px" }}>
            🛡️ Verify an Agent
          </Btn>
          <Btn variant="outline" style={{ color:"white", border:"2px solid rgba(255,255,255,0.5)", fontSize:15, padding:"12px 24px" }}
            onClick={() => setActive("discovery")}>
            🔍 Discover Players
          </Btn>
          <Btn variant="outline" style={{ color:C.gold, border:`2px solid ${C.gold}60`, fontSize:15, padding:"12px 24px" }}
            onClick={() => setActive("community-scout")}>
            🤝 Community Scout Portal
          </Btn>
        </div>
      </div>
    </div>

    {/* Fraud warning banner */}
    <div style={{ background:"#FEF3CD", borderBottom:`3px solid ${C.amber}`, padding:"12px 40px", display:"flex", alignItems:"center", gap:12 }}>
      <span style={{ fontSize:18 }}>⚠️</span>
      <div style={{ flex:1 }}>
        <span style={{ fontWeight:700, color:C.amberMid, fontSize:13 }}>Fraud Alert: </span>
        <span style={{ color:C.slate, fontSize:13 }}>4 suspicious contacts reported in Lagos and Abuja this week — always verify before signing anything.</span>
      </div>
      <Btn variant="amberOut" style={{ fontSize:12, padding:"6px 14px" }} onClick={() => setActive("education")}>View Alerts</Btn>
    </div>

    <div style={{ padding:"40px 40px 60px" }}>
      {/* Stats row */}
      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:48 }} className="fade-up-2">
        <StatBox value="10,247" label="Verified Players" sub="↑ 312 this month" icon="⚽" />
        <StatBox value="118"    label="Licensed Agents" sub="Live FIFA verified" icon="🪪" color={C.amber} />
        <StatBox value="47"     label="Registered Academies" sub="23 with Elite tier" icon="🏟️" color={C.greenMid} />
        <StatBox value="284"    label="Community Scouts" sub="139 Certified & above" icon="🤝" color={C.amberMid} />
        <StatBox value="₦184M"  label="Solidarity Recovered" sub="For Nigerian academies" icon="💰" color={C.gold} />
        <StatBox value="312"    label="Fraud Reports Filed" sub="Protecting players" icon="🛡️" color={C.red} />
      </div>

      {/* Who is PitchPass for */}
      <SectionHeader title="A Platform Built for Everyone in the Game"
        subtitle="Six pillars — six portals — one trusted ecosystem." />

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:18, marginBottom:48 }}>
        {[
          { id:"player",       icon:"⚽", title:"Players & Families",      color:C.green,      desc:"Free forever. Build your verified identity, choose your agent, and access your career passport from day one." },
          { id:"community-scout", icon:"🤝", title:"Community Scouts",       color:C.amber,      desc:"Formalise your grassroots work. Get certified, attach to licensed agents, earn a fair commission, and pursue your FIFA licence." },
          { id:"agent",        icon:"🪪", title:"Licensed Agents",         color:C.greenMid,   desc:"Access verified talent, build a Community Scout network, manage your pipeline, and close compliant deals." },
          { id:"academy",      icon:"🏟️", title:"Academies",               color:C.gold,       desc:"Manage your players, host invitationals, track solidarity payments, and control Community Scout access to your roster." },
          { id:"club-scout",   icon:"🔭", title:"Clubs & Pro Scouts",      color:C.greenLight, desc:"Discover verified talent, publish scouting briefs, manage live transfers, and stay fully FIFA-compliant." },
          { id:"education",    icon:"⚠️", title:"Fraud Alerts & Education", color:C.red,        desc:"Real-time alerts, education content, and the golden rules every player and family must know." },
        ].map(item => (
          <Card key={item.id} style={{ padding:24, cursor:"pointer", transition:"all 0.2s" }}
            className="fade-up-3"
            onClick={() => setActive(item.id)}>
            <div style={{ fontSize:28, marginBottom:12 }}>{item.icon}</div>
            <h3 style={{ fontSize:16, fontWeight:700, color:item.color, marginBottom:8 }}>{item.title}</h3>
            <p style={{ fontSize:13, color:C.slate, lineHeight:1.55 }}>{item.desc}</p>
            <div style={{ marginTop:16, fontSize:12, color:item.color, fontWeight:600 }}>Enter portal →</div>
          </Card>
        ))}
      </div>

      {/* Golden rule */}
      <Card style={{ padding:"28px 32px", background:`linear-gradient(135deg, ${C.green}08, ${C.gold}08)`, borderColor:C.gold + "60" }} className="fade-up-4">
        <div style={{ display:"flex", gap:20, alignItems:"center" }}>
          <div style={{ fontSize:40 }}>⚖️</div>
          <div>
            <h3 style={{ fontSize:18, fontWeight:700, color:C.green, marginBottom:6 }}>The Golden Rule</h3>
            <p style={{ color:C.slate, fontSize:14, lineHeight:1.6 }}>
              <strong>No legitimate agent — licensed or community scout — will ever ask for upfront money.</strong> If someone asks for payment before a trial, a contract, or a move, they are a fraudster. Verify every agent on this platform before you discuss anything further.
            </p>
          </div>
        </div>
      </Card>
    </div>
  </div>
);
/* ─── COMMUNITY SCOUT PORTAL ────────────────────────────────────────────── */
const CommunityScoutPage = () => {
  const scout = COMMUNITY_SCOUTS[0];
  const [tab, setTab] = useState("profile");
  const [proposalAction, setProposalAction] = useState({});
  const [selectedPlayerAgent, setSelectedPlayerAgent] = useState({});
  const [licenceProgress] = useState(scout.licenceProgress);

  const agentById = (id) => AGENTS.find(a => a.id === id);

  const STAGE_LABELS = {
    interested:"Interested", introduced:"Introduced",
    in_discussion:"In Discussion", agreement_signed:"Agreement Signed",
    deal_in_progress:"Deal In Progress", completed:"Completed",
  };
  const STAGE_COLORS = {
    interested: C.muted, introduced: C.slate, in_discussion: C.amber,
    agreement_signed: C.green, deal_in_progress: C.greenMid, completed: C.greenLight,
  };

  return (
    <div style={{ maxWidth:1040, margin:"0 auto", padding:"32px 24px" }}>

      {/* Header card */}
      <Card className="fade-up" style={{ overflow:"hidden", marginBottom:24 }}>
        <div style={{
          background:`linear-gradient(135deg, ${C.amberMid} 0%, ${C.amber} 50%, ${C.gold} 100%)`,
          padding:"28px 32px",
        }}>
          <div style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
            <Avatar initials={scout.initials} size={80} color={C.amberMid} />
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:8 }}>
                <TierBadge tier={scout.tier} size="lg" />
                {scout.codeSigned && (
                  <span style={{
                    display:"inline-flex", alignItems:"center", gap:5,
                    padding:"5px 12px", borderRadius:8, fontSize:12, fontWeight:700,
                    background:"rgba(255,255,255,0.25)", color:"white",
                    border:"1.5px solid rgba(255,255,255,0.4)",
                  }}>⚖️ Code of Conduct Signed</span>
                )}
                {scout.pursuingLicence && (
                  <span style={{
                    display:"inline-flex", alignItems:"center", gap:5,
                    padding:"5px 12px", borderRadius:8, fontSize:12, fontWeight:700,
                    background:"rgba(255,255,255,0.2)", color:"white",
                    border:"1.5px solid rgba(255,255,255,0.35)",
                  }}>📚 Actively Pursuing FIFA Licence</span>
                )}
              </div>
              <h1 style={{ fontSize:28, color:"white", marginBottom:4 }}>{scout.name}</h1>
              <div style={{ fontSize:13.5, color:"rgba(255,255,255,0.82)" }}>
                Community Scout · {scout.territory} · {scout.experience}
              </div>
              <div style={{ fontSize:12.5, color:"rgba(255,255,255,0.65)", marginTop:4 }}>
                Joined PitchPass: {scout.joinDate}
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8, alignItems:"flex-end" }}>
              <div style={{ display:"flex", gap:12 }}>
                <div style={{ textAlign:"center", background:"rgba(255,255,255,0.18)", borderRadius:8, padding:"10px 18px" }}>
                  <div style={{ fontSize:22, fontWeight:700, color:"white" }}>{scout.placements}</div>
                  <div style={{ fontSize:10.5, color:"rgba(255,255,255,0.75)" }}>Placements</div>
                </div>
                <div style={{ textAlign:"center", background:"rgba(255,255,255,0.18)", borderRadius:8, padding:"10px 18px" }}>
                  <div style={{ fontSize:22, fontWeight:700, color:"white" }}>{scout.activePlayers}</div>
                  <div style={{ fontSize:10.5, color:"rgba(255,255,255,0.75)" }}>Active Players</div>
                </div>
                <div style={{ textAlign:"center", background:"rgba(255,255,255,0.18)", borderRadius:8, padding:"10px 18px" }}>
                  <div style={{ fontSize:22, fontWeight:700, color:"white" }}>{scout.commissionRate}%</div>
                  <div style={{ fontSize:10.5, color:"rgba(255,255,255,0.75)" }}>Comm. Rate</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div style={{ display:"flex", padding:"0 32px", borderBottom:`1px solid ${C.border}` }}>
          {[
            { id:"profile",       label:"Profile & Certification" },
            { id:"collaboration", label:"Collaboration Network" },
            { id:"pipeline",      label:"Player Pipeline" },
            { id:"commission",    label:"Commission Tracker" },
            { id:"licensing",     label:"Licensing Pathway" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding:"14px 16px", border:"none", background:"transparent",
              fontSize:13, fontWeight: tab === t.id ? 600 : 400,
              color: tab === t.id ? C.amber : C.slate,
              borderBottom: tab === t.id ? `2.5px solid ${C.amber}` : "2.5px solid transparent",
              cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.15s",
              marginBottom:"-1px", whiteSpace:"nowrap",
            }}>{t.label}</button>
          ))}
        </div>
      </Card>

      {/* ── TAB: PROFILE & CERTIFICATION ── */}
      {tab === "profile" && (
        <div className="fade-up" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>

          {/* Certification Progress */}
          <Card style={{ padding:26, gridColumn:"1 / -1" }}>
            <h3 style={{ fontSize:16, fontWeight:700, color:C.charcoal, marginBottom:20 }}>
              🏅 Certification Pathway — Point 2 of 9
            </h3>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
              {Object.entries(CS_TIERS).map(([key, tier]) => {
                const isCurrent = key === scout.tier;
                const isPast = tier.order < CS_TIERS[scout.tier].order;
                return (
                  <div key={key} style={{
                    border:`2px solid ${isCurrent ? tier.color : isPast ? tier.color + "60" : C.border}`,
                    borderRadius:12, padding:"18px 16px", textAlign:"center",
                    background: isCurrent ? tier.bg : isPast ? tier.bg + "80" : C.white,
                    opacity: isPast ? 0.85 : 1,
                    position:"relative",
                  }}>
                    {isCurrent && (
                      <div style={{
                        position:"absolute", top:-10, left:"50%", transform:"translateX(-50%)",
                        background:tier.color, color:"white", fontSize:10, fontWeight:700,
                        padding:"2px 10px", borderRadius:10, whiteSpace:"nowrap",
                      }}>CURRENT TIER</div>
                    )}
                    <div style={{ fontSize:28, marginBottom:8 }}>{tier.icon}</div>
                    <div style={{ fontSize:14, fontWeight:700, color:tier.color, marginBottom:6 }}>{tier.label}</div>
                    <div style={{ fontSize:11, color:C.slate, lineHeight:1.5 }}>
                      {key === "registered"  && "Identity verified · Code signed"}
                      {key === "verified"    && "Background check · References confirmed"}
                      {key === "certified"   && "3 education modules completed"}
                      {key === "elite"       && "3+ verified placements on platform"}
                    </div>
                    {isPast && (
                      <div style={{ marginTop:8, fontSize:12, color:tier.color, fontWeight:700 }}>✓ Achieved</div>
                    )}
                    {isCurrent && (
                      <div style={{ marginTop:8, fontSize:12, color:tier.color, fontWeight:700 }}>▶ Active</div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Next tier progress */}
            <div style={{ marginTop:22, padding:"16px 20px", background:C.amberLight, borderRadius:10, border:`1px solid ${C.amber}30` }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontSize:13, fontWeight:600, color:C.amberMid }}>Progress toward Elite tier</span>
                <span style={{ fontSize:13, fontWeight:700, color:C.amberMid }}>{scout.completedDeals} / 3 qualifying placements</span>
              </div>
              <ProgressBar pct={(scout.completedDeals / 3) * 100} color={C.amber} height={10} />
              <div style={{ fontSize:11.5, color:C.slate, marginTop:8 }}>
                1 more platform-verified placement needed to reach Elite tier.
              </div>
            </div>
          </Card>

          {/* Bio & Territory */}
          <Card style={{ padding:24 }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:C.charcoal, marginBottom:14 }}>📍 Profile & Territory</h3>
            <p style={{ fontSize:13.5, color:C.slate, lineHeight:1.65, marginBottom:16 }}>{scout.bio}</p>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {[
                { label:"Territory",    val:scout.territory },
                { label:"Experience",   val:scout.experience },
                { label:"Joined",       val:scout.joinDate },
                { label:"Platform ID",  val:`CS-2026-0${scout.id}41`, mono:true },
              ].map(f => (
                <div key={f.label} style={{ display:"flex", gap:10 }}>
                  <span style={{ fontSize:12, color:C.muted, minWidth:90, fontWeight:600 }}>{f.label}</span>
                  <span style={{ fontSize:13, color:C.charcoal, fontFamily: f.mono ? "'DM Mono', monospace" : undefined }}>{f.val}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Code of Conduct */}
          <Card style={{ padding:24 }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:C.charcoal, marginBottom:14 }}>⚖️ Code of Conduct — Point 9 of 9</h3>
            <div style={{ background:C.greenPale, borderRadius:8, padding:"12px 16px", marginBottom:14 }}>
              <div style={{ fontSize:13, fontWeight:700, color:C.green, marginBottom:6 }}>✅ Signed & Active</div>
              <div style={{ fontSize:12, color:C.greenMid }}>Signed on account activation · Jan 2026</div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {[
                "Never request upfront payment from players or families",
                "Never misrepresent status or agent offer",
                "Always notify academy before approaching players",
                "Disclose all activity to attached licensed agent",
                "Only operate under verified platform identity",
              ].map((rule, i) => (
                <div key={i} style={{ display:"flex", gap:8, fontSize:12.5, color:C.slate, alignItems:"flex-start" }}>
                  <span style={{ color:C.green, fontWeight:700, flexShrink:0 }}>✓</span>
                  {rule}
                </div>
              ))}
            </div>
            <div style={{ marginTop:14, fontSize:11.5, color:C.red, fontStyle:"italic" }}>
              Breach = immediate suspension and permanent ban at PitchPass's discretion.
            </div>
          </Card>

          {/* Education modules */}
          <Card style={{ padding:24, gridColumn:"1 / -1" }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:C.charcoal, marginBottom:14 }}>📚 Mandatory Education Modules</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:14 }}>
              {[
                { title:"FIFA Regulations for Community Scouts", desc:"FFAR overview, agent rules, compliance framework", completed:true },
                { title:"Player Rights & How to Protect Them",   desc:"Entitlements, exploitation red flags, advocacy", completed:true },
                { title:"Fraud Prevention & the PitchPass Code",  desc:"Bad actor scenarios, reporting, Code in practice", completed:true },
              ].map((m, i) => (
                <div key={i} style={{
                  border:`1.5px solid ${m.completed ? C.greenLight : C.border}`,
                  borderRadius:10, padding:"16px 18px",
                  background: m.completed ? C.greenPale : C.white,
                }}>
                  <div style={{ fontSize:20, marginBottom:8 }}>{m.completed ? "✅" : "⭕"}</div>
                  <div style={{ fontSize:13, fontWeight:600, color:m.completed ? C.green : C.charcoal, marginBottom:6 }}>{m.title}</div>
                  <div style={{ fontSize:12, color:C.slate, lineHeight:1.5 }}>{m.desc}</div>
                  {m.completed && (
                    <div style={{ marginTop:10, fontSize:11.5, color:C.greenMid, fontWeight:600 }}>
                      Certificate issued ✓
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: COLLABORATION NETWORK ── */}
      {tab === "collaboration" && (
        <div className="fade-up">

          {/* 30% floor notice */}
          <div style={{
            background:`linear-gradient(135deg, ${C.amberLight}, ${C.goldLight})`,
            border:`1.5px solid ${C.amber}60`,
            borderRadius:12, padding:"16px 22px", marginBottom:24,
            display:"flex", gap:16, alignItems:"center",
          }}>
            <div style={{ fontSize:28 }}>⚖️</div>
            <div>
              <div style={{ fontSize:14, fontWeight:700, color:C.amberMid }}>
                Platform-Enforced Commission Floor — Point 3 of 9
              </div>
              <div style={{ fontSize:13, color:C.slate, marginTop:4 }}>
                PitchPass guarantees a <strong>minimum 30% of the licensed agent's earned commission</strong> to you on every deal you originate. No agreement can be generated below this floor. You may negotiate upward from 30%.
              </div>
            </div>
            <div style={{ textAlign:"center", background:C.amber, color:"white", borderRadius:10, padding:"10px 20px", flexShrink:0 }}>
              <div style={{ fontSize:22, fontWeight:900 }}>30%</div>
              <div style={{ fontSize:10.5, fontWeight:700 }}>MINIMUM</div>
            </div>
          </div>

          {/* Active attachments */}
          <h3 style={{ fontSize:16, fontWeight:700, color:C.charcoal, marginBottom:14 }}>
            🤝 Active Agent Attachments
          </h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:32 }}>
            {scout.attachedAgents.map(aid => {
              const agent = agentById(aid);
              return (
                <Card key={aid} style={{ padding:22, border:`1.5px solid ${C.greenLight}40` }}>
                  <div style={{ display:"flex", gap:14, alignItems:"flex-start", marginBottom:14 }}>
                    <Avatar initials={agent.name.split(" ").map(n=>n[0]).join("")} size={48} color={C.green} />
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4, flexWrap:"wrap" }}>
                        <span style={{ fontSize:15, fontWeight:700 }}>{agent.name}</span>
                        <Badge color={C.green}>✓ FIFA Licensed</Badge>
                      </div>
                      <div style={{ fontSize:12.5, color:C.muted }}>{agent.firm} · {agent.speciality}</div>
                      <div style={{ fontSize:11, color:C.green, fontFamily:"'DM Mono',monospace", marginTop:3 }}>{agent.licNo}</div>
                    </div>
                    <div style={{ textAlign:"center" }}>
                      <div style={{ fontSize:20, fontWeight:700, color:C.green }}>{agent.score}</div>
                      <div style={{ fontSize:10, color:C.muted }}>Trust Score</div>
                    </div>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:14 }}>
                    {[
                      { label:"Clients",   val:agent.clients },
                      { label:"Deals",     val:agent.deals },
                      { label:"Territory", val:agent.territory || agent.speciality },
                    ].map(f => (
                      <div key={f.label} style={{ textAlign:"center", background:C.offWhite, borderRadius:6, padding:"8px 6px" }}>
                        <div style={{ fontSize:15, fontWeight:700, color:C.green }}>{f.val}</div>
                        <div style={{ fontSize:10.5, color:C.muted }}>{f.label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{
                    display:"flex", justifyContent:"space-between", alignItems:"center",
                    background:C.goldLight, borderRadius:8, padding:"10px 14px",
                  }}>
                    <div>
                      <div style={{ fontSize:12, fontWeight:700, color:C.amberMid }}>Your commission split</div>
                      <div style={{ fontSize:11.5, color:C.slate }}>Paid via escrow on deal completion</div>
                    </div>
                    <div style={{ fontSize:20, fontWeight:900, color:C.amber }}>{scout.commissionRate}%</div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Mutual Discovery - Point 8 */}
          <h3 style={{ fontSize:16, fontWeight:700, color:C.charcoal, marginBottom:8 }}>
            🔄 Incoming Proposals — Mutual Discovery (Point 8 of 9)
          </h3>
          <p style={{ fontSize:13, color:C.slate, marginBottom:16 }}>
            Licensed agents can also discover and invite you. Review proposals below — all include verified agent details and proposed commission terms.
          </p>
          <div style={{ display:"flex", flexDirection:"column", gap:14, marginBottom:32 }}>
            {AGENT_PROPOSALS.map(p => (
              <Card key={p.id} style={{ padding:22 }}>
                <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
                  <Avatar initials={p.agentName.split(" ").map(n=>n[0]).join("")} size={44} color={C.greenMid} />
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:4, flexWrap:"wrap" }}>
                      <span style={{ fontSize:14.5, fontWeight:700 }}>{p.agentName}</span>
                      <Badge color={C.green}>✓ FIFA Licensed</Badge>
                      <span style={{ fontSize:11, color:C.muted, fontFamily:"'DM Mono',monospace" }}>{p.licNo}</span>
                    </div>
                    <div style={{ fontSize:12.5, color:C.muted, marginBottom:8 }}>{p.firm} · Trust Score: {p.score}/100 · Territory: {p.territory}</div>
                    <div style={{ fontSize:13, color:C.slate, fontStyle:"italic", lineHeight:1.55 }}>"{p.note}"</div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:8, alignItems:"flex-end" }}>
                    <div style={{
                      background: p.proposed >= 30 ? C.goldLight : C.redLight,
                      border:`1.5px solid ${p.proposed >= 30 ? C.gold : C.red}60`,
                      borderRadius:8, padding:"8px 16px", textAlign:"center",
                    }}>
                      <div style={{ fontSize:20, fontWeight:900, color: p.proposed >= 30 ? C.amber : C.red }}>
                        {p.proposed}%
                      </div>
                      <div style={{ fontSize:10.5, color:C.muted }}>
                        {p.proposed >= 30 ? "Above floor ✓" : "BELOW 30% FLOOR ✗"}
                      </div>
                    </div>
                    {proposalAction[p.id] ? (
                      <Badge color={proposalAction[p.id] === "accepted" ? C.green : C.red}>
                        {proposalAction[p.id] === "accepted" ? "✓ Accepted" : "✗ Declined"}
                      </Badge>
                    ) : (
                      <div style={{ display:"flex", gap:6 }}>
                        <Btn variant="primary" style={{ fontSize:12, padding:"7px 14px" }}
                          onClick={() => setProposalAction(prev => ({...prev, [p.id]:"accepted"}))}>
                          Accept
                        </Btn>
                        <Btn variant="ghost" style={{ fontSize:12, padding:"7px 12px", color:C.red }}
                          onClick={() => setProposalAction(prev => ({...prev, [p.id]:"declined"}))}>
                          Decline
                        </Btn>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Scout Discovery tool - outbound search */}
          <Card style={{ padding:24, background:`linear-gradient(135deg, ${C.green}06, ${C.greenPale}40)` }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:C.green, marginBottom:8 }}>
              🔍 Find Licensed Agents to Work With
            </h3>
            <p style={{ fontSize:13, color:C.slate, marginBottom:16, lineHeight:1.55 }}>
              Search PitchPass's directory of licensed agents by speciality, territory, and trust score. Send them a collaboration proposal — your certified profile does the talking.
            </p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:12 }}>
              {AGENTS.filter(a => !scout.attachedAgents.includes(a.id)).map(agent => (
                <div key={agent.id} style={{
                  border:`1px solid ${C.border}`, borderRadius:10, padding:"14px 16px",
                  background:C.white, cursor:"pointer",
                }}>
                  <Avatar initials={agent.name.split(" ").map(n=>n[0]).join("")} size={36} color={C.green} />
                  <div style={{ fontSize:13, fontWeight:600, marginTop:8, marginBottom:2 }}>{agent.name}</div>
                  <div style={{ fontSize:11.5, color:C.muted }}>{agent.speciality}</div>
                  <div style={{ fontSize:11.5, color:C.muted, marginTop:2 }}>{agent.territory}</div>
                  <div style={{ fontSize:11, color:C.green, marginTop:4 }}>Score: {agent.score}/100</div>
                  <Btn variant="amberOut" style={{ marginTop:10, fontSize:11, padding:"6px 12px", width:"100%", justifyContent:"center" }}>
                    Send Proposal
                  </Btn>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: PLAYER PIPELINE ── */}
      {tab === "pipeline" && (
        <div className="fade-up">
          {/* Exclusivity rule notice - Point 5 */}
          <div style={{
            background:C.amberLight, border:`1.5px solid ${C.amber}50`,
            borderRadius:12, padding:"14px 20px", marginBottom:24,
            display:"flex", gap:12, alignItems:"flex-start",
          }}>
            <div style={{ fontSize:22 }}>🔒</div>
            <div>
              <div style={{ fontSize:13.5, fontWeight:700, color:C.amberMid }}>Player-Level Exclusivity Rule — Point 5 of 9</div>
              <div style={{ fontSize:12.5, color:C.slate, marginTop:4 }}>
                You may be attached to multiple licensed agents. However, each player must have exactly <strong>one designated agent</strong> per deal. This protects the player and keeps the accountability chain clean. The platform enforces this — dual-agent assignments are not permitted at the transaction level.
              </div>
            </div>
          </div>

          {/* Transparency notice - Point 6 */}
          <div style={{
            background:C.greenPale, border:`1.5px solid ${C.greenLight}60`,
            borderRadius:12, padding:"14px 20px", marginBottom:24,
            display:"flex", gap:12, alignItems:"flex-start",
          }}>
            <div style={{ fontSize:22 }}>👁️</div>
            <div>
              <div style={{ fontSize:13.5, fontWeight:700, color:C.green }}>Player Transparency — Point 6 of 9</div>
              <div style={{ fontSize:12.5, color:C.slate, marginTop:4 }}>
                Every player in your pipeline can see your full profile, your certification tier, <strong>all agents you're attached to</strong>, and the commission split arrangement — and they choose which agent they want to work with. Their selection is logged as a consent event on PitchPass.
              </div>
            </div>
          </div>

          <h3 style={{ fontSize:16, fontWeight:700, color:C.charcoal, marginBottom:16 }}>Active Player Pipeline</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {scout.pipeline.map(item => {
              const player = PLAYERS.find(p => p.id === item.playerId);
              const agent = agentById(item.agentId);
              return (
                <Card key={item.playerId} style={{ padding:22 }}>
                  <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
                    {/* Player info */}
                    <Avatar initials={player.img} size={48} color={C.greenMid} />
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap", marginBottom:6 }}>
                        <span style={{ fontSize:15.5, fontWeight:700 }}>{player.name}</span>
                        <StatusBadge status={player.status} />
                        {player.verified && <Badge color={C.green}>✓ Verified</Badge>}
                        {item.playerChose && <Badge color={C.gold}>⭐ Player's Choice</Badge>}
                      </div>
                      <div style={{ fontSize:12.5, color:C.muted }}>{player.pos} · Age {player.age} · {player.academy}</div>

                      {/* Agent designation — one per player */}
                      <div style={{
                        marginTop:12, padding:"10px 14px",
                        background:C.offWhite, borderRadius:8,
                        display:"flex", alignItems:"center", gap:10,
                      }}>
                        <Avatar initials={agent.name.split(" ").map(n=>n[0]).join("")} size={32} color={C.green} />
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:12.5, fontWeight:600 }}>Designated Agent: {agent.name}</div>
                          <div style={{ fontSize:11.5, color:C.muted }}>{agent.licNo} · {agent.speciality}</div>
                        </div>
                        <Badge color={C.green}>1 Agent Only ✓</Badge>
                      </div>

                      {/* Stage progress */}
                      <div style={{ marginTop:12 }}>
                        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                          {Object.keys(STAGE_LABELS).map(s => (
                            <span key={s} style={{
                              padding:"3px 10px", borderRadius:12, fontSize:11, fontWeight:600,
                              background: s === item.stage ? STAGE_COLORS[s] + "22" : C.offWhite,
                              color: s === item.stage ? STAGE_COLORS[s] : C.muted,
                              border: `1px solid ${s === item.stage ? STAGE_COLORS[s] + "60" : "transparent"}`,
                            }}>{s === item.stage ? "● " : "· "}{STAGE_LABELS[s]}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      <Btn variant="light" style={{ fontSize:12, padding:"7px 14px" }}>View Profile</Btn>
                      <Btn variant="ghost" style={{ fontSize:12, padding:"7px 14px" }}>Message</Btn>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB: COMMISSION TRACKER ── */}
      {tab === "commission" && (
        <div className="fade-up">
          {/* Escrow notice - Point 4 */}
          <div style={{
            background:`linear-gradient(135deg, ${C.green}08, ${C.greenPale}60)`,
            border:`1.5px solid ${C.greenLight}60`, borderRadius:12, padding:"18px 24px", marginBottom:24,
          }}>
            <h3 style={{ fontSize:14.5, fontWeight:700, color:C.green, marginBottom:8 }}>
              🔐 Dual Escrow Protection — Point 4 of 9
            </h3>
            <p style={{ fontSize:13, color:C.slate, lineHeight:1.6 }}>
              Your commission share is not paid directly by the agent. It flows through <strong>PitchPass's escrow system</strong> and is released <em>simultaneously</em> with the agent's share when a deal is confirmed. You never chase a payment. You never take an agent's word for what you're owed. Both payments are documented with a full audit trail.
            </p>
          </div>

          {/* Summary stats */}
          <div style={{ display:"flex", gap:14, marginBottom:28, flexWrap:"wrap" }}>
            <StatBox value="$6,860" label="Total Earned (Platform)" sub="All via escrow" icon="💰" color={C.green} />
            <StatBox value="$1,820" label="In Escrow (Pending)" sub="Deal closing Feb 2026" icon="🔐" color={C.amber} />
            <StatBox value="35%" label="Commission Rate" sub="Above 30% floor" icon="⚖️" color={C.gold} />
            <StatBox value="3" label="Completed Deals" sub="100% paid on time" icon="✅" color={C.greenMid} />
          </div>

          <h3 style={{ fontSize:16, fontWeight:700, color:C.charcoal, marginBottom:16 }}>Commission History</h3>
          <Card>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ background:C.offWhite }}>
                  {["Deal","Total Commission","Your Share (35%)","Date","Status"].map(h => (
                    <th key={h} style={{ padding:"12px 20px", textAlign:"left", fontSize:12, color:C.muted, fontWeight:600, letterSpacing:"0.04em", textTransform:"uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {scout.commissions.map((c, i) => (
                  <tr key={i} style={{ borderTop:`1px solid ${C.border}` }}>
                    <td style={{ padding:"14px 20px", fontSize:13.5, fontWeight:600 }}>{c.deal}</td>
                    <td style={{ padding:"14px 20px", fontSize:13.5, fontFamily:"'DM Mono',monospace" }}>${c.gross.toLocaleString()}</td>
                    <td style={{ padding:"14px 20px", fontSize:15, fontWeight:700, color:C.green, fontFamily:"'DM Mono',monospace" }}>${c.scoutShare.toLocaleString()}</td>
                    <td style={{ padding:"14px 20px", fontSize:12.5, color:C.muted }}>{c.date}</td>
                    <td style={{ padding:"14px 20px" }}>
                      {c.status === "paid" ? (
                        <Badge color={C.green}>✓ Paid via Escrow</Badge>
                      ) : (
                        <Badge color={C.amber}>🔐 In Escrow</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card style={{ marginTop:20, padding:"16px 22px", background:C.goldLight, border:`1px solid ${C.gold}40` }}>
            <div style={{ display:"flex", gap:16, alignItems:"center" }}>
              <div style={{ fontSize:28 }}>💡</div>
              <div>
                <div style={{ fontSize:13.5, fontWeight:700, color:C.amberMid, marginBottom:4 }}>Earnings History & Tax Reference</div>
                <div style={{ fontSize:13, color:C.slate }}>
                  Your complete earnings history is exportable as a PDF — useful for income documentation, tax records, and demonstrating financial activity when applying for the FIFA agent exam or formal business registration.
                </div>
              </div>
              <Btn variant="amberOut" style={{ fontSize:12.5, padding:"8px 16px", whiteSpace:"nowrap" }}>Export PDF</Btn>
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: LICENSING PATHWAY ── */}
      {tab === "licensing" && (
        <div className="fade-up">
          {/* Point 7 hero */}
          <div style={{
            background:`linear-gradient(135deg, ${C.green} 0%, ${C.greenMid} 100%)`,
            borderRadius:14, padding:"32px 36px", marginBottom:28, color:"white",
          }}>
            <div style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
              <div style={{ fontSize:48 }}>📜</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", gap:10, marginBottom:10, flexWrap:"wrap" }}>
                  <Badge color={C.gold} bg={C.gold + "30"}>Point 7 of 9 — Built-In Path to FIFA Licensing</Badge>
                  {scout.pursuingLicence && (
                    <span style={{ background:"rgba(255,255,255,0.2)", color:"white", fontSize:11, fontWeight:700, padding:"3px 12px", borderRadius:20, border:"1px solid rgba(255,255,255,0.35)" }}>
                      📚 Actively Pursuing FIFA Licence
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize:26, fontWeight:700, marginBottom:10 }}>Your Path to FIFA Licensing</h2>
                <p style={{ fontSize:14, opacity:0.88, lineHeight:1.65, maxWidth:600 }}>
                  PitchPass actively supports Community Scouts in pursuing their official FIFA agent licence. When you pass the exam, your entire PitchPass track record — Trust Score, transaction history, player ratings, and placements — automatically transfers to your new Licensed Agent profile. Nothing is lost. The journey is rewarded.
                </p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <Card style={{ padding:24, marginBottom:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <h3 style={{ fontSize:15.5, fontWeight:700, color:C.charcoal }}>Overall Licensing Progress</h3>
              <span style={{ fontSize:20, fontWeight:700, color:C.amber }}>{licenceProgress}%</span>
            </div>
            <ProgressBar pct={licenceProgress} color={C.amber} height={14} />
            <div style={{ fontSize:12.5, color:C.slate, marginTop:10 }}>
              On track for exam registration by Q3 2026 based on your current study pace.
            </div>
          </Card>

          {/* Study modules */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:20 }}>
            {[
              { title:"FIFA Football Agent Regulations (FFAR)", desc:"Full text study, annotated summaries, key articles breakdown", pct:65, icon:"📋" },
              { title:"Practice Examination Questions",          desc:"300+ questions aligned with FIFA's actual exam format, with explanations", pct:40, icon:"❓" },
              { title:"Exam Registration & Process",            desc:"Registration portal, dates, locations, fees, requirements", pct:80, icon:"🗓️" },
              { title:"Study Plan & Timeline Estimator",        desc:"Personalised timeline based on completion rate and target date", pct:50, icon:"📅" },
            ].map((m, i) => (
              <Card key={i} style={{ padding:22 }}>
                <div style={{ fontSize:28, marginBottom:10 }}>{m.icon}</div>
                <div style={{ fontSize:14, fontWeight:700, color:C.charcoal, marginBottom:6 }}>{m.title}</div>
                <div style={{ fontSize:12.5, color:C.slate, marginBottom:14, lineHeight:1.5 }}>{m.desc}</div>
                <ProgressBar pct={m.pct} color={C.green} />
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
                  <span style={{ fontSize:12, color:C.muted }}>Completion</span>
                  <span style={{ fontSize:12, fontWeight:600, color:C.green }}>{m.pct}%</span>
                </div>
              </Card>
            ))}
          </div>

          {/* When you pass */}
          <Card style={{ padding:24, background:`linear-gradient(135deg, ${C.goldLight}, ${C.amberLight})`, border:`1.5px solid ${C.gold}60` }}>
            <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
              <div style={{ fontSize:36 }}>🎓</div>
              <div>
                <h3 style={{ fontSize:16, fontWeight:700, color:C.amberMid, marginBottom:8 }}>When You Pass the FIFA Exam</h3>
                <p style={{ fontSize:13.5, color:C.slate, lineHeight:1.65, marginBottom:14 }}>
                  Your <strong>entire Community Scout track record transfers automatically</strong> to your new Licensed Agent profile. Your Trust Score, completed placements, player ratings, and platform reputation carry forward. Your profile will show: "Previously a PitchPass Community Scout — {scout.placements} placements, 2 years on platform."
                </p>
                <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                  {[
                    `${scout.placements} placements → Listed on Licensed Agent profile`,
                    "Trust Score 84 → Carries forward",
                    "Collaboration history → Full record preserved",
                    "Player ratings → Visible to prospective clients",
                  ].map((item, i) => (
                    <div key={i} style={{
                      background:"rgba(255,255,255,0.7)", borderRadius:8, padding:"8px 14px",
                      fontSize:12.5, color:C.amberMid, fontWeight:600,
                    }}>✓ {item}</div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
/* ─── PLAYER PROFILE (Updated with Agent Selection) ──────────────────────── */
const PlayerProfilePage = () => {
  const player = PLAYERS[0];
  const [tab, setTab] = useState("overview");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [agentConfirmed, setAgentConfirmed] = useState(false);

  // The community scout who introduced this player
  const introducingScout = COMMUNITY_SCOUTS[0];
  const scoutAgents = introducingScout.attachedAgents.map(id => AGENTS.find(a => a.id === id));

  return (
    <div style={{ maxWidth:1000, margin:"0 auto", padding:"32px 24px" }}>
      {/* Profile header */}
      <Card className="fade-up" style={{ overflow:"hidden", marginBottom:24 }}>
        <div style={{ background:`linear-gradient(135deg, ${C.green} 0%, ${C.greenMid} 100%)`, padding:"28px 32px" }}>
          <div style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
            <Avatar initials={player.img} size={80} color={C.greenMid} />
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                <Badge color={C.gold} bg={C.gold + "25"}>✓ ID Verified</Badge>
                <Badge color={C.greenLight} bg={C.greenLight + "25"}>⚽ Career Passport Active</Badge>
                <StatusBadge status={player.status} />
              </div>
              <h1 style={{ fontSize:30, color:"white", marginBottom:4 }}>{player.name}</h1>
              <div style={{ fontSize:14, color:"rgba(255,255,255,0.75)" }}>
                {player.pos} · Age {player.age} · {player.country} Nigeria · {player.academy}
              </div>
            </div>
            <Btn style={{ background:C.gold, color:"white" }}>📩 Contact (Via Agent)</Btn>
          </div>
        </div>

        <div style={{ display:"flex", borderBottom:`1px solid ${C.border}`, padding:"0 32px" }}>
          {[
            { id:"overview",      label:"Overview" },
            { id:"stats",         label:"Stats & Video" },
            { id:"history",       label:"Career History" },
            { id:"agent-select",  label:"Choose My Agent ⭐" },
            { id:"documents",     label:"Documents" },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding:"14px 16px", border:"none", background:"transparent",
              fontSize:13, fontWeight: tab === t.id ? 600 : 400,
              color: tab === t.id ? C.green : C.slate,
              borderBottom: tab === t.id ? `2.5px solid ${C.green}` : "2.5px solid transparent",
              cursor:"pointer", fontFamily:"'DM Sans', sans-serif", transition:"all 0.15s",
              marginBottom:"-1px", whiteSpace:"nowrap",
            }}>{t.label}</button>
          ))}
        </div>
      </Card>

      {tab === "overview" && (
        <div className="fade-up" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
          <Card style={{ padding:24 }}>
            <h3 style={{ fontSize:16, marginBottom:16, color:C.charcoal }}>Season Stats</h3>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                { label:"Goals",   val:player.goals,  icon:"⚽" },
                { label:"Assists", val:player.assists, icon:"🎯" },
                { label:"Rating",  val:player.rating,  icon:"⭐" },
                { label:"Apps",    val:22,             icon:"📋" },
              ].map(s => (
                <div key={s.label} style={{ background:C.offWhite, borderRadius:8, padding:"14px 16px" }}>
                  <div style={{ fontSize:22 }}>{s.icon}</div>
                  <div style={{ fontSize:24, fontWeight:700, fontFamily:"'Playfair Display',serif", color:C.green }}>{s.val}</div>
                  <div style={{ fontSize:11.5, color:C.muted }}>{s.label}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card style={{ padding:24 }}>
            <h3 style={{ fontSize:16, marginBottom:16, color:C.charcoal }}>⚽ Career Passport</h3>
            <div style={{ position:"relative", paddingLeft:20 }}>
              <div style={{ position:"absolute", left:7, top:6, bottom:6, width:2, background:C.border }} />
              {[
                { date:"2024–Present", club:"Lagos Elite FC Academy",  country:"🇳🇬" },
                { date:"2022–2024",    club:"Festus Okonkwo FC Youth", country:"🇳🇬" },
                { date:"2020–2022",    club:"Surulere SC Grassroots",  country:"🇳🇬" },
              ].map((h, i) => (
                <div key={i} style={{ display:"flex", gap:12, marginBottom:16, alignItems:"flex-start" }}>
                  <div style={{ width:14, height:14, borderRadius:"50%",
                    background: i === 0 ? C.green : C.border,
                    border:`2.5px solid ${i === 0 ? C.green : C.muted}`,
                    flexShrink:0, marginTop:2, position:"relative", left:"-7px", zIndex:1 }} />
                  <div>
                    <div style={{ fontSize:12.5, fontWeight:600 }}>{h.country} {h.club}</div>
                    <div style={{ fontSize:11.5, color:C.muted }}>{h.date}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background:C.greenPale, borderRadius:8, padding:"10px 14px" }}>
              <div style={{ fontSize:12, color:C.green, fontWeight:600 }}>✅ Development history verified & locked</div>
              <div style={{ fontSize:11.5, color:C.greenMid }}>Solidarity payment entitlements trackable</div>
            </div>
          </Card>

          <Card style={{ padding:24 }}>
            <h3 style={{ fontSize:16, marginBottom:16, color:C.charcoal }}>🤝 Representation</h3>
            <div style={{ background:C.amberLight, border:`1.5px dashed ${C.amber}`, borderRadius:8, padding:"14px 16px", textAlign:"center" }}>
              <div style={{ fontSize:13, color:C.amber, fontWeight:600, marginBottom:4 }}>⚠️ Currently Unrepresented</div>
              <div style={{ fontSize:12, color:C.slate, marginBottom:12, lineHeight:1.5 }}>
                Introduced by Community Scout Emeka Chukwu — <strong>you can choose your agent below.</strong>
              </div>
              <Btn variant="amberOut" style={{ fontSize:12.5, padding:"8px 16px" }} onClick={() => setTab("agent-select")}>
                ⭐ Choose My Agent
              </Btn>
            </div>
          </Card>

          <Card style={{ padding:24 }}>
            <h3 style={{ fontSize:16, marginBottom:14, color:C.charcoal }}>📚 Your Rights</h3>
            {[
              "An agent earns commission ONLY after securing your contract",
              "You have the right to a written agreement before anything is signed",
              "Your community scout's commission comes from the agent's share — never from you",
              "You can verify any agent's licence here on PitchPass for free",
            ].map((r, i) => (
              <div key={i} style={{ display:"flex", gap:10, marginBottom:10 }}>
                <div style={{ color:C.greenLight, fontWeight:700, flexShrink:0 }}>✓</div>
                <div style={{ fontSize:13, color:C.slate, lineHeight:1.55 }}>{r}</div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* ─── AGENT SELECTION TAB — Point 6 ─── */}
      {tab === "agent-select" && (
        <div className="fade-up">
          {/* Explanation banner */}
          <div style={{
            background:`linear-gradient(135deg, ${C.amberLight}, ${C.goldLight})`,
            border:`1.5px solid ${C.amber}50`, borderRadius:14, padding:"24px 28px", marginBottom:28,
          }}>
            <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
              <div style={{ fontSize:36 }}>⭐</div>
              <div>
                <h2 style={{ fontSize:20, fontWeight:700, color:C.amberMid, marginBottom:8 }}>
                  Choose Your Agent — Point 6 of 9
                </h2>
                <p style={{ fontSize:14, color:C.slate, lineHeight:1.65, marginBottom:12 }}>
                  You were introduced to PitchPass by <strong>Community Scout Emeka Chukwu (Certified ⬡)</strong>. He works with {scoutAgents.length} licensed agents on the platform. Below you can see their full verified profiles — Trust Scores, transaction histories, client reviews, and specialities. <strong>You choose who you want to represent you.</strong>
                </p>
                <p style={{ fontSize:13, color:C.amberMid, fontWeight:600 }}>
                  Your selection is recorded as a formal consent event on PitchPass. You are not locked in until you sign a representation agreement.
                </p>
              </div>
            </div>
          </div>

          {/* Community Scout info */}
          <Card style={{ padding:20, marginBottom:24, border:`1.5px solid ${C.amber}40` }}>
            <div style={{ display:"flex", gap:14, alignItems:"center" }}>
              <Avatar initials={introducingScout.initials} size={52} color={C.amberMid} />
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:4, flexWrap:"wrap" }}>
                  <span style={{ fontSize:15.5, fontWeight:700 }}>{introducingScout.name}</span>
                  <TierBadge tier={introducingScout.tier} />
                  <Badge color={C.green}>⚖️ Code Signed</Badge>
                </div>
                <div style={{ fontSize:13, color:C.slate }}>{introducingScout.territory} · {introducingScout.experience}</div>
                <div style={{ fontSize:12.5, color:C.muted, marginTop:4 }}>
                  {introducingScout.placements} prior placements on PitchPass · Commission: {introducingScout.commissionRate}% of agent's earned fee · Paid via escrow
                </div>
              </div>
              <div style={{ textAlign:"center", background:C.offWhite, borderRadius:10, padding:"12px 20px" }}>
                <div style={{ fontSize:11, color:C.muted, marginBottom:2 }}>Platform ID</div>
                <div style={{ fontSize:12, fontWeight:600, fontFamily:"'DM Mono',monospace", color:C.charcoal }}>
                  CS-2026-0141
                </div>
              </div>
            </div>
          </Card>

          {/* Agent cards — player chooses */}
          <h3 style={{ fontSize:16, fontWeight:700, color:C.charcoal, marginBottom:16 }}>
            Agents You Can Work With Through Emeka's Network
          </h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:28 }}>
            {scoutAgents.map(agent => {
              const isSelected = selectedAgent === agent.id;
              return (
                <Card key={agent.id} style={{
                  padding:24,
                  border: isSelected ? `2px solid ${C.green}` : `1.5px solid ${C.border}`,
                  boxShadow: isSelected ? `0 4px 24px ${C.green}25` : undefined,
                  transition:"all 0.2s",
                  cursor:"pointer",
                }} onClick={() => setSelectedAgent(isSelected ? null : agent.id)}>
                  {/* Agent header */}
                  <div style={{ display:"flex", gap:14, alignItems:"flex-start", marginBottom:16 }}>
                    <Avatar initials={agent.name.split(" ").map(n=>n[0]).join("")} size={54} color={C.green} />
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4, flexWrap:"wrap" }}>
                        <span style={{ fontSize:16, fontWeight:700 }}>{agent.name}</span>
                        <Badge color={C.green}>✓ FIFA Licensed</Badge>
                        {isSelected && <Badge color={C.gold}>⭐ Your Choice</Badge>}
                      </div>
                      <div style={{ fontSize:12.5, color:C.muted }}>{agent.firm}</div>
                      <div style={{ fontSize:11.5, color:C.green, fontFamily:"'DM Mono',monospace", marginTop:3 }}>{agent.licNo}</div>
                    </div>
                    <div style={{
                      background: isSelected ? C.green : C.offWhite,
                      color: isSelected ? "white" : C.charcoal,
                      borderRadius:10, padding:"10px 16px", textAlign:"center",
                      transition:"all 0.2s",
                    }}>
                      <div style={{ fontSize:22, fontWeight:700 }}>{agent.score}</div>
                      <div style={{ fontSize:10, opacity:0.75 }}>Trust Score</div>
                    </div>
                  </div>

                  {/* Stats grid */}
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:16 }}>
                    {[
                      { label:"Clients",   val:agent.clients },
                      { label:"Deals Done", val:agent.deals },
                      { label:"Experience", val:agent.exp },
                    ].map(f => (
                      <div key={f.label} style={{ background:C.offWhite, borderRadius:8, padding:"10px 12px", textAlign:"center" }}>
                        <div style={{ fontSize:16, fontWeight:700, color:C.green }}>{f.val}</div>
                        <div style={{ fontSize:10.5, color:C.muted }}>{f.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Speciality & territory */}
                  <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
                    <Badge color={C.greenMid}>🌍 {agent.speciality}</Badge>
                    <Badge color={C.slate}>📍 {agent.territory}</Badge>
                  </div>

                  {/* Commission info — key protection */}
                  <div style={{
                    background: isSelected ? C.greenPale : C.offWhite,
                    borderRadius:8, padding:"10px 14px",
                    border:`1px solid ${isSelected ? C.greenLight : "transparent"}`,
                  }}>
                    <div style={{ fontSize:12, fontWeight:600, color:isSelected ? C.green : C.slate, marginBottom:2 }}>
                      Commission structure
                    </div>
                    <div style={{ fontSize:12, color:C.slate }}>
                      Agent earns max 3% of your salary (FFAR cap) · Only <em>after</em> your contract is signed ·
                      Emeka's {introducingScout.commissionRate}% share comes from the agent's fee — <strong>not from you</strong>
                    </div>
                  </div>

                  <div style={{ marginTop:16 }}>
                    <Btn
                      variant={isSelected ? "primary" : "outline"}
                      style={{ width:"100%", justifyContent:"center" }}
                      onClick={(e) => { e.stopPropagation(); setSelectedAgent(agent.id); }}
                    >
                      {isSelected ? "✓ Selected" : "Choose This Agent"}
                    </Btn>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Confirm selection */}
          {selectedAgent && !agentConfirmed && (
            <Card style={{ padding:24, border:`2px solid ${C.green}`, animation:"fadeUp 0.3s ease both" }}>
              <div style={{ display:"flex", gap:16, alignItems:"center" }}>
                <div style={{ fontSize:32 }}>✅</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:15.5, fontWeight:700, color:C.green, marginBottom:4 }}>
                    Confirm Your Choice: {AGENTS.find(a => a.id === selectedAgent)?.name}
                  </div>
                  <div style={{ fontSize:13, color:C.slate, lineHeight:1.6 }}>
                    By confirming, your selection is logged on PitchPass as a consent event. You are not signing a representation agreement yet — that comes next, and you must read and understand it fully before signing.
                  </div>
                </div>
                <Btn variant="primary" style={{ padding:"12px 24px" }}
                  onClick={() => setAgentConfirmed(true)}>
                  Confirm Selection
                </Btn>
              </div>
            </Card>
          )}

          {agentConfirmed && (
            <Card style={{
              padding:24, border:`2px solid ${C.greenLight}`,
              background:C.greenPale, animation:"fadeUp 0.3s ease both",
            }}>
              <div style={{ display:"flex", gap:16, alignItems:"center" }}>
                <div style={{ fontSize:36 }}>🎉</div>
                <div>
                  <div style={{ fontSize:16, fontWeight:700, color:C.green, marginBottom:6 }}>
                    Selection confirmed — {AGENTS.find(a => a.id === selectedAgent)?.name}
                  </div>
                  <div style={{ fontSize:13, color:C.greenMid }}>
                    Your choice has been logged on PitchPass with a timestamp. The agent and Community Scout have been notified. Next step: review and sign your representation agreement through the platform's contract engine.
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "stats" && (
        <Card className="fade-up" style={{ padding:28 }}>
          <h3 style={{ fontSize:18, marginBottom:20 }}>📹 Video Vault & Performance Data</h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16, marginBottom:24 }}>
            {["Match Highlights – Mar 1","Training Session – Feb 28","Goals Compilation – 2025/26"].map(v => (
              <div key={v} style={{
                background:C.charcoal, borderRadius:10, aspectRatio:"16/9",
                display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                cursor:"pointer", gap:8, color:"white",
              }}>
                <div style={{ fontSize:32 }}>▶️</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", textAlign:"center", padding:"0 12px" }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", gap:16 }}>
            {[
              { label:"Sprint Speed",  val:"34.2 km/h", icon:"⚡" },
              { label:"Pass Accuracy", val:"87%",       icon:"🎯" },
              { label:"Distance/Game", val:"10.8 km",   icon:"🏃" },
              { label:"Duels Won",     val:"68%",       icon:"💪" },
            ].map(s => (
              <div key={s.label} style={{ flex:1, background:C.offWhite, borderRadius:8, padding:"14px 16px", textAlign:"center" }}>
                <div style={{ fontSize:22 }}>{s.icon}</div>
                <div style={{ fontSize:18, fontWeight:700, color:C.green }}>{s.val}</div>
                <div style={{ fontSize:11, color:C.muted }}>{s.label}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "history" && (
        <Card className="fade-up" style={{ padding:28 }}>
          <h3 style={{ fontSize:18, marginBottom:20 }}>📋 Full Career History</h3>
          <div style={{ marginTop:20 }}>
            {[
              { date:"Aug 2024–Present",  club:"Lagos Elite FC Academy",    reg:"REG-2024-LGA-01891", country:"🇳🇬", type:"Current" },
              { date:"Jan 2022–Jul 2024", club:"Festus Okonkwo FC Youth",   reg:"REG-2022-FKO-00342", country:"🇳🇬", type:"Previous" },
              { date:"Sep 2020–Dec 2021", club:"Surulere SC Grassroots",    reg:"REG-2020-SUR-00118", country:"🇳🇬", type:"Previous" },
            ].map((h, i) => (
              <div key={i} style={{
                display:"flex", gap:16, padding:"16px 0", alignItems:"center",
                borderBottom: i < 2 ? `1px solid ${C.border}` : "none",
              }}>
                <div style={{ width:40, height:40, borderRadius:"50%",
                  background: i === 0 ? C.green : C.greenPale,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:18, flexShrink:0 }}>{h.country}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14.5, fontWeight:600 }}>{h.club}</div>
                  <div style={{ fontSize:12, color:C.muted }}>{h.date}</div>
                  <div style={{ fontSize:11, color:C.green, fontFamily:"'DM Mono',monospace", marginTop:2 }}>{h.reg}</div>
                </div>
                <Badge color={i === 0 ? C.green : C.muted}>{h.type}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "documents" && (
        <Card className="fade-up" style={{ padding:28 }}>
          <h3 style={{ fontSize:18, marginBottom:20 }}>📄 Document Wallet</h3>
          <div style={{ background:C.greenPale, borderRadius:8, padding:"12px 16px", marginBottom:20, fontSize:13, color:C.green }}>
            🔒 All documents are encrypted, timestamped, and controlled by you. Only parties with an active contract relationship can access them.
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[
              { name:"National ID (NIN Verified)", date:"Uploaded Jan 2025", status:"verified", icon:"🪪" },
              { name:"Academy Registration Certificate", date:"Uploaded Aug 2024", status:"verified", icon:"📜" },
              { name:"FIFA Representation Agreement", date:"Not yet signed", status:"pending", icon:"🤝" },
              { name:"Medical Clearance Form", date:"Uploaded Oct 2024", status:"verified", icon:"🏥" },
            ].map(d => (
              <div key={d.name} style={{ border:`1px solid ${C.border}`, borderRadius:8, padding:"14px 16px", display:"flex", gap:12, alignItems:"center" }}>
                <div style={{ fontSize:24 }}>{d.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600 }}>{d.name}</div>
                  <div style={{ fontSize:11.5, color:C.muted }}>{d.date}</div>
                </div>
                <Badge color={d.status === "verified" ? C.green : C.amber}>
                  {d.status === "verified" ? "✓ Verified" : "Pending"}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
/* ─── VERIFY PAGE ────────────────────────────────────────────────────────── */
const VerifyPage = () => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [foundAgent, setFoundAgent] = useState(null);

  const handleVerify = () => {
    if (!query.trim()) return;
    setLoading(true); setResult(null);
    setTimeout(() => {
      const match = AGENTS.find(a =>
        a.name.toLowerCase().includes(query.toLowerCase()) ||
        a.licNo.toLowerCase().includes(query.toLowerCase()) ||
        a.firm.toLowerCase().includes(query.toLowerCase())
      );
      setFoundAgent(match || null);
      setResult(match ? "found" : "not-found");
      setLoading(false);
    }, 1800);
  };

  return (
    <div style={{ maxWidth:780, margin:"0 auto", padding:"48px 24px" }}>
      <div className="fade-up" style={{ textAlign:"center", marginBottom:40 }}>
        <div style={{ fontSize:48, marginBottom:12 }}>🛡️</div>
        <h1 style={{ fontSize:38, color:C.green, marginBottom:12 }}>Verify an Agent</h1>
        <p style={{ fontSize:15.5, color:C.slate, lineHeight:1.65, maxWidth:520, margin:"0 auto" }}>
          Before signing anything or paying anything, verify that your agent holds a valid FIFA football agent licence. Also check if a Community Scout is Certified. This check is <strong>always free</strong>.
        </p>
      </div>

      <div className="fade-up-2" style={{
        background:C.redLight, border:`1.5px solid ${C.red}40`,
        borderRadius:12, padding:"16px 22px", marginBottom:32,
        display:"flex", alignItems:"flex-start", gap:14,
      }}>
        <span style={{ fontSize:22, flexShrink:0 }}>🚨</span>
        <div>
          <div style={{ fontSize:14, fontWeight:700, color:C.red, marginBottom:4 }}>
            THE GOLDEN RULE — Never pay an agent or community scout upfront
          </div>
          <div style={{ fontSize:13, color:"#7B2D2D", lineHeight:1.6 }}>
            A legitimate, licensed FIFA agent — or a PitchPass Community Scout — <strong>never</strong> asks a player for money before securing a contract. Any upfront fee request is a red flag, regardless of how convincing the documentation looks.
          </div>
        </div>
      </div>

      <Card className="fade-up-3" style={{ padding:28 }}>
        <div style={{ fontSize:13.5, fontWeight:600, color:C.slate, marginBottom:10 }}>
          Enter an agent's name, FIFA licence number, or agency name:
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); setResult(null); }}
            onKeyDown={e => e.key === "Enter" && handleVerify()}
            placeholder='e.g. "Folake Adewale" or "FIFA-NG-2023-0142"'
            style={{
              flex:1, padding:"12px 16px", borderRadius:8, fontSize:14,
              border:`1.5px solid ${C.border}`, outline:"none",
              fontFamily:"'DM Sans', sans-serif", color:C.charcoal,
            }}
          />
          <Btn onClick={handleVerify} disabled={!query.trim() || loading} style={{ minWidth:120 }}>
            {loading ? "Checking…" : "Verify Now"}
          </Btn>
        </div>

        {loading && (
          <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:20, color:C.slate, fontSize:13 }}>
            <div style={{ width:18, height:18, border:`2px solid ${C.border}`,
              borderTopColor:C.green, borderRadius:"50%", animation:"spin 0.7s linear infinite" }} />
            Checking against FIFA's live agent registry…
          </div>
        )}

        {result === "found" && foundAgent && (
          <div style={{ marginTop:24, animation:"fadeUp 0.4s ease both" }}>
            <div style={{
              background:C.greenPale, border:`1.5px solid ${C.greenLight}`,
              borderRadius:10, padding:"16px 20px", marginBottom:16,
              display:"flex", alignItems:"center", gap:10,
            }}>
              <span style={{ fontSize:20 }}>✅</span>
              <div>
                <div style={{ fontSize:14, fontWeight:700, color:C.green }}>Verified — Licence Confirmed</div>
                <div style={{ fontSize:12.5, color:C.greenMid }}>This agent holds an active FIFA football agent licence</div>
              </div>
            </div>
            <div style={{ background:C.white, border:`1.5px solid ${C.border}`, borderRadius:10, overflow:"hidden" }}>
              <div style={{ background:C.green, padding:"14px 20px", display:"flex", alignItems:"center", gap:14 }}>
                <Avatar initials={foundAgent.name.split(" ").map(n=>n[0]).join("")} size={46} color={C.greenMid} />
                <div>
                  <div style={{ fontSize:17, fontWeight:700, color:"white" }}>{foundAgent.name}</div>
                  <div style={{ fontSize:12.5, color:"rgba(255,255,255,0.75)" }}>{foundAgent.firm}</div>
                </div>
                <div style={{ marginLeft:"auto" }}>
                  <div style={{ background:C.gold, color:"white", fontSize:11.5, fontWeight:700, padding:"4px 12px", borderRadius:20 }}>FIFA LICENSED ✓</div>
                </div>
              </div>
              <div style={{ padding:"18px 20px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                {[
                  { label:"Licence Number",  val:foundAgent.licNo },
                  { label:"Experience",      val:foundAgent.exp },
                  { label:"Active Clients",  val:foundAgent.clients },
                  { label:"Completed Deals", val:foundAgent.deals },
                  { label:"Platform Score",  val:`${foundAgent.score}/100` },
                  { label:"Speciality",      val:foundAgent.speciality },
                ].map(f => (
                  <div key={f.label}>
                    <div style={{ fontSize:11, color:C.muted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.04em" }}>{f.label}</div>
                    <div style={{ fontSize:14, fontWeight:600, color:C.charcoal, marginTop:2 }}>{f.val}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding:"12px 20px", background:C.offWhite, borderTop:`1px solid ${C.border}`, fontSize:12, color:C.slate }}>
                ℹ️ Licence last verified: {new Date().toLocaleDateString("en-GB")} · Re-checked every 90 days
              </div>
            </div>
          </div>
        )}

        {result === "not-found" && (
          <div style={{ marginTop:24, animation:"fadeUp 0.4s ease both" }}>
            <div style={{ background:C.redLight, border:`1.5px solid ${C.red}40`, borderRadius:10, padding:"20px 22px" }}>
              <div style={{ display:"flex", alignItems:"flex-start", gap:12, marginBottom:14 }}>
                <span style={{ fontSize:24, flexShrink:0 }}>❌</span>
                <div>
                  <div style={{ fontSize:15, fontWeight:700, color:C.red, marginBottom:4 }}>Not Found — No Matching FIFA Licence</div>
                  <div style={{ fontSize:13.5, color:"#7B2D2D", lineHeight:1.6 }}>
                    We searched FIFA's live agent registry and found no licence matching <strong>"{query}"</strong>. This individual is not registered on PitchPass.
                  </div>
                </div>
              </div>
              <div style={{ background:"rgba(192,57,43,0.08)", borderRadius:8, padding:"12px 16px", marginBottom:16 }}>
                <div style={{ fontSize:13, fontWeight:600, color:C.red, marginBottom:8 }}>⛔ Do not:</div>
                {["Pay any amount of money (₦ or foreign currency)", "Sign any document they present", "Travel to any country on their invitation"].map(d => (
                  <div key={d} style={{ fontSize:12.5, color:"#7B2D2D", marginBottom:4 }}>• {d}</div>
                ))}
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <Btn variant="danger" style={{ fontSize:12.5, padding:"8px 16px" }}>🚨 Report This Contact</Btn>
                <Btn variant="outline" style={{ color:C.red, border:`1.5px solid ${C.red}`, fontSize:12.5, padding:"8px 16px" }}>📞 Contact NFF</Btn>
              </div>
            </div>
          </div>
        )}
      </Card>

      <div className="fade-up-4" style={{ marginTop:36 }}>
        <h3 style={{ fontSize:16, color:C.charcoal, marginBottom:14 }}>🔒 Verified Licensed Agents on PitchPass</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {AGENTS.map(a => (
            <Card key={a.id} style={{ padding:"14px 18px", display:"flex", alignItems:"center", gap:14, cursor:"pointer" }}
              onClick={() => { setQuery(a.name); setResult(null); }}>
              <Avatar initials={a.name.split(" ").map(n=>n[0]).join("")} size={40} color={C.green} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13.5, fontWeight:600 }}>{a.name}</div>
                <div style={{ fontSize:11.5, color:C.muted }}>{a.firm}</div>
                <div style={{ fontSize:11, color:C.green, fontFamily:"'DM Mono',monospace", marginTop:2 }}>{a.licNo}</div>
              </div>
              <div style={{ background:C.greenPale, color:C.green, fontSize:11, fontWeight:700, padding:"3px 9px", borderRadius:10 }}>✓ {a.score}/100</div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── DISCOVERY PAGE ─────────────────────────────────────────────────────── */
const DiscoveryPage = () => {
  const [filters, setFilters] = useState({ pos:"", status:"", country:"" });
  const [selected, setSelected] = useState(null);

  const filtered = PLAYERS.filter(p => {
    if (filters.pos    && !p.pos.toLowerCase().includes(filters.pos.toLowerCase())) return false;
    if (filters.status && p.status !== filters.status) return false;
    if (filters.country && !p.country.includes(filters.country)) return false;
    return true;
  });

  return (
    <div style={{ display:"flex", height:"calc(100vh - 62px)" }}>
      <div style={{ width:240, background:C.white, borderRight:`1px solid ${C.border}`, padding:"24px 18px", overflowY:"auto", flexShrink:0 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:"0.06em", textTransform:"uppercase", marginBottom:16 }}>Filters</div>
        {[
          { label:"Position", key:"pos", opts:["","Attacking Midfielder","Centre Forward","Central Midfielder","Left Winger","Centre Back","Defensive Midfielder"], labels:["All Positions","Att. Midfielder","Centre Forward","Cent. Midfielder","Left Winger","Centre Back","Def. Midfielder"] },
          { label:"Status", key:"status", opts:["","available","contracted","expiring"], labels:["All Statuses","Available","Contracted","Expiring Soon"] },
        ].map(f => (
          <div key={f.key} style={{ marginBottom:18 }}>
            <div style={{ fontSize:12, fontWeight:600, color:C.slate, marginBottom:6 }}>{f.label}</div>
            <select value={filters[f.key]} onChange={e => setFilters(p => ({...p, [f.key]:e.target.value}))}
              style={{ width:"100%", padding:"8px 10px", borderRadius:7, border:`1px solid ${C.border}`, fontSize:12.5, fontFamily:"'DM Sans',sans-serif", color:C.charcoal, background:C.white, cursor:"pointer" }}>
              {f.opts.map((o,i) => <option key={o} value={o}>{f.labels[i]}</option>)}
            </select>
          </div>
        ))}
        <div style={{ marginBottom:18 }}>
          <div style={{ fontSize:12, fontWeight:600, color:C.slate, marginBottom:6 }}>Country</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {["","🇳🇬","🇬🇭","🇸🇳"].map((c) => (
              <button key={c} onClick={() => setFilters(p => ({...p, country:c}))} style={{
                padding:"5px 10px", borderRadius:20, fontSize:13,
                background: filters.country === c ? C.green : C.offWhite,
                color: filters.country === c ? "white" : C.slate,
                border:`1px solid ${filters.country === c ? C.green : C.border}`,
                cursor:"pointer", fontFamily:"'DM Sans',sans-serif",
              }}>{c || "All"}</button>
            ))}
          </div>
        </div>
        <div style={{ marginTop:24, padding:"12px 14px", background:C.greenPale, borderRadius:8 }}>
          <div style={{ fontSize:12, fontWeight:700, color:C.green, marginBottom:4 }}>💡 Agent Info</div>
          <div style={{ fontSize:11.5, color:C.greenMid, lineHeight:1.5 }}>Player contact details only revealed after a formal interest notice is filed through the platform.</div>
        </div>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:"24px 24px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
          <div>
            <h2 style={{ fontSize:22, color:C.charcoal }}>Talent Discovery</h2>
            <div style={{ fontSize:13, color:C.muted }}>{filtered.length} verified players</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <Badge color={C.green}>🛡️ All players ID-verified</Badge>
            <Badge color={C.amber}>🤝 Some via Community Scouts</Badge>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))", gap:16 }}>
          {filtered.map(p => (
            <Card key={p.id} style={{ overflow:"hidden", cursor:"pointer", transition:"transform 0.2s, box-shadow 0.2s",
              transform: selected?.id === p.id ? "scale(1.02)" : "scale(1)",
              boxShadow: selected?.id === p.id ? `0 8px 30px ${C.green}30` : undefined,
              border: selected?.id === p.id ? `1.5px solid ${C.green}` : undefined,
            }} onClick={() => setSelected(selected?.id === p.id ? null : p)}>
              <div style={{ background:`linear-gradient(135deg, ${C.green}, ${C.greenMid})`, padding:"18px 18px 12px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <Avatar initials={p.img} size={48} color={C.greenMid} />
                  <div style={{ textAlign:"right" }}>
                    <StatusBadge status={p.status} />
                    <div style={{ fontSize:22, marginTop:4 }}>{p.country}</div>
                  </div>
                </div>
                <div style={{ fontSize:16.5, fontWeight:700, color:"white", marginTop:10 }}>{p.name}</div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,0.72)" }}>{p.pos} · Age {p.age}</div>
              </div>
              <div style={{ padding:"14px 18px" }}>
                <div style={{ fontSize:11.5, color:C.slate, marginBottom:12 }}>🏫 {p.academy}</div>
                <div style={{ display:"flex", gap:12, marginBottom:14 }}>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ fontSize:18, fontWeight:700, color:C.green }}>{p.goals}</div>
                    <div style={{ fontSize:10, color:C.muted }}>Goals</div>
                  </div>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ fontSize:18, fontWeight:700, color:C.green }}>{p.assists}</div>
                    <div style={{ fontSize:10, color:C.muted }}>Assists</div>
                  </div>
                  <div style={{ textAlign:"center" }}>
                    <div style={{ fontSize:18, fontWeight:700, color:C.gold }}>{p.rating}</div>
                    <div style={{ fontSize:10, color:C.muted }}>Rating</div>
                  </div>
                  <div style={{ marginLeft:"auto", display:"flex", alignItems:"center" }}>
                    <div style={{ background:`linear-gradient(135deg, ${C.gold}, ${C.amber})`, color:"white", fontSize:12, fontWeight:700, padding:"4px 10px", borderRadius:20 }}>{p.rating} ⭐</div>
                  </div>
                </div>
                {selected?.id === p.id ? (
                  <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:12 }}>
                    <div style={{ fontSize:12, color:C.slate, marginBottom:10 }}>📹 Video available · 📊 Full stats in profile</div>
                    <div style={{ display:"flex", gap:8 }}>
                      <Btn variant="primary" style={{ flex:1, fontSize:12, padding:"8px 10px", justifyContent:"center" }}>📩 Send Interest</Btn>
                      <Btn variant="outline" style={{ fontSize:12, padding:"8px 12px" }}>⭐ Watch</Btn>
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize:12, color:C.muted, textAlign:"center", padding:"6px 0" }}>Click to view options</div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── AGENT DASHBOARD ────────────────────────────────────────────────────── */
const AgentDashboard = () => {
  const agent = AGENTS[3];
  const [tab, setTab] = useState("clients");

  return (
    <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>
      <Card className="fade-up" style={{ overflow:"hidden", marginBottom:24 }}>
        <div style={{ background:`linear-gradient(135deg, ${C.charcoal} 0%, #2D3748 100%)`, padding:"24px 28px", display:"flex", gap:20, alignItems:"center" }}>
          <Avatar initials={agent.name.split(" ").map(n=>n[0]).join("")} size={64} color={C.greenMid} />
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", gap:8, marginBottom:6 }}>
              <div style={{ background:C.gold, color:"white", fontSize:11.5, fontWeight:700, padding:"3px 12px", borderRadius:20 }}>🛡️ FIFA LICENSED</div>
              <div style={{ background:"rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.7)", fontSize:11.5, padding:"3px 12px", borderRadius:20, fontFamily:"'DM Mono',monospace" }}>{agent.licNo}</div>
            </div>
            <h2 style={{ fontSize:26, color:"white", marginBottom:4 }}>{agent.name}</h2>
            <div style={{ fontSize:13.5, color:"rgba(255,255,255,0.65)" }}>{agent.firm} · {agent.exp} experience · {agent.speciality}</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:32, fontWeight:800, fontFamily:"'Playfair Display',serif", color:C.gold }}>{agent.score}/100</div>
            <div style={{ fontSize:11.5, color:"rgba(255,255,255,0.55)" }}>Platform Trust Score</div>
          </div>
        </div>
        <div style={{ display:"flex", borderBottom:`1px solid ${C.border}`, padding:"0 28px", background:C.white }}>
          {["clients","scouts","discovery","contracts","pipeline"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding:"13px 14px", border:"none", background:"transparent",
              fontSize:13, fontWeight: tab === t ? 600 : 400,
              color: tab === t ? C.green : C.slate,
              borderBottom: tab === t ? `2.5px solid ${C.green}` : "2.5px solid transparent",
              cursor:"pointer", fontFamily:"'DM Sans',sans-serif", textTransform:"capitalize",
              marginBottom:"-1px", transition:"all 0.15s",
            }}>{t === "scouts" ? "Community Scouts" : t}</button>
          ))}
        </div>
      </Card>

      <div className="fade-up-2" style={{ display:"flex", gap:14, marginBottom:24, flexWrap:"wrap" }}>
        <StatBox label="Active Clients"      value={agent.clients} icon="⚽" />
        <StatBox label="Deals Completed"     value={agent.deals}   icon="🤝" color={C.gold} />
        <StatBox label="Community Scouts"    value="1"             icon="🤝" color={C.amber} sub="Emeka Chukwu · Certified" />
        <StatBox label="Commission Pipeline" value="€84K"          icon="💰" color={C.greenMid} sub="3 active negotiations" />
      </div>

      {tab === "clients" && (
        <div className="fade-up">
          <h3 style={{ fontSize:17, marginBottom:16 }}>My Client Portfolio</h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:14 }}>
            {PLAYERS.slice(0,5).map(p => (
              <Card key={p.id} style={{ padding:18 }}>
                <div style={{ display:"flex", gap:12, marginBottom:12, alignItems:"center" }}>
                  <Avatar initials={p.img} size={40} color={C.green} />
                  <div>
                    <div style={{ fontSize:13.5, fontWeight:600 }}>{p.name}</div>
                    <div style={{ fontSize:12, color:C.muted }}>{p.pos}</div>
                  </div>
                </div>
                <StatusBadge status={p.status} />
                <div style={{ fontSize:12, color:C.slate, marginTop:8 }}>{p.country} {p.academy}</div>
                <div style={{ display:"flex", gap:6, marginTop:12 }}>
                  <Btn variant="light" style={{ flex:1, fontSize:11.5, padding:"6px 8px", justifyContent:"center" }}>View Profile</Btn>
                  <Btn variant="outline" style={{ fontSize:11.5, padding:"6px 10px" }}>📩</Btn>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "scouts" && (
        <div className="fade-up">
          <div style={{ marginBottom:20, padding:"16px 22px", background:C.goldLight, border:`1.5px solid ${C.gold}50`, borderRadius:12 }}>
            <div style={{ fontSize:14, fontWeight:700, color:C.amberMid, marginBottom:6 }}>
              ⚖️ Commission Floor: All community scout agreements are minimum 30% of your earned commission
            </div>
            <div style={{ fontSize:13, color:C.slate }}>
              All splits are enforced and distributed automatically through dual escrow. You cannot accidentally underpay. Platform commission 1.5% on total amount.
            </div>
          </div>
          {COMMUNITY_SCOUTS.map(scout => (
            <Card key={scout.id} style={{ padding:24 }}>
              <div style={{ display:"flex", gap:16, alignItems:"flex-start" }}>
                <Avatar initials={scout.initials} size={56} color={C.amberMid} />
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap", marginBottom:6 }}>
                    <span style={{ fontSize:16, fontWeight:700 }}>{scout.name}</span>
                    <TierBadge tier={scout.tier} />
                    <Badge color={C.green}>⚖️ Code Signed</Badge>
                    {scout.pursuingLicence && <Badge color={C.amber}>📚 Pursuing FIFA Licence</Badge>}
                  </div>
                  <div style={{ fontSize:13, color:C.muted, marginBottom:12 }}>{scout.territory} · {scout.experience} · {scout.placements} placements on PitchPass</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:10 }}>
                    {[
                      { label:"Active Players", val:scout.activePlayers },
                      { label:"Your Split",     val:`${scout.commissionRate}%` },
                      { label:"Completed Deals",val:scout.completedDeals },
                      { label:"Education",      val:`${scout.modulesCompleted}/${scout.modulesTotal} ✓` },
                    ].map(f => (
                      <div key={f.label} style={{ background:C.offWhite, borderRadius:8, padding:"10px 12px", textAlign:"center" }}>
                        <div style={{ fontSize:16, fontWeight:700, color:C.amber }}>{f.val}</div>
                        <div style={{ fontSize:10.5, color:C.muted }}>{f.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "discovery" && (
        <div className="fade-up">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h3 style={{ fontSize:17 }}>Talent Discovery</h3>
            <Badge color={C.green}>6 matches for your saved brief</Badge>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))", gap:14 }}>
            {PLAYERS.map(p => (
              <Card key={p.id} style={{ padding:16, display:"flex", gap:12, alignItems:"center" }}>
                <Avatar initials={p.img} size={44} color={C.green} />
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13.5, fontWeight:600 }}>{p.name} {p.country}</div>
                  <div style={{ fontSize:12, color:C.muted }}>{p.pos} · Age {p.age}</div>
                  <div style={{ display:"flex", gap:8, marginTop:4 }}>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
                <Btn variant="light" style={{ fontSize:11.5, padding:"7px 10px" }}>Interest</Btn>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "contracts" && (
        <div className="fade-up">
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
            <h3 style={{ fontSize:17 }}>Contract Management</h3>
            <Btn variant="primary" style={{ fontSize:12.5, padding:"8px 16px" }}>+ New Representation Agreement</Btn>
          </div>
          <Card style={{ padding:0, overflow:"hidden" }}>
            <div style={{ background:C.green, padding:"12px 20px", display:"grid", gridTemplateColumns:"2fr 1.5fr 1fr 1fr 1fr", gap:12 }}>
              {["Player","Club / Status","Value","Commission","Action"].map(h => (
                <div key={h} style={{ fontSize:11.5, fontWeight:700, color:"rgba(255,255,255,0.75)", textTransform:"uppercase", letterSpacing:"0.04em" }}>{h}</div>
              ))}
            </div>
            {[
              { player:"Taiwo Adeyemi",   club:"Anderlecht (Pending)", val:"€600K/yr", comm:"€18K (3%)",   status:"pending", scout:"—" },
              { player:"Emeka Nwosu",     club:"Estoril Praia (Active)",val:"€220K/yr", comm:"€6.6K (3%)",  status:"active",  scout:"Emeka C." },
              { player:"Chukwuemeka Obi", club:"Unrepresented",         val:"—",         comm:"—",           status:"draft",   scout:"Emeka C." },
            ].map((c, i) => (
              <div key={i} style={{ padding:"14px 20px", display:"grid", gridTemplateColumns:"2fr 1.5fr 1fr 1fr 1fr", gap:12, borderBottom: i < 2 ? `1px solid ${C.border}` : "none", background: i % 2 === 1 ? C.offWhite : C.white, alignItems:"center" }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:13.5 }}>{c.player}</div>
                  {c.scout !== "—" && <div style={{ fontSize:11, color:C.amber }}>via Scout: {c.scout}</div>}
                </div>
                <div style={{ fontSize:13, color:C.slate }}>{c.club}</div>
                <div style={{ fontSize:13, fontWeight:600, color:C.green }}>{c.val}</div>
                <div style={{ fontSize:13, fontWeight:600, color:C.amber }}>{c.comm}</div>
                <Badge color={c.status === "active" ? C.green : c.status === "pending" ? C.gold : C.muted}>{c.status}</Badge>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === "pipeline" && (
        <div className="fade-up">
          <h3 style={{ fontSize:17, marginBottom:16 }}>Commission Pipeline</h3>
          <div style={{ display:"flex", gap:14, marginBottom:24 }}>
            <StatBox label="Expected Q1 2026" value="€26K"  icon="💰" color={C.green} />
            <StatBox label="Q2 Forecast"      value="€58K"  icon="📈" color={C.gold} />
            <StatBox label="Annual Projection" value="€168K" icon="🎯" color={C.amber} />
          </div>
          <Card style={{ padding:24 }}>
            <div style={{ fontSize:14, fontWeight:600, color:C.charcoal, marginBottom:14 }}>Active Negotiations</div>
            {[
              { player:"Taiwo Adeyemi",  from:"Abuja Stars",    to:"Anderlecht (BEL)", stage:"Club offer made",     comm:"€18K", pct:70, scout:null },
              { player:"Moussa Diallo",  from:"Dakar Academy",  to:"Genk (BEL)",       stage:"Initial discussions", comm:"€9K",  pct:25, scout:"Emeka C." },
              { player:"Koffi Mensah",   from:"Accra FC Youth", to:"Vitesse (NED)",    stage:"Trial arranged",      comm:"€6K",  pct:45, scout:null },
            ].map((n, i) => (
              <div key={i} style={{ marginBottom:20, paddingBottom:20, borderBottom: i < 2 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                  <div>
                    <span style={{ fontSize:14, fontWeight:600 }}>{n.player}</span>
                    {n.scout && <span style={{ fontSize:11.5, color:C.amber, marginLeft:8 }}>via {n.scout}</span>}
                  </div>
                  <div style={{ fontSize:13.5, fontWeight:700, color:C.gold }}>{n.comm}</div>
                </div>
                <div style={{ fontSize:12.5, color:C.slate, marginBottom:8 }}>{n.from} → {n.to} · {n.stage}</div>
                <ProgressBar pct={n.pct} color={C.green} />
                <div style={{ fontSize:11, color:C.muted, marginTop:4 }}>{n.pct}% completion</div>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};

/* ─── INVITATIONALS ──────────────────────────────────────────────────────── */
const InvitationalsPage = () => {
  const [registering, setRegistering] = useState(null);
  const [registered, setRegistered] = useState([]);

  const handleRegister = (id) => {
    setRegistering(id);
    setTimeout(() => { setRegistered(p => [...p, id]); setRegistering(null); }, 1500);
  };

  return (
    <div style={{ maxWidth:960, margin:"0 auto", padding:"36px 24px" }}>
      <div className="fade-up" style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:34, color:C.green, marginBottom:8 }}>Scouting Invitationals</h1>
        <p style={{ fontSize:15, color:C.slate, lineHeight:1.65 }}>
          Academy-hosted showcases for verified agents, professional scouts, and Certified Community Scouts. Register through PitchPass — fees go directly to the academy.
        </p>
      </div>
      <div style={{ display:"grid", gap:20 }}>
        {INVITATIONALS.map(inv => {
          const spotsLeft = inv.slots - inv.taken;
          const isReg = registered.includes(inv.id);
          const isLoading = registering === inv.id;
          return (
            <Card key={inv.id} className="fade-up" style={{ overflow:"hidden" }}>
              <div style={{ display:"flex" }}>
                <div style={{ width:6, background: spotsLeft <= 3 ? C.red : C.green, flexShrink:0 }} />
                <div style={{ flex:1, padding:"24px 28px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
                    <div>
                      <div style={{ fontSize:19, fontWeight:700, marginBottom:4 }}>{inv.academy}</div>
                      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                        <Badge color={C.green}>📅 {inv.date}</Badge>
                        <Badge color={C.slate}>📍 {inv.location}</Badge>
                        <Badge color={C.amber}>👥 {inv.ageGroup}</Badge>
                        <Badge color={C.greenMid}>🏆 {inv.format}</Badge>
                      </div>
                    </div>
                    <div style={{ textAlign:"right", flexShrink:0 }}>
                      <div style={{ fontSize:26, fontWeight:800, fontFamily:"'Playfair Display',serif", color:C.green }}>${inv.fee}</div>
                      <div style={{ fontSize:11.5, color:C.muted }}>per scout</div>
                    </div>
                  </div>
                  <div style={{ marginBottom:18 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                      <span style={{ fontSize:12, color:C.slate }}>{inv.taken} of {inv.slots} spots filled</span>
                      <span style={{ fontSize:12, fontWeight:600, color: spotsLeft <= 3 ? C.red : C.green }}>{spotsLeft} remaining</span>
                    </div>
                    <ProgressBar pct={(inv.taken/inv.slots)*100} color={spotsLeft <= 3 ? C.red : C.green} />
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div style={{ fontSize:12.5, color:C.slate }}>
                      💡 Player profiles shared 48hrs before · 🤝 Certified Community Scouts welcome
                    </div>
                    {isReg ? (
                      <div style={{ display:"flex", alignItems:"center", gap:8, background:C.greenPale, borderRadius:8, padding:"10px 18px" }}>
                        <span style={{ fontSize:16 }}>✅</span>
                        <span style={{ fontSize:13.5, fontWeight:600, color:C.green }}>Registered!</span>
                      </div>
                    ) : (
                      <Btn onClick={() => handleRegister(inv.id)} disabled={isLoading || spotsLeft === 0} style={{ minWidth:150, justifyContent:"center" }}>
                        {isLoading ? "Processing…" : spotsLeft === 0 ? "Fully Booked" : `Register — $${inv.fee}`}
                      </Btn>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <Card className="fade-up-4" style={{ marginTop:32, background:`linear-gradient(135deg, ${C.green}, ${C.greenMid})`, padding:"28px 32px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <h3 style={{ fontSize:20, color:"white", marginBottom:6 }}>Are you an academy?</h3>
          <p style={{ fontSize:14, color:"rgba(255,255,255,0.78)", maxWidth:500 }}>
            Host your own scouting invitational through PitchPass. Earn direct revenue from scout registrations, reach licensed agents and Community Scouts across West Africa and Europe.
          </p>
        </div>
        <Btn style={{ background:C.gold, color:"white", whiteSpace:"nowrap", fontSize:14 }}>Host an Invitational →</Btn>
      </Card>
    </div>
  );
};

/* ─── FRAUD ALERTS ───────────────────────────────────────────────────────── */
const FraudAlertsPage = () => (
  <div style={{ maxWidth:900, margin:"0 auto", padding:"36px 24px" }}>
    <div className="fade-up" style={{ marginBottom:32 }}>
      <h1 style={{ fontSize:34, color:C.charcoal, marginBottom:8 }}>⚠️ Fraud Alerts & Education</h1>
      <p style={{ fontSize:15, color:C.slate, lineHeight:1.65 }}>
        Community-sourced alerts about suspicious contacts. Community Scouts are encouraged to contribute — they're often first to know.
      </p>
    </div>
    <div style={{ marginBottom:40 }}>
      <h3 style={{ fontSize:17, marginBottom:14, color:C.charcoal }}>🚨 Active Alerts — This Week</h3>
      <div style={{ display:"grid", gap:12 }}>
        {ALERTS.map(a => (
          <div key={a.id} className="fade-up" style={{
            background: a.sev === "high" ? C.redLight : C.amberLight,
            border:`1.5px solid ${a.sev === "high" ? C.red + "40" : C.amber + "40"}`,
            borderRadius:10, padding:"16px 20px", display:"flex", gap:14, alignItems:"flex-start",
          }}>
            <div style={{ fontSize:24, flexShrink:0 }}>{a.sev === "high" ? "🔴" : "🟡"}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13.5, fontWeight:700, color: a.sev === "high" ? C.red : C.amber, marginBottom:4 }}>
                {a.count} report{a.count > 1 ? "s" : ""} from {a.city} in the last {a.days} days
              </div>
              <div style={{ fontSize:13, color:C.slate, lineHeight:1.55 }}>
                Suspicious contact using <strong>{a.name}</strong> has been reported claiming to offer European football trials. Verify any licence before engaging.
              </div>
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0 }}>
              <Badge color={a.sev === "high" ? C.red : C.amber}>{a.sev === "high" ? "HIGH" : "MEDIUM"}</Badge>
              <Btn variant="ghost" style={{ fontSize:12, padding:"5px 10px", color:C.slate }}>Report Too</Btn>
            </div>
          </div>
        ))}
      </div>
    </div>
    <h3 style={{ fontSize:17, marginBottom:14, color:C.charcoal }}>📚 Protect Yourself</h3>
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
      {[
        { icon:"💸", title:"The Upfront Fee Scam", content:"Legitimate agents — and Community Scouts — NEVER ask for money before securing a contract. If anyone asks for payment upfront, it is a scam. Walk away immediately.", color:C.red },
        { icon:"🪪", title:"How to Verify a Licence", content:"Use PitchPass's free verification tool — enter the agent's name or FIFA licence number. Check a Community Scout's tier the same way. Never rely on a certificate or WhatsApp message as proof.", color:C.green },
        { icon:"📝", title:"Always Get It in Writing", content:"Every representation agreement must be in writing, signed by both parties, and include FIFA-compliant commission terms. Your Community Scout's commission split must also be documented.", color:C.gold },
        { icon:"✈️", title:"Fake Trial Red Flags", content:"Vague club names, requests to travel at your own cost, no written club confirmation, pressure to decide quickly, agents who can't provide a FIFA licence number.", color:C.amber },
      ].map(e => (
        <Card key={e.title} className="fade-up" style={{ padding:22, borderTop:`4px solid ${e.color}` }}>
          <div style={{ fontSize:28, marginBottom:10 }}>{e.icon}</div>
          <h3 style={{ fontSize:15.5, color:e.color, marginBottom:8 }}>{e.title}</h3>
          <p style={{ fontSize:13.5, color:C.slate, lineHeight:1.65 }}>{e.content}</p>
        </Card>
      ))}
    </div>
    <Card className="fade-up-4" style={{ marginTop:28, padding:"24px 28px", background:`linear-gradient(135deg, ${C.charcoal}, #2D3748)` }}>
      <h3 style={{ fontSize:18, color:"white", marginBottom:8 }}>Know a suspicious agent or unregistered intermediary?</h3>
      <p style={{ fontSize:13.5, color:"rgba(255,255,255,0.7)", marginBottom:16 }}>
        File a report through PitchPass. Reports are reviewed by our team and escalated to the NFF where warranted. Your identity is kept confidential.
      </p>
      <Btn style={{ background:C.red, color:"white" }}>🚨 File a Fraud Report</Btn>
    </Card>
  </div>
);

/* ─── ACADEMY PORTAL ─────────────────────────────────────────────────────── */
const AcademyPortal = () => {
  const [tab, setTab] = useState("players");

  const ACADEMY_PLAYERS = [
    { id:1, name:"Chukwuemeka Obi",  pos:"Attacking Midfielder", age:17, img:"CO", season:"2024/25", goals:14, rating:8.4, status:"available",  development:"advanced" },
    { id:6, name:"Seun Balogun",     pos:"Defensive Midfielder", age:18, img:"SB", season:"2024/25", goals:5,  rating:8.0, status:"available",  development:"progressing" },
    { id:5, name:"Emeka Nwosu",      pos:"Centre Back",          age:21, img:"EN", season:"2024/25", goals:3,  rating:7.8, status:"expiring",   development:"ready" },
    { id:7, name:"Gbenga Olatunji",  pos:"Goalkeeper",           age:16, img:"GO", season:"2024/25", goals:0,  rating:7.4, status:"available",  development:"early" },
    { id:8, name:"Biodun Adeyemi",   pos:"Right Back",           age:17, img:"BA", season:"2024/25", goals:2,  rating:7.6, status:"available",  development:"progressing" },
  ];

  const ALUMNI = [
    { name:"Samuel Eze",    club:"KAA Gent (Belgium)",           transferFee:"€480K", solidarityOwed:"€24K",   status:"claimed", year:"2024" },
    { name:"Femi Oduya",    club:"Vitória SC (Portugal)",         transferFee:"€320K", solidarityOwed:"€16K",   status:"pending", year:"2025" },
    { name:"Nnamdi Okeke",  club:"Ferencváros (Hungary)",         transferFee:"€210K", solidarityOwed:"€10.5K", status:"filed",   year:"2025" },
    { name:"Collins Aduku", club:"FK Jablonec (Czech Republic)",  transferFee:"€150K", solidarityOwed:"€7.5K",  status:"pending", year:"2026" },
  ];

  const devColor = { advanced:C.green, ready:C.greenLight, progressing:C.gold, early:C.muted };
  const solidityStatusColor = { claimed:C.green, filed:C.amber, pending:C.muted };

  return (
    <div style={{ maxWidth:1080, margin:"0 auto", padding:"32px 24px" }}>
      <Card className="fade-up" style={{ overflow:"hidden", marginBottom:24 }}>
        <div style={{ background:`linear-gradient(135deg, #2C3E50 0%, #1A252F 100%)`, padding:"28px 32px" }}>
          <div style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
            <div style={{ width:80, height:80, borderRadius:16, background:`linear-gradient(135deg, ${C.gold}, ${C.amber})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, flexShrink:0 }}>🏟️</div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:10, marginBottom:8, flexWrap:"wrap" }}>
                <Badge color={C.gold} bg={C.gold+"25"}>✓ NFF Registered</Badge>
                <Badge color={C.greenLight} bg={C.greenLight+"25"}>⚽ Elite Academy Tier</Badge>
                <Badge color={C.green} bg={C.green+"25"}>🛡️ FIFA TMS Connected</Badge>
              </div>
              <h1 style={{ fontSize:28, color:"white", marginBottom:4 }}>Lagos Elite FC Academy</h1>
              <div style={{ fontSize:13.5, color:"rgba(255,255,255,0.72)" }}>Lagos, Nigeria · Est. 2011 · NFF Reg: NFF-ACY-2011-0047 · 14 alumni in professional football</div>
            </div>
            <div style={{ display:"flex", gap:12 }}>
              {[{ val:"47", label:"Registered Players" },{ val:"14", label:"Pro Alumni" },{ val:"₦58M", label:"Solidarity Received" }].map(s => (
                <div key={s.label} style={{ textAlign:"center", background:"rgba(255,255,255,0.12)", borderRadius:10, padding:"12px 18px" }}>
                  <div style={{ fontSize:22, fontWeight:700, color:"white" }}>{s.val}</div>
                  <div style={{ fontSize:10.5, color:"rgba(255,255,255,0.65)" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display:"flex", padding:"0 32px", borderBottom:`1px solid ${C.border}` }}>
          {[{ id:"players", label:"Player Roster" },{ id:"solidarity", label:"Solidarity Tracker" },{ id:"invitationals", label:"Invitationals" },{ id:"scouts", label:"Community Scouts" },{ id:"compliance", label:"NFF Compliance" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding:"14px 16px", border:"none", background:"transparent", fontSize:13,
              fontWeight: tab === t.id ? 600 : 400, color: tab === t.id ? C.green : C.slate,
              borderBottom: tab === t.id ? `2.5px solid ${C.green}` : "2.5px solid transparent",
              cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.15s", marginBottom:"-1px", whiteSpace:"nowrap",
            }}>{t.label}</button>
          ))}
        </div>
      </Card>

      <div className="fade-up-2" style={{ display:"flex", gap:14, marginBottom:24, flexWrap:"wrap" }}>
        <StatBox value="47"  label="Registered Players" sub="5 approaching U18"   icon="⚽" />
        <StatBox value="4"   label="Pending Solidarity" sub="₦58M total to date"  icon="💰" color={C.gold} />
        <StatBox value="3"   label="Active Invitationals" sub="Next: Mar 8"        icon="📅" color={C.greenMid} />
        <StatBox value="2"   label="Community Scouts"   sub="Both Certified tier"  icon="🤝" color={C.amber} />
        <StatBox value="98%" label="NFF Compliance"     sub="1 doc pending"        icon="✅" color={C.greenLight} />
      </div>

      {tab === "players" && (
        <div className="fade-up">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <h3 style={{ fontSize:17, fontWeight:700 }}>Active Player Roster</h3>
            <div style={{ display:"flex", gap:10 }}>
              <Btn variant="light" style={{ fontSize:12.5, padding:"8px 16px" }}>📥 Import Players</Btn>
              <Btn variant="primary" style={{ fontSize:12.5, padding:"8px 16px" }}>+ Register Player</Btn>
            </div>
          </div>
          <Card style={{ overflow:"hidden" }}>
            <div style={{ background:C.green, padding:"12px 20px", display:"grid", gridTemplateColumns:"2fr 1.5fr 0.6fr 0.6fr 0.8fr 1fr 1fr", gap:12 }}>
              {["Player","Position","Age","Goals","Rating","Development","Status"].map(h => (
                <div key={h} style={{ fontSize:11.5, fontWeight:700, color:"rgba(255,255,255,0.75)", textTransform:"uppercase", letterSpacing:"0.04em" }}>{h}</div>
              ))}
            </div>
            {ACADEMY_PLAYERS.map((p, i) => (
              <div key={p.id} style={{
                padding:"14px 20px", display:"grid", gridTemplateColumns:"2fr 1.5fr 0.6fr 0.6fr 0.8fr 1fr 1fr", gap:12,
                borderBottom: i < ACADEMY_PLAYERS.length-1 ? `1px solid ${C.border}` : "none",
                background: i % 2 === 1 ? C.offWhite : C.white, alignItems:"center",
              }}>
                <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                  <Avatar initials={p.img} size={34} color={C.greenMid} />
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>{p.name}</div>
                    <div style={{ fontSize:11, color:C.muted }}>Season {p.season}</div>
                  </div>
                </div>
                <div style={{ fontSize:12.5, color:C.slate }}>{p.pos}</div>
                <div style={{ fontSize:13.5, fontWeight:600 }}>{p.age}</div>
                <div style={{ fontSize:13.5, fontWeight:600, color:C.green }}>{p.goals}</div>
                <div style={{ fontSize:13.5, fontWeight:700, color:C.gold }}>{p.rating} ⭐</div>
                <span style={{ display:"inline-flex", padding:"3px 9px", borderRadius:12, fontSize:11, fontWeight:700, background:devColor[p.development]+"22", color:devColor[p.development], border:`1px solid ${devColor[p.development]}40` }}>{p.development}</span>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </Card>
          <div style={{ marginTop:14, padding:"12px 16px", background:C.greenPale, borderRadius:8, fontSize:13, color:C.green }}>
            ✅ All players properly documented — development history locked for solidarity payment calculations.
          </div>
        </div>
      )}

      {tab === "solidarity" && (
        <div className="fade-up">
          <div style={{ marginBottom:24, padding:"20px 24px", background:`linear-gradient(135deg, ${C.gold}15, ${C.amber}10)`, border:`1.5px solid ${C.gold}40`, borderRadius:12 }}>
            <h3 style={{ fontSize:15.5, fontWeight:700, color:C.amberMid, marginBottom:8 }}>💰 How Solidarity Payments Work</h3>
            <p style={{ fontSize:13, color:C.slate, lineHeight:1.65 }}>When any of your alumni completes an <strong>international transfer</strong>, your academy is entitled to a share of 5% of the transfer fee — calculated based on the seasons the player was registered here between ages 12 and 23. PitchPass monitors transfers automatically and pre-fills your claim documents.</p>
          </div>
          <div style={{ display:"flex", gap:14, marginBottom:24 }}>
            <StatBox value="4"    label="Claims Active"    icon="📋" color={C.amber} />
            <StatBox value="₦58M" label="Total Received"   icon="💰" color={C.green} sub="Across 6 transfers" />
            <StatBox value="₦34M" label="Pending Claims"   icon="⏳" color={C.gold}  sub="2 filed, 2 pending" />
            <StatBox value="14"   label="Alumni Monitored" icon="⚽" color={C.greenMid} sub="Across 9 countries" />
          </div>
          <h3 style={{ fontSize:16, fontWeight:700, color:C.charcoal, marginBottom:16 }}>Alumni Transfer Monitor</h3>
          <Card style={{ overflow:"hidden" }}>
            <div style={{ background:"#2C3E50", padding:"12px 22px", display:"grid", gridTemplateColumns:"1.5fr 2fr 1fr 1fr 0.7fr 1fr", gap:12 }}>
              {["Alumni","Buying Club","Transfer","Owed","Year","Status"].map(h => (
                <div key={h} style={{ fontSize:11.5, fontWeight:700, color:"rgba(255,255,255,0.75)", textTransform:"uppercase", letterSpacing:"0.04em" }}>{h}</div>
              ))}
            </div>
            {ALUMNI.map((a, i) => (
              <div key={i} style={{ padding:"16px 22px", display:"grid", gridTemplateColumns:"1.5fr 2fr 1fr 1fr 0.7fr 1fr", gap:12, borderBottom: i < ALUMNI.length-1 ? `1px solid ${C.border}` : "none", background: i % 2 === 1 ? C.offWhite : C.white, alignItems:"center" }}>
                <div style={{ fontWeight:600, fontSize:13.5 }}>{a.name}</div>
                <div style={{ fontSize:13, color:C.slate }}>{a.club}</div>
                <div style={{ fontSize:13, fontWeight:600, color:C.green, fontFamily:"'DM Mono',monospace" }}>{a.transferFee}</div>
                <div style={{ fontSize:14, fontWeight:700, color:C.amber, fontFamily:"'DM Mono',monospace" }}>{a.solidarityOwed}</div>
                <div style={{ fontSize:13, color:C.muted }}>{a.year}</div>
                <Badge color={solidityStatusColor[a.status]}>
                  {a.status === "claimed" ? "✓ Claimed" : a.status === "filed" ? "📋 Filed" : "⏳ Pending"}
                </Badge>
              </div>
            ))}
          </Card>
          <div style={{ marginTop:16, display:"flex", gap:12 }}>
            <Btn variant="primary" style={{ fontSize:13 }}>📋 File New Claim</Btn>
            <Btn variant="light" style={{ fontSize:13 }}>📄 Download All Records</Btn>
          </div>
        </div>
      )}

      {tab === "invitationals" && (
        <div className="fade-up">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <div>
              <h3 style={{ fontSize:17, fontWeight:700 }}>Your Invitational Events</h3>
              <p style={{ fontSize:13, color:C.slate, marginTop:4 }}>Scout registration fees go directly to the academy. PitchPass retains 15% platform commission.</p>
            </div>
            <Btn variant="primary" style={{ fontSize:13 }}>+ Create Invitational</Btn>
          </div>
          <div style={{ display:"grid", gap:16 }}>
            {[
              { title:"Lagos Spring Showcase 2026", date:"Mar 8, 2026",   slots:12, taken:9,  fee:50, revenue:450, status:"open",      players:14 },
              { title:"End of Season Trials 2025",  date:"Dec 14, 2025",  slots:15, taken:15, fee:45, revenue:675, status:"completed", players:18 },
            ].map((ev, i) => (
              <Card key={i} style={{ padding:24 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
                  <div>
                    <div style={{ fontSize:17, fontWeight:700, marginBottom:6 }}>{ev.title}</div>
                    <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                      <Badge color={C.green}>📅 {ev.date}</Badge>
                      <Badge color={C.slate}>👥 {ev.slots} scout slots</Badge>
                      <Badge color={C.amber}>⚽ {ev.players} players</Badge>
                      <Badge color={ev.status === "open" ? C.greenLight : C.muted}>{ev.status === "open" ? "● Open" : "✓ Completed"}</Badge>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:22, fontWeight:700, fontFamily:"'Playfair Display',serif", color:C.green }}>${ev.revenue}</div>
                    <div style={{ fontSize:11.5, color:C.muted }}>Revenue ({ev.taken}/{ev.slots} spots)</div>
                  </div>
                </div>
                <ProgressBar pct={(ev.taken/ev.slots)*100} color={ev.status === "open" ? C.green : C.muted} />
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:16 }}>
                  <div style={{ fontSize:12.5, color:C.slate }}>{ev.status === "open" ? `${ev.slots - ev.taken} spots remaining · $${ev.fee} per scout` : "Event complete — results archived"}</div>
                  <Btn variant={ev.status === "open" ? "primary" : "ghost"} style={{ fontSize:12, padding:"7px 16px" }}>{ev.status === "open" ? "Manage Event" : "View Report"}</Btn>
                </div>
              </Card>
            ))}
          </div>
          <Card style={{ marginTop:16, padding:"18px 22px", background:`linear-gradient(135deg, ${C.green}08, ${C.greenPale}60)`, border:`1px solid ${C.greenLight}40` }}>
            <div style={{ fontSize:13.5, fontWeight:600, color:C.green, marginBottom:6 }}>💡 Virtual Invitationals Available</div>
            <div style={{ fontSize:13, color:C.slate }}>Stream your event to scouts who cannot travel to Nigeria. Virtual access at 60% of physical fee expands your audience to Europe and beyond.</div>
          </Card>
        </div>
      )}

      {tab === "scouts" && (
        <div className="fade-up">
          <div style={{ marginBottom:20, padding:"16px 22px", background:C.amberLight, border:`1.5px solid ${C.amber}40`, borderRadius:12 }}>
            <h3 style={{ fontSize:14.5, fontWeight:700, color:C.amberMid, marginBottom:6 }}>🤝 Community Scout Relationship Management</h3>
            <p style={{ fontSize:13, color:C.slate }}>You control which Community Scouts have access to your player pipeline. Review their certification tier before approving access.</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            {[
              { name:"Emeka Chukwu", initials:"EC", tier:"certified", territory:"Lagos & Ogun", placements:3, codeSigned:true, access:"approved" },
              { name:"Bola Agboola", initials:"BA", tier:"verified",  territory:"Lagos",        placements:1, codeSigned:true, access:"pending"  },
            ].map((scout, i) => (
              <Card key={i} style={{ padding:22, border: scout.access === "approved" ? `1.5px solid ${C.greenLight}50` : `1.5px dashed ${C.amber}60` }}>
                <div style={{ display:"flex", gap:14, alignItems:"flex-start", marginBottom:14 }}>
                  <Avatar initials={scout.initials} size={48} color={C.amberMid} />
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom:4 }}>
                      <span style={{ fontSize:15, fontWeight:700 }}>{scout.name}</span>
                      <TierBadge tier={scout.tier} />
                    </div>
                    <div style={{ fontSize:12.5, color:C.muted }}>{scout.territory} · {scout.placements} platform placements</div>
                    {scout.codeSigned && <div style={{ fontSize:12, color:C.green, marginTop:4 }}>⚖️ Code of Conduct signed</div>}
                  </div>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <Badge color={scout.access === "approved" ? C.green : C.amber}>{scout.access === "approved" ? "✓ Pipeline Access Granted" : "⏳ Awaiting Your Approval"}</Badge>
                  <Btn variant={scout.access === "approved" ? "ghost" : "primary"} style={{ fontSize:12, padding:"7px 14px", color: scout.access === "approved" ? C.red : undefined }}>
                    {scout.access === "approved" ? "Revoke Access" : "Approve Access"}
                  </Btn>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "compliance" && (
        <div className="fade-up">
          <div style={{ marginBottom:20, padding:"16px 22px", background:C.greenPale, border:`1.5px solid ${C.greenLight}50`, borderRadius:12, display:"flex", gap:12, alignItems:"center" }}>
            <div style={{ fontSize:28 }}>✅</div>
            <div>
              <div style={{ fontSize:14.5, fontWeight:700, color:C.green }}>98% Compliant — 1 document pending</div>
              <div style={{ fontSize:13, color:C.greenMid }}>Your academy is in good standing with NFF registration requirements.</div>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            {[
              { title:"NFF Academy Registration",    status:"verified", date:"Renews Sep 2026",    icon:"🏟️" },
              { title:"Player Registration Records", status:"verified", date:"47/47 complete",     icon:"📋" },
              { title:"Annual Activity Report 2025", status:"verified", date:"Submitted Jan 2026", icon:"📊" },
              { title:"Annual Activity Report 2026", status:"pending",  date:"Due Jul 2026",       icon:"📄" },
              { title:"FIFA TMS Club Registration",  status:"verified", date:"Active",             icon:"🌍" },
              { title:"NDPR Data Compliance",        status:"verified", date:"Reviewed Feb 2026",  icon:"🔒" },
            ].map((d, i) => (
              <div key={i} style={{ border:`1px solid ${C.border}`, borderRadius:10, padding:"16px 18px", display:"flex", gap:14, alignItems:"center", background:C.white }}>
                <div style={{ fontSize:28 }}>{d.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13.5, fontWeight:600, marginBottom:3 }}>{d.title}</div>
                  <div style={{ fontSize:12, color:C.muted }}>{d.date}</div>
                </div>
                <Badge color={d.status === "verified" ? C.green : C.amber}>{d.status === "verified" ? "✓ Verified" : "⏳ Pending"}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── CLUBS & PRO SCOUTS DASHBOARD ──────────────────────────────────────── */
const ClubScoutDashboard = () => {
  const [tab, setTab] = useState("discovery");
  const [briefActive, setBriefActive] = useState(false);
  const [watchList, setWatchList] = useState([]);

  const SCOUTING_BRIEFS = [
    { id:1, pos:"Attacking Midfielder", age:"17–20", foot:"Either", nationality:"Nigerian/Ghanaian", budget:"€200–500K", status:"active", matches:4 },
    { id:2, pos:"Centre Forward",       age:"18–22", foot:"Right",  nationality:"West African",       budget:"€150–350K", status:"active", matches:2 },
    { id:3, pos:"Left Back",            age:"19–23", foot:"Left",   nationality:"Any African",         budget:"€300–700K", status:"paused", matches:7 },
  ];

  const TRANSFERS = [
    { player:"Taiwo Adeyemi", from:"Abuja Stars Academy",  to:"FC Volendam (NED)",    fee:"€440K", agent:"Bright Nnamdi",  tms:"In Progress", stage:"Documentation" },
    { player:"Koffi Mensah",  from:"Accra FC Youth",       to:"Vitesse Arnhem (NED)", fee:"€280K", agent:"Folake Adewale", tms:"Submitted",   stage:"NFF Clearance" },
  ];

  const toggleWatch = (id) => setWatchList(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id]);

  return (
    <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>
      <Card className="fade-up" style={{ overflow:"hidden", marginBottom:24 }}>
        <div style={{ background:`linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)`, padding:"24px 32px" }}>
          <div style={{ display:"flex", gap:20, alignItems:"center" }}>
            <div style={{ width:72, height:72, borderRadius:14, background:`linear-gradient(135deg, #E8C547, ${C.amber})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, flexShrink:0 }}>🔭</div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", gap:8, marginBottom:6, flexWrap:"wrap" }}>
                <Badge color={C.gold} bg={C.gold+"25"}>✓ Club Verified</Badge>
                <Badge color={C.greenLight} bg={C.greenLight+"25"}>🌍 International Subscription</Badge>
                <Badge color="#8BB9FE" bg="#8BB9FE25">🇳🇱 Eredivisie</Badge>
              </div>
              <h2 style={{ fontSize:26, color:"white", marginBottom:4 }}>FC Westerveld — Nigerian Scouting Desk</h2>
              <div style={{ fontSize:13.5, color:"rgba(255,255,255,0.65)" }}>Amsterdam, Netherlands · 3 active scouting briefs · 2 transfers in progress</div>
            </div>
            <div style={{ display:"flex", gap:12 }}>
              {[{ val:"2", label:"Transfers Active" },{ val:"14", label:"Players Watched" },{ val:"3", label:"Briefs Open" }].map(s => (
                <div key={s.label} style={{ textAlign:"center", background:"rgba(255,255,255,0.1)", borderRadius:10, padding:"12px 18px" }}>
                  <div style={{ fontSize:22, fontWeight:700, color:"white" }}>{s.val}</div>
                  <div style={{ fontSize:10.5, color:"rgba(255,255,255,0.55)" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display:"flex", padding:"0 32px", borderBottom:`1px solid ${C.border}` }}>
          {[{ id:"discovery", label:"Talent Discovery" },{ id:"briefs", label:"Scouting Briefs" },{ id:"transfers", label:"Transfer Management" },{ id:"compliance", label:"Compliance Monitor" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding:"14px 16px", border:"none", background:"transparent", fontSize:13,
              fontWeight: tab === t.id ? 600 : 400, color: tab === t.id ? C.green : C.slate,
              borderBottom: tab === t.id ? `2.5px solid ${C.green}` : "2.5px solid transparent",
              cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.15s", marginBottom:"-1px", whiteSpace:"nowrap",
            }}>{t.label}</button>
          ))}
        </div>
      </Card>

      <div className="fade-up-2" style={{ display:"flex", gap:14, marginBottom:24, flexWrap:"wrap" }}>
        <StatBox value="10,247" label="Verified Players"  sub="Full database"     icon="⚽" />
        <StatBox value="14"     label="On Watch List"     sub="3 expiring soon"   icon="👁️" color={C.gold} />
        <StatBox value="2"      label="Live Transfers"    sub="Docs in progress"  icon="✈️" color={C.amber} />
        <StatBox value="3"      label="Active Briefs"     sub="1 paused"          icon="📋" color={C.greenMid} />
      </div>

      {tab === "discovery" && (
        <div className="fade-up">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <div>
              <h3 style={{ fontSize:17, fontWeight:700 }}>Player Database</h3>
              <p style={{ fontSize:13, color:C.muted }}>All players ID-verified. Contact details released after formal interest notice.</p>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <Badge color={C.amber}>🤝 Includes Community Scout pipeline</Badge>
              <Badge color={C.green}>🛡️ All verified</Badge>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:16 }}>
            {PLAYERS.map(p => {
              const watching = watchList.includes(p.id);
              return (
                <Card key={p.id} style={{ overflow:"hidden", border: watching ? `1.5px solid ${C.gold}` : undefined, transition:"all 0.2s" }}>
                  <div style={{ background:`linear-gradient(135deg, #1A1A2E, #2D3748)`, padding:"16px 18px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                      <Avatar initials={p.img} size={44} color={"#3A4A6A"} />
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
                        <StatusBadge status={p.status} />
                        <div style={{ fontSize:20 }}>{p.country}</div>
                      </div>
                    </div>
                    <div style={{ fontSize:15.5, fontWeight:700, color:"white", marginTop:10 }}>{p.name}</div>
                    <div style={{ fontSize:12, color:"rgba(255,255,255,0.65)" }}>{p.pos} · Age {p.age}</div>
                  </div>
                  <div style={{ padding:"14px 18px" }}>
                    <div style={{ fontSize:11.5, color:C.slate, marginBottom:10 }}>🏫 {p.academy}</div>
                    <div style={{ display:"flex", gap:14, marginBottom:14 }}>
                      {[{ v:p.goals, l:"Goals" },{ v:p.assists, l:"Assists" },{ v:p.rating, l:"Rating" }].map(s => (
                        <div key={s.l} style={{ textAlign:"center" }}>
                          <div style={{ fontSize:18, fontWeight:700, color:C.green }}>{s.v}</div>
                          <div style={{ fontSize:10, color:C.muted }}>{s.l}</div>
                        </div>
                      ))}
                      <div style={{ marginLeft:"auto", display:"flex", alignItems:"center" }}>
                        <div style={{ background:`linear-gradient(135deg, ${C.gold}, ${C.amber})`, color:"white", fontSize:12, fontWeight:700, padding:"4px 10px", borderRadius:20 }}>{p.rating} ⭐</div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:8 }}>
                      <Btn variant="primary" style={{ flex:1, fontSize:12, padding:"8px 10px", justifyContent:"center" }}>📩 Send Interest</Btn>
                      <Btn variant={watching ? "gold" : "outline"} style={{ fontSize:12, padding:"8px 12px" }} onClick={() => toggleWatch(p.id)}>
                        {watching ? "⭐ Watching" : "👁️ Watch"}
                      </Btn>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === "briefs" && (
        <div className="fade-up">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <div>
              <h3 style={{ fontSize:17, fontWeight:700 }}>Scouting Briefs</h3>
              <p style={{ fontSize:13, color:C.muted }}>Publish your requirements. Matching players and their agents receive notifications.</p>
            </div>
            <Btn variant="primary" style={{ fontSize:13 }} onClick={() => setBriefActive(true)}>+ New Brief</Btn>
          </div>
          {briefActive && (
            <Card style={{ padding:24, marginBottom:20, border:`2px solid ${C.green}`, animation:"fadeUp 0.3s ease both" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                <h3 style={{ fontSize:15, fontWeight:700, color:C.green }}>New Scouting Brief</h3>
                <Btn variant="ghost" style={{ fontSize:12 }} onClick={() => setBriefActive(false)}>✕ Close</Btn>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:14 }}>
                {["Position","Age Range","Preferred Foot","Nationality","Budget Range","Availability"].map(field => (
                  <div key={field}>
                    <div style={{ fontSize:12, fontWeight:600, color:C.slate, marginBottom:6 }}>{field}</div>
                    <input placeholder={`Enter ${field.toLowerCase()}`} style={{ width:"100%", padding:"9px 12px", borderRadius:7, border:`1px solid ${C.border}`, fontSize:13, fontFamily:"'DM Sans',sans-serif", color:C.charcoal, outline:"none" }} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop:16, display:"flex", gap:10 }}>
                <Btn variant="primary" style={{ fontSize:13 }}>Publish Brief</Btn>
                <Btn variant="ghost" style={{ fontSize:13 }} onClick={() => setBriefActive(false)}>Cancel</Btn>
              </div>
            </Card>
          )}
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {SCOUTING_BRIEFS.map(brief => (
              <Card key={brief.id} style={{ padding:22, border: brief.status === "active" ? `1.5px solid ${C.greenLight}50` : `1.5px dashed ${C.border}` }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", gap:10, marginBottom:12, flexWrap:"wrap" }}>
                      <div style={{ fontSize:17, fontWeight:700 }}>{brief.pos}</div>
                      <Badge color={brief.status === "active" ? C.green : C.muted}>{brief.status === "active" ? "● Active" : "⏸ Paused"}</Badge>
                      <Badge color={C.gold}>{brief.matches} matches found</Badge>
                    </div>
                    <div style={{ display:"flex", gap:20, flexWrap:"wrap" }}>
                      {[{ label:"Age Range", val:brief.age },{ label:"Foot", val:brief.foot },{ label:"Nationality", val:brief.nationality },{ label:"Budget", val:brief.budget }].map(f => (
                        <div key={f.label}>
                          <div style={{ fontSize:11, color:C.muted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.04em" }}>{f.label}</div>
                          <div style={{ fontSize:13.5, fontWeight:600, color:C.charcoal, marginTop:2 }}>{f.val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:8, flexShrink:0, marginLeft:20 }}>
                    <Btn variant="primary" style={{ fontSize:12, padding:"8px 14px" }}>View Matches</Btn>
                    <Btn variant="ghost" style={{ fontSize:12, padding:"8px 12px", color:C.slate }}>Edit</Btn>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "transfers" && (
        <div className="fade-up">
          <h3 style={{ fontSize:17, fontWeight:700, marginBottom:16 }}>Active Transfers</h3>
          <div style={{ marginBottom:20, padding:"14px 20px", background:C.greenPale, border:`1px solid ${C.greenLight}40`, borderRadius:10, fontSize:13, color:C.green }}>
            ✅ All transfers below are handled through licensed agents. PitchPass pre-fills FIFA TMS submissions and tracks solidarity payment obligations automatically.
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {TRANSFERS.map((t, i) => (
              <Card key={i} style={{ padding:24 }}>
                <div style={{ display:"flex", gap:16, alignItems:"flex-start", marginBottom:16 }}>
                  <Avatar initials={t.player.split(" ").map(n=>n[0]).join("")} size={52} color={C.greenMid} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:17, fontWeight:700, marginBottom:4 }}>{t.player}</div>
                    <div style={{ fontSize:13.5, color:C.slate }}>{t.from} → <strong>{t.to}</strong></div>
                    <div style={{ display:"flex", gap:10, marginTop:8, flexWrap:"wrap" }}>
                      <Badge color={C.green}>💰 {t.fee}</Badge>
                      <Badge color={C.greenMid}>🤝 Agent: {t.agent}</Badge>
                      <Badge color={C.amber}>🌍 FIFA TMS: {t.tms}</Badge>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:13.5, fontWeight:700, color:C.green }}>{t.stage}</div>
                    <div style={{ fontSize:12, color:C.muted }}>Current stage</div>
                  </div>
                </div>
                <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:14 }}>
                  <div style={{ fontSize:12, fontWeight:600, color:C.slate, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.04em" }}>Transfer Checklist</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
                    {[
                      { label:"Player Contract",                done:true },
                      { label:"Agent Commission Agreement",     done:true },
                      { label:"NFF International Clearance",    done:i===0 ? false : true },
                      { label:"FIFA TMS Registration",          done:true },
                      { label:"Solidarity Calculation",         done:true },
                      { label:"Medical Clearance",              done:i===0 ? false : true },
                    ].map(c => (
                      <div key={c.label} style={{ display:"flex", gap:8, alignItems:"center", padding:"8px 10px", background: c.done ? C.greenPale : C.amberLight, borderRadius:7, fontSize:12, color: c.done ? C.green : C.amberMid }}>
                        <span>{c.done ? "✓" : "⏳"}</span> {c.label}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "compliance" && (
        <div className="fade-up">
          <div style={{ marginBottom:24, padding:"20px 24px", background:C.greenPale, border:`1.5px solid ${C.greenLight}50`, borderRadius:12 }}>
            <h3 style={{ fontSize:15, fontWeight:700, color:C.green, marginBottom:6 }}>✅ Fully Compliant</h3>
            <p style={{ fontSize:13, color:C.greenMid }}>All active transfers involve licensed agents. No unlicensed intermediary activity detected. Solidarity obligations tracked automatically.</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            {[
              { title:"Agent Licence Verification",        status:"verified", detail:"All agents on active deals verified against FIFA live registry", icon:"🛡️" },
              { title:"FIFA TMS Integration",               status:"verified", detail:"Both active transfers registered in TMS", icon:"🌍" },
              { title:"Solidarity Payment Obligations",     status:"verified", detail:"₦12.4M flagged and accrued across 2 transfers", icon:"💰" },
              { title:"Minor Player Protections (Art. 19)", status:"verified", detail:"No Article 19 violations in pipeline. All U18 transfers reviewed.", icon:"👶" },
              { title:"GDPR Data Handling",                 status:"verified", detail:"Player data processed per GDPR Article 6(b) contract basis", icon:"🔒" },
              { title:"Unlicensed Agent Monitor",           status:"clear",    detail:"No flagged unlicensed contacts in any active transaction", icon:"⚠️" },
            ].map((d, i) => (
              <div key={i} style={{ border:`1px solid ${C.border}`, borderRadius:10, padding:"18px 20px", display:"flex", gap:14, alignItems:"flex-start", background:C.white }}>
                <div style={{ fontSize:28 }}>{d.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13.5, fontWeight:600, marginBottom:4 }}>{d.title}</div>
                  <div style={{ fontSize:12.5, color:C.slate, lineHeight:1.55 }}>{d.detail}</div>
                </div>
                <Badge color={C.green}>{d.status === "verified" ? "✓ Verified" : "✓ Clear"}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── APP ROOT ───────────────────────────────────────────────────────────── */
export default function App() {
  const [view, setView] = useState("home");

  const pages = {
    home:             <HomePage setActive={setView} />,
    verify:           <VerifyPage />,
    discovery:        <DiscoveryPage />,
    player:           <PlayerProfilePage />,
    agent:            <AgentDashboard />,
    "community-scout":<CommunityScoutPage />,
    academy:          <AcademyPortal />,
    "club-scout":     <ClubScoutDashboard />,
    invitationals:    <InvitationalsPage />,
    education:        <FraudAlertsPage />,
  };

  return (
    <>
      <FontLink />
      <div style={{ minHeight:"100vh", background:C.offWhite }}>
        <Navbar active={view} setActive={setView} />
        <main>{pages[view] || pages.home}</main>
      </div>
    </>
  );
}
