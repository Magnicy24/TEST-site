import { useEffect, useRef, useState, type CSSProperties } from "react";
/* ── Constants ──────────────────────────────────────────────────────────── */
const VIDEO_DURATION = 19;
const ACCENT         = "#A189F9";
const GRAIN_BG       = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E")`;
/* ── Mobile breakpoint hook ─────────────────────────────────────────────── */
function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.innerWidth <= 768);
  useEffect(() => {
    const update = () => setMobile(window.innerWidth <= 768);
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);
  return mobile;
}
/* ── Section opacity ────────────────────────────────────────────────────── */
interface SectionDef { id: string; videoIn: number; videoOut: number; fade?: number; }
const SECTION_DEFS: SectionDef[] = [
  { id: "hero",     videoIn: 0,  videoOut: 1,  fade: 0.25 },
  { id: "rotation", videoIn: 1,  videoOut: 5,  fade: 0.4  },
  { id: "detail",   videoIn: 5,  videoOut: 11, fade: 0.4  },
  { id: "specs",    videoIn: 11, videoOut: 14, fade: 0.35 },
  { id: "features", videoIn: 14, videoOut: 19, fade: 0.4  },
];
function calcOpacity(vt: number, def: SectionDef): number {
  const { videoIn, videoOut, fade = 0.4 } = def;
  if (def.id === "hero")     return Math.min(1, Math.max(0, (videoOut - vt) / fade));
  if (def.id === "features") return vt < videoIn ? 0 : Math.min(1, Math.max(0, (vt - videoIn) / fade));
  if (vt <= videoIn - fade || vt >= videoOut + fade) return 0;
  return Math.min(1, Math.max(0, Math.min((vt - videoIn) / fade, (videoOut - vt) / fade)));
}
/* ── Frosted glass card ─────────────────────────────────────────────────── */
function FogCard({ children, style, isMobile }: { children: React.ReactNode; style?: CSSProperties; isMobile?: boolean }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => !isMobile && setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: "relative",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        background: `${GRAIN_BG}, rgba(255,255,255,0.04)`,
        backgroundBlendMode: "overlay",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 2,
        overflow: "visible",
        boxShadow: (!isMobile && hov) ? "0 0 28px 10px rgba(161,137,249,0.28)" : "none",
        transition: "box-shadow 0.25s ease",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
/* ── Order Now button — pseudo-class styles live in index.css (.noor-order-btn) */
function OrderButton({ isMobile }: { isMobile: boolean }) {
  return (
    <button
      type="button"
      className="noor-order-btn"
      style={{ width: isMobile ? "100%" : "auto" }}
    >
      Order Now
    </button>
  );
}
/* ── Scroll progress bar ────────────────────────────────────────────────── */
function ScrollProgressBar() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, zIndex: 1000,
      width: `${pct * 100}%`, height: "3px",
      background: ACCENT, pointerEvents: "none",
    }} />
  );
}
/* ── Overlay ────────────────────────────────────────────────────────────── */
function Overlay({ opacity, children }: { opacity: number; children: React.ReactNode }) {
  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 10, opacity,
      transition: "opacity 0.35s ease",
      pointerEvents: opacity > 0.05 ? "auto" : "none",
    }}>
      {children}
    </div>
  );
}
/* ── Features card animation ────────────────────────────────────────────── */
type CardPhase = "right" | "center" | "left";
const ENTRY_THRESHOLD = 0.06;
const EXIT_THRESHOLD  = 0.58;
const ENTRY_EASING    = "cubic-bezier(0.25, 0.0, 0.0, 1.0)";
const EXIT_EASING     = "cubic-bezier(1.0, 0.0, 0.75, 1.0)";
const CARD_DURATION   = "1.4s";
const CARD_STAGGER    = 0.3;
function cardCSS(phase: CardPhase, i: number): { transform: string; transition: string } {
  const delay = `${i * CARD_STAGGER}s`;
  if (phase === "right") return {
    transform: "translateX(100vw)",
    transition: `transform ${CARD_DURATION} ${ENTRY_EASING} ${delay}`,
  };
  if (phase === "center") return {
    transform: "translateX(0)",
    transition: `transform ${CARD_DURATION} ${ENTRY_EASING} ${delay}`,
  };
  return {
    transform: "translateX(-100vw)",
    transition: `transform ${CARD_DURATION} ${EXIT_EASING} ${delay}`,
  };
}
/* ── Feature card data ──────────────────────────────────────────────────── */
const FEATURES = [
  { number: "01", title: "Adaptive ANC",  desc: "Real-time environmental sensing. Silence shaped to your surroundings, not averaged from a lab." },
  { number: "02", title: "60h Battery",   desc: "Two and a half days of continuous audio. Because running out shouldn't be a thought." },
  { number: "03", title: "Spatial Audio", desc: "Head-tracked three-dimensional soundstage. Music the way it was heard in the room." },
];
/* ── MAIN PAGE ──────────────────────────────────────────────────────────── */
export default function Home() {
  const scrollRef    = useRef<HTMLDivElement>(null);
  const videoRef     = useRef<HTMLVideoElement>(null);
  const syncRef      = useRef<(() => void) | null>(null);
  const startLoopRef = useRef<(() => void) | null>(null);
  const isMobile     = useIsMobile();
  const [progress,  setProgress]  = useState(0);
  const [cardPhase, setCardPhase] = useState<CardPhase>("right");
  const [menuOpen,  setMenuOpen]  = useState(false);
  const closeMenu = () => {
    setMenuOpen(false);
    syncRef.current?.();
    startLoopRef.current?.();
  };
  const videoTime        = progress * VIDEO_DURATION;
  const featuresProgress = Math.min(1, Math.max(0, (videoTime - 14) / 5));
  /* ── Single-source video sync: RAF loop + watchdog + resync hooks ──── */
  useEffect(() => {
    const video    = videoRef.current;
    const scrollEl = scrollRef.current;
    if (!video || !scrollEl) return;
    let rafId: number;
    let lastRaw      = -1;
    let lastTickTime = Date.now();
    const sync = () => {
      if (video.readyState < 1) return;
      const total = scrollEl.offsetHeight - window.innerHeight;
      const raw   = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      video.currentTime = raw * VIDEO_DURATION;
      if (Math.abs(raw - lastRaw) > 0.0004) { lastRaw = raw; setProgress(raw); }
    };
    const tick = () => {
      lastTickTime = Date.now();
      sync();
      rafId = requestAnimationFrame(tick);
    };
    const startLoop = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    };
    syncRef.current      = sync;
    startLoopRef.current = startLoop;
    startLoop();
    const keepPaused = () => { video.pause(); };
    video.addEventListener("play", keepPaused);
    const watchdog = setInterval(() => {
      if (Date.now() - lastTickTime > 1000) startLoop();
    }, 500);
    const onVisibility = () => {
      if (document.visibilityState === "visible") { sync(); startLoop(); }
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) { sync(); startLoop(); }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(watchdog);
      video.removeEventListener("play", keepPaused);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);
  useEffect(() => {
    if (isMobile) return;
    if (featuresProgress >= EXIT_THRESHOLD) setCardPhase("left");
    else if (featuresProgress >= ENTRY_THRESHOLD) setCardPhase("center");
    else setCardPhase("right");
  }, [featuresProgress, isMobile]);
  const op = (id: string) => {
    const def = SECTION_DEFS.find((s) => s.id === id);
    return def ? calcOpacity(videoTime, def) : 0;
  };
  const pad = isMobile ? 24 : 40;
  return (
    <>
      <ScrollProgressBar />
      {menuOpen && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(255,255,255,0.97)",
          display: "flex", flexDirection: "column",
          justifyContent: "center", alignItems: "flex-start",
          padding: "40px 32px",
          pointerEvents: "none",
        }}>
          <button
            type="button"
            onClick={closeMenu}
            style={{
              position: "absolute", top: 28, right: 28,
              background: "none", border: "none", cursor: "pointer",
              fontSize: 22, color: "rgba(0,0,0,0.35)", lineHeight: 1,
              pointerEvents: "auto",
            }}
            aria-label="Close menu"
          >✕</button>
          <nav style={{ display: "flex", flexDirection: "column", gap: 36, pointerEvents: "auto" }}>
            {["Product", "Sound", "Order"].map((item) => (
              <a
                key={item}
                href="#"
                onClick={closeMenu}
                style={{
                  fontSize: 32, fontWeight: 100, letterSpacing: "-0.5px",
                  color: "rgba(0,0,0,0.75)", textDecoration: "none",
                }}
              >{item}</a>
            ))}
          </nav>
          <span style={{
            position: "absolute", bottom: 32, left: 32,
            fontSize: 10, letterSpacing: "0.25em", fontWeight: 300,
            color: "rgba(0,0,0,0.2)", textTransform: "uppercase",
          }}>NOOR — Void Pro 01</span>
        </div>
      )}
      <div ref={scrollRef} style={{ height: "700vh" }}>
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-white">
          <video
            ref={videoRef}
            src="/headphones.mp4"
            muted
            playsInline
            preload="auto"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 0, pointerEvents: "none" }}
          />
          {/* NAV */}
          <div style={{
            position: "absolute", top: pad, left: pad, right: pad, zIndex: 50,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <span style={{
              fontSize: isMobile ? 9 : 11, letterSpacing: "0.25em",
              fontWeight: 300, color: "#000", textTransform: "uppercase",
            }}>NOOR</span>
            {isMobile ? (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 4, display: "flex", flexDirection: "column", gap: 5 }}
                aria-label="Open menu"
              >
                {[0, 1, 2].map((i) => (
                  <span key={i} style={{ display: "block", width: 22, height: 1.5, background: "rgba(0,0,0,0.4)", borderRadius: 1 }} />
                ))}
              </button>
            ) : (
              <nav style={{ display: "flex", gap: 32 }}>
                {["Product", "Sound", "Order"].map((item) => (
                  <a key={item} href="#" style={{
                    fontSize: 10, letterSpacing: "0.2em", fontWeight: 300,
                    color: "rgba(0,0,0,0.45)", textDecoration: "none",
                    textTransform: "uppercase", transition: "color 0.2s ease",
                  }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#000")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "rgba(0,0,0,0.45)")}
                  >{item}</a>
                ))}
              </nav>
            )}
          </div>
          {/* HERO */}
          <Overlay opacity={op("hero")}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
              <h1 style={{
                fontSize: isMobile ? 72 : 180, fontWeight: 100,
                letterSpacing: isMobile ? "-3px" : "-5px",
                color: ACCENT, lineHeight: 1, margin: 0,
                textAlign: "center", whiteSpace: isMobile ? "normal" : "nowrap",
              }}>
                Void Pro 01
              </h1>
            </div>
            <div style={{ position: "absolute", bottom: pad, left: pad, zIndex: 10 }}>
              <p style={{ fontSize: 11, fontWeight: 300, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(0,0,0,0.4)", margin: 0 }}>Hear nothing.</p>
            </div>
            <div style={{ position: "absolute", bottom: pad, right: pad, zIndex: 10 }}>
              <p style={{ fontSize: 11, fontWeight: 300, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(0,0,0,0.4)", margin: 0 }}>Feel everything.</p>
            </div>
          </Overlay>
          {/* ROTATION */}
          <Overlay opacity={op("rotation")}>
            <div style={{ position: "absolute", top: pad, left: pad, maxWidth: 320, zIndex: 10, paddingTop: isMobile ? 48 : 60 }}>
              <p style={{ fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", fontWeight: 300, color: ACCENT, marginBottom: 16 }}>360° View</p>
              <h2 style={{ fontSize: isMobile ? "1.75rem" : "clamp(2rem, 3.5vw, 3.25rem)", fontWeight: 100, letterSpacing: "-0.02em", lineHeight: 1.15, color: "#000", marginBottom: 20 }}>
                Every angle.<br />Perfected.
              </h2>
              <p style={{ fontSize: 13, fontWeight: 300, color: "rgba(0,0,0,0.45)", lineHeight: 1.7 }}>
                Precision-machined aluminum arcs.<br />The form is the function.
              </p>
            </div>
          </Overlay>
          {/* DETAIL */}
          <Overlay opacity={op("detail")}>
            <div style={{ position: "absolute", top: pad, left: pad, zIndex: 10, paddingTop: isMobile ? 48 : 60, maxWidth: 320 }}>
              <p style={{ fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", fontWeight: 300, color: ACCENT, marginBottom: 16 }}>Materials</p>
              <h2 style={{ fontSize: isMobile ? "1.75rem" : "clamp(2rem, 3.5vw, 3.25rem)", fontWeight: 100, letterSpacing: "-0.02em", lineHeight: 1.15, color: "#000", marginBottom: 20 }}>
                Premium leather<br />cushions.
              </h2>
              <p style={{ fontSize: 16, fontWeight: 300, color: "rgba(0,0,0,0.65)", marginBottom: 12 }}>Engineered silence.</p>
              <p style={{ fontSize: 11, fontWeight: 300, color: "rgba(0,0,0,0.35)", lineHeight: 1.8 }}>
                Perforated nappa leather over memory foam. Each cushion independently tuned for acoustic isolation.
              </p>
            </div>
          </Overlay>
          {/* SPECS */}
          <Overlay opacity={op("specs")}>
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", zIndex: 10,
              padding: `0 ${pad}px`,
            }}>
              <p style={{ fontSize: 9, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 24, fontWeight: 300 }}>
                Specifications
              </p>
              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr",
                gap: isMobile ? 10 : 14,
                width: isMobile ? "100%" : "70vw", maxWidth: 860,
              }}>
                {[
                  { label: "Driver",    value: "40mm"  },
                  { label: "ANC",       value: "−35dB" },
                  { label: "Battery",   value: "60h"   },
                  { label: "Bluetooth", value: "5.3"   },
                ].map((spec) => (
                  <FogCard key={spec.label} style={{ padding: isMobile ? "16px 20px" : "28px 36px" }} isMobile={isMobile}>
                    <p style={{ fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", fontWeight: 300, color: "rgba(17,17,17,0.45)", marginBottom: 8 }}>
                      {spec.label}
                    </p>
                    <p style={{ fontSize: isMobile ? "1.75rem" : "clamp(2.5rem, 4vw, 4rem)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1, color: ACCENT }}>
                      {spec.value}
                    </p>
                  </FogCard>
                ))}
              </div>
            </div>
          </Overlay>
          {/* FEATURES */}
          <Overlay opacity={op("features")}>
            {isMobile ? (
              <div style={{
                position: "absolute", bottom: pad, left: pad, right: pad,
                zIndex: 10, display: "flex", flexDirection: "column", gap: 10,
              }}>
                {FEATURES.map((f) => (
                  <FogCard key={f.number} style={{ padding: "16px 20px" }} isMobile={isMobile}>
                    <span style={{ fontSize: 9, letterSpacing: "0.22em", fontWeight: 300, color: "#111", display: "block", marginBottom: 8 }}>{f.number}</span>
                    <h3 style={{ fontSize: 13, fontWeight: 300, color: ACCENT, marginBottom: 6, letterSpacing: "0.01em" }}>{f.title}</h3>
                    <p style={{ fontSize: 11, fontWeight: 300, color: "#888888", lineHeight: 1.7 }}>{f.desc}</p>
                  </FogCard>
                ))}
              </div>
            ) : (
              <div style={{
                position: "absolute", bottom: pad, left: pad, right: pad,
                zIndex: 10, display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)", gap: 14, overflow: "visible",
              }}>
                {FEATURES.map((f, i) => {
                  const css = cardCSS(cardPhase, i);
                  return (
                    <div key={f.number} style={{ transform: css.transform, transition: css.transition, willChange: "transform" }}>
                      <FogCard style={{ padding: "24px 28px" }} isMobile={false}>
                        <span style={{ fontSize: 9, letterSpacing: "0.22em", fontWeight: 300, color: "#111", display: "block", marginBottom: 10 }}>{f.number}</span>
                        <h3 style={{ fontSize: 15, fontWeight: 300, color: ACCENT, marginBottom: 10, letterSpacing: "0.01em" }}>{f.title}</h3>
                        <p style={{ fontSize: 11, fontWeight: 300, color: "#888888", lineHeight: 1.75 }}>{f.desc}</p>
                      </FogCard>
                    </div>
                  );
                })}
              </div>
            )}
          </Overlay>
        </div>
      </div>
      {/* FOOTER */}
      <footer style={{
        background: "#fff",
        padding: isMobile ? "60px 24px 40px" : "100px 40px 60px",
        display: "flex", flexDirection: "column",
        alignItems: isMobile ? "stretch" : "center",
      }}>
        <p style={{
          fontSize: isMobile ? 120 : 180,
          fontWeight: 100,
          letterSpacing: isMobile ? "-3px" : "-5px",
          color: "#000", margin: 0, lineHeight: 1,
          textAlign: isMobile ? "left" : "center",
        }}>
          NOOR
        </p>
        <p style={{
          fontSize: 11, fontWeight: 300, letterSpacing: "0.2em",
          textTransform: "uppercase", color: "rgba(0,0,0,0.35)",
          marginTop: 24, marginBottom: 48,
          textAlign: isMobile ? "left" : "center",
        }}>
          Hear nothing. Feel everything.
        </p>
        <OrderButton isMobile={isMobile} />
        <div style={{
          display: "flex", flexWrap: "wrap",
          gap: isMobile ? 20 : 40,
          marginBottom: 40,
          justifyContent: isMobile ? "flex-start" : "center",
        }}>
          {["Support", "Warranty", "Privacy", "Contact"].map((link) => (
            <a key={link} href="#" style={{
              fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase",
              fontWeight: 300, color: "rgba(0,0,0,0.25)", textDecoration: "none",
              transition: "color 0.2s ease",
            }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#000")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "rgba(0,0,0,0.25)")}
            >{link}</a>
          ))}
        </div>
        <p style={{ fontSize: 10, color: "rgba(0,0,0,0.2)", letterSpacing: "0.15em", marginBottom: 8, textAlign: isMobile ? "left" : "center" }}>
          © 2025 NOOR Audio. All rights reserved.
        </p>
        <p style={{ fontSize: 10, color: "rgba(0,0,0,0.15)", letterSpacing: "0.15em", textAlign: isMobile ? "left" : "center" }}>
          Void Pro 01 — Limited Edition
        </p>
      </footer>
    </>
  );
}
