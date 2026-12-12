import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { vesperApi } from "../api/vesperApi";
import { useVesper } from "../context/VesperContext";
import { ArrowButton } from "./SharedDefs";

export function ContactDrawer() {
  const { drawer, setDrawer } = useVesper();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [doneMsg, setDoneMsg] = useState("");
  const panelRef = useRef(null);
  const isOpen = drawer === "contact";

  useEffect(() => {
    if (!isOpen) return;
    setDoneMsg("");
    setErrors({});
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && panelRef.current) {
      gsap.fromTo(panelRef.current, { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: "power4.out" });
      gsap.fromTo(
        panelRef.current.querySelectorAll(".contact-stagger"),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.07, delay: 0.14, ease: "power3.out" }
      );
    }
    setTimeout(() => panelRef.current?.querySelector("input")?.focus(), 50);
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (name.trim().length < 2) errs.name = "Please enter your name.";
    if (!email.includes("@") || !email.includes(".")) errs.email = "Enter a valid email address.";
    if (message.trim().length < 4) errs.message = "Please write a short message.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      const res = await vesperApi.sendContact({ name, email, message });
      setDoneMsg(res.message || "Thanks! Your note was received.");
    } catch (err) {
      setErrors({ message: err.message });
    }
  }

  return (
    <aside
      ref={panelRef}
      className="drawer-panel slanted-panel contact-theme is-open"
      id="contactDrawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contactHeading"
    >
      <div className="drawer-head">
        <h2 className="display-sm" id="contactHeading">GET IN TOUCH</h2>
        <button className="drawer-close" type="button" onClick={() => setDrawer(null)}>Close</button>
      </div>

      {doneMsg ? (
        <p className="serif-sub" style={{ marginTop: "20px" }}>{doneMsg}</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="field contact-stagger">
            <label htmlFor="cName">Name</label>
            <input id="cName" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
            <div className="field-err">{errors.name || ""}</div>
          </div>
          <div className="field contact-stagger">
            <label htmlFor="cEmail">Email</label>
            <input id="cEmail" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            <div className="field-err">{errors.email || ""}</div>
          </div>
          <div className="field contact-stagger">
            <label htmlFor="cMsg">Message</label>
            <textarea id="cMsg" rows="4" value={message} onChange={e => setMessage(e.target.value)} placeholder="Film suggestion, OTT update, or note" required />
            <div className="field-err">{errors.message || ""}</div>
          </div>
          <div className="contact-stagger">
            <ArrowButton id="contactSubmitBtn" type="submit" label="Send note" />
          </div>
        </form>
      )}
    </aside>
  );
}
