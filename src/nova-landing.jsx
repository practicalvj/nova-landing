import { useState, useEffect, useRef } from "react";

const G = {
  50: "#f0fdf4", 100: "#dcfce7", 200: "#bbf7d0", 300: "#86efac",
  400: "#4ade80", 500: "#22c55e", 600: "#16a34a", 700: "#15803d",
  800: "#166534", 900: "#14532d",
};
const BG = "#fafdf7";
const BG2 = "#ffffff";
const BG3 = "#f3f8f0";
const INK = "#0a1f0a";
const INK2 = "#2d4a2d";
const INK3 = "#5f7a5f";
const MUTED = "#8fa58f";
const BORDER = "rgba(22,101,52,0.07)";
const GOLD = "#92400e";
const GOLD_BG = "#fffbeb";
const GOLD_BD = "rgba(146,64,14,0.15)";

/* ═══ ANIMATED GLOBE CANVAS ═══ */
function GlobeCanvas() {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const t = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const points = [];
    for (let i = 0; i < 90; i++) {
      const lat = (Math.random() - 0.5) * Math.PI;
      const lon = Math.random() * Math.PI * 2;
      points.push({ lat, lon, r: Math.random() * 1.8 + 0.8, pulse: Math.random() * Math.PI * 2 });
    }

    const arcs = [];
    for (let i = 0; i < 18; i++) {
      const a = points[Math.floor(Math.random() * points.length)];
      const b = points[Math.floor(Math.random() * points.length)];
      if (a !== b) arcs.push({ a, b, speed: Math.random() * 0.4 + 0.3, offset: Math.random() * Math.PI * 2 });
    }

    const project = (lat, lon, time) => {
      const r = Math.min(w, h) * 0.34;
      const cx = w / 2;
      const cy = h / 2;
      const rotLon = lon + time * 0.15;
      const x = Math.cos(lat) * Math.sin(rotLon);
      const y = Math.sin(lat);
      const z = Math.cos(lat) * Math.cos(rotLon);
      return { x: cx + x * r, y: cy - y * r, z, visible: z > -0.1 };
    };

    const draw = () => {
      t.current += 0.008;
      ctx.clearRect(0, 0, w, h);

      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(22,101,52,0.015)";
      ctx.fill();
      ctx.strokeStyle = "rgba(22,101,52,0.06)";
      ctx.lineWidth = 1;
      ctx.stroke();

      for (let ring = 0; ring < 6; ring++) {
        ctx.beginPath();
        const lat = ((ring / 5) - 0.5) * Math.PI * 0.8;
        for (let j = 0; j <= 60; j++) {
          const lon = (j / 60) * Math.PI * 2;
          const p = project(lat, lon, t.current);
          if (p.z > 0) {
            if (j === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          } else ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(22,101,52,0.035)";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      for (let ring = 0; ring < 8; ring++) {
        ctx.beginPath();
        const lon = (ring / 8) * Math.PI * 2;
        for (let j = 0; j <= 40; j++) {
          const lat = ((j / 40) - 0.5) * Math.PI;
          const p = project(lat, lon, t.current);
          if (p.z > 0) {
            if (j === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          } else ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(22,101,52,0.03)";
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      arcs.forEach((arc) => {
        const pa = project(arc.a.lat, arc.a.lon, t.current);
        const pb = project(arc.b.lat, arc.b.lon, t.current);
        if (pa.visible && pb.visible && pa.z > 0.1 && pb.z > 0.1) {
          const progress = (Math.sin(t.current * arc.speed + arc.offset) + 1) / 2;
          const mx = (pa.x + pb.x) / 2;
          const my = (pa.y + pb.y) / 2 - 30 - Math.abs(pa.x - pb.x) * 0.15;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.quadraticCurveTo(mx, my, pb.x, pb.y);
          ctx.strokeStyle = `rgba(34,197,94,${0.12 * Math.min(pa.z, pb.z)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          const tp = 1 - progress;
          const px = tp * tp * pa.x + 2 * tp * progress * mx + progress * progress * pb.x;
          const py = tp * tp * pa.y + 2 * tp * progress * my + progress * progress * pb.y;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34,197,94,${0.5 * Math.min(pa.z, pb.z)})`;
          ctx.fill();
        }
      });

      points.forEach((p) => {
        const proj = project(p.lat, p.lon, t.current);
        if (proj.visible && proj.z > 0) {
          p.pulse += 0.02;
          const glow = Math.sin(p.pulse) * 0.3 + 0.7;
          const alpha = proj.z * 0.6 * glow;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, p.r * 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34,197,94,${alpha * 0.12})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(22,101,52,${alpha * 0.7})`;
          ctx.fill();
        }
      });

      frameRef.current = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(frameRef.current); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.85 }} />;
}

/* ═══ COUNTER ═══ */
function Counter({ end, suffix = "", prefix = "", duration = 2000 }) {
  const [val, setVal] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); obs.disconnect(); } }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!started) return;
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1);
      setVal(Math.round((1 - Math.pow(1 - p, 3)) * end));
      if (p < 1) requestAnimationFrame(tick);
    };
    tick();
  }, [started, end, duration]);
  return <span ref={ref}>{prefix}{val}{suffix}</span>;
}

/* ═══ FADE IN ═══ */
function FadeIn({ children, delay = 0, style = {} }) {
  const [v, setV] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTimeout(() => setV(true), delay); obs.disconnect(); } }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  return (
    <div ref={ref} style={{
      opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(32px)",
      transition: `opacity 0.9s cubic-bezier(0.16,1,0.3,1), transform 0.9s cubic-bezier(0.16,1,0.3,1)`,
      ...style,
    }}>{children}</div>
  );
}

/* ═══ TYPEWRITER ═══ */
function TypeWriter({ text, delay = 0 }) {
  const [d, setD] = useState("");
  const [s, setS] = useState(false);
  useEffect(() => { const t = setTimeout(() => setS(true), delay); return () => clearTimeout(t); }, [delay]);
  useEffect(() => {
    if (!s) return;
    let i = 0;
    const iv = setInterval(() => { setD(text.slice(0, i + 1)); i++; if (i >= text.length) clearInterval(iv); }, 30);
    return () => clearInterval(iv);
  }, [s, text]);
  return <span>{d}{d.length < text.length && s && <span style={{ opacity: 0.4, animation: "blink 1s step-end infinite" }}>▎</span>}</span>;
}

/* ═══ CORRIDOR LINE ═══ */
function CorridorLine({ from, to, flag1, flag2, delay }) {
  return (
    <FadeIn delay={delay} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0" }}>
      <span style={{ fontSize: 20 }}>{flag1}</span>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: INK2, fontWeight: 500, minWidth: 36 }}>{from}</span>
      <div style={{ flex: 1, height: 1, position: "relative", background: `linear-gradient(90deg, ${G[300]}, ${G[400]}, ${G[300]})` }}>
        <div style={{
          position: "absolute", top: -3, width: 7, height: 7, borderRadius: "50%", background: G[500],
          animation: `flowDot 2.5s ease-in-out infinite ${delay}ms`, boxShadow: `0 0 8px ${G[400]}`,
        }} />
      </div>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: INK2, fontWeight: 500, minWidth: 36 }}>{to}</span>
      <span style={{ fontSize: 20 }}>{flag2}</span>
    </FadeIn>
  );
}

/* ═══ DATA ═══ */
const capabilities = [
  { icon: "◈", title: "Multi-Tenant Isolation", desc: "PostgreSQL RLS enforces bank-level isolation at the database layer. Every tenant is a universe — complete data separation, zero interference.", tag: "FOUNDATION" },
  { icon: "◇", title: "Config Inheritance Engine", desc: "Four-tier config chain: Platform → Product → Region → Tenant. Jurisdictional mandates cascade automatically. Zero hardcoded rules.", tag: "CONFIGURATION" },
  { icon: "△", title: "SpEL Rules Engine", desc: "Visual rule builder with simulation. Regional compliance rules (RBI, CBUAE, MAS) enforced as mandatory configs that tenants cannot override.", tag: "RULES" },
  { icon: "⬡", title: "Payment Orchestration", desc: "Multi-leg corridor routing with automatic failover. Rail selection via configurable rules. SWIFT, local rails, blockchain-ready.", tag: "PAYMENTS" },
  { icon: "◎", title: "Dynamic Queue Runtime", desc: "SLA-tracked operational queues with real-time priority sorting, expiry management, and intelligent routing. Agent-ready from day one.", tag: "OPERATIONS" },
  { icon: "▢", title: "Workflow Designer", desc: "Directed graph stages with governance locks. Per-tenant workflow variants. Maker-checker at every decision point.", tag: "WORKFLOW" },
];

const infrastructure = [
  { icon: "☁", title: "Cloud-Native on AWS", desc: "ECS Fargate containers, auto-scaling, multi-AZ. Terraform IaC for reproducible deployments. Zero-downtime rolling updates.", badges: ["ECS Fargate", "Terraform", "Multi-AZ"] },
  { icon: "⚡", title: "Event-Driven Streaming", desc: "Spring Modulith events with at-least-once delivery. SQS for async processing. Every state change is an event — auditable, replayable, composable.", badges: ["Spring Modulith", "SQS", "Event Sourcing"] },
  { icon: "🤖", title: "Agentic Intelligence", desc: "Agent infrastructure baked in from day one. Context packs, world state store, episodic memory via pgvector. Agents observe, plan, act, remember.", badges: ["pgvector", "Context Packs", "GOAP-Ready"] },
  { icon: "✦", title: "Config Studio UX", desc: "Visual self-service for banks. Rule builder, queue designer, workflow editor, simulation sandbox. No code, no tickets, no waiting.", badges: ["Next.js 14", "Real-time", "Self-Service"] },
  { icon: "🔒", title: "Compliance by Construction", desc: "Regional mandates encoded as first-class config objects. AML screening, FRM triggers, and regulatory reporting built into the pipeline.", badges: ["AML/FRM", "Maker-Checker", "Audit Trail"] },
  { icon: "⟐", title: "Integration Gateway", desc: "Apache Camel routes per tenant. Hot-reloadable YAML. CBS, AML, SWIFT, core banking — all behind a unified gateway abstraction.", badges: ["Apache Camel", "YAML DSL", "Hot-Reload"] },
];

const corridors = [
  { from: "INR", to: "AED", flag1: "🇮🇳", flag2: "🇦🇪", delay: 0 },
  { from: "USD", to: "INR", flag1: "🇺🇸", flag2: "🇮🇳", delay: 150 },
  { from: "GBP", to: "SGD", flag1: "🇬🇧", flag2: "🇸🇬", delay: 300 },
  { from: "AED", to: "PHP", flag1: "🇦🇪", flag2: "🇵🇭", delay: 450 },
  { from: "SGD", to: "INR", flag1: "🇸🇬", flag2: "🇮🇳", delay: 600 },
  { from: "EUR", to: "AED", flag1: "🇪🇺", flag2: "🇦🇪", delay: 750 },
];

const stats = [
  { end: 4, suffix: "-tier", label: "Config Inheritance" },
  { end: 20, suffix: "+", label: "Module Architecture" },
  { end: 12, suffix: "", label: "Config Types" },
  { end: 0, suffix: "", label: "Hardcoded Rules", prefix: "" },
];

export default function NovaLanding() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [hoveredCap, setHoveredCap] = useState(null);

  useEffect(() => {
    const h = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const handleSubmit = () => { if (email && email.includes("@")) setSubmitted(true); };

  return (
    <div style={{ background: BG, color: INK, minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { overflow-x: hidden; }
        @keyframes blink { 50% { opacity: 0; } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes flowDot { 0% { left: 0%; } 100% { left: 96%; } }
        @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.3); } 50% { box-shadow: 0 0 0 8px rgba(34,197,94,0); } }
        ::selection { background: ${G[200]}; color: ${G[900]}; }
      `}</style>

      {/* ═══ NAV ═══ */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "16px 40px",
        background: scrollY > 60 ? "rgba(250,253,247,0.88)" : "transparent",
        backdropFilter: scrollY > 60 ? "blur(24px) saturate(1.4)" : "none",
        borderBottom: scrollY > 60 ? `1px solid ${BORDER}` : "1px solid transparent",
        transition: "all 0.4s ease", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: `linear-gradient(135deg, ${G[500]}, ${G[700]})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, color: "#fff", fontWeight: 700, fontFamily: "'DM Mono', monospace",
          }}>N</div>
          <span style={{ fontFamily: "'DM Mono', monospace", fontWeight: 500, fontSize: 14, letterSpacing: "0.06em", color: INK }}>NOVA</span>
          <span style={{ fontSize: 10, color: MUTED, fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em", marginTop: 1 }}>by Fable</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {["Platform", "Capabilities", "Infrastructure", "Corridors"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} style={{
              color: INK3, textDecoration: "none", fontSize: 13, fontWeight: 500, transition: "color 0.2s",
            }} onMouseEnter={(e) => (e.target.style.color = G[700])} onMouseLeave={(e) => (e.target.style.color = INK3)}>{item}</a>
          ))}
          <a href="#waitlist" style={{
            color: "#fff", background: G[600], textDecoration: "none",
            fontSize: 13, fontWeight: 600, padding: "8px 20px", borderRadius: 8,
            transition: "all 0.25s", boxShadow: `0 1px 3px rgba(22,101,52,0.2)`,
          }}
            onMouseEnter={(e) => { e.target.style.background = G[700]; e.target.style.boxShadow = `0 4px 16px rgba(22,101,52,0.25)`; e.target.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.target.style.background = G[600]; e.target.style.boxShadow = `0 1px 3px rgba(22,101,52,0.2)`; e.target.style.transform = ""; }}
          >Request Demo</a>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section style={{
        position: "relative", minHeight: "100vh", display: "flex",
        flexDirection: "column", justifyContent: "center", alignItems: "center",
        padding: "120px 40px 80px", overflow: "hidden",
      }}>
        <GlobeCanvas />
        <div style={{ position: "absolute", top: "8%", right: "5%", width: "40vw", height: "40vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(34,197,94,0.06) 0%, transparent 65%)", filter: "blur(60px)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", left: "0%", width: "30vw", height: "30vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(22,101,52,0.04) 0%, transparent 65%)", filter: "blur(50px)", pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 2, textAlign: "center", maxWidth: 900 }}>
          

          <h1 style={{
            fontFamily: "'Playfair Display', serif", fontSize: "clamp(44px, 6.5vw, 82px)",
            fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.025em", marginBottom: 24,
          }}>
            <span style={{ display: "block", color: INK }}><TypeWriter text="Cross-border payments" delay={200} /></span>
            <span style={{
              display: "block",
              background: `linear-gradient(135deg, ${G[600]}, ${G[500]}, ${G[400]})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}><TypeWriter text="reimagined" delay={1200} /></span>
          </h1>

          <p style={{
            fontSize: "clamp(16px, 1.7vw, 19px)", lineHeight: 1.7, color: INK3,
            maxWidth: 620, margin: "0 auto 44px", fontWeight: 400,
          }}>
            Nova is Fable's next-generation payment hub — multi-tenant, config-driven,
            intelligence-ready. One platform for remittance, FX, and every corridor your banks need.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <a href="#waitlist" style={{
              padding: "14px 32px", background: G[600], color: "#fff",
              borderRadius: 10, fontSize: 15, fontWeight: 600, textDecoration: "none",
              transition: "all 0.3s", boxShadow: `0 2px 8px rgba(22,101,52,0.2)`,
            }}
              onMouseEnter={(e) => { e.target.style.background = G[700]; e.target.style.boxShadow = `0 8px 28px rgba(22,101,52,0.25)`; e.target.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.target.style.background = G[600]; e.target.style.boxShadow = `0 2px 8px rgba(22,101,52,0.2)`; e.target.style.transform = ""; }}
            >Join the Waitlist</a>
            <a href="#platform" style={{
              padding: "14px 32px", background: BG2, border: `1px solid ${G[200]}`,
              color: G[700], borderRadius: 10, fontSize: 15, fontWeight: 500, textDecoration: "none", transition: "all 0.3s",
            }}
              onMouseEnter={(e) => { e.target.style.background = G[50]; e.target.style.borderColor = G[300]; }}
              onMouseLeave={(e) => { e.target.style.background = BG2; e.target.style.borderColor = G[200]; }}
            >Explore the Architecture →</a>
          </div>
        </div>

        <div style={{
          position: "absolute", bottom: 36, left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
          animation: "float 3s ease-in-out infinite", opacity: 0.35,
        }}>
          <div style={{ width: 1, height: 36, background: `linear-gradient(to bottom, transparent, ${INK3})` }} />
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: INK3, letterSpacing: "0.1em" }}>SCROLL</span>
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section style={{
        padding: "44px 40px", borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}`,
        background: BG2, display: "flex", justifyContent: "center", gap: "clamp(28px, 5vw, 72px)", flexWrap: "wrap",
      }}>
        {stats.map((s, i) => (
          <FadeIn key={i} delay={i * 80}>
            <div style={{ textAlign: "center", minWidth: 120 }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 40, fontWeight: 600, color: G[700], lineHeight: 1 }}>
                {s.end === 0 ? "Zero" : <Counter end={s.end} suffix={s.suffix} prefix={s.prefix} />}
              </div>
              <div style={{ fontSize: 11, color: MUTED, marginTop: 8, fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em", fontWeight: 500 }}>{s.label}</div>
            </div>
          </FadeIn>
        ))}
      </section>

      {/* ═══ WHAT IS NOVA ═══ */}
      <section id="platform" style={{ padding: "clamp(80px, 10vw, 130px) 40px", maxWidth: 1120, margin: "0 auto" }}>
        <FadeIn>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
            <div style={{ width: 24, height: 2, background: G[500], borderRadius: 1 }} />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: G[700], letterSpacing: "0.08em", fontWeight: 500 }}>THE PLATFORM</span>
          </div>
        </FadeIn>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(40px, 5vw, 72px)", alignItems: "start" }}>
          <FadeIn delay={100}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(30px, 3.8vw, 46px)", fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.02em" }}>
              One hub.<br /><span style={{ color: INK3 }}>Every corridor.</span><br /><span style={{ color: INK3 }}>Every bank.</span>
            </h2>
          </FadeIn>
          <FadeIn delay={200}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <p style={{ fontSize: 15.5, lineHeight: 1.75, color: INK2 }}>
                Banks run cross-border payments on patchwork — one system for inward remittance, another for FX, another for outward transfers. Each with its own rules engine, its own compliance stack, its own operational queues.
              </p>
              <p style={{ fontSize: 15.5, lineHeight: 1.75, color: INK2 }}>
                Nova is the shared foundation. <strong style={{ color: INK }}>LastMile</strong> (inward remittance), <strong style={{ color: INK }}>DigiRemit</strong> (outward remittance), and <strong style={{ color: INK }}>DigiForex</strong> (FX dealing) run on the same platform — same rules engine, same queues, same config inheritance, same compliance framework.
              </p>
              <p style={{ fontSize: 15.5, lineHeight: 1.75, color: INK2 }}>
                Every bank is a tenant. Every jurisdiction is a config layer. A new RBI mandate? One regional config change, every Indian bank inherits it — no deployment, no code change, no bank action needed.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══ INHERITANCE ═══ */}
      <section style={{ padding: "clamp(60px, 8vw, 100px) 40px", background: BG2, borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <FadeIn>
            <div style={{ textAlign: "center", marginBottom: 52 }}>
              <div style={{ display: "inline-flex", gap: 8, alignItems: "center", marginBottom: 14 }}>
                <div style={{ width: 20, height: 2, background: GOLD, borderRadius: 1 }} />
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: GOLD, letterSpacing: "0.08em" }}>ARCHITECTURE</span>
                <div style={{ width: 20, height: 2, background: GOLD, borderRadius: 1 }} />
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(26px, 3.2vw, 38px)", fontWeight: 600, letterSpacing: "-0.015em" }}>Configuration Inheritance</h2>
              <p style={{ color: INK3, marginTop: 10, fontSize: 14.5, maxWidth: 520, margin: "10px auto 0" }}>Four tiers. Bottom-up resolution. Mandatory regional overrides that tenants cannot weaken.</p>
            </div>
          </FadeIn>
          <div style={{ display: "flex", justifyContent: "center", gap: 0, flexWrap: "wrap", alignItems: "center" }}>
            {[
              { tier: "Platform", desc: "Engine primitives", priority: "Code", bg: G[50], bd: G[200], accent: G[700] },
              { tier: "Product", desc: "Domain defaults", priority: "500–999", bg: G[50], bd: G[200], accent: G[700] },
              { tier: "Region", desc: "Jurisdiction mandates", priority: "100–499", bg: GOLD_BG, bd: GOLD_BD, accent: GOLD },
              { tier: "Tenant", desc: "Bank-specific rules", priority: "1–99", bg: "#fff", bd: BORDER, accent: INK2 },
            ].map((t, i) => (
              <FadeIn key={i} delay={i * 100} style={{ display: "flex", alignItems: "center" }}>
                <div style={{
                  padding: "26px 30px", borderRadius: 14, background: t.bg,
                  border: `1.5px solid ${t.bd}`, minWidth: 175, textAlign: "center",
                  transition: "all 0.3s", cursor: "default",
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.06)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
                >
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 19, fontWeight: 600, color: INK, marginBottom: 4 }}>{t.tier}</div>
                  <div style={{ fontSize: 12, color: INK3, marginBottom: 12 }}>{t.desc}</div>
                  <div style={{
                    fontFamily: "'DM Mono', monospace", fontSize: 10, fontWeight: 500,
                    color: t.accent, padding: "3px 10px", borderRadius: 6,
                    background: t.tier === "Region" ? "rgba(146,64,14,0.08)" : G[100],
                    display: "inline-block",
                  }}>{t.priority}</div>
                </div>
                {i < 3 && <div style={{ padding: "0 6px", color: G[300], fontSize: 18, fontWeight: 300 }}>→</div>}
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CAPABILITIES ═══ */}
      <section id="capabilities" style={{ padding: "clamp(80px, 10vw, 130px) 40px", maxWidth: 1120, margin: "0 auto" }}>
        <FadeIn>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
            <div style={{ width: 24, height: 2, background: G[500], borderRadius: 1 }} />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: G[700], letterSpacing: "0.08em" }}>CORE CAPABILITIES</span>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(26px, 3.2vw, 38px)", fontWeight: 600, letterSpacing: "-0.015em", marginBottom: 12 }}>Building blocks</h2>
          <p style={{ color: INK3, fontSize: 14.5, marginBottom: 48, maxWidth: 560 }}>Each module is isolated. Communication via events only. No service-to-service calls. ArchUnit enforces this at compile time.</p>
        </FadeIn>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
          {capabilities.map((c, i) => (
            <FadeIn key={c.tag} delay={i * 70}>
              <div onMouseEnter={() => setHoveredCap(c.tag)} onMouseLeave={() => setHoveredCap(null)} style={{
                padding: "28px 26px", borderRadius: 14, cursor: "default",
                background: hoveredCap === c.tag ? G[50] : BG2,
                border: `1.5px solid ${hoveredCap === c.tag ? G[200] : BORDER}`,
                transition: "all 0.35s cubic-bezier(0.16,1,0.3,1)",
                transform: hoveredCap === c.tag ? "translateY(-3px)" : "none",
                boxShadow: hoveredCap === c.tag ? "0 8px 24px rgba(22,101,52,0.06)" : "none",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <span style={{ fontSize: 26, color: hoveredCap === c.tag ? G[600] : INK3, transition: "color 0.3s" }}>{c.icon}</span>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, fontWeight: 500, color: G[700], background: G[100], padding: "3px 8px", borderRadius: 5, letterSpacing: "0.05em" }}>{c.tag}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: INK }}>{c.title}</h3>
                <p style={{ fontSize: 13.5, color: INK3, lineHeight: 1.65 }}>{c.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ═══ INFRASTRUCTURE ═══ */}
      <section id="infrastructure" style={{ padding: "clamp(80px, 10vw, 130px) 40px", background: BG2, borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <FadeIn>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
              <div style={{ width: 24, height: 2, background: G[500], borderRadius: 1 }} />
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: G[700], letterSpacing: "0.08em" }}>INFRASTRUCTURE</span>
            </div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(26px, 3.2vw, 38px)", fontWeight: 600, letterSpacing: "-0.015em", marginBottom: 12 }}>What's under the hood</h2>
            <p style={{ color: INK3, fontSize: 14.5, marginBottom: 48, maxWidth: 600 }}>Cloud-native, event-driven, agent-ready. Every infrastructure choice made for operational resilience and progressive intelligence.</p>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
            {infrastructure.map((inf, i) => (
              <FadeIn key={i} delay={i * 70}>
                <div style={{
                  padding: "28px 26px", borderRadius: 14, background: BG, border: `1.5px solid ${BORDER}`, transition: "all 0.3s",
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = G[200]; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.04)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
                >
                  <span style={{ fontSize: 24, display: "block", marginBottom: 14 }}>{inf.icon}</span>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: INK }}>{inf.title}</h3>
                  <p style={{ fontSize: 13.5, color: INK3, lineHeight: 1.65, marginBottom: 16 }}>{inf.desc}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {inf.badges.map((b) => (
                      <span key={b} style={{
                        fontFamily: "'DM Mono', monospace", fontSize: 10, fontWeight: 500,
                        color: INK2, background: BG3, padding: "4px 9px", borderRadius: 6, border: `1px solid ${BORDER}`,
                      }}>{b}</span>
                    ))}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CODE SNIPPET ═══ */}
      <section style={{ padding: "clamp(60px, 8vw, 100px) 40px" }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <FadeIn>
            <div style={{ textAlign: "center", marginBottom: 36 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(24px, 3vw, 34px)", fontWeight: 600 }}>How it feels</h2>
              <p style={{ color: INK3, marginTop: 8, fontSize: 14 }}>Config-driven. No deployment. No code change.</p>
            </div>
          </FadeIn>
          <FadeIn delay={120}>
            <div style={{ borderRadius: 14, overflow: "hidden", border: `1.5px solid ${BORDER}`, fontFamily: "'DM Mono', monospace", fontSize: 13, lineHeight: 1.85, boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
              <div style={{ padding: "11px 18px", background: G[50], borderBottom: `1px solid ${BORDER}`, display: "flex", gap: 6, alignItems: "center" }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#fca5a5" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#fde68a" }} />
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: G[300] }} />
                <span style={{ marginLeft: 10, fontSize: 11, color: MUTED }}>config-studio / rule-builder</span>
              </div>
              <div style={{ padding: "22px 26px", background: "#fefffe" }}>
                <div><span style={{ color: MUTED }}>// RBI mandates FIRA for all inward remittances above ₹5L</span></div>
                <div><span style={{ color: MUTED }}>// Region: India-LastMile · Priority: 350 (mandatory)</span></div>
                <div style={{ height: 10 }} />
                <div><span style={{ color: G[700] }}>rule</span><span style={{ color: INK3 }}>{" {"}</span></div>
                <div style={{ paddingLeft: 22 }}><span style={{ color: GOLD }}>stage</span><span style={{ color: INK3 }}>: </span><span style={{ color: G[600] }}>"COMPLIANCE"</span></div>
                <div style={{ paddingLeft: 22 }}><span style={{ color: GOLD }}>condition</span><span style={{ color: INK3 }}>: </span><span style={{ color: G[600] }}>{'"amount > 500000 AND productType == \'NRML\'"'}</span></div>
                <div style={{ paddingLeft: 22 }}><span style={{ color: GOLD }}>action</span><span style={{ color: INK3 }}>: </span><span style={{ color: G[800], fontWeight: 600 }}>FLAG</span><span style={{ color: INK3 }}>(</span><span style={{ color: G[600] }}>"FIRA_REQUIRED"</span><span style={{ color: INK3 }}>)</span></div>
                <div style={{ paddingLeft: 22 }}><span style={{ color: GOLD }}>priority</span><span style={{ color: INK3 }}>: </span><span style={{ color: "#b45309" }}>350</span><span style={{ color: MUTED }}> // mandatory — tenant cannot override</span></div>
                <div style={{ paddingLeft: 22 }}><span style={{ color: GOLD }}>mandatory</span><span style={{ color: INK3 }}>: </span><span style={{ color: G[600] }}>true</span></div>
                <div><span style={{ color: INK3 }}>{"}"}</span></div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ═══ CORRIDORS ═══ */}
      <section id="corridors" style={{ padding: "clamp(60px, 8vw, 100px) 40px", background: BG2, borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
            <FadeIn>
              <div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
                  <div style={{ width: 24, height: 2, background: G[500], borderRadius: 1 }} />
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: G[700], letterSpacing: "0.08em" }}>LIVE CORRIDORS</span>
                </div>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(24px, 3vw, 34px)", fontWeight: 600, marginBottom: 14 }}>Money in motion</h2>
                <p style={{ color: INK3, fontSize: 14, lineHeight: 1.7 }}>Multi-leg corridor routing with configurable rail selection. Each corridor is a config object — add new corridors, rails, and failover paths without code changes.</p>
              </div>
            </FadeIn>
            <div>{corridors.map((c, i) => <CorridorLine key={i} {...c} />)}</div>
          </div>
        </div>
      </section>

      {/* ═══ ROADMAP ═══ */}
      <section style={{ padding: "clamp(80px, 10vw, 130px) 40px", maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>
          <FadeIn>
            <div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
                <div style={{ width: 24, height: 2, background: GOLD, borderRadius: 1 }} />
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: GOLD, letterSpacing: "0.08em" }}>ROADMAP</span>
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(26px, 3.2vw, 38px)", fontWeight: 600, marginBottom: 16 }}>Built in the open</h2>
              <p style={{ color: INK3, fontSize: 14.5, lineHeight: 1.7 }}>Module by module, sharing architecture decisions as we go. Early partners get access to each phase as it ships.</p>
            </div>
          </FadeIn>
          <div>
            {[
              { phase: "A", name: "Foundation", items: "Tenant · Config · Rules · Maker-Checker", status: "building" },
              { phase: "B", name: "Core Services", items: "Queues · Notifications · Integrations · Master Data", status: "next" },
              { phase: "C", name: "Business", items: "Workflow · Payments · Compliance · Billing", status: "planned" },
              { phase: "D", name: "Intelligence", items: "Agent infra · Context packs · Episodic memory · GOAP", status: "planned" },
              { phase: "E", name: "Frontend", items: "Config Studio · Ops Dashboard · Corporate Portal", status: "planned" },
            ].map((p, i) => (
              <FadeIn key={i} delay={i * 80}>
                <div style={{ display: "flex", gap: 18, padding: "18px 0", borderBottom: `1px solid ${BORDER}` }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, fontWeight: 600, color: p.status === "building" ? G[600] : MUTED, minWidth: 18 }}>{p.phase}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 600, color: INK, marginBottom: 3, display: "flex", alignItems: "center", gap: 10 }}>
                      {p.name}
                      {p.status === "building" && <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, fontWeight: 500, color: G[700], padding: "2px 8px", borderRadius: 5, background: G[100], letterSpacing: "0.05em" }}>IN PROGRESS</span>}
                      {p.status === "next" && <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, fontWeight: 500, color: GOLD, padding: "2px 8px", borderRadius: 5, background: GOLD_BG, letterSpacing: "0.05em" }}>UP NEXT</span>}
                    </div>
                    <div style={{ fontSize: 12, color: INK3 }}>{p.items}</div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ WAITLIST ═══ */}
      <section id="waitlist" style={{ padding: "clamp(80px, 10vw, 120px) 40px", background: BG2, borderTop: `1px solid ${BORDER}`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-30%", right: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(34,197,94,0.04) 0%, transparent 60%)", filter: "blur(80px)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 580, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 2 }}>
          <FadeIn>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(30px, 4vw, 44px)", fontWeight: 600, lineHeight: 1.15, marginBottom: 14 }}>Get early access</h2>
            <p style={{ color: INK3, fontSize: 15, lineHeight: 1.7, marginBottom: 36 }}>We're onboarding design partners for Phase A. Request a demo or join the waitlist to follow our progress.</p>
          </FadeIn>
          <FadeIn delay={150}>
            {submitted ? (
              <div style={{ padding: "28px 32px", borderRadius: 14, background: G[50], border: `1.5px solid ${G[200]}` }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>✓</div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: G[800], marginBottom: 6 }}>You're on the list</div>
                <div style={{ fontSize: 13, color: INK3 }}>We'll reach out when your demo slot is ready.</div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10, maxWidth: 460, margin: "0 auto" }}>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSubmit()} placeholder="you@company.com"
                  style={{ flex: 1, padding: "14px 18px", borderRadius: 10, background: BG, border: `1.5px solid ${G[200]}`, color: INK, fontSize: 15, fontFamily: "'DM Sans', sans-serif", outline: "none", transition: "border-color 0.2s" }}
                  onFocus={(e) => (e.target.style.borderColor = G[400])}
                  onBlur={(e) => (e.target.style.borderColor = G[200])}
                />
                <button onClick={handleSubmit} style={{
                  padding: "14px 26px", borderRadius: 10, background: G[600], color: "#fff", border: "none",
                  fontSize: 15, fontWeight: 600, cursor: "pointer", transition: "all 0.25s", fontFamily: "'DM Sans', sans-serif",
                  boxShadow: `0 2px 8px rgba(22,101,52,0.2)`,
                }}
                  onMouseEnter={(e) => { e.target.style.background = G[700]; e.target.style.boxShadow = "0 6px 20px rgba(22,101,52,0.25)"; e.target.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={(e) => { e.target.style.background = G[600]; e.target.style.boxShadow = "0 2px 8px rgba(22,101,52,0.2)"; e.target.style.transform = ""; }}
                >Request Demo</button>
              </div>
            )}
          </FadeIn>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{
        padding: "36px 40px", borderTop: `1px solid ${BORDER}`, background: BG,
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 22, height: 22, borderRadius: 6,
            background: `linear-gradient(135deg, ${G[500]}, ${G[700]})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, color: "#fff", fontWeight: 700, fontFamily: "'DM Mono', monospace",
          }}>N</div>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, fontWeight: 500, letterSpacing: "0.05em" }}>NOVA</span>
          <span style={{ color: MUTED, fontSize: 12 }}>by Fable Fintech</span>
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 12, color: MUTED }}>
          <span>© 2025 Fable Technologies</span>
          <a style={{ color: MUTED, textDecoration: "none", cursor: "pointer" }}>Privacy</a>
          <a style={{ color: MUTED, textDecoration: "none", cursor: "pointer" }}>Terms</a>
        </div>
      </footer>
    </div>
  );
}