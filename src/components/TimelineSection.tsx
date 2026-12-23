import { useEffect, useMemo, useRef, useState } from "react";
import { generatePaperGrainDataUrl } from "../lib/paperTear";

type Placement = "above" | "below";

interface TimelineMilestone {
  id: string;
  year: string;
  subtitle: string;
  paragraphs: string[];
  note: string;
  x: number;
  y: number;
  placement: Placement;
  noteOffset: { dx: number; dy: number; rotate: number };
}

/**
 * C1-smooth horizontal waveform with a symmetrical teardrop loop (after 03)
 * inside a 3000x620 SVG canvas. Odd milestones sit above y=370; even sit below y=225.
 */
const TIMELINE_VIEWBOX_W = 3000;
const TIMELINE_VIEWBOX_H = 620;

const TIMELINE_PATH_D = [
  "M 40 370 C 110 370, 150 370, 260 370",
  "C 510 370, 510 225, 760 225",
  "C 1010 225, 1010 370, 1260 370",
  "C 1320 370, 1370 370, 1430 370",
  "C 1525 370, 1575 505, 1485 505",
  "C 1400 505, 1415 460, 1450 385",
  "C 1485 310, 1550 225, 1760 225",
  "C 2010 225, 2010 370, 2260 370",
  "C 2510 370, 2510 225, 2760 225",
  "C 2895 225, 2905 170, 2960 170",
].join(" ");

const MILESTONES: TimelineMilestone[] = [
  {
    id: "01-programming-and-curiosity",
    year: "2018",
    subtitle: "Programming & Curiosity",
    paragraphs: [
      "Where curiosity first sparked—diving into how software works and writing my first lines of code.",
    ],
    note: "where curiosity first clicked.",
    x: 260,
    y: 370,
    placement: "above",
    noteOffset: { dx: 18, dy: 52, rotate: -2 },
  },
  {
    id: "02-python",
    year: "2020",
    subtitle: "Python",
    paragraphs: [
      "Picked up Python to automate ideas, explore scripting, and build a stronger foundation in problem-solving.",
    ],
    note: "learning to think in code.",
    x: 760,
    y: 225,
    placement: "below",
    noteOffset: { dx: 14, dy: -46, rotate: 2 },
  },
  {
    id: "03-rubiks-cube",
    year: "2021",
    subtitle: "Rubik's Cube",
    paragraphs: [
      "Got obsessed with solving Rubik's Cubes—sharpening pattern recognition, patience, and algorithmic thinking.",
    ],
    note: "every twist clicks.",
    x: 1260,
    y: 370,
    placement: "above",
    noteOffset: { dx: 48, dy: 96, rotate: -2 },
  },
  {
    id: "04-cyber-security",
    year: "2023",
    subtitle: "Cyber Security",
    paragraphs: [
      "Stepped into cyber security research—exploring vulnerabilities, web security, and how systems break and defend.",
    ],
    note: "thinking like an attacker & defender.",
    x: 1760,
    y: 225,
    placement: "below",
    noteOffset: { dx: 14, dy: -46, rotate: 2 },
  },
  {
    id: "05-communication-and-connecting-people",
    year: "2024",
    subtitle: "Communication & Connecting People",
    paragraphs: [
      "Focused on communication, storytelling, and connecting people—turning technical ideas into clear human impact.",
    ],
    note: "ideas travel through people.",
    x: 2260,
    y: 370,
    placement: "above",
    noteOffset: { dx: 18, dy: 52, rotate: -2 },
  },
  {
    id: "06-present",
    year: "PRESENT",
    subtitle: "A Multidisciplinary Mind · December",
    paragraphs: [
      "Continuing to build, research, edit, and connect—staying curious and sharpening every craft along the way.",
    ],
    note: "still evolving, never static.",
    x: 2760,
    y: 225,
    placement: "below",
    noteOffset: { dx: -20, dy: -46, rotate: 2 },
  },
];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Finds cumulative SVG arc lengths matching each milestone's (x, y) anchor monotonically. */
function measureAnchorLengths(pathEl: SVGPathElement, totalLen: number): number[] {
  const SAMPLES = 1200;
  const pts: { x: number; y: number; len: number }[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const len = (i / SAMPLES) * totalLen;
    const p = pathEl.getPointAtLength(len);
    pts.push({ x: p.x, y: p.y, len });
  }

  const out: number[] = [];
  let minIdx = 0;
  for (const m of MILESTONES) {
    let bestIdx = minIdx;
    let bestDist = Infinity;
    for (let i = minIdx; i < pts.length; i++) {
      const dx = pts[i].x - m.x;
      const dy = pts[i].y - m.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDist) {
        bestDist = d2;
        bestIdx = i;
      }
      if (pts[i].x > m.x + 140 && bestDist < 1600) break;
    }
    minIdx = bestIdx;
    out.push(pts[bestIdx].len);
  }
  return out;
}

/** Maps horizontal SVG focal position X to cumulative path arc length smoothly across loops. */
function lengthForFocalX(
  focalX: number,
  anchors: number[],
  totalLen: number
): number {
  const startX = 40;
  const endX = 6960;
  if (focalX <= startX) return 0;
  if (focalX >= endX) return totalLen;

  const stops: { x: number; len: number }[] = [
    { x: startX, len: 0 },
    ...MILESTONES.map((m, i) => ({ x: m.x, len: anchors[i] ?? 0 })),
    { x: endX, len: totalLen },
  ];

  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (focalX <= b.x) {
      const t = (focalX - a.x) / Math.max(1, b.x - a.x);
      return lerp(a.len, b.len, clamp01(t));
    }
  }
  return totalLen;
}

export function TimelineSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);
  const tipDotRef = useRef<SVGCircleElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const ringRefs = useRef<(SVGCircleElement | null)[]>([]);

  const [grainUrl, setGrainUrl] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const anchorPairs = useMemo(
    () => MILESTONES.map((m) => ({ x: m.x, y: m.y })),
    []
  );

  useEffect(() => {
    setGrainUrl(generatePaperGrainDataUrl(42));
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const pathEl = activePathRef.current;
    if (!pathEl) return;

    const totalLen = pathEl.getTotalLength();
    const anchorLens = measureAnchorLengths(pathEl, totalLen);

    pathEl.style.strokeDasharray = `${totalLen.toFixed(1)}`;

    let currentP = 0;
    let targetP = 0;
    let rafId: number | null = null;
    let lastActiveIdx = -1;

    const readProgress = () => {
      const track = trackRef.current;
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, rect.height - window.innerHeight);
      return clamp01(-rect.top / maxScroll);
    };

    const applyFrame = (p: number) => {
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      const pan = panRef.current;
      if (!stage || !canvas || !pan) return;

      const vw = stage.clientWidth || window.innerWidth;
      const canvasW = canvas.offsetWidth || 5600;
      const maxPan = Math.max(0, canvasW - vw);
      const panPx = p * maxPan;

      pan.style.transform = `translate3d(${(-panPx).toFixed(1)}px, 0, 0)`;

      const visSpanSvg = (vw / Math.max(canvasW, 1)) * TIMELINE_VIEWBOX_W;
      const visLeftSvg = (panPx / Math.max(canvasW, 1)) * TIMELINE_VIEWBOX_W;
      const maxVisLeftSvg = (maxPan / Math.max(canvasW, 1)) * TIMELINE_VIEWBOX_W;

      const startFrac = Math.min(0.46, 300 / Math.max(visSpanSvg, 1));
      const endFrac = Math.max(
        0.54,
        (6940 - maxVisLeftSvg) / Math.max(visSpanSvg, 1)
      );
      const focalSvgX = visLeftSvg + visSpanSvg * lerp(startFrac, endFrac, p);

      const drawnLen = reducedMotion
        ? totalLen
        : lengthForFocalX(focalSvgX, anchorLens, totalLen);

      pathEl.style.strokeDashoffset = `${Math.max(0, totalLen - drawnLen).toFixed(1)}`;

      if (tipDotRef.current) {
        const tipPt = pathEl.getPointAtLength(
          clamp01(drawnLen / Math.max(totalLen, 1)) * totalLen
        );
        tipDotRef.current.setAttribute("cx", tipPt.x.toFixed(1));
        tipDotRef.current.setAttribute("cy", tipPt.y.toFixed(1));
        tipDotRef.current.style.opacity =
          !reducedMotion && p < 0.995 ? "1" : "0";
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp01(p).toFixed(4)})`;
      }

      let currentMilestone = 0;
      for (let i = 0; i < MILESTONES.length; i++) {
        const nodeLen = anchorLens[i] ?? 0;
        const leadIn = i === 0 ? 180 : 120;
        const reveal = reducedMotion
          ? 1
          : i === 0
            ? Math.max(0.95, smoothstep(nodeLen - leadIn, nodeLen + 20, drawnLen))
            : smoothstep(nodeLen - leadIn, nodeLen + 35, drawnLen);

        if (drawnLen >= nodeLen - 45) {
          currentMilestone = i;
        }

        const cardEl = nodeRefs.current[i];
        if (cardEl) {
          const liftY =
            (1 - reveal) * (MILESTONES[i].placement === "above" ? 16 : -16);
          cardEl.style.opacity = reveal.toFixed(3);
          cardEl.style.transform = `translate3d(-50%, ${liftY.toFixed(1)}px, 0)`;
          cardEl.style.pointerEvents = reveal > 0.3 ? "auto" : "none";
        }

        const dotReveal = reducedMotion
          ? 1
          : smoothstep(nodeLen - 35, nodeLen + 15, drawnLen);
        const dotEl = dotRefs.current[i];
        if (dotEl) {
          dotEl.style.opacity = dotReveal.toFixed(3);
          dotEl.setAttribute("r", lerp(1.5, 6.5, dotReveal).toFixed(2));
        }
        const ringEl = ringRefs.current[i];
        if (ringEl) {
          ringEl.style.opacity = (dotReveal * 0.42).toFixed(3);
          ringEl.setAttribute("r", lerp(4, 13, dotReveal).toFixed(2));
        }
      }

      if (currentMilestone !== lastActiveIdx) {
        lastActiveIdx = currentMilestone;
        setActiveIndex(currentMilestone);
      }
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) < 0.0006) {
        currentP = targetP;
        applyFrame(currentP);
        rafId = null;
        return;
      }
      currentP += diff * 0.14;
      applyFrame(currentP);
      rafId = requestAnimationFrame(tick);
    };

    const syncScroll = () => {
      targetP = reducedMotion ? 1 : readProgress();
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    targetP = reducedMotion ? 1 : readProgress();
    currentP = targetP;
    applyFrame(currentP);

    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("resize", syncScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("resize", syncScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const jumpToMilestone = (index: number) => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!track || !stage || !canvas) return;

    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const maxScroll = Math.max(1, rect.height - window.innerHeight);

    const vw = stage.clientWidth || window.innerWidth;
    const canvasW = canvas.offsetWidth || 5600;
    const maxPan = Math.max(1, canvasW - vw);
    const maxVisLeftSvg = (maxPan / Math.max(canvasW, 1)) * TIMELINE_VIEWBOX_W;
    const targetSvgX = MILESTONES[index].x;
    const frac = clamp01(
      (targetSvgX - ((vw / canvasW) * TIMELINE_VIEWBOX_W) * 0.42) /
      Math.max(1, maxVisLeftSvg)
    );
    window.scrollTo({
      top: Math.round(trackTop + frac * maxScroll),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      ref={trackRef}
      aria-label="The Journey So Far — 2016 to Present Timeline"
      className="timeline-scroll-track"
    >
      <div ref={stageRef} className="timeline-sticky-stage">
        <div className="timeline-texture-layer" aria-hidden="true">
          {grainUrl && (
            <div
              className="flipbook-texture-grain"
              style={{ backgroundImage: `url(${grainUrl})` }}
            />
          )}
          <div className="flipbook-texture-grid" />
        </div>

        <header className="timeline-header">
          <div className="timeline-header-meta">
            <span className="font-zeyada timeline-kicker">
              @thearefinoni
            </span>
            <h2 className="font-causing-massive timeline-heading">
              THE JOURNEY SO FAR
            </h2>
            <span className="font-zeyada timeline-kicker">
              2026 — PRESENT · timeline
            </span>
          </div>
          <div className="timeline-progress-rail" aria-hidden="true">
            <div ref={progressBarRef} className="timeline-progress-fill" />
          </div>
        </header>

        <div className="timeline-viewport">
          <div ref={panRef} className="timeline-track-pan">
            <div ref={canvasRef} className="timeline-canvas-box">
              <svg
                viewBox={`0 0 ${TIMELINE_VIEWBOX_W} ${TIMELINE_VIEWBOX_H}`}
                preserveAspectRatio="none"
                className="timeline-svg"
                aria-hidden="true"
              >
                <path
                  d={TIMELINE_PATH_D}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.16)"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                  vectorEffect="non-scaling-stroke"
                />

                <path
                  ref={activePathRef}
                  d={TIMELINE_PATH_D}
                  fill="none"
                  stroke="#f1ede4"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />

                {anchorPairs.map((pt, idx) => (
                  <g key={MILESTONES[idx].id}>
                    <circle
                      ref={(el) => {
                        ringRefs.current[idx] = el;
                      }}
                      cx={pt.x}
                      cy={pt.y}
                      r={idx === 0 ? 13 : 4}
                      fill="none"
                      stroke="#f1ede4"
                      strokeWidth="1.2"
                      vectorEffect="non-scaling-stroke"
                      style={{ opacity: idx === 0 ? 0.42 : 0 }}
                    />
                    <circle
                      ref={(el) => {
                        dotRefs.current[idx] = el;
                      }}
                      cx={pt.x}
                      cy={pt.y}
                      r={idx === 0 ? 6.5 : 1.5}
                      fill="#f1ede4"
                      stroke="#ff4a1c"
                      strokeWidth="2"
                      vectorEffect="non-scaling-stroke"
                      style={{ opacity: idx === 0 ? 1 : 0 }}
                    />
                  </g>
                ))}

                <circle
                  ref={tipDotRef}
                  cx={40}
                  cy={370}
                  r={4.5}
                  fill="#ffffff"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {MILESTONES.map((item, idx) => {
                const leftPct = (item.x / TIMELINE_VIEWBOX_W) * 100;
                const topPct = (item.y / TIMELINE_VIEWBOX_H) * 100;
                const isAbove = item.placement === "above";

                return (
                  <article
                    key={item.id}
                    ref={(el) => {
                      nodeRefs.current[idx] = el;
                    }}
                    className={`timeline-node ${isAbove ? "is-above" : "is-below"
                      } ${idx === activeIndex ? "is-current" : ""}`}
                    style={{
                      left: `${leftPct.toFixed(3)}%`,
                      top: `${topPct.toFixed(3)}%`,
                      opacity: idx === 0 ? 1 : 0,
                    }}
                  >
                    <div className="timeline-node-inner">
                      <div className="timeline-node-head">
                        <span className="timeline-year">
                          {item.year}
                        </span>
                      </div>
                      <h3 className="timeline-title">{item.subtitle}</h3>
                      <div className="timeline-copy">
                        {item.paragraphs.map((p, pIdx) => (
                          <p key={pIdx} className="timeline-desc">
                            {p}
                          </p>
                        ))}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-zeyada timeline-margin-note"
                      style={{
                        left: `calc(50% + ${item.noteOffset.dx}px)`,
                        top: `${item.noteOffset.dy}px`,
                        transform: `rotate(${item.noteOffset.rotate}deg)`,
                      }}
                    >
                      {item.note}
                    </span>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="timeline-footer">
          <span className="timeline-footer-credit">
            Jay Suryawanshi · The Journey So Far
          </span>

          <nav
            aria-label="Timeline year navigation"
            className="timeline-year-nav"
          >
            {MILESTONES.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => jumpToMilestone(i)}
                className={`timeline-year-btn ${i === activeIndex ? "is-active" : ""
                  }`}
                aria-current={i === activeIndex ? "step" : undefined}
              >
                {m.year}
              </button>
            ))}
          </nav>

          <span className="timeline-scroll-arrow" aria-hidden="true">
            scroll
            <svg viewBox="0 0 36 12" className="timeline-arrow-svg">
              <path
                d="M1 6H34M29 1.5L34 6L29 10.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </footer>
      </div>
    </section>
  );
}
