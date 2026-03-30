import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   NOTE PENTRU PRODUCȚIE:
   - Înlocuiește CLIENTS cu date din Supabase (supabase-js)
   - Înlocuiește USERS cu Supabase Auth
   - Adaugă variabila de mediu VITE_ANTHROPIC_API_KEY în Vercel dashboard
     (Settings → Environment Variables)
   ───────────────────────────────────────────────────────────────────────────── */

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY || "";

// ─── DATE DEMO ────────────────────────────────────────────────────────────────
const CLIENTS = {
  "client_A": {
    id: "client_A", name: "MedClinic Premium SRL", industry: "medical", cui: "RO12345678",
    subscription: "CFO Pro", since: "Ian 2025",
    data: {
      meta: { period: "Mai 2025", targetAnual: 2200000 },
      cashflow: {
        sold: 284500, soldPrev: 216500, burnZilnic: 4033, runway: 70,
        incasariLuna: 189000, platiLuna: 121000,
        lunar: [
          { l: "Ian", i: 142000, p: 98000 }, { l: "Feb", i: 156000, p: 104000 },
          { l: "Mar", i: 171000, p: 112000 }, { l: "Apr", i: 163000, p: 108000 },
          { l: "Mai", i: 189000, p: 121000 },
        ],
      },
      pl: {
        venituri: { r: 189000, t: 200000 }, profit: { r: 53000, t: 55000 },
        costuri: { r: 84000, t: 90000 }, chelt: { r: 52000, t: 55000 },
        ytdReal: 860000, ytdTarget: 2200000, marjaNeta: 28.0, marjaBruta: 55.6,
      },
      kpi: { pacienti: 1247, targetPacienti: 1300, gradOcupare: 87.8, nps: 72, rataAnulare: 6.9 },
      bilant: {
        activeCir: 143200, stocuri: 21000, datCur: 176500, datTot: 53200,
        totalActiv: 283200, capProprii: 213648, profitNet: 64900,
      },
      taxes: {
        urmatoareaScadenta: "25 Iun 2025", sumaEstimata: 18400,
        declaratii: [
          { dec: "Decl. 101 — Impozit Profit", status: "depusă", data: "15 Apr" },
          { dec: "Decl. 300 — TVA", status: "în termen", data: "25 Mai" },
          { dec: "Decl. 112 — CAS/CASS", status: "depusă", data: "10 Mai" },
        ],
      },
    },
  },
  "client_B": {
    id: "client_B", name: "AutoService Expert SRL", industry: "auto", cui: "RO87654321",
    subscription: "CFO Standard", since: "Mar 2025",
    data: {
      meta: { period: "Mai 2025", targetAnual: 1400000 },
      cashflow: {
        sold: 112000, soldPrev: 98000, burnZilnic: 2800, runway: 40,
        incasariLuna: 118000, platiLuna: 84000,
        lunar: [
          { l: "Ian", i: 89000, p: 67000 }, { l: "Feb", i: 102000, p: 74000 },
          { l: "Mar", i: 110000, p: 78000 }, { l: "Apr", i: 108000, p: 80000 },
          { l: "Mai", i: 118000, p: 84000 },
        ],
      },
      pl: {
        venituri: { r: 118000, t: 130000 }, profit: { r: 28000, t: 35000 },
        costuri: { r: 62000, t: 65000 }, chelt: { r: 28000, t: 30000 },
        ytdReal: 547000, ytdTarget: 1400000, marjaNeta: 23.7, marjaBruta: 47.5,
      },
      kpi: { masiniReparate: 312, targetMasini: 350, satisfactie: 68, rataRetentie: 71, timpMediu: 2.3 },
      bilant: {
        activeCir: 98000, stocuri: 34000, datCur: 112000, datTot: 78000,
        totalActiv: 198000, capProprii: 120000, profitNet: 32000,
      },
      taxes: {
        urmatoareaScadenta: "25 Iun 2025", sumaEstimata: 9800,
        declaratii: [
          { dec: "Decl. 300 — TVA", status: "în termen", data: "25 Mai" },
          { dec: "Decl. 112 — CAS/CASS", status: "depusă", data: "10 Mai" },
        ],
      },
    },
  },
};

const USERS = {
  "admin@medclinic.ro":   { pwd: "demo1234", clientId: "client_A" },
  "admin@autoservice.ro": { pwd: "demo1234", clientId: "client_B" },
};

// ─── UTILS ────────────────────────────────────────────────────────────────────
const fmt  = (v) => new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 }).format(v);
const pct  = (a, b) => b ? ((a / b) * 100).toFixed(1) : "0";
const delta = (a, b) => b ? (((a - b) / b) * 100).toFixed(1) : "0";

// ─── ATOMS ────────────────────────────────────────────────────────────────────
const Bar = ({ val, max, color = "#10b981", h = 5 }) => (
  <div style={{ background: "rgba(255,255,255,0.07)", borderRadius: 99, height: h, overflow: "hidden" }}>
    <div style={{ width: `${Math.min(100, (val / max) * 100)}%`, height: "100%", background: color, borderRadius: 99, transition: "width .7s ease" }} />
  </div>
);

const Chip = ({ children, color = "#10b981" }) => (
  <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 99, background: `${color}20`, color, border: `1px solid ${color}35`, fontWeight: 700, letterSpacing: 0.3 }}>
    {children}
  </span>
);

const Card = ({ children, style = {} }) => (
  <div style={{ background: "rgba(255,255,255,0.033)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "18px 20px", ...style }}>
    {children}
  </div>
);

const Label = ({ children }) => (
  <div style={{ fontSize: 10, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 14 }}>
    {children}
  </div>
);

const KpiBox = ({ label, value, sub, color = "#10b981" }) => (
  <Card>
    <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 7 }}>{label}</div>
    <div style={{ fontSize: 22, fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color: "#475569", marginTop: 5 }}>{sub}</div>}
  </Card>
);

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pass, setPass]   = useState("");
  const [err, setErr]     = useState("");
  const [loading, setLoading] = useState(false);

  const handle = () => {
    setLoading(true);
    setTimeout(() => {
      const u = USERS[email.trim().toLowerCase()];
      if (u && u.pwd === pass) {
        onLogin(u.clientId);
      } else {
        setErr("Credențiale incorecte.");
        setLoading(false);
      }
    }, 600);
  };

  const inp = {
    width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 10, padding: "12px 14px", color: "#f1f5f9", fontSize: 14, outline: "none",
    boxSizing: "border-box", fontFamily: "'Syne', sans-serif",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#050b18", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ marginBottom: 44, textAlign: "center" }}>
        <div style={{ fontSize: 48, fontWeight: 800, background: "linear-gradient(135deg,#10b981,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: -1 }}>
          FinanceOS
        </div>
        <div style={{ color: "#475569", fontSize: 14, marginTop: 6 }}>CFO extern inteligent pentru afacerea ta</div>
      </div>

      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "36px 40px", width: "100%", maxWidth: 380 }}>
        <div style={{ marginBottom: 18 }}>
          <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 8 }}>Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@firma.ro" style={inp} />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 8 }}>Parolă</label>
          <input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••"
            onKeyDown={e => e.key === "Enter" && handle()} style={inp} />
        </div>

        {err && (
          <div style={{ background: "#ef444415", border: "1px solid #ef444435", borderRadius: 8, padding: "10px 12px", fontSize: 12, color: "#f87171", marginBottom: 16 }}>
            {err}
          </div>
        )}

        <button onClick={handle} disabled={loading} style={{
          width: "100%", background: loading ? "rgba(16,185,129,0.5)" : "linear-gradient(135deg,#10b981,#3b82f6)",
          border: "none", borderRadius: 10, padding: "14px", color: "#fff", fontSize: 14, fontWeight: 700,
          cursor: loading ? "default" : "pointer", fontFamily: "'Syne', sans-serif", transition: "opacity .2s",
        }}>
          {loading ? "Se verifică..." : "Intră în dashboard →"}
        </button>

        <div style={{ marginTop: 20, padding: "14px", background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.12)", borderRadius: 10, fontSize: 11, color: "#475569", lineHeight: 1.8 }}>
          <div style={{ color: "#10b981", fontWeight: 700, marginBottom: 4 }}>🔑 Conturi demo</div>
          <div>admin@medclinic.ro / demo1234</div>
          <div>admin@autoservice.ro / demo1234</div>
        </div>
      </div>

      <div style={{ marginTop: 28, fontSize: 11, color: "#1e293b", textAlign: "center" }}>
        Produs demonstrativ · Date fictive pentru testare
      </div>
    </div>
  );
}

// ─── AI ADVISOR ───────────────────────────────────────────────────────────────
function AIAdvisor({ client }) {
  const [open, setOpen]       = useState(false);
  const [msgs, setMsgs]       = useState([]);
  const [input, setInput]     = useState("");
  const [busy, setBusy]       = useState(false);
  const endRef = useRef(null);
  const d = client.data;

  const sys = `Ești FinanceOS AI — CFO extern inteligent pentru ${client.name} (${client.industry}, România).

DATE FINANCIARE (${d.meta.period}):
• Sold cash: ${fmt(d.cashflow.sold)} RON (${delta(d.cashflow.sold, d.cashflow.soldPrev)}% vs luna ant.)
• Încasări: ${fmt(d.cashflow.incasariLuna)} RON / Target: ${fmt(d.pl.venituri.t)} RON (${pct(d.cashflow.incasariLuna, d.pl.venituri.t)}%)
• Profit net: ${fmt(d.pl.profit.r)} RON / Target: ${fmt(d.pl.profit.t)} RON
• Marjă netă: ${d.pl.marjaNeta}% · Marjă brută: ${d.pl.marjaBruta}%
• Progres anual YTD: ${pct(d.pl.ytdReal, d.pl.ytdTarget)}% din ${fmt(d.pl.ytdTarget)} RON
• Runway cash: ${d.cashflow.runway} zile · Burn: ${fmt(d.cashflow.burnZilnic)} RON/zi
• Rata lichiditate curentă: ${(d.bilant.activeCir / d.bilant.datCur).toFixed(2)}x (rec. ≥1.5)
• ROE: ${((d.bilant.profitNet / d.bilant.capProprii) * 100).toFixed(1)}%
• Scadență fiscală: ${d.taxes.urmatoareaScadenta} → ${fmt(d.taxes.sumaEstimata)} RON

INSTRUCȚIUNI:
- Dai sfaturi concrete și specifice acestei firme, nu generice
- Cunoști legislația fiscală română (Cod Fiscal, ANAF, OMFP)
- La final dai întotdeauna 1-2 acțiuni concrete pentru AZI sau SĂPTĂMÂNA ACEASTA
- Ești prietenos, direct, fără jargon inutil
- Răspunzi în română`;

  const send = async () => {
    if (!input.trim() || busy) return;
    const userMsg = { role: "user", content: input };
    const newMsgs = [...msgs, userMsg];
    setMsgs(newMsgs);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: sys,
          messages: newMsgs,
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Eroare răspuns AI.";
      setMsgs(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMsgs(prev => [...prev, { role: "assistant", content: "Eroare de conexiune." }]);
    }
    setBusy(false);
  };

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  const quick = [
    "Care sunt cele mai mari 3 riscuri financiare acum?",
    "Cum îmbunătățesc marja de profit luna viitoare?",
    "Ce taxe trebuie să plătesc în curând?",
    "Cum optimizez fluxul de trezorerie?",
    "Ce investiții ar genera cel mai rapid ROI?",
  ];

  if (!open) return (
    <button onClick={() => setOpen(true)} title="CFO AI Advisor" style={{
      position: "fixed", bottom: 24, right: 24, width: 56, height: 56,
      background: "linear-gradient(135deg,#10b981,#3b82f6)", border: "none",
      borderRadius: "50%", cursor: "pointer", fontSize: 22,
      boxShadow: "0 8px 30px rgba(16,185,129,0.45)", zIndex: 999,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>🧠</button>
  );

  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, width: 400, height: 560,
      background: "#080f20", border: "1px solid rgba(16,185,129,0.25)",
      borderRadius: 18, display: "flex", flexDirection: "column",
      zIndex: 999, boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
    }}>
      {/* header */}
      <div style={{ padding: "14px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: "linear-gradient(135deg,#10b981,#3b82f6)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>🧠</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9" }}>CFO AI Advisor</div>
            <div style={{ fontSize: 10, color: "#10b981" }}>● Context financiar complet</div>
          </div>
        </div>
        <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 20, lineHeight: 1, padding: 4 }}>×</button>
      </div>

      {/* messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 14px 8px" }}>
        {msgs.length === 0 && (
          <div>
            <div style={{ fontSize: 12, color: "#475569", marginBottom: 12, textAlign: "center", lineHeight: 1.6 }}>
              Sunt CFO-ul tău AI.<br />Întreabă-mă orice despre <strong style={{ color: "#94a3b8" }}>{client.name}</strong>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {quick.map((q, i) => (
                <button key={i} onClick={() => setInput(q)} style={{
                  background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.18)",
                  borderRadius: 9, padding: "9px 13px", color: "#94a3b8", fontSize: 12,
                  cursor: "pointer", textAlign: "left", fontFamily: "'Syne', sans-serif", lineHeight: 1.5,
                }}>{q}</button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} style={{ marginBottom: 10, display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{
              maxWidth: "87%", padding: "10px 13px",
              borderRadius: m.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
              background: m.role === "user" ? "linear-gradient(135deg,#10b981,#3b82f6)" : "rgba(255,255,255,0.05)",
              border: m.role === "user" ? "none" : "1px solid rgba(255,255,255,0.08)",
              fontSize: 13, lineHeight: 1.65, color: "#e2e8f0", whiteSpace: "pre-wrap",
            }}>{m.content}</div>
          </div>
        ))}
        {busy && (
          <div style={{ display: "flex", gap: 5, padding: "10px 13px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px 14px 14px 4px", width: "fit-content" }}>
            {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", animation: `dot 1.2s ${i*0.2}s ease-in-out infinite` }} />)}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* input */}
      <div style={{ padding: "10px 14px 14px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 8, flexShrink: 0 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Întreabă CFO-ul AI..."
          style={{ flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 9, padding: "10px 13px", color: "#f1f5f9", fontSize: 13, outline: "none", fontFamily: "'Syne', sans-serif" }} />
        <button onClick={send} disabled={busy} style={{
          background: "linear-gradient(135deg,#10b981,#3b82f6)", border: "none",
          borderRadius: 9, padding: "10px 14px", color: "#fff", fontSize: 16, cursor: "pointer",
        }}>→</button>
      </div>

      <style>{`@keyframes dot{0%,100%{opacity:.25;transform:scale(.9)}50%{opacity:1;transform:scale(1.2)}}`}</style>
    </div>
  );
}

// ─── TAB: TREZORERIE ──────────────────────────────────────────────────────────
function TabCashflow({ d }) {
  const cf = d.cashflow;
  const maxVal = Math.max(...cf.lunar.flatMap(m => [m.i, m.p]));
  const tSold = delta(cf.sold, cf.soldPrev);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        <KpiBox label="Sold Cash" value={fmt(cf.sold) + " RON"} sub={`${tSold >= 0 ? "▲" : "▼"} ${Math.abs(tSold)}% vs luna ant.`} color={tSold >= 0 ? "#10b981" : "#ef4444"} />
        <KpiBox label="Încasări Mai" value={fmt(cf.incasariLuna) + " RON"} sub={`${pct(cf.incasariLuna, d.pl.venituri.t)}% din target`} color="#3b82f6" />
        <KpiBox label="Plăți Mai" value={fmt(cf.platiLuna) + " RON"} sub="cheltuieli totale" color="#f59e0b" />
        <KpiBox label="Runway" value={cf.runway + " zile"} sub={`Burn ${fmt(cf.burnZilnic)} RON/zi`} color={cf.runway > 60 ? "#10b981" : "#ef4444"} />
      </div>

      <Card>
        <Label>Evoluție Lunară — Încasări vs Plăți</Label>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 110 }}>
          {cf.lunar.map((m, i) => {
            const isLast = i === cf.lunar.length - 1;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, height: "100%" }}>
                <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end", gap: 2 }}>
                  <div style={{ flex: 1, height: `${(m.i / maxVal) * 100}%`, background: isLast ? "#10b981" : "rgba(16,185,129,0.25)", borderRadius: "3px 3px 0 0", minHeight: 4 }} />
                  <div style={{ flex: 1, height: `${(m.p / maxVal) * 100}%`, background: isLast ? "#f59e0b" : "rgba(245,158,11,0.2)", borderRadius: "3px 3px 0 0", minHeight: 4 }} />
                </div>
                <div style={{ fontSize: 9, color: "#475569" }}>{m.l}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
          {[{ c: "#10b981", l: "Încasări" }, { c: "#f59e0b", l: "Plăți" }].map(x => (
            <div key={x.l} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, background: x.c, borderRadius: 2 }} />
              <span style={{ fontSize: 11, color: "#64748b" }}>{x.l}</span>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <Label>Profit Operațional Luna</Label>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#10b981", fontFamily: "'JetBrains Mono', monospace" }}>
            {fmt(cf.incasariLuna - cf.platiLuna)} RON
          </div>
          <div style={{ fontSize: 11, color: "#475569", marginTop: 6 }}>
            Marjă operațională: {pct(cf.incasariLuna - cf.platiLuna, cf.incasariLuna)}%
          </div>
        </Card>
        <Card>
          <Label>Burn Rate vs Capacitate</Label>
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ fontSize: 12, color: "#94a3b8" }}>Burn zilnic</span>
              <span style={{ fontSize: 12, fontFamily: "monospace", color: "#f59e0b" }}>{fmt(cf.burnZilnic)} RON</span>
            </div>
            <Bar val={cf.burnZilnic} max={cf.incasariLuna / 30} color="#f59e0b" h={6} />
          </div>
          <div style={{ fontSize: 11, color: "#475569" }}>Runway: <strong style={{ color: cf.runway > 60 ? "#10b981" : "#ef4444" }}>{cf.runway} zile</strong></div>
        </Card>
      </div>
    </div>
  );
}

// ─── TAB: P&L ─────────────────────────────────────────────────────────────────
function TabPL({ d }) {
  const pl = d.pl;
  const ytdPct = +pct(pl.ytdReal, pl.ytdTarget);
  const rows = [
    { l: "Venituri",         r: pl.venituri.r, t: pl.venituri.t, c: "#3b82f6", inv: false },
    { l: "Costuri directe",  r: pl.costuri.r,  t: pl.costuri.t,  c: "#f59e0b", inv: true },
    { l: "Chelt. operaționale", r: pl.chelt.r, t: pl.chelt.t,   c: "#a78bfa", inv: true },
    { l: "Profit net",       r: pl.profit.r,   t: pl.profit.t,   c: "#10b981", inv: false },
  ];

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Card>
          <Label>P&L Luna Curentă</Label>
          {rows.map((row, i) => {
            const p = +pct(row.r, row.t);
            const ok = row.inv ? row.r <= row.t : row.r >= row.t * 0.95;
            return (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: "#94a3b8" }}>{row.l}</span>
                  <span style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace", color: ok ? "#10b981" : "#f87171" }}>
                    {fmt(row.r)} <span style={{ color: "#334155" }}>/ {fmt(row.t)}</span>
                  </span>
                </div>
                <Bar val={row.r} max={row.t * 1.1} color={row.c} h={5} />
                <div style={{ fontSize: 10, color: "#475569", marginTop: 3 }}>{p}% din plan</div>
              </div>
            );
          })}
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Card style={{ flex: 1 }}>
            <Label>Progres Target Anual YTD</Label>
            <div style={{ textAlign: "center", padding: "6px 0 12px" }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: "#10b981", fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }}>{ytdPct}%</div>
              <div style={{ fontSize: 12, color: "#64748b", margin: "6px 0 14px" }}>
                {fmt(pl.ytdReal)} RON din {fmt(pl.ytdTarget)} RON
              </div>
              <Bar val={pl.ytdReal} max={pl.ytdTarget} color="#10b981" h={8} />
            </div>
          </Card>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <KpiBox label="Marjă brută" value={pl.marjaBruta + "%"} sub={pl.marjaBruta >= 40 ? "✓ sănătoasă" : "sub target"} color={pl.marjaBruta >= 40 ? "#10b981" : "#f59e0b"} />
            <KpiBox label="Marjă netă" value={pl.marjaNeta + "%"} sub={pl.marjaNeta >= 15 ? "✓ ok" : "de îmbunătățit"} color={pl.marjaNeta >= 15 ? "#10b981" : "#f59e0b"} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TAB: TAXE ────────────────────────────────────────────────────────────────
function TabTaxe({ d }) {
  const tx = d.taxes;
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        <KpiBox label="Impozit Profit" value="16%" sub="pe profit net brut" color="#3b82f6" />
        <KpiBox label="TVA standard" value="19%" sub="9% alimente/medicamente" color="#a78bfa" />
        <KpiBox label="Scadență iminentă" value={tx.urmatoareaScadenta} sub={`~${fmt(tx.sumaEstimata)} RON de plată`} color="#ef4444" />
      </div>

      <Card>
        <Label>Declarații Fiscale — Status</Label>
        <div style={{ display: "grid", gap: 8 }}>
          {tx.declaratii.map((dec, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", background: "rgba(255,255,255,0.025)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.05)" }}>
              <span style={{ fontSize: 13, color: "#cbd5e1" }}>{dec.dec}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 11, color: "#475569" }}>{dec.data}</span>
                <Chip color={dec.status === "depusă" ? "#10b981" : "#f59e0b"}>{dec.status}</Chip>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <Label>Cotele fiscale 2025 aplicabile</Label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10 }}>
          {[
            { l: "CAS angajat", v: "25%", d: "contribuție socială" },
            { l: "CASS angajat", v: "10%", d: "sănătate" },
            { l: "Impozit microîntreprindere", v: "1% / 3%", d: "în funcție de salariați" },
            { l: "Impozit dividende", v: "8%", d: "din 2023" },
            { l: "TVA redus", v: "9%", d: "alimente, med., cazare" },
            { l: "Impozit profit", v: "16%", d: "standard" },
          ].map((x, i) => (
            <div key={i} style={{ padding: "10px 12px", background: "rgba(255,255,255,0.025)", borderRadius: 9, border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ fontSize: 11, color: "#64748b" }}>{x.l}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#a78bfa", fontFamily: "monospace", margin: "3px 0" }}>{x.v}</div>
              <div style={{ fontSize: 10, color: "#475569" }}>{x.d}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── TAB: BILANȚ ─────────────────────────────────────────────────────────────
function TabBilant({ d }) {
  const b = d.bilant;
  const rataCur = (b.activeCir / b.datCur).toFixed(2);
  const fondRulm = b.activeCir - b.datCur;
  const roe = ((b.profitNet / b.capProprii) * 100).toFixed(1);
  const roa = ((b.profitNet / b.totalActiv) * 100).toFixed(1);
  const capPropPct = ((b.capProprii / b.totalActiv) * 100).toFixed(1);

  const indicators = [
    { l: "Rata Curentă", v: rataCur + "x", ok: +rataCur >= 1.5, rec: "≥ 1.5x", desc: "Lichiditate termen scurt" },
    { l: "ROE", v: roe + "%", ok: +roe >= 15, rec: "≥ 15%", desc: "Rentab. cap. proprii" },
    { l: "ROA", v: roa + "%", ok: +roa >= 5, rec: "≥ 5%", desc: "Rentab. total active" },
    { l: "Cap. Proprii / Activ", v: capPropPct + "%", ok: +capPropPct >= 30, rec: "≥ 30%", desc: "Soliditate financiară" },
    { l: "Fond de Rulment", v: fmt(fondRulm) + " RON", ok: fondRulm > 0, rec: "> 0 RON", desc: fondRulm > 0 ? "Pozitiv ✓" : "⚠ Risc lichiditate" },
    { l: "Active Nete", v: fmt(b.capProprii) + " RON", ok: true, rec: "> 0 RON", desc: "Patrimoniu net" },
  ];

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
        {indicators.map((ind, i) => (
          <div key={i} style={{
            padding: "14px 16px",
            background: `rgba(${ind.ok ? "16,185,129" : "239,68,68"},0.05)`,
            border: `1px solid rgba(${ind.ok ? "16,185,129" : "239,68,68"},0.18)`,
            borderRadius: 12,
          }}>
            <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 7 }}>{ind.l}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: ind.ok ? "#10b981" : "#ef4444", fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.2 }}>{ind.v}</div>
            <div style={{ fontSize: 10, color: "#475569", margin: "5px 0 7px" }}>{ind.desc}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: ind.ok ? "#10b981" : "#ef4444", flexShrink: 0 }} />
              <span style={{ fontSize: 10, color: "#334155" }}>Rec: {ind.rec}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        <KpiBox label="Active Circulante" value={fmt(b.activeCir) + " RON"} color="#3b82f6" />
        <KpiBox label="Datorii Totale" value={fmt(b.datTot) + " RON"} color="#f87171" />
        <KpiBox label="Capitaluri Proprii" value={fmt(b.capProprii) + " RON"} color="#10b981" />
      </div>
    </div>
  );
}

// ─── TAB: PIATA ───────────────────────────────────────────────────────────────
function TabPiata() {
  const [rates, setRates]         = useState(null);
  const [ratesLoading, setRL]     = useState(true);
  const [analysis, setAnalysis]   = useState("");
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetch("https://api.frankfurter.app/latest?from=EUR&to=RON,USD")
      .then(r => r.json())
      .then(data => {
        setRates({
          eur_ron: data.rates.RON?.toFixed(4),
          usd_ron: (data.rates.RON / data.rates.USD)?.toFixed(4),
          source: "ECB via Frankfurter",
        });
        setRL(false);
      })
      .catch(() => { setRates({ eur_ron: "4.9712", usd_ron: "4.5430", source: "valori demo" }); setRL(false); });
  }, []);

  const generateAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Generează o analiză macroeconomică scurtă pentru un antreprenor român cu IMM, Mai 2025. Curs EUR/RON actual: ${rates?.eur_ron}. Include: 1) impactul cursului asupra costurilor, 2) inflație și putere de cumpărare, 3) top 3 factori macro care afectează un IMM acum, 4) recomandare concretă de protecție valutară. Răspunde în română, max 250 cuvinte, concis și direct.`,
          }],
        }),
      });
      const data = await res.json();
      setAnalysis(data.content?.[0]?.text || "");
    } catch {
      setAnalysis("Eroare la generare. Verifică conexiunea.");
    }
    setAnalyzing(false);
  };

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        <KpiBox label="EUR / RON" value={ratesLoading ? "..." : rates?.eur_ron} sub={rates?.source} color="#10b981" />
        <KpiBox label="USD / RON" value={ratesLoading ? "..." : rates?.usd_ron} sub="cross rate via EUR" color="#3b82f6" />
        <KpiBox label="Inflație RO" value="5.2%" sub="estimat T1 2025 · INS" color="#f59e0b" />
      </div>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <Label>Analiză Macroeconomică AI</Label>
          <button onClick={generateAnalysis} disabled={analyzing || ratesLoading} style={{
            background: analyzing ? "rgba(16,185,129,0.4)" : "linear-gradient(135deg,#10b981,#3b82f6)",
            border: "none", borderRadius: 8, padding: "8px 14px", color: "#fff",
            fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Syne', sans-serif",
          }}>
            {analyzing ? "Generez..." : "🔄 Generează analiză"}
          </button>
        </div>
        {analysis
          ? <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{analysis}</div>
          : <div style={{ fontSize: 12, color: "#334155", textAlign: "center", padding: "20px 0" }}>
              Apasă pentru o perspectivă AI actualizată despre piața românească
            </div>
        }
      </Card>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [clientId, setClientId] = useState(null);
  const [activeTab, setActiveTab] = useState("cashflow");

  if (!clientId) return <LoginScreen onLogin={setClientId} />;

  const client = CLIENTS[clientId];
  const d      = client.data;
  const profitPct = +pct(d.pl.profit.r, d.pl.profit.t);

  const tabs = [
    { id: "cashflow", icon: "◈", label: "Trezorerie" },
    { id: "pl",       icon: "◉", label: "P&L & KPI" },
    { id: "taxe",     icon: "◐", label: "Taxe & Fiscal" },
    { id: "bilant",   icon: "◑", label: "Bilanț" },
    { id: "piata",    icon: "◒", label: "Piață & Macro" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#050b18", fontFamily: "'Syne', sans-serif", color: "#e2e8f0" }}>
      {/* header */}
      <div style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "13px 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(5,11,24,0.94)", backdropFilter: "blur(20px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ fontSize: 20, fontWeight: 800, background: "linear-gradient(135deg,#10b981,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            FinanceOS
          </div>
          <div style={{ width: 1, height: 24, background: "rgba(255,255,255,0.07)" }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9" }}>{client.name}</div>
            <div style={{ fontSize: 10, color: "#475569" }}>{client.subscription} · activ din {client.since}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: 1 }}>Profit vs Target</div>
            <div style={{ fontSize: 18, fontWeight: 800, fontFamily: "monospace", color: profitPct >= 95 ? "#10b981" : profitPct >= 80 ? "#f59e0b" : "#ef4444" }}>
              {profitPct}%
            </div>
          </div>
          <button onClick={() => { setClientId(null); setActiveTab("cashflow"); }} style={{
            background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 8, padding: "6px 12px", color: "#64748b", fontSize: 11,
            cursor: "pointer", fontFamily: "'Syne', sans-serif",
          }}>← Deconectare</button>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }} />
            <span style={{ fontSize: 10, color: "#475569" }}>Live</span>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "0 28px", display: "flex", gap: 0 }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: "12px 20px", background: "none", border: "none", cursor: "pointer",
            fontSize: 13, fontWeight: activeTab === tab.id ? 700 : 400,
            color: activeTab === tab.id ? "#10b981" : "#475569",
            borderBottom: `2px solid ${activeTab === tab.id ? "#10b981" : "transparent"}`,
            transition: "all .15s", fontFamily: "'Syne', sans-serif",
          }}>
            <span style={{ marginRight: 6, opacity: 0.6 }}>{tab.icon}</span>{tab.label}
          </button>
        ))}
      </div>

      {/* content */}
      <div style={{ padding: "24px 28px", maxWidth: 1200, margin: "0 auto" }}>
        {activeTab === "cashflow" && <TabCashflow d={d} />}
        {activeTab === "pl"       && <TabPL d={d} />}
        {activeTab === "taxe"     && <TabTaxe d={d} />}
        {activeTab === "bilant"   && <TabBilant d={d} />}
        {activeTab === "piata"    && <TabPiata />}
      </div>

      <AIAdvisor client={client} />
    </div>
  );
}
