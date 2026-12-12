import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ContourLayer } from "./SharedDefs";

export function Loader({ posters, onComplete }) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const loaderRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const chars = loaderRef.current?.querySelectorAll(".loader-char");
    if (chars?.length && !prefersReduced) {
      gsap.fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 0.65, stagger: 0.055, ease: "power3.out" });
    }

    const start = performance.now();
    let loaded = 0;
    let finished = false;
    const srcs = posters.length ? posters : ["/posters/12th-fail.jpg"];

    function finish() {
      if (finished) return;
      finished = true;
      setCount(100);
      const wait = Math.max(0, 1200 - (performance.now() - start));
      setTimeout(() => {
        if (prefersReduced || !onComplete) {
          setDone(true);
          onComplete?.();
          return;
        }
        onComplete(() => setDone(true));
      }, wait);
    }

    srcs.forEach(src => {
      const img = new Image();
      const bump = () => {
        loaded++;
        setCount(Math.round((loaded / srcs.length) * 100));
        if (loaded >= srcs.length) finish();
      };
      img.onload = bump;
      img.onerror = bump;
      img.src = src;
    });

    const maxTimer = setTimeout(finish, 3000);
    return () => clearTimeout(maxTimer);
  }, []);

  if (done) return null;

  return (
    <div className="loader bg-coral" id="loader" ref={loaderRef} aria-label="Loading Vesper">
      <ContourLayer />
      <div className="loader-top">
        <span>Your evening, curated</span>
        <span>India (IN)</span>
      </div>
      <div className="loader-word display" aria-hidden="true">
        {"VESPER".split("").map((ch, idx) => (
          <span key={idx} className="loader-char">{ch}</span>
        ))}
      </div>
      <div className="loader-bottom">
        <span>Loading movies, K-dramas &amp; series</span>
        <span className="loader-count num">{String(count).padStart(2, "0")}</span>
      </div>
    </div>
  );
}
