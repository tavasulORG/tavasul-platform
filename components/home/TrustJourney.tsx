"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { BookOpen, FileText, Handshake, Layers, MapPin, ShieldCheck, type LucideIcon } from "lucide-react";

/* ----------------------------------------------------------------------------
 * "Why Tawasul?": the points of the association's profile ("Why partner with us?",
 * page 13) on a wave of circles. Each point is one sentence; the texts are the
 * whyPoint* keys of data/translations.ts. Add or remove a point in POINTS and the
 * wave redraws itself: nothing below is tied to the number of points.
 * ------------------------------------------------------------------------- */

interface TrustPoint {
  icon: LucideIcon;
  textKey: "whyPoint1" | "whyPoint2" | "whyPoint3" | "whyPoint4" | "whyPoint5" | "whyPoint6";
  color: string;
}

const POINTS: TrustPoint[] = [
  { icon: MapPin, textKey: "whyPoint1", color: "#0369A1" },
  { icon: ShieldCheck, textKey: "whyPoint2", color: "#0277B1" },
  { icon: Handshake, textKey: "whyPoint3", color: "#0284C7" },
  { icon: BookOpen, textKey: "whyPoint4", color: "#018CCB" },
  { icon: FileText, textKey: "whyPoint5", color: "#0194D0" },
  { icon: Layers, textKey: "whyPoint6", color: "#00A3E0" },
];

/**
 * Geometry of the wave, in the units of the SVG view box. Circles alternate between a high row
 * (thick arc underneath, sentence below) and a low row (arc on top, sentence above); a dashed
 * line runs from the end of one arc to the start of the next and touches both as a tangent.
 */
const VIEW_W = 1100;
const COUNT = POINTS.length;
/** Distance between neighbouring centres. */
const STEP_X = 180;
const FIRST_X = (VIEW_W - STEP_X * (COUNT - 1)) / 2;
const ARC_R = 75;
const ARC_STROKE = 15;
/** Where an arc ends, measured from the horizontal through its centre. */
const ARC_ANGLE = (41 * Math.PI) / 180;
const ARC_DX = ARC_R * Math.cos(ARC_ANGLE);
const ARC_DY = ARC_R * Math.sin(ARC_ANGLE);
/** Height difference of the two rows that makes the dashed line a tangent of both arcs. */
const RISE = 2 * ARC_DY - ((STEP_X - 2 * ARC_DX) * Math.cos(ARC_ANGLE)) / Math.sin(ARC_ANGLE);
/** Room kept for a sentence above the low row and below the high row. */
const TEXT_BAND = 135;
const TEXT_GAP = 10;
const LOW_Y = TEXT_BAND + TEXT_GAP + ARC_R + ARC_STROKE / 2;
const HIGH_Y = LOW_Y - RISE;
const VIEW_H = HIGH_Y + ARC_R + ARC_STROKE / 2 + TEXT_GAP + TEXT_BAND;
/** White circle inside the arc, and the sentence block, as shares of the width. */
const CIRCLE_PCT = ((ARC_R * 1.5) / VIEW_W) * 100;
const TEXT_PCT = 25;
const CONNECTOR_LENGTH = Math.ceil(Math.hypot(STEP_X - 2 * ARC_DX, 2 * ARC_DY - RISE)) + 10;

const round = (value: number) => Math.round(value * 100) / 100;

interface WaveNode extends TrustPoint {
  step: number;
  /** High row: arc underneath and sentence below. Low row: arc on top and sentence above. */
  high: boolean;
  cx: number;
  cy: number;
  arcPath: string;
}

const NODES: WaveNode[] = POINTS.map((point, i) => {
  const high = i % 2 === 0;
  const cx = FIRST_X + STEP_X * i;
  const cy = high ? HIGH_Y : LOW_Y;
  const endY = round(high ? cy + ARC_DY : cy - ARC_DY);
  return {
    ...point,
    step: i + 1,
    high,
    cx,
    cy,
    arcPath: `M ${round(cx - ARC_DX)} ${endY} A ${ARC_R} ${ARC_R} 0 0 ${high ? 0 : 1} ${round(cx + ARC_DX)} ${endY}`,
  };
});

const CONNECTORS = NODES.slice(0, -1).map((node, i) => {
  const next = NODES[i + 1];
  const fromY = node.high ? node.cy + ARC_DY : node.cy - ARC_DY;
  const toY = next.high ? next.cy + ARC_DY : next.cy - ARC_DY;
  return {
    id: `conn-${i + 1}`,
    /** Drawn once this point has appeared, leading into the next one. */
    afterStep: node.step,
    d: `M ${round(node.cx + ARC_DX)} ${round(fromY)} L ${round(next.cx - ARC_DX)} ${round(toY)}`,
    color: next.color,
  };
});

export function TrustJourney() {
  const { t, dir } = useLanguage();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);
  // The points appear one after another: 0 (none), then 1, 2, 3 ...
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasTriggered(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.3,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasTriggered) return;

    const STEP_INTERVAL_MS = 550;
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let step = 1; step <= COUNT; step++) {
      timers.push(setTimeout(() => setActiveStep(step), (step - 1) * STEP_INTERVAL_MS + 150));
    }

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [hasTriggered]);

  const isRtl = dir === "rtl";

  return (
    <section
      ref={sectionRef}
      className="!mt-0 relative overflow-hidden py-7 sm:py-9 border-b border-slate-200/60"
      style={{
        background: isRtl
          ? "linear-gradient(135deg, #E2F1F8 0%, #EFF7FB 38%, #F8FAFC 72%, #FDFCFB 100%)"
          : "linear-gradient(225deg, #E2F1F8 0%, #EFF7FB 38%, #F8FAFC 72%, #FDFCFB 100%)",
      }}
    >
      {/* Top-End Dense Topographic / Ribbon Wave Lines */}
      <div className="absolute -top-6 end-0 w-72 sm:w-96 h-56 sm:h-64 pointer-events-none opacity-45">
        <svg
          viewBox="0 0 400 320"
          className={`w-full h-full text-[#8BB4C9] ${isRtl ? "-scale-x-100" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          {Array.from({ length: 18 }).map((_, i) => {
            const offset = i * 6;
            return (
              <path
                key={i}
                d={`M ${120 + offset * 0.8},0 C ${155 + offset},${95 + offset * 0.5} ${245 + offset * 0.6},${175 - offset * 0.4} 400,${140 - offset * 2.5}`}
                opacity={0.85 - i * 0.035}
              />
            );
          })}
        </svg>
      </div>

      {/* Middle-Start Concentric Ribbon Wave Lines */}
      <div className="absolute top-1/2 -translate-y-1/2 start-0 w-24 sm:w-32 h-60 sm:h-72 pointer-events-none opacity-40">
        <svg
          viewBox="0 0 140 360"
          className={`w-full h-full text-[#8BB4C9] ${isRtl ? "-scale-x-100" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const r = i * 4.5;
            return (
              <path
                key={i}
                d={`M 0,${40 + r * 1.4} C ${82 - r * 1.1},${15 + r * 1.2} ${68 - r * 0.9},${180} 0,${310 - r * 2}`}
                opacity={0.8 - i * 0.04}
              />
            );
          })}
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section title: appears first when the section scrolls into view */}
        <div
          className={`mb-2 lg:mb-0 transition-all duration-500 ${
            hasTriggered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black font-brand text-brand-ink tracking-tight text-start">
            {t("whyTawasulTitle")}
          </h2>
        </div>

        {/* Wide screens: the wave. The sentences need the width, so tablets get the list below. */}
        <div
          className="hidden lg:block relative w-full max-w-6xl mx-auto select-none"
          style={{ aspectRatio: `${VIEW_W} / ${round(VIEW_H)}` }}
        >
          {/* Layer 1: thick arcs and the dashed tangents between them */}
          <svg
            viewBox={`0 0 ${VIEW_W} ${round(VIEW_H)}`}
            className={`absolute inset-0 w-full h-full pointer-events-none ${isRtl ? "-scale-x-100" : ""}`}
          >
            <defs>
              {/* A mask per connector, so each dashed line draws itself progressively */}
              {CONNECTORS.map((conn) => {
                const isConnActive = activeStep >= conn.afterStep;
                return (
                  <mask id={`mask-${conn.id}`} key={`mask-${conn.id}`}>
                    <path
                      d={conn.d}
                      fill="none"
                      stroke="white"
                      strokeWidth="8"
                      strokeDasharray={CONNECTOR_LENGTH}
                      strokeDashoffset={isConnActive ? 0 : CONNECTOR_LENGTH}
                      style={{
                        transition: isConnActive ? "stroke-dashoffset 340ms ease-in-out 220ms" : "none",
                      }}
                    />
                  </mask>
                );
              })}
            </defs>

            {CONNECTORS.map((conn) => (
              <path
                key={conn.id}
                d={conn.d}
                fill="none"
                stroke={conn.color}
                strokeWidth="2.6"
                strokeDasharray="6 5"
                mask={`url(#mask-${conn.id})`}
              />
            ))}

            {NODES.map((node) => {
              const isNodeActive = activeStep >= node.step;
              return (
                <path
                  key={`arc-${node.step}`}
                  d={node.arcPath}
                  fill="none"
                  stroke={node.color}
                  strokeWidth={ARC_STROKE}
                  strokeLinecap="butt"
                  strokeDasharray="200"
                  strokeDashoffset={isNodeActive ? "0" : "200"}
                  style={{
                    transition: isNodeActive ? "stroke-dashoffset 520ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
                  }}
                />
              );
            })}
          </svg>

          {/* Layer 2: the white circles and their sentences */}
          {NODES.map((node) => {
            const Icon = node.icon;
            const isNodeActive = activeStep >= node.step;

            const posX = (node.cx / VIEW_W) * 100;
            const posY = (node.cy / VIEW_H) * 100;
            // The sentence is centred on its circle, but never leaves the box at either end.
            const textStart = Math.min(Math.max(posX - TEXT_PCT / 2, 0), 100 - TEXT_PCT);

            const circleTransform = isRtl
              ? `translate(50%, -50%) scale(${isNodeActive ? 1 : 0.45})`
              : `translate(-50%, -50%) scale(${isNodeActive ? 1 : 0.45})`;
            const circleSide = isRtl ? { right: `${posX}%` } : { left: `${posX}%` };
            const textSide = isRtl ? { right: `${textStart}%` } : { left: `${textStart}%` };
            const textEdge = node.high
              ? { top: `${((node.cy + ARC_R + ARC_STROKE / 2 + TEXT_GAP) / VIEW_H) * 100}%` }
              : { bottom: `${((VIEW_H - TEXT_BAND) / VIEW_H) * 100}%` };

            return (
              <React.Fragment key={node.step}>
                <div
                  className="group absolute aspect-square rounded-full bg-white flex items-center justify-center shadow-[0_14px_34px_-4px_rgba(15,45,74,0.16),0_4px_12px_-2px_rgba(15,45,74,0.08)] hover:shadow-[0_20px_42px_-4px_rgba(0,163,224,0.25)] cursor-default z-10"
                  style={{
                    width: `${CIRCLE_PCT}%`,
                    top: `${posY}%`,
                    ...circleSide,
                    opacity: isNodeActive ? 1 : 0,
                    transform: circleTransform,
                    transition:
                      "opacity 420ms ease-out, transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 300ms ease",
                  }}
                >
                  <Icon
                    className="w-[42%] h-[42%] transition-transform duration-300 group-hover:scale-110"
                    style={{ color: node.color }}
                    strokeWidth={1.65}
                  />
                </div>

                <p
                  className="absolute z-20 text-center text-[12.5px] xl:text-[13.5px] font-semibold text-brand-ink leading-[1.7]"
                  style={{
                    width: `${TEXT_PCT}%`,
                    ...textSide,
                    ...textEdge,
                    opacity: isNodeActive ? 1 : 0,
                    transform: isNodeActive ? "translateY(0)" : node.high ? "translateY(-12px)" : "translateY(12px)",
                    transition:
                      "opacity 450ms ease-out 120ms, transform 450ms cubic-bezier(0.22, 1, 0.36, 1) 120ms",
                  }}
                >
                  {t(node.textKey)}
                </p>
              </React.Fragment>
            );
          })}
        </div>

        {/* Phones and tablets: the same points as a vertical list */}
        <div className="lg:hidden relative mt-5 space-y-4 ps-2">
          <div
            className="absolute top-8 bottom-8 start-[38px] w-0.5 border-s-2 border-dashed border-[#2B6999]/50 origin-top"
            style={{
              opacity: activeStep >= 1 ? 1 : 0,
              transform: `scaleY(${Math.min(activeStep / COUNT, 1)})`,
              transition: "transform 600ms ease-out, opacity 400ms ease-out",
            }}
          />

          {NODES.map((node) => {
            const Icon = node.icon;
            const isNodeActive = activeStep >= node.step;

            return (
              <div
                key={`mob-${node.step}`}
                className="relative flex items-center gap-4"
                style={{
                  opacity: isNodeActive ? 1 : 0,
                  transform: isNodeActive ? "translateY(0)" : "translateY(14px)",
                  transition: "opacity 450ms ease-out, transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <div className="relative w-[68px] h-[68px] shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 80 80" className={`absolute inset-0 w-full h-full ${isRtl ? "" : "-scale-x-100"}`}>
                    <path
                      d="M 40 4 A 36 36 0 0 1 40 76"
                      fill="none"
                      stroke={node.color}
                      strokeWidth="6"
                      strokeLinecap="butt"
                      strokeDasharray="120"
                      strokeDashoffset={isNodeActive ? "0" : "120"}
                      style={{
                        transition: isNodeActive ? "stroke-dashoffset 500ms ease-out" : "none",
                      }}
                    />
                  </svg>
                  <div className="relative z-10 w-13 h-13 rounded-full bg-white shadow-[0_8px_20px_-2px_rgba(15,45,74,0.16)] flex items-center justify-center p-3">
                    <Icon className="w-6 h-6" style={{ color: node.color }} strokeWidth={1.75} />
                  </div>
                </div>

                <p className="flex-1 py-1 text-start text-sm font-semibold text-brand-ink leading-[1.8]">
                  {t(node.textKey)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
