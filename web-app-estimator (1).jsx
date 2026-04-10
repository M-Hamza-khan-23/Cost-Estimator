import { useState, useMemo } from "react";

const PHASES = [
  {
    id: "discovery", name: "Discovery & Planning", icon: "🔍",
    description: "Requirements, research, architecture",
    tasks: [
      { id: "req", name: "Requirements gathering", hours: [8, 16, 32] },
      { id: "arch", name: "Technical architecture", hours: [8, 16, 32] },
      { id: "ux_research", name: "UX research & user flows", hours: [8, 20, 40] },
      { id: "proj_plan", name: "Project planning & kickoff", hours: [4, 8, 16] },
    ],
  },
  {
    id: "design", name: "Design", icon: "🎨",
    description: "Wireframes, UI design, prototyping",
    tasks: [
      { id: "wireframes", name: "Wireframes", hours: [8, 20, 40] },
      { id: "ui_design", name: "UI design & component library", hours: [16, 40, 80] },
      { id: "prototype", name: "Interactive prototype", hours: [8, 20, 40] },
      { id: "design_qa", name: "Design QA & handoff", hours: [4, 8, 16] },
    ],
  },
  {
    id: "frontend", name: "Frontend Development", icon: "💻",
    description: "UI implementation, integrations",
    tasks: [
      { id: "setup", name: "Project setup & tooling", hours: [8, 16, 24] },
      { id: "core_ui", name: "Core UI components", hours: [24, 60, 120] },
      { id: "auth", name: "Authentication flows", hours: [8, 16, 32] },
      { id: "api_int", name: "API integrations", hours: [16, 40, 80] },
      { id: "responsive", name: "Responsive / mobile", hours: [8, 20, 40] },
    ],
  },
  {
    id: "backend", name: "Backend Development", icon: "⚙️",
    description: "APIs, database, business logic",
    tasks: [
      { id: "db", name: "Database design & setup", hours: [8, 16, 32] },
      { id: "api_build", name: "API development", hours: [24, 60, 120] },
      { id: "auth_be", name: "Auth & permissions", hours: [8, 20, 40] },
      { id: "third_party", name: "Third-party integrations", hours: [8, 24, 48] },
      { id: "admin", name: "Admin panel", hours: [8, 20, 40] },
    ],
  },
  {
    id: "qa", name: "QA & Testing", icon: "🧪",
    description: "Testing, bug fixes, performance",
    tasks: [
      { id: "unit", name: "Unit & integration tests", hours: [8, 20, 40] },
      { id: "e2e", name: "End-to-end testing", hours: [8, 16, 32] },
      { id: "perf", name: "Performance optimization", hours: [4, 12, 24] },
      { id: "sec", name: "Security audit", hours: [4, 8, 16] },
    ],
  },
  {
    id: "launch", name: "Deployment & Launch", icon: "🚀",
    description: "DevOps, CI/CD, go-live",
    tasks: [
      { id: "infra", name: "Infrastructure setup", hours: [8, 16, 32] },
      { id: "cicd", name: "CI/CD pipeline", hours: [4, 8, 16] },
      { id: "monitoring", name: "Monitoring & alerting", hours: [4, 8, 16] },
      { id: "docs", name: "Documentation", hours: [4, 12, 24] },
    ],
  },
];

const COMPLEXITY_LABELS = ["Simple", "Medium", "Complex"];
const COMPLEXITY_COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

const RATE_PRESETS = [
  { label: "Freelancer", rate: 75 },
  { label: "Mid Agency", rate: 125 },
  { label: "Premium Agency", rate: 200 },
  { label: "In-house", rate: 90 },
];

const MARKET_DATA = {
  platforms: [
    { name: "Upwork", emoji: "🌐", avgMultiplier: 1.15, bestMultiplier: 1.45, note: "Competitive marketplace. Build 5-star reviews first, then raise rates steadily. Best for long-term client relationships." },
    { name: "Toptal", emoji: "⚡", avgMultiplier: 1.35, bestMultiplier: 1.7, note: "Top 3% vetting. Once accepted, clients expect premium and pay for it. Strong for US/EU enterprise clients." },
    { name: "Clutch / Agency", emoji: "🏢", avgMultiplier: 1.5, bestMultiplier: 2.1, note: "Position as an agency, not a freelancer. Add project management, QA and strategy layers to justify margin." },
    { name: "Direct / Referral", emoji: "🤝", avgMultiplier: 1.6, bestMultiplier: 2.4, note: "Highest margin channel. No platform fees, warm trust. Invest in your network and past client relationships." },
    { name: "Fiverr Pro", emoji: "🎯", avgMultiplier: 1.1, bestMultiplier: 1.35, note: "Volume play with lower ceiling. Works well for scoped, productized services. Package your offer clearly." },
  ],
  tips: [
    { icon: "📦", tip: "Productize your service — fixed scope, fixed price, easier to sell" },
    { icon: "🔄", tip: "Price 2 rounds of revisions in — unlimited revisions kill margins" },
    { icon: "🏷️", tip: "Fixed-price projects: always add 15–25% risk buffer beyond contingency" },
    { icon: "🏦", tip: "Niche expertise (fintech, healthtech, SaaS) commands 1.5–2× standard rates" },
    { icon: "📸", tip: "Case studies + portfolio can increase close rate by 3× or more" },
    { icon: "💡", tip: "Value-based pricing: charge a % of client's expected revenue gain, not just hours" },
    { icon: "📋", tip: "Split into milestone payments: 30% upfront, 40% midway, 30% on delivery" },
  ],
};

const fmt = (n) => "$" + Math.round(n).toLocaleString();

function PricingModal({ baseCost, totalHours, onClose }) {
  const [selected, setSelected] = useState(null);

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#0d0d1a", border: "1px solid #2a2a4a", borderRadius: 18,
        padding: "32px", maxWidth: 660, width: "100%", maxHeight: "88vh", overflowY: "auto",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 5, color: "#6366f1", textTransform: "uppercase", marginBottom: 8 }}>Selling Intelligence</div>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 24, color: "#e2e8f0", letterSpacing: -0.5 }}>What to Charge Online</h2>
          </div>
          <button onClick={onClose} style={{ background: "#1a1a2e", border: "none", color: "#64748b", width: 34, height: 34, borderRadius: 8, cursor: "pointer", fontSize: 16, fontFamily: "inherit" }}>✕</button>
        </div>

        {/* Cost basis */}
        <div style={{ background: "#12122a", borderRadius: 10, padding: "14px 18px", marginBottom: 24, border: "1px solid #1a1a2e", display: "flex", gap: 28, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 3, textTransform: "uppercase", letterSpacing: 2 }}>Your Cost Basis</div>
            <div style={{ fontSize: 20, fontFamily: "'Syne', sans-serif", fontWeight: 800 }}>{fmt(baseCost)}</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 3, textTransform: "uppercase", letterSpacing: 2 }}>Effort</div>
            <div style={{ fontSize: 20, fontFamily: "'Syne', sans-serif", fontWeight: 800 }}>{totalHours}h</div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 3, textTransform: "uppercase", letterSpacing: 2 }}>Avg Effective Rate (avg platform)</div>
            <div style={{ fontSize: 20, fontFamily: "'Syne', sans-serif", fontWeight: 800 }}>{fmt(baseCost * 1.38 / totalHours)}/hr</div>
          </div>
        </div>

        {/* Platform breakdown */}
        <div style={{ fontSize: 10, letterSpacing: 4, color: "#334155", textTransform: "uppercase", marginBottom: 12 }}>By Platform / Channel</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28 }}>
          {MARKET_DATA.platforms.map((p, i) => {
            const avg = baseCost * p.avgMultiplier;
            const best = baseCost * p.bestMultiplier;
            const margin = Math.round((p.avgMultiplier - 1) * 100);
            const isSelected = selected === i;
            const dotColor = margin >= 50 ? "#22c55e" : margin >= 30 ? "#f59e0b" : "#6366f1";
            return (
              <div key={p.name} onClick={() => setSelected(isSelected ? null : i)} style={{
                border: `1px solid ${isSelected ? "#6366f1" : "#1a1a2e"}`,
                borderRadius: 10, padding: "14px 16px", cursor: "pointer",
                background: isSelected ? "rgba(99,102,241,0.07)" : "#12122a",
                transition: "all 0.2s",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 16 }}>{p.emoji}</span>
                    <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14 }}>{p.name}</span>
                    <span style={{ fontSize: 10, color: dotColor, background: dotColor + "18", border: `1px solid ${dotColor}33`, padding: "2px 7px", borderRadius: 4 }}>+{margin}% margin</span>
                  </div>
                  <div style={{ display: "flex", gap: 20 }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 10, color: "#475569", marginBottom: 2 }}>Avg Price</div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: "#f59e0b", fontFamily: "'Syne', sans-serif" }}>{fmt(avg)}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 10, color: "#475569", marginBottom: 2 }}>Best Price</div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: "#22c55e", fontFamily: "'Syne', sans-serif" }}>{fmt(best)}</div>
                    </div>
                  </div>
                </div>
                {isSelected && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #1a1a2e", fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>
                    <div style={{ marginBottom: 8 }}>💡 {p.note}</div>
                    <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: 11 }}>
                      <span style={{ color: "#64748b" }}>Avg effective rate: <span style={{ color: "#e2e8f0" }}>{fmt(avg / totalHours)}/hr</span></span>
                      <span style={{ color: "#64748b" }}>Best case rate: <span style={{ color: "#22c55e" }}>{fmt(best / totalHours)}/hr</span></span>
                      <span style={{ color: "#64748b" }}>Gross margin: <span style={{ color: "#f59e0b" }}>{margin}%</span></span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Pro tips */}
        <div style={{ fontSize: 10, letterSpacing: 4, color: "#334155", textTransform: "uppercase", marginBottom: 12 }}>Pro Tips to Maximize Price</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {MARKET_DATA.tips.map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 10, fontSize: 12, color: "#94a3b8", padding: "9px 13px", background: "#12122a", borderRadius: 8, border: "1px solid #1a1a2e", lineHeight: 1.5 }}>
              <span style={{ flexShrink: 0 }}>{t.icon}</span>
              <span>{t.tip}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Estimator() {
  const [taskComplexity, setTaskComplexity] = useState(() => {
    const init = {};
    PHASES.forEach(p => p.tasks.forEach(t => { init[t.id] = 1; }));
    return init;
  });
  const [taskEnabled, setTaskEnabled] = useState(() => {
    const init = {};
    PHASES.forEach(p => p.tasks.forEach(t => { init[t.id] = true; }));
    return init;
  });
  const [hourlyRate, setHourlyRate] = useState(125);
  const [contingency, setContingency] = useState(15);
  const [expandedPhase, setExpandedPhase] = useState("discovery");
  const [showPricing, setShowPricing] = useState(false);
  const [activeTab, setActiveTab] = useState("estimate");

  const totals = useMemo(() => {
    let totalHours = 0;
    const phaseHours = {};
    PHASES.forEach(phase => {
      let ph = 0;
      phase.tasks.forEach(task => {
        if (taskEnabled[task.id]) ph += task.hours[taskComplexity[task.id]];
      });
      phaseHours[phase.id] = ph;
      totalHours += ph;
    });
    const baseCost = totalHours * hourlyRate;
    const contingencyAmt = baseCost * (contingency / 100);
    const totalCost = baseCost + contingencyAmt;
    return { totalHours, phaseHours, baseCost, contingencyAmt, totalCost };
  }, [taskComplexity, taskEnabled, hourlyRate, contingency]);

  const maxPhaseHours = Math.max(...Object.values(totals.phaseHours), 1);
  const phasePct = (id) => totals.totalHours > 0 ? Math.round((totals.phaseHours[id] / totals.totalHours) * 100) : 0;
  const PHASE_COLORS = ["#6366f1","#8b5cf6","#06b6d4","#22c55e","#f59e0b","#ef4444"];

  return (
    <div style={{ fontFamily: "'DM Mono', 'Courier New', monospace", background: "#07070f", minHeight: "100vh", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Syne:wght@700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0d0d1a; } ::-webkit-scrollbar-thumb { background: #2a2a3a; border-radius: 2px; }
        .ph:hover { background: rgba(255,255,255,0.025) !important; }
        .tr:hover { background: rgba(99,102,241,0.04) !important; }
        .cbtn { cursor: pointer; border: none; transition: all 0.15s; font-family: inherit; }
        .cbtn:hover { transform: scale(1.08); }
        .chip { cursor: pointer; transition: all 0.18s; font-family: inherit; }
        .chip:hover { border-color: #6366f1 !important; }
        .sbtn { cursor: pointer; transition: all 0.2s; font-family: inherit; }
        .sbtn:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(99,102,241,0.35); }
        .tab { cursor: pointer; border: none; background: transparent; transition: all 0.18s; font-family: inherit; }
        input[type=range] { accent-color: #6366f1; cursor: pointer; }
        .fade { animation: fdin 0.3s ease; }
        @keyframes fdin { from { opacity:0; transform: translateY(5px); } to { opacity:1; transform: translateY(0); } }
        .bf { transition: width 0.5s cubic-bezier(0.4,0,0.2,1); }
      `}</style>

      {/* Header */}
      <div style={{ padding: "36px 28px 22px", borderBottom: "1px solid #0f0f1e" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 5, color: "#6366f1", marginBottom: 8, textTransform: "uppercase" }}>Web App Estimator</div>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(26px,5vw,46px)", fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.05 }}>
              Project Cost<br /><span style={{ color: "#6366f1" }}>Breakdown</span>
            </h1>
            <p style={{ color: "#334155", fontSize: 12, marginTop: 8 }}>Toggle tasks · Set complexity · Adjust your rate</p>
          </div>
          <button className="sbtn" onClick={() => setShowPricing(true)} style={{
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            border: "none", color: "#fff", padding: "13px 22px", borderRadius: 12,
            fontSize: 13, display: "flex", alignItems: "center", gap: 10,
          }}>
            <span style={{ fontSize: 18 }}>💰</span>
            <div style={{ textAlign: "left", lineHeight: 1.4 }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>What can I sell this for?</div>
              <div style={{ fontSize: 10, opacity: 0.7 }}>Market pricing guide →</div>
            </div>
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "22px 28px 60px" }}>

        {/* Rate controls */}
        <div style={{ background: "#0d0d1a", border: "1px solid #0f0f1e", borderRadius: 12, padding: "18px 22px", marginBottom: 18 }}>
          <div style={{ fontSize: 10, letterSpacing: 4, color: "#1e2a3a", marginBottom: 14, textTransform: "uppercase" }}>Rate Settings</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {RATE_PRESETS.map(p => (
              <button key={p.label} className="chip"
                onClick={() => setHourlyRate(p.rate)}
                style={{
                  padding: "5px 13px", borderRadius: 6, fontSize: 12,
                  border: `1px solid ${hourlyRate === p.rate ? "#6366f1" : "#1a1a2e"}`,
                  background: hourlyRate === p.rate ? "rgba(99,102,241,0.12)" : "transparent",
                  color: hourlyRate === p.rate ? "#a5b4fc" : "#475569",
                }}>
                {p.label} · ${p.rate}/hr
              </button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {[
              { label: "Hourly Rate", value: `$${hourlyRate}/hr`, min: 40, max: 300, step: 5, val: hourlyRate, set: setHourlyRate },
              { label: "Contingency Buffer", value: `${contingency}%`, min: 0, max: 40, step: 5, val: contingency, set: setContingency },
            ].map(s => (
              <div key={s.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#475569", marginBottom: 6 }}>
                  <span style={{ textTransform: "uppercase", letterSpacing: 2, fontSize: 10 }}>{s.label}</span>
                  <span style={{ color: "#c7d2fe" }}>{s.value}</span>
                </div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={s.val}
                  onChange={e => s.set(+e.target.value)} style={{ width: "100%", height: 4 }} />
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 3, marginBottom: 14, background: "#0d0d1a", padding: 4, borderRadius: 8, border: "1px solid #0f0f1e", width: "fit-content" }}>
          {[["estimate", "📋 Estimate"], ["chart", "📊 Overview"]].map(([id, label]) => (
            <button key={id} className="tab" onClick={() => setActiveTab(id)} style={{
              padding: "6px 16px", borderRadius: 5, fontSize: 12,
              background: activeTab === id ? "#6366f1" : "transparent",
              color: activeTab === id ? "#fff" : "#334155",
            }}>{label}</button>
          ))}
        </div>

        {activeTab === "chart" && (
          <div className="fade" style={{ background: "#0d0d1a", border: "1px solid #0f0f1e", borderRadius: 12, padding: "20px 24px", marginBottom: 18 }}>
            <div style={{ fontSize: 10, letterSpacing: 4, color: "#1e2a3a", marginBottom: 20, textTransform: "uppercase" }}>Hours & Cost by Phase</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {PHASES.map((phase, i) => {
                const hrs = totals.phaseHours[phase.id];
                const pct = (hrs / maxPhaseHours) * 100;
                return (
                  <div key={phase.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6, alignItems: "center" }}>
                      <span style={{ color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 2, background: PHASE_COLORS[i], display: "inline-block" }} />
                        {phase.icon} {phase.name}
                      </span>
                      <span>
                        <span style={{ color: "#64748b" }}>{hrs}h · </span>
                        <span style={{ color: "#e2e8f0" }}>{fmt(hrs * hourlyRate)}</span>
                        <span style={{ color: "#6366f1", marginLeft: 6, fontSize: 11 }}>{phasePct(phase.id)}%</span>
                      </span>
                    </div>
                    <div style={{ height: 7, background: "#1a1a2e", borderRadius: 4 }}>
                      <div className="bf" style={{ height: "100%", width: `${pct}%`, background: PHASE_COLORS[i], borderRadius: 4, opacity: 0.85 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "estimate" && (
          <div className="fade" style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 22 }}>
            {PHASES.map((phase, i) => {
              const isOpen = expandedPhase === phase.id;
              const ph = totals.phaseHours[phase.id];
              const barPct = (ph / maxPhaseHours) * 100;
              return (
                <div key={phase.id} style={{ background: "#0d0d1a", border: `1px solid ${isOpen ? "#2a2a4a" : "#0f0f1e"}`, borderRadius: 10, overflow: "hidden", transition: "border-color 0.2s" }}>
                  <div className="ph" onClick={() => setExpandedPhase(isOpen ? null : phase.id)}
                    style={{ padding: "13px 18px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                    <span style={{ fontSize: 17 }}>{phase.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14 }}>{phase.name}</span>
                        <span style={{ fontSize: 10, color: "#1e2a3a", display: "none" }}>{phase.description}</span>
                      </div>
                      <div style={{ height: 2, background: "#12122a", borderRadius: 2 }}>
                        <div className="bf" style={{ height: "100%", width: `${barPct}%`, background: PHASE_COLORS[i], borderRadius: 2 }} />
                      </div>
                    </div>
                    <div style={{ textAlign: "right", minWidth: 90 }}>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{fmt(ph * hourlyRate)}</div>
                      <div style={{ fontSize: 10, color: "#334155" }}>{ph}h · {phasePct(phase.id)}%</div>
                    </div>
                    <span style={{ color: "#2a2a4a", fontSize: 16, transition: "transform 0.2s", transform: isOpen ? "rotate(90deg)" : "none", display: "inline-block", marginLeft: 2 }}>›</span>
                  </div>
                  {isOpen && (
                    <div className="fade" style={{ borderTop: "1px solid #0f0f1e" }}>
                      {phase.tasks.map(task => {
                        const cx = taskComplexity[task.id];
                        const en = taskEnabled[task.id];
                        const hrs = task.hours[cx];
                        return (
                          <div key={task.id} className="tr" style={{
                            display: "flex", alignItems: "center", gap: 10, padding: "9px 18px",
                            opacity: en ? 1 : 0.3, transition: "opacity 0.2s",
                          }}>
                            <div onClick={() => setTaskEnabled(p => ({ ...p, [task.id]: !p[task.id] }))}
                              style={{
                                width: 16, height: 16, borderRadius: 4,
                                border: `1.5px solid ${en ? PHASE_COLORS[i] : "#2a2a3a"}`,
                                background: en ? PHASE_COLORS[i] : "transparent",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 10, color: "#fff", flexShrink: 0, cursor: "pointer", transition: "all 0.15s",
                              }}>
                              {en ? "✓" : ""}
                            </div>
                            <span style={{ flex: 1, fontSize: 12, color: "#64748b" }}>{task.name}</span>
                            <div style={{ display: "flex", gap: 3 }}>
                              {COMPLEXITY_LABELS.map((label, li) => (
                                <button key={li} className="cbtn" onClick={() => setTaskComplexity(p => ({ ...p, [task.id]: li }))}
                                  style={{
                                    padding: "3px 8px", borderRadius: 4, fontSize: 10,
                                    background: cx === li ? COMPLEXITY_COLORS[li] + "22" : "#12122a",
                                    color: cx === li ? COMPLEXITY_COLORS[li] : "#2a2a3a",
                                    border: `1px solid ${cx === li ? COMPLEXITY_COLORS[li] + "44" : "#12122a"}`,
                                  }}>
                                  {label}
                                </button>
                              ))}
                            </div>
                            <div style={{ minWidth: 70, textAlign: "right" }}>
                              <div style={{ fontSize: 12, color: "#94a3b8" }}>{fmt(hrs * hourlyRate)}</div>
                              <div style={{ fontSize: 10, color: "#1e2a3a" }}>{hrs}h</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Summary */}
        <div style={{ background: "linear-gradient(135deg, #0d0d1a 0%, #101024 100%)", border: "1px solid #1e1e38", borderRadius: 16, padding: "26px 28px" }}>
          <div style={{ fontSize: 10, letterSpacing: 4, color: "#6366f1", marginBottom: 18, textTransform: "uppercase" }}>Project Summary</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 20, marginBottom: 24 }}>
            {[
              { label: "Total Hours", value: `${totals.totalHours}h`, sub: "estimated effort" },
              { label: "Base Cost", value: fmt(totals.baseCost), sub: `@ $${hourlyRate}/hr` },
              { label: "Contingency", value: fmt(totals.contingencyAmt), sub: `${contingency}% buffer` },
              { label: "Duration", value: `~${Math.max(1, Math.round(totals.totalHours / 40))}w`, sub: "at full-time pace" },
            ].map(item => (
              <div key={item.label}>
                <div style={{ fontSize: 10, color: "#1e2a3a", marginBottom: 4, textTransform: "uppercase", letterSpacing: 2 }}>{item.label}</div>
                <div style={{ fontSize: 22, fontFamily: "'Syne', sans-serif", fontWeight: 800 }}>{item.value}</div>
                <div style={{ fontSize: 10, color: "#334155", marginTop: 2 }}>{item.sub}</div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid #1a1a2e", paddingTop: 22, display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 10, color: "#6366f1", letterSpacing: 4, textTransform: "uppercase", marginBottom: 5 }}>Total Estimate</div>
              <div style={{ fontSize: "clamp(30px,6vw,52px)", fontFamily: "'Syne', sans-serif", fontWeight: 900, letterSpacing: -2 }}>
                {fmt(totals.totalCost)}
              </div>
            </div>
            <button className="sbtn" onClick={() => setShowPricing(true)} style={{
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              border: "none", color: "#fff", padding: "14px 24px", borderRadius: 12,
              fontSize: 13, display: "flex", alignItems: "center", gap: 12,
            }}>
              <span style={{ fontSize: 20 }}>💰</span>
              <div style={{ textAlign: "left", lineHeight: 1.5 }}>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>Sell this project</div>
                <div style={{ fontSize: 10, opacity: 0.65 }}>Avg · Best · Platform guide →</div>
              </div>
            </button>
          </div>
        </div>

        <div style={{ marginTop: 14, fontSize: 10, color: "#12122a", textAlign: "center", letterSpacing: 1 }}>
          Estimates are approximations. Scope creep, unclear requirements & revisions affect final cost.
        </div>
      </div>

      {showPricing && (
        <PricingModal baseCost={totals.totalCost} totalHours={totals.totalHours} onClose={() => setShowPricing(false)} />
      )}
    </div>
  );
}
