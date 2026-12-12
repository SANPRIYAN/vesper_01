import React from "react";
import { ContourLayer } from "./SharedDefs";

export function SiteFooter({ onNavigate }) {
  return (
    <footer className="site-footer bg-black" id="siteFooter">
      <ContourLayer />
      <div className="container">
        <div className="footer-wordmark display" id="footerWord" aria-hidden="true">
          {"VESPER".split("").map((ch, i) => (
            <span key={i} className="f-char">{ch}</span>
          ))}
        </div>
        <div className="footer-grid">
          <div className="footer-links">
            <a href="#home" onClick={e => { e.preventDefault(); onNavigate("home"); }}>Home</a>
            <a href="#tonight" onClick={e => { e.preventDefault(); onNavigate("tonight"); }}>Top 2026</a>
            <a href="#search" onClick={e => { e.preventDefault(); onNavigate("search"); }}>Search</a>
            <a href="#for-you" onClick={e => { e.preventDefault(); onNavigate("for-you"); }}>For You</a>
            <a href="#collection" onClick={e => { e.preventDefault(); onNavigate("collection"); }}>Browse</a>
            <a href="#about" onClick={e => { e.preventDefault(); onNavigate("about"); }}>About</a>
            <a href="#contact" onClick={e => { e.preventDefault(); onNavigate("contact"); }}>Contact</a>
            <a href="mailto:hello@vesper.example">hello@vesper.example</a>
          </div>
          <p className="footer-credits">
            This product uses the TMDB API but is not endorsed or certified by TMDB. Regional OTT data informed by JustWatch. An individual MERN project by Sanjaypriyan S.
          </p>
        </div>
      </div>
    </footer>
  );
}
