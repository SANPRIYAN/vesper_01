import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { vesperApi } from "../api/vesperApi";
import { useVesper } from "../context/VesperContext";

export function AuthDrawer() {
  const { drawer, setDrawer, authMode, setAuthMode, handleAuthSuccess } = useVesper();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [ready, setReady] = useState(false);
  const panelRef = useRef(null);
  const isOpen = drawer === "auth";
  const isSign = authMode === "signup";

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSubmitting(false);
    setReady(false);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced && panelRef.current) {
      gsap.fromTo(panelRef.current, { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: "power4.out" });
    }
    setTimeout(() => panelRef.current?.querySelector("input")?.focus(), 60);
  }, [isOpen]);

  if (!isOpen) return null;

  let passScore = 0;
  if (password.length >= 6) passScore += 35;
  if (/[A-Z]/.test(password) || /\d/.test(password)) passScore += 35;
  if (password.length >= 10 && /[^A-Za-z0-9]/.test(password)) passScore += 30;

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (isSign && name.trim().length < 2) errs.name = "Enter your name.";
    if (!email.includes("@") || !email.includes(".")) errs.email = "Enter a valid email.";
    if (password.length < 6) errs.password = "Minimum 6 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    setErrors({});
    try {
      const res = isSign
        ? await vesperApi.register({ name: name.trim(), email: email.trim(), password })
        : await vesperApi.login({ email: email.trim(), password });

      setPassword("");
      setReady(true);
      await handleAuthSuccess(res.token, res.user);
      setTimeout(() => {
        setSubmitting(false);
        setReady(false);
        setDrawer(null);
      }, 450);
    } catch (err) {
      setSubmitting(false);
      setErrors({ general: err.message });
    }
  }

  return (
    <aside
      ref={panelRef}
      className={`drawer-panel slanted-panel is-open ${isSign ? "auth-signup" : "auth-login"}`}
      id="authDrawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authHeading"
    >
      <div className="drawer-head">
        <h2 className="display-sm" id="authHeading">{isSign ? "JOIN THE SHOW" : "WELCOME BACK"}</h2>
        <button className="drawer-close" type="button" onClick={() => setDrawer(null)}>Close</button>
      </div>

      <div className="auth-tabs" role="tablist">
        <button
          className="auth-tab"
          type="button"
          role="tab"
          aria-selected={!isSign}
          onClick={() => { setAuthMode("login"); setErrors({}); }}
        >
          Log in
        </button>
        <button
          className="auth-tab"
          type="button"
          role="tab"
          aria-selected={isSign}
          onClick={() => { setAuthMode("signup"); setErrors({}); }}
        >
          Sign up
        </button>
        <div className="tab-underline" style={{ transform: isSign ? "translateX(100%)" : "translateX(0%)" }} />
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {isSign && (
          <div className="field">
            <label htmlFor="aName">Name</label>
            <input
              id="aName"
              type="text"
              autoComplete="name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Sanjaypriyan S"
            />
            <div className="field-err">{errors.name || ""}</div>
          </div>
        )}

        <div className="field">
          <label htmlFor="aEmail">Email</label>
          <input
            id="aEmail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <div className="field-err">{errors.email || ""}</div>
        </div>

        <div className="field">
          <label htmlFor="aPass">Password</label>
          <div className="pass-wrap">
            <input
              id="aPass"
              type={showPass ? "text" : "password"}
              autoComplete={isSign ? "new-password" : "current-password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
            />
            <button className="pass-toggle" type="button" onClick={() => setShowPass(s => !s)}>
              {showPass ? "Hide" : "Show"}
            </button>
          </div>
          {isSign && (
            <div className="strength-bar">
              <div
                className="strength-fill"
                style={{
                  transform: `scaleX(${Math.min(1, passScore / 100)})`,
                  backgroundColor: passScore >= 70 ? "var(--amber)" : "var(--coral)",
                }}
              />
            </div>
          )}
          <div className="field-err">{errors.password || ""}</div>
        </div>

        <button className="v-btn" type="submit" id="authSubmitBtn" disabled={submitting}>
          <span className="btn-label">
            {ready ? "Ready" : submitting ? "• • •" : isSign ? "Sign up free" : "Log in"}
          </span>
          {ready ? (
            <svg className="submit-tick" style={{ display: "inline-block" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M4 12.5L9.5 18L20 6" style={{ strokeDashoffset: 0 }} />
            </svg>
          ) : !submitting ? (
            <span className="arrow-slot" aria-hidden="true">
              <svg className="arrow-a"><use href="#vesper-arrow" /></svg>
              <svg className="arrow-b"><use href="#vesper-arrow" /></svg>
            </span>
          ) : null}
        </button>

        {errors.general && (
          <p className="field-err" role="status" style={{ marginTop: "12px" }}>{errors.general}</p>
        )}
      </form>
    </aside>
  );
}
