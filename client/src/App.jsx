import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VesperProvider, useVesper } from "./context/VesperContext";
import { SharedDefs, ContourLayer } from "./components/SharedDefs";
import { Loader } from "./components/Loader";
import { FixedChrome } from "./components/FixedChrome";
import { MenuOverlay } from "./components/MenuOverlay";
import { HomeHero } from "./components/HomeHero";
import { TonightSlides } from "./components/TonightSlides";
import { SearchSection } from "./components/SearchSection";
import { ForYouSection } from "./components/ForYouSection";
import { BrowseSection } from "./components/BrowseSection";
import { StackedBands } from "./components/StackedBands";
import { AboutView } from "./components/AboutView";
import { SiteFooter } from "./components/SiteFooter";
import { WatchlistDrawer } from "./components/WatchlistDrawer";
import { ContactDrawer } from "./components/ContactDrawer";
import { AuthDrawer } from "./components/AuthDrawer";

gsap.registerPlugin(ScrollTrigger);

function VesperShell() {
  const { view, setView, drawer, setDrawer, setMenuOpen, tonight } = useVesper();
  const [jumpReq, setJumpReq] = useState(null);
  const [cursorPos, setCursorPos] = useState({ visible: false, x: 0, y: 0 });
  const bladeRef = useRef(null);
  const coralRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      document.querySelectorAll("[data-drift]").forEach((svg, idx) => {
        gsap.to(svg, {
          x: idx % 2 === 0 ? -36 : 36,
          y: idx % 2 === 0 ? 18 : -18,
          duration: 14,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
      if (document.getElementById("heroArrow")) {
        gsap.to("#heroArrow", { y: 10, duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
      }
      if (document.getElementById("techTrack")) {
        gsap.to("#techTrack", { xPercent: -50, duration: 18, repeat: -1, ease: "none" });
      }
    });
    return () => ctx.revert();
  }, [view]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setDrawer(null);
      }
    };
    const onHash = () => {
      const h = window.location.hash.replace("#", "") || "home";
      if (h === "contact") setDrawer("contact");
      else if (h === "about") setView("about");
      else setView("home");
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    onHash();
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  function runBladeWipe(onMid, onDone) {
    const blade = bladeRef.current;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!blade || prefersReduced) {
      onMid?.();
      onDone?.();
      return;
    }
    blade.style.display = "block";
    const tl = gsap.timeline({
      onComplete: () => {
        blade.style.display = "none";
        onDone?.();
      },
    });
    tl.set(blade, { clipPath: "polygon(100% 0%, 100% 0%, 100% 34%, 100% 68%, 100% 100%, 100% 100%)" })
      .to(blade, { clipPath: "polygon(-12% 0%, 100% 0%, 100% 100%, -12% 100%, 4% 66%, -10% 34%)", duration: 0.38, ease: "power4.inOut" })
      .add(() => onMid?.())
      .to(blade, { clipPath: "polygon(0% 0%, 0% 0%, -14% 34%, -2% 66%, -10% 100%, 0% 100%)", duration: 0.38, ease: "power4.inOut" });
  }

  function transitionView(nextView, scrollAfterId) {
    if (view === nextView) {
      if (scrollAfterId) scrollToId(scrollAfterId);
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const coral = coralRef.current;
    runBladeWipe(
      () => {
        if (coral) coral.style.display = "flex";
        setView(nextView);
        window.scrollTo(0, 0);
      },
      () => {
        setTimeout(() => {
          runBladeWipe(
            () => {
              if (coral) coral.style.display = "none";
              ScrollTrigger.refresh();
              if (scrollAfterId) setTimeout(() => scrollToId(scrollAfterId), 120);
            },
            null
          );
        }, 420);
      }
    );
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 60, behavior: "smooth" });
  }

  function navigateTo(dest) {
    if (dest === "contact") {
      setDrawer("contact");
      window.history.replaceState(null, "", "#contact");
      return;
    }
    if (dest === "about") {
      window.history.replaceState(null, "", "#about");
      transitionView("about");
      return;
    }
    const secMap = {
      tonight: "tonightSec",
      search: "searchSec",
      "for-you": "forYouSec",
      collection: "collectionSec",
    };
    if (secMap[dest]) {
      window.history.replaceState(null, "", `#${dest}`);
      transitionView("home", secMap[dest]);
      return;
    }
    window.history.replaceState(null, "", "#home");
    transitionView("home");
  }

  return (
    <>
      <SharedDefs />
      <Loader
        posters={tonight.map(t => t.poster)}
        onComplete={hideLoader => runBladeWipe(hideLoader, null)}
      />

      <div className="transition-coral bg-coral" ref={coralRef} aria-hidden="true">
        <ContourLayer />
        <span className="display">VESPER</span>
      </div>
      <div className="blade-layer" ref={bladeRef} id="bladeLayer" aria-hidden="true" />

      <FixedChrome onNavigate={navigateTo} />
      <MenuOverlay onNavigate={navigateTo} />

      <div className="app-shell">
        <div className="page-wrap">
          {view === "home" ? (
            <main className="view is-active" id="viewHome">
              <HomeHero
                onNavigate={navigateTo}
                onJumpSlide={idx => setJumpReq({ idx, ts: Date.now() })}
              />
              <TonightSlides activeView={view} jumpRequest={jumpReq} />
              <SearchSection />
              <ForYouSection />
              <BrowseSection />
              <StackedBands />
            </main>
          ) : (
            <AboutView onNavigate={navigateTo} />
          )}
        </div>
        <SiteFooter onNavigate={navigateTo} />
      </div>

      <div
        className={`drawer-backdrop ${drawer ? "is-open" : ""}`}
        onClick={() => setDrawer(null)}
        onMouseMove={e => {
          if (window.innerWidth <= 768) return;
          setCursorPos({ visible: true, x: e.clientX, y: e.clientY });
        }}
        onMouseLeave={() => setCursorPos(c => ({ ...c, visible: false }))}
      />
      <div
        className="cursor-close"
        aria-hidden="true"
        style={{
          display: drawer && cursorPos.visible ? "grid" : "none",
          left: `${cursorPos.x}px`,
          top: `${cursorPos.y}px`,
        }}
      >
        CLOSE
      </div>

      <WatchlistDrawer />
      <ContactDrawer />
      <AuthDrawer />
    </>
  );
}

export default function App() {
  return (
    <VesperProvider>
      <VesperShell />
    </VesperProvider>
  );
}
