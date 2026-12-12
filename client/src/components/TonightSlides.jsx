import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useVesper } from "../context/VesperContext";
import { OttLogo } from "./SharedDefs";

gsap.registerPlugin(ScrollTrigger);

export function TonightSlides({ activeView, jumpRequest }) {
  const { tonight, activeList, isInActiveList, toggleWatchlistItem } = useVesper();
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef(null);
  const triggerRef = useRef(null);

  const [viewportMode, setViewportMode] = useState(() => (typeof window !== "undefined" && window.innerWidth <= 768 ? "mobile" : "desktop"));

  useEffect(() => {
    const onResize = () => {
      const next = window.innerWidth <= 768 ? "mobile" : "desktop";
      setViewportMode(prev => (prev === next ? prev : next));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!tonight.length || activeView !== "home") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slides = Array.from(stageRef.current?.querySelectorAll(".tonight-slide") || []);
    if (!slides.length) return;

    if (triggerRef.current) {
      triggerRef.current.kill();
      triggerRef.current = null;
    }

    if (prefersReduced || viewportMode === "mobile") {
      slides.forEach(s => { s.style.clipPath = ""; });
      return;
    }

    const ctx = gsap.context(() => {
      slides.forEach((s, i) => {
        gsap.set(s, {
          clipPath:
            i === 0
              ? "polygon(0 0%, 50% 0%, 100% 0%, 100% 100%, 0 100%)"
              : "polygon(0 100%, 50% 118%, 100% 100%, 100% 100%, 0 100%)",
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: "top 60px",
          end: () => `+=${(slides.length - 1) * (window.innerHeight - 60)}`,
          pin: true,
          scrub: 0.25,
          onUpdate: self => {
            setActiveIndex(Math.min(slides.length - 1, Math.round(self.progress * (slides.length - 1))));
          },
        },
      });
      triggerRef.current = tl.scrollTrigger;
      tl.addLabel("slide0", 0);

      slides.forEach((slide, i) => {
        if (i === 0) return;
        const base = i - 1;
        const prev = slides[i - 1];
        tl.to(prev.querySelector(".slide-title .line-inner"), { yPercent: -105, duration: 0.25, ease: "power2.in" }, base)
          .to(slide, { clipPath: "polygon(0 0%, 50% 14%, 100% 0%, 100% 100%, 0 100%)", duration: 0.4, ease: "power2.inOut" }, base)
          .to(slide, { clipPath: "polygon(0 0%, 50% 0%, 100% 0%, 100% 100%, 0 100%)", duration: 0.2, ease: "power2.out" }, base + 0.4)
          .fromTo(slide.querySelector(".slide-title .line-inner"), { yPercent: 105 }, { yPercent: 0, duration: 0.35, ease: "power3.out" }, base + 0.45)
          .fromTo(slide.querySelector(".slide-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "power3.out" }, base + 0.6)
          .fromTo(slide.querySelectorAll(".slide-meta, .slide-desc, .slide-otts"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, stagger: 0.04 }, base + 0.72)
          .addLabel(`slide${i}`, base + 1);
      });
    }, stageRef);

    return () => {
      ctx.revert();
      triggerRef.current = null;
    };
  }, [tonight, activeView, viewportMode]);

  useEffect(() => {
    if (!jumpRequest || jumpRequest.idx === null || jumpRequest.idx === undefined) return;
    if (triggerRef.current) {
      const y = triggerRef.current.labelToScroll(`slide${jumpRequest.idx}`);
      window.scrollTo({ top: y, behavior: "instant" });
      setActiveIndex(jumpRequest.idx);
    } else {
      stageRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [jumpRequest]);

  function handleDotClick(idx) {
    if (triggerRef.current) {
      window.scrollTo({ top: triggerRef.current.labelToScroll(`slide${idx}`), behavior: "instant" });
      setActiveIndex(idx);
    }
  }

  return (
    <section className="tonight-stage" id="tonightSec" ref={stageRef} aria-label="Top rated recent movies">
      {tonight.map((m, i) => {
        const added = isInActiveList(m.id);
        return (
          <article key={m.id} className={`tonight-slide s-${i} ${i === activeIndex ? "is-current" : ""}`}>
            <div className="tonight-grid">
              <div className="slide-poster-col">
                <div className="slide-poster-box">
                  <span className="slide-index num">0{i + 1} / 0{tonight.length}</span>
                  <img src={m.poster} alt={`${m.title} poster`} />
                </div>
              </div>
              <div className="slide-info-col">
                <div className="slide-kicker">Top rated {m.year || 2026} · ★ {m.score}</div>
                <h2 className="display-md slide-title">
                  <span className="line-mask"><span className="line-inner">{m.title}</span></span>
                </h2>
                <div className="slide-rule" />
                <p className="slide-meta num">{m.year} · {(m.genres || []).join(", ")} · {m.runtime}</p>
                <p className="slide-desc">{m.desc}</p>
                <div className="slide-otts" aria-label="Where to watch in India">
                  {(m.otts || []).map(([n, k], oi) => (
                    <span key={oi} className="ott-chip"><OttLogo name={n} size={14} />{n} <b>{k}</b></span>
                  ))}
                </div>
                <div className="slide-actions">
                  <button
                    className={`mag-add ${added ? "is-added" : ""}`}
                    type="button"
                    data-tonight-add={m.id}
                    aria-label={`Add ${m.title} to ${activeList.name}`}
                    onClick={() => toggleWatchlistItem(m)}
                  >
                    {added ? "✓" : "+"}
                  </button>
                  <span className="mag-label">
                    {added ? `In ${activeList.name}` : `Add to ${activeList.name}`}
                  </span>
                </div>
              </div>
            </div>
          </article>
        );
      })}

      <div className="tonight-progress-dots" aria-label="Top recent film index">
        {tonight.map((m, i) => (
          <button
            key={m.id}
            className={`t-dot ${i === activeIndex ? "is-active" : ""}`}
            type="button"
            data-dot={i}
            aria-label={`Jump to ${m.title}`}
            onClick={() => handleDotClick(i)}
          >
            0{i + 1}
          </button>
        ))}
      </div>
    </section>
  );
}
