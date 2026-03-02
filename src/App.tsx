import { useState } from "react";

// Ajuste técnico para compatibilidad total con el compilador estricto de Vercel
type AnyData = any;

const C = {
  bg: "#0b0f14", card: "#131a24", card2: "#182030", accent: "#00e6b8",
  warn: "#f5a623", red: "#ef4444", green: "#4ade80", blue: "#38bdf8",
  purple: "#a78bfa", text: "#e2e8f0", dim: "#64748b", border: "#1e293b",
  gold: "#fbbf24",
};

const TC = 1440;
const sections = [
  { id: "diagnostico", label: "📊 Diagnóstico" },
  { id: "propuestas", label: "💰 Propuestas" },
  { id: "fundamento", label: "📐 Fundamento" },
  { id: "simulador", label: "🎯 Simulador" },
];

function Metric({ label, val, sub, color = C.accent, small }: AnyData) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: small ? "10px 12px" : "14px 18px", flex: 1, minWidth: small ? 115 : 145 }}>
      <div style={{ fontSize: 9, color: C.dim, textTransform: "uppercase", letterSpacing: 0.8, lineHeight: 1.2 }}>{label}</div>
      <div style={{ fontSize: small ? 17 : 22, fontWeight: 800, color, lineHeight: 1.1, marginTop: 3 }}>{val}</div>
      {sub && <div style={{ fontSize: 10, color: C.dim, marginTop: 3, lineHeight: 1.3 }}>{sub}</div>}
    </div>
  );
}

function Section({ title, children }: AnyData) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 10, paddingBottom: 6, borderBottom: `2px solid ${C.gold}44` }}>{title}</h3>
      {children}
    </div>
  );
}

function Bar({ pct, color, label, valLabel }: AnyData) {
  return (
    <div style={{ marginBottom: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 2 }}>
        <span style={{ color: C.dim }}>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{valLabel}</span>
      </div>
      <div style={{ background: C.card2, borderRadius: 6, height: 7, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(pct, 100)}%`, height: "100%", background: color, borderRadius: 6, transition: "width 0.4s" }} />
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("diagnostico");
  const [scenario, setScenario] = useState("B");
  const [pctAchieved, setPctAchieved] = useState(100);

  const curBase = 5500000;
  const curAnnualBase = curBase * 13;
  const curBonusARS = curAnnualBase * 0.25; 
  const curTotalARS = curAnnualBase + curBonusARS;
  const curTotalUSD = curTotalARS / TC;
  const curSplitFixed = (curAnnualBase / curTotalARS * 100);

  const targetMargin = 397000;
  const targetHrs = 9190;

  const scenarios: AnyData = {
    A: {
      name: "Conservadora",
      desc: "Ajuste de base moderado + variable atado a PK II",
      subtitle: "Mínimo aceptable — reconoce la responsabilidad nueva sin pedir un salto grande en fijo",
      newBase: 7000000,
      marginPcts: { min: 0.03, target: 0.05, sup: 0.07, exc: 0.08 },
    },
    B: {
      name: "Recomendada",
      desc: "Base competitiva + variable agresivo sobre margen PK II",
      subtitle: "Equilibrio óptimo — base justa para el rol y variable que premia la construcción del negocio",
      newBase: 8000000,
      marginPcts: { min: 0.03, target: 0.05, sup: 0.07, exc: 0.09 },
    },
    C: {
      name: "Agresiva",
      desc: "Base igual o leve ajuste + variable muy alto sobre margen",
      subtitle: "Para un contexto donde no se ajusta el fijo — todo el upside va al variable",
      newBase: 6500000,
      marginPcts: { min: 0.04, target: 0.07, sup: 0.09, exc: 0.11 },
    },
  };

  const sc = scenarios[scenario];
  const newBaseUSD = (sc.newBase * 13) / TC;
  const baseIncrease = ((sc.newBase - curBase) / curBase * 100);

  function calcBonus(pct: number, s?: AnyData) {
    const sp = s || sc;
    const margin = targetMargin * (pct / 100);
    let rate = 0;
    if (pct >= 130) rate = sp.marginPcts.exc;
    else if (pct >= 110) rate = sp.marginPcts.sup;
    else if (pct >= 80) rate = sp.marginPcts.target;
    else if (pct >= 60) rate = sp.marginPcts.min;
    return { margin, rate, bonus: margin * rate };
  }

  const atTarget = calcBonus(100);
  const newTotalUSD = newBaseUSD + atTarget.bonus;
  const newTotalARS = newTotalUSD * TC;
  const newBonusSueldos = (atTarget.bonus * TC) / sc.newBase;

  const sim = calcBonus(pctAchieved);
  const simTotalUSD = newBaseUSD + sim.bonus;
  let tierName = "", tierColor = C.red;
  if (pctAchieved >= 130) { tierName = "EXCEPCIONAL"; tierColor = C.purple; }
  else if (pctAchieved >= 110) { tierName = "SUPERIOR"; tierColor = C.accent; }
  else if (pctAchieved >= 80) { tierName = "TARGET"; tierColor = C.blue; }
  else if (pctAchieved >= 60) { tierName = "MÍNIMO"; tierColor = C.warn; }
  else { tierName = "SIN BONO"; tierColor = C.red; }

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif", padding: "20px 14px" }}>
      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        <div style={{ marginBottom: 16 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
            <span style={{ color: C.gold }}>COMPENSACIÓN</span> — Propuesta Integral GC · PK II 2026
          </h1>
          <p style={{ fontSize: 11, color: C.dim, margin: "3px 0 0" }}>
            Base actual: ARS 5,5M/mes · Split Objetivo: Desarrollo de Negocio · Plan PK II: USD 397K margen target
          </p>
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 20, flexWrap: "wrap" }}>
          {sections.map(s => (
            <button key={s.id} onClick={() => setView(s.id)} style={{
              background: view === s.id ? C.gold : C.card,
              color: view === s.id ? C.bg : C.dim,
              border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer",
            }}>{s.label}</button>
          ))}
        </div>

        {view === "diagnostico" && (
          <>
            <Section title="Compensación actual vs referencia de mercado">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                <Metric label="Base mensual" val="ARS 5,5M" sub="13 sueldos = ARS 71,5M/año" color={C.warn} small />
                <Metric label="Variable target" val="3.25 sueldos" sub={`ARS ${(curBonusARS/1e6).toFixed(1)}M = USD ${Math.round(curBonusARS/TC).toLocaleString()}`} color={C.warn} small />
                <Metric label="Total anual" val={`USD ${Math.round(curTotalUSD).toLocaleString()}`} sub={`ARS ${(curTotalARS/1e6).toFixed(1)}M`} color={C.warn} small />
                <Metric label="Split" val={`${curSplitFixed.toFixed(0)}/${(100-curSplitFixed).toFixed(0)}`} sub="Fijo / Variable" color={C.red} small />
              </div>

              <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${C.border}`, fontSize: 12, lineHeight: 1.8, marginBottom: 16 }}>
                <div style={{ fontWeight: 700, color: C.red, marginBottom: 8, fontSize: 13 }}>El desajuste: Gestión de cartera vs Desarrollo de negocio</div>
                <p style={{ margin: "0 0 10px" }}>El split actual <b>80/20</b> es típico de un rol de gestión. La responsabilidad que asumo con la PK II es arrancar una unidad de negocio nueva con cero base instalada.</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  {[
                    { role: "Gestión cartera", split: "80/20", variable: "2-3 sueldos" },
                    { role: "BizDev / Mercados nuevos", split: "70/30", variable: "4-6 sueldos" },
                    { role: "Director BizDev", split: "60/40", variable: "5-8 sueldos" },
                  ].map((r, i) => (
                    <div key={i} style={{ background: C.card2, borderRadius: 8, padding: 10, border: i === 1 ? `1px solid ${C.accent}44` : `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: i === 1 ? C.accent : C.dim, marginBottom: 4 }}>{r.role}</div>
                      <div style={{ fontSize: 11 }}>Split: <b>{r.split}</b></div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${C.border}`, fontSize: 12, lineHeight: 1.8 }}>
                <div style={{ fontWeight: 700, color: C.gold, marginBottom: 8 }}>Valor generado (Jun-Dic 2026):</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  <Metric label="Margen bruto" val="USD 397K" sub="Generado para la empresa" color={C.green} small />
                  <Metric label="Absorción costo fijo" val={`USD ${Math.round(targetHrs*80000/TC).toLocaleString()}`} sub="Eliminación de ociosidad" color={C.accent} small />
                </div>
              </div>
            </Section>
          </>
        )}

        {view === "propuestas" && (
          <>
            <Section title="Escenarios de negociación">
              <div style={{ display: "flex", gap: 4, marginBottom: 16, flexWrap: "wrap" }}>
                {Object.keys(scenarios).map(k => (
                  <button key={k} onClick={() => setScenario(k)} style={{
                    background: scenario === k ? (k === "A" ? C.blue : k === "B" ? C.gold : C.purple) : C.card,
                    color: scenario === k ? C.bg : C.dim,
                    border: "none", borderRadius: 6, padding: "8px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer", flex: 1, minWidth: 140,
                  }}>{k}: {scenarios[k].name}</button>
                ))}
              </div>

              <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${C.gold}33`, marginBottom: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: C.gold }}>Propuesta {scenario}: {sc.name}</div>
                <div style={{ fontSize: 11, color: C.dim, marginBottom: 12 }}>{sc.subtitle}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                  <div style={{ background: C.card2, borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>FIJO</div>
                    <div style={{ fontSize: 11 }}>ARS {(sc.newBase/1e6).toFixed(1)}M/mes (+{baseIncrease.toFixed(0)}%)</div>
                  </div>
                  <div style={{ background: C.card2, borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>BONO TARGET (100%)</div>
                    <div style={{ fontSize: 11 }}>USD {Math.round(atTarget.bonus).toLocaleString()} ({newBonusSueldos.toFixed(1)} sueldos)</div>
                  </div>
                </div>
                <Bar pct={(newTotalUSD / curTotalUSD) * 100} color={C.gold} label="Total anual USD vs actual" valLabel={`$${Math.round(newTotalUSD).toLocaleString()}`} />
                <div style={{ overflowX: "auto", marginTop: 15 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                    <thead>
                      <tr style={{ borderBottom: `2px solid ${C.border}` }}>
                        {["Tier", "Logro", "Bono USD", "Sueldos", "Total USD"].map(h => (
                          <th key={h} style={{ textAlign: "left", padding: "8px 4px", color: C.dim, fontSize: 9 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { tier: "Mínimo", pct: 70, color: C.warn },
                        { tier: "Target", pct: 100, color: C.blue },
                        { tier: "Excepcional", pct: 140, color: C.purple },
                      ].map((t, i) => {
                        const b = calcBonus(t.pct);
                        return (
                          <tr key={i} style={{ borderBottom: `1px solid ${C.border}22` }}>
                            <td style={{ padding: "8px 4px", fontWeight: 700, color: t.color }}>{t.tier}</td>
                            <td style={{ padding: "8px 4px" }}>{t.pct}%</td>
                            <td style={{ padding: "8px 4px" }}>${Math.round(b.bonus).toLocaleString()}</td>
                            <td style={{ padding: "8px 4px" }}>{(b.bonus*TC/sc.newBase).toFixed(1)}</td>
                            <td style={{ padding: "8px 4px", fontWeight: 700 }}>${Math.round(newBaseUSD + b.bonus).toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </Section>
          </>
        )}

        {view === "simulador" && (
          <Section title={`Simulador Escenario ${scenario}`}>
            <div style={{ background: C.card, borderRadius: 10, padding: 16, border: `1px solid ${tierColor}33`, marginBottom: 16 }}>
              <input type="range" min={0} max={150} value={pctAchieved} onChange={e => setPctAchieved(Number(e.target.value))} style={{ width: "100%", accentColor: tierColor }} />
              <div style={{ fontSize: 22, fontWeight: 800, color: tierColor, textAlign: "center", marginTop: 10 }}>{pctAchieved}% - {tierName}</div>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
              <Metric label="Bono GC" val={`$${Math.round(sim.bonus).toLocaleString()}`} sub={`${sim.bonus > 0 ? (sim.bonus*TC/sc.newBase).toFixed(1) : "0"} sueldos`} color={tierColor} small />
              <Metric label="vs hoy" val={`${simTotalUSD > curTotalUSD ? "+" : ""}${((simTotalUSD-curTotalUSD)/curTotalUSD*100).toFixed(0)}%`} color={simTotalUSD > curTotalUSD ? C.green : C.red} small />
            </div>
            <div style={{ background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Protección Empresa:</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Metric label="Empresa retiene" val={`$${Math.round(sim.margin - sim.bonus).toLocaleString()}`} sub={`${sim.margin > 0 ? ((sim.margin-sim.bonus)/sim.margin*100).toFixed(0) : 0}% margen`} color={C.green} small />
                <Metric label="ROI del puesto" val={sim.margin > 0 ? `${(sim.margin/simTotalUSD).toFixed(1)}x` : "—"} color={C.accent} small />
              </div>
            </div>
          </Section>
        )}

        {view === "fundamento" && (
          <Section title="Fundamentación y KPIs">
            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${C.green}33` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.green }}>Esquema Autofinanciado</div>
                <div style={{ fontSize: 11 }}>El variable está atado 100% al margen. Si la empresa no genera rentabilidad nueva, no hay variable extra.</div>
              </div>
              <div style={{ background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${C.warn}33` }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.warn }}>Piso de Activación</div>
                <div style={{ fontSize: 11 }}>El bono solo se activa al alcanzar el 60% de los objetivos, protegiendo el cash-flow.</div>
              </div>
            </div>
            <div style={{ marginTop: 20, background: C.card, borderRadius: 10, padding: 14, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8, color: C.gold }}>KPIs Medición (Jun-Dic 2026):</div>
              <div style={{ fontSize: 11, lineHeight: 1.8 }}>
                • <b>70% Horas vendidas PK II</b> (Target: 9.190h)<br/>
                • <b>20% Margen bruto PK II</b> (Target: USD 397K)<br/>
                • <b>10% Diversificación estratégica</b> (Mínimo 3 pilares)
              </div>
            </div>
          </Section>
        )}

        <div style={{ marginTop: 24, padding: 10, background: C.card2, borderRadius: 7, fontSize: 10, color: C.dim, textAlign: "center" }}>
          TC: 1.440 ARS/USD · Propuesta Estructura GC 2026
        </div>
      </div>
    </div>
  );
}