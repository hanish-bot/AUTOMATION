"use client";

import { useState, useEffect, useRef } from "react";

const PHASES = [
  { id: "requirement", label: "Requirements", short: "REQ", icon: "📋", color: "#06b6d4" },
  { id: "estimation", label: "Cost & Time", short: "EST", icon: "💰", color: "#f59e0b" },
  { id: "architecture", label: "Architecture", short: "ARCH", icon: "🏗️", color: "#8b5cf6" },
  { id: "development", label: "Development", short: "DEV", icon: "💻", color: "#3b82f6" },
  { id: "testing", label: "QA Testing", short: "QA", icon: "🧪", color: "#10b981" },
  { id: "security", label: "Security", short: "SEC", icon: "🔒", color: "#f97316" },
  { id: "deployment", label: "Deployment", short: "DEPLOY", icon: "🚀", color: "#ec4899" },
  { id: "maintenance", label: "Maintenance", short: "OPS", icon: "⚙️", color: "#a78bfa" },
];

function TypewriterText({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const idx = useRef(0);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    idx.current = 0;
    if (ref.current) clearInterval(ref.current);
    if (!text) return;
    ref.current = setInterval(() => {
      if (idx.current < text.length) {
        setDisplayed(text.slice(0, idx.current + 1));
        idx.current++;
      } else {
        if (ref.current) clearInterval(ref.current);
        setDone(true);
      }
    }, 3);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [text]);

  return (
    <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.8, fontSize: "13px", color: "#cbd5e1" }}>
      {displayed}
      {!done && <span style={{ animation: "blink 1s infinite", color: "#06b6d4" }}>▌</span>}
    </div>
  );
}

export default function Home() {
  const [requirement, setRequirement] = useState("");
  const [activePhase, setActivePhase] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [completed, setCompleted] = useState<string[]>([]);
  const [runningAll, setRunningAll] = useState(false);
  const [currentRun, setCurrentRun] = useState<string | null>(null);
  const [streaming, setStreaming] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const callPhase = async (phaseId: string) => {
    if (!requirement.trim()) return;
    setLoading((p) => ({ ...p, [phaseId]: true }));
    setActivePhase(phaseId);
    setStreaming(phaseId);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phaseId, requirement }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResults((p) => ({ ...p, [phaseId]: data.result }));
      setCompleted((p) => p.includes(phaseId) ? p : [...p, phaseId]);
    } catch (err: any) {
      setResults((p) => ({ ...p, [phaseId]: `❌ Error: ${err.message}` }));
    } finally {
      setLoading((p) => ({ ...p, [phaseId]: false }));
      setStreaming(null);
    }
  };

  const runAll = async () => {
    if (!requirement.trim()) return;
    setRunningAll(true);
    setResults({});
    setCompleted([]);
    for (const phase of PHASES) {
      setCurrentRun(phase.id);
      await callPhase(phase.id);
      await new Promise((r) => setTimeout(r, 300));
    }
    setCurrentRun(null);
    setRunningAll(false);
  };

  useEffect(() => {
    if (activePhase && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activePhase, results]);

  const currentPhase = activePhase ? PHASES.find((p) => p.id === activePhase) : null;

  return (
    <div style={{ background: "#020810", minHeight: "100vh", color: "#cbd5e1", fontFamily: "monospace" }}>
      <style>{`
        .phase-btn { cursor:pointer; border:none; transition:all 0.2s; font-family:monospace; background:transparent; }
        .phase-btn:hover:not(:disabled) { filter:brightness(1.2); transform:translateX(2px); }
        .phase-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .run-btn { cursor:pointer; border:none; font-family:monospace; font-weight:700; transition:all 0.2s; }
        .run-btn:hover:not(:disabled) { filter:brightness(1.15); }
        .run-btn:disabled { opacity:0.5; cursor:not-allowed; }
        textarea { resize:vertical; outline:none; font-family:monospace; }
        textarea:focus { border-color:#06b6d4 !important; }
        .fade-in { animation: fadeUp 0.3s ease; }
      `}</style>

      {/* Header */}
      <div style={{ background: "#030c1a", borderBottom: "1px solid #0c2040", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: "18px", fontWeight: 700, color: "#06b6d4", letterSpacing: "0.08em" }}>
            ◈ AI · SDLC · AUTOPILOT
          </div>
          <div style={{ fontSize: "10px", color: "#64748b", marginTop: "3px", letterSpacing: "0.1em" }}>
            REQUIREMENT → MAINTENANCE · ZERO HUMANS · FULL AI
          </div>
        </div>
        <div style={{ display: "flex", gap: "24px" }}>
          {[
            { v: `${completed.length}/${PHASES.length}`, l: "PHASES DONE", c: "#06b6d4" },
            { v: runningAll ? "RUNNING" : "READY", l: "STATUS", c: runningAll ? "#f59e0b" : "#10b981" },
          ].map((s) => (
            <div key={s.l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "18px", fontWeight: 700, color: s.c }}>{s.v}</div>
              <div style={{ fontSize: "9px", color: "#64748b", letterSpacing: "0.1em" }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", height: "calc(100vh - 65px)" }}>

        {/* LEFT */}
        <div style={{ borderRight: "1px solid #0c2040", background: "#030a14", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ padding: "16px", borderBottom: "1px solid #0c2040" }}>
            <div style={{ fontSize: "9px", color: "#94a3b8", letterSpacing: "0.15em", marginBottom: "8px" }}>CLIENT REQUIREMENT</div>
            <textarea
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder={"Apna project describe karo...\n\nExample: Mujhe ek food delivery app chahiye jahan customers restaurants browse karein, order karein aur online pay karein."}
              style={{ width: "100%", height: "130px", background: "#040b14", border: "1px solid #0c2040", color: "#e2e8f0", padding: "10px", fontSize: "12px", lineHeight: 1.6, borderRadius: "2px" }}
            />
            <button
              className="run-btn"
              onClick={runAll}
              disabled={runningAll || !requirement.trim()}
              style={{
                width: "100%", marginTop: "8px",
                background: runningAll || !requirement.trim() ? "#0c2040" : "linear-gradient(135deg,#0891b2,#0e7490)",
                color: runningAll || !requirement.trim() ? "#334155" : "#fff",
                padding: "11px", fontSize: "12px", letterSpacing: "0.05em", borderRadius: "2px",
              }}
            >
              {runningAll ? `⟳ ${PHASES.find((p) => p.id === currentRun)?.label || ""}...` : "▶▶ RUN FULL SDLC PIPELINE"}
            </button>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "10px" }}>
            <div style={{ fontSize: "9px", color: "#94a3b8", letterSpacing: "0.15em", marginBottom: "10px", paddingLeft: "2px" }}>
              SDLC PHASES — CLICK TO RUN
            </div>
            {PHASES.map((phase, i) => {
              const isDone = completed.includes(phase.id);
              const isActive = activePhase === phase.id;
              const isLoad = loading[phase.id];
              const isCurrent = currentRun === phase.id;
              return (
                <button
                  key={phase.id}
                  className="phase-btn"
                  onClick={() => isDone ? setActivePhase(phase.id) : callPhase(phase.id)}
                  disabled={isLoad || (!isDone && runningAll && !isCurrent)}
                  style={{
                    width: "100%", marginBottom: "5px",
                    background: isActive ? `${phase.color}15` : isDone ? `${phase.color}08` : "#040b14",
                    border: `1px solid ${isActive ? phase.color : isDone ? phase.color + "50" : isCurrent ? phase.color : "#0c2040"}`,
                    borderLeft: `3px solid ${isDone || isActive || isCurrent ? phase.color : "#0c2040"}`,
                    padding: "10px 12px", display: "flex", alignItems: "center", gap: "10px",
                    textAlign: "left", borderRadius: "2px",
                  }}
                >
                  <span style={{ fontSize: "15px", width: "22px", textAlign: "center", color: isDone ? phase.color : "#94a3b8" }}>
                    {isLoad ? "⟳" : isDone ? "✓" : phase.icon}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "12px", fontWeight: 600, color: isActive ? phase.color : isDone ? "#e2e8f0" : "#94a3b8" }}>
                      {String(i + 1).padStart(2, "0")}. {phase.label}
                    </div>
                    <div style={{ fontSize: "9px", color: isDone ? phase.color : "#64748b", marginTop: "1px" }}>
                      {isDone ? "DONE — click to view" : isLoad ? "AI generating..." : "Click to run"}
                    </div>
                  </div>
                  {isDone && <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: phase.color, boxShadow: `0 0 6px ${phase.color}` }} />}
                </button>
              );
            })}
          </div>

          {completed.length > 0 && (
            <div style={{ padding: "12px 14px", borderTop: "1px solid #0c2040" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                <span style={{ fontSize: "9px", color: "#94a3b8", letterSpacing: "0.1em" }}>PIPELINE PROGRESS</span>
                <span style={{ fontSize: "9px", color: "#06b6d4" }}>{Math.round((completed.length / PHASES.length) * 100)}%</span>
              </div>
              <div style={{ height: "3px", background: "#0c2040", borderRadius: "2px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(completed.length / PHASES.length) * 100}%`, background: "linear-gradient(90deg,#06b6d4,#8b5cf6)", transition: "width 0.5s ease" }} />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div style={{ overflowY: "auto", background: "#020810" }}>
          {!activePhase ? (
            <div className="fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: "40px", textAlign: "center" }}>
              <div style={{ fontSize: "56px", marginBottom: "20px", opacity: 0.15 }}>◈</div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#475569", marginBottom: "10px" }}>AI SDLC ENGINE READY</div>
              <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.9, maxWidth: "400px" }}>
                Left mein apna project describe karo.<br />
                Phir ek phase individually run karo<br />
                ya poora pipeline ek click mein chalao.
              </div>
              <div style={{ marginTop: "36px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", width: "100%", maxWidth: "520px" }}>
                {PHASES.map((p) => (
                  <div key={p.id} style={{ border: `1px solid ${p.color}25`, background: `${p.color}06`, padding: "14px 10px", textAlign: "center", borderRadius: "2px" }}>
                    <div style={{ fontSize: "22px", marginBottom: "5px" }}>{p.icon}</div>
                    <div style={{ fontSize: "10px", color: p.color, fontWeight: 600 }}>{p.label}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : results[activePhase] ? (
            <div ref={resultRef} className="fade-in">
              <div style={{ padding: "24px 28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
                  <span style={{ fontSize: "22px" }}>{currentPhase?.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "18px", color: currentPhase?.color }}>{currentPhase?.label} — AI Output</div>
                    <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>Generated by AI Agent · Production-grade document</div>
                  </div>
                  {streaming === activePhase && (
                    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: currentPhase?.color, animation: "pulse 1s infinite" }} />
                      <span style={{ fontSize: "11px", color: currentPhase?.color }}>GENERATING...</span>
                    </div>
                  )}
                </div>
                <div style={{ background: "#040b14", border: `1px solid ${currentPhase?.color}25`, borderLeft: `3px solid ${currentPhase?.color}`, padding: "20px 24px", borderRadius: "2px", maxHeight: "500px", overflowY: "auto" }}>
                  <TypewriterText text={results[activePhase]} />
                </div>
              </div>
              <div style={{ padding: "0 28px 28px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {PHASES.filter((p) => completed.includes(p.id)).map((p) => (
                  <button
                    key={p.id}
                    className="phase-btn"
                    onClick={() => setActivePhase(p.id)}
                    style={{ background: activePhase === p.id ? `${p.color}20` : "#040b14", border: `1px solid ${activePhase === p.id ? p.color : "#0c2040"}`, color: activePhase === p.id ? p.color : "#94a3b8", padding: "5px 12px", fontSize: "11px", borderRadius: "2px", fontWeight: 600 }}
                  >
                    {p.icon} {p.short}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "36px", marginBottom: "14px", animation: "pulse 1s infinite" }}>{currentPhase?.icon}</div>
                <div style={{ fontSize: "16px", color: currentPhase?.color, fontWeight: 600 }}>AI {currentPhase?.label} Agent Running...</div>
                <div style={{ fontSize: "11px", color: "#64748b", marginTop: "8px" }}>Generating production-grade document...</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
