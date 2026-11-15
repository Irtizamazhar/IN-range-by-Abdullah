"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { heroBackground, heroBackgroundSizes, heroImageQuality } from "@/lib/hero-image";
import { PostWantButton } from "@/components/user/PostWantButton";
import Link from "@/components/ui/LoadingLink";
import styles from "./HeroSection.module.css";

const SLIDES = [
  { image: heroBackground, lines: ["FIND IT.", "REQUEST IT.", "JORO IT."], description: "Discover products, explore new styles, and shop your way on JORO.", primary: "Explore Products", secondary: "Request a Post" },
  { image: "/images/hero/hero2.png", lines: ["CAN'T FIND IT?", "REQUEST A POST."], description: "Tell sellers what you're looking for and discover available offers.", primary: "Request a Post", secondary: "Explore Products" },
  { image: "/images/hero/hero3.png", lines: ["YOUR BUSINESS.", "YOUR MARKETPLACE."], description: "Showcase your products and reach more customers across Pakistan.", primary: "Sell on JORO", secondary: "Explore Products" },
] as const;
const DURATION = 5000;

export function HeroSection({ sellNowHref }: { sellNowHref: string }) {
  const [active, setActive] = useState(0), [cycle, setCycle] = useState(0);
  const [mounted, setMounted] = useState<Set<number>>(() => new Set([0]));
  const [readyVersion, setReadyVersion] = useState(0), [waiting, setWaiting] = useState(false);
  const [playing, setPlaying] = useState(false), [hovered, setHovered] = useState(false), [focused, setFocused] = useState(false), [hidden, setHidden] = useState(false);
  const [status, setStatus] = useState("");
  const current = useRef(0), pending = useRef<number | null>(null), ready = useRef(new Set<number>()), failed = useRef(new Set<number>());
  const clock = useRef({ cycle: -1, remaining: DURATION });
  const running = playing && !hovered && !focused && !hidden && !waiting;

  const activate = useCallback((index: number) => {
    current.current = index; pending.current = null;
    setActive(index); setWaiting(false); setCycle(value => value + 1); setStatus("");
  }, []);
  const select = useCallback((index: number) => {
    const target = (index + SLIDES.length) % SLIDES.length;
    if (failed.current.has(target)) { setStatus("This banner could not load. The shopping links are still available."); setPlaying(false); return; }
    if (ready.current.has(target)) activate(target);
    else { pending.current = target; setWaiting(true); setMounted(previous => new Set([...Array.from(previous), target])); }
  }, [activate]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!motion.matches); setHidden(document.hidden);
    const changeMotion = () => setPlaying(!motion.matches);
    const visibility = () => setHidden(document.hidden);
    motion.addEventListener("change", changeMotion); document.addEventListener("visibilitychange", visibility);
    return () => { motion.removeEventListener("change", changeMotion); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  useEffect(() => {
    if (clock.current.cycle !== cycle) clock.current = { cycle, remaining: DURATION };
    if (!running) return;
    const tick = clock.current, started = performance.now();
    const timer = window.setTimeout(() => select(current.current + 1), tick.remaining);
    return () => { window.clearTimeout(timer); tick.remaining = Math.max(0, tick.remaining - (performance.now() - started)); };
  }, [running, cycle, select]);

  // Stage only the next photo after the current one has decoded. Never prioritize all slides.
  useEffect(() => {
    if (!playing || !ready.current.has(active)) return;
    const timer = window.setTimeout(() => setMounted(previous => new Set([...Array.from(previous), (active + 1) % SLIDES.length])), 700);
    return () => window.clearTimeout(timer);
  }, [active, playing, readyVersion]);

  function imageReady(index: number) {
    ready.current.add(index); setReadyVersion(value => value + 1);
    if (pending.current === index) activate(index);
  }
  function imageFailed(index: number) {
    failed.current.add(index);
    if (index === current.current || pending.current === index) { pending.current = null; setWaiting(false); setPlaying(false); setStatus("This banner could not load. The shopping links are still available."); }
  }
  function action(label: string, primary: boolean, selected: boolean) {
    const className = `${styles.action} ${primary ? styles.primaryAction : styles.secondaryAction}`;
    return label === "Request a Post" ? <PostWantButton tabIndex={selected ? 0 : -1} className={className}>{label}<ArrowRight aria-hidden="true" /></PostWantButton> : <Link href={label === "Sell on JORO" ? sellNowHref : "/products"} tabIndex={selected ? 0 : -1} className={className}>{label}<ArrowRight aria-hidden="true" /></Link>;
  }

  return <section aria-label="JORO highlights" aria-roledescription="carousel" className={styles.section}
    onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }} onPointerLeave={event => { if (event.pointerType === "mouse") setHovered(false); }}
    onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
    <div className={`${styles.card} joro-v4-hero`} data-hero-active={active + 1} data-hero-running={running}>
      <div className={styles.stage} aria-live={running ? "off" : "polite"}>
        {SLIDES.map((slide, index) => {
          const selected = index === active, Heading = selected ? "h1" : "h2";
          return <article key={slide.image} data-hero-slide={index + 1} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${SLIDES.length}`} aria-hidden={!selected} className={`${styles.slide} ${selected ? styles.active : ""}`}>
            <div className={styles.photo} aria-hidden="true">{mounted.has(index) && <Image src={slide.image} alt="" fill priority={index === 0} loading={index === 0 ? undefined : "lazy"} quality={heroImageQuality} sizes={heroBackgroundSizes} className={styles.image} onLoad={() => imageReady(index)} onError={() => imageFailed(index)} />}</div>
            <div className={styles.copy}>
              <Heading className={`${styles.heading} ${index > 0 ? styles.compactHeading : ""}`}>{slide.lines.map((line, lineIndex) => <span key={line} className={lineIndex === slide.lines.length - 1 ? styles.accent : undefined}>{line}</span>)}</Heading>
              <p className={styles.description}>{slide.description}</p>
              <div className={styles.actions}>{action(slide.primary, true, selected)}{action(slide.secondary, false, selected)}</div>
            </div>
          </article>;
        })}
      </div>
      <p role="status" className="sr-only">{status || (waiting ? "Loading the next banner" : "")}</p>
    </div>
  </section>;
}
