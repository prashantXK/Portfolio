import { useEffect, useRef } from "react";
import { CODE, SOCIALS } from "../data.js";
import { REDUCED } from "../toast.js";
import Hat from "./Hat.jsx";

export default function Hero() {
  const box = useRef(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (REDUCED) {
      el.innerHTML = CODE.map((l) => `<span class="ln">${l}</span>`).join("");
      return;
    }
    let i = 0, dead = false;
    const timers = [];
    const cur = document.createElement("span");
    cur.className = "cursor";
    const step = () => {
      if (dead) return;
      if (i >= CODE.length) { timers.push(setTimeout(() => cur.remove(), 2600)); return; }
      const ln = document.createElement("span");
      ln.className = "ln";
      ln.innerHTML = CODE[i] || " ";
      ln.appendChild(cur);
      el.appendChild(ln);
      i++;
      timers.push(setTimeout(step, 110 + Math.random() * 130));
    };
    timers.push(setTimeout(step, 450));
    return () => { dead = true; timers.forEach(clearTimeout); el.innerHTML = ""; };
  }, []);

  return (
    <section id="home" className="hero">
      <div className="dots" aria-hidden="true" />
      <div className="blob blob-1" aria-hidden="true" />
      <div className="blob blob-2" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-badges reveal">
            <span className="avail"><span className="avail-dot" aria-hidden="true" />Available for freelance work</span>
          </div>
          <h1 className="reveal">Building <span className="grad serif">modern websites</span> with purpose and precision.</h1>
          <p className="lead reveal">Frontend developer crafting responsive, user-focused websites with React and WordPress — fast, functional and maintainable from code to deployment.</p>
          <div className="hero-cta reveal">
            <a className="btn btn-primary" href="#work">View My Work <svg className="ic" aria-hidden="true"><use href="#i-arrow" /></svg></a>
            <a className="btn btn-ghost" href="resume.pdf" download="Prashant-Kumar-Resume.pdf">Download Resume <svg className="ic" aria-hidden="true"><use href="#i-download" /></svg></a>
            <a className="btn btn-ghost" href="#contact">Let's Talk</a>
          </div>
          <div className="hero-socials reveal">
            {SOCIALS.map(([label, href, icon]) => (
              <a className="icon-btn" key={label} href={href} target="_blank" rel="noopener" aria-label={label}>
                <svg className="ic" aria-hidden="true"><use href={`#${icon}`} /></svg>
              </a>
            ))}
          </div>
        </div>
        <div className="hero-visual reveal">
          <div className="code-win">
            <div className="f-pill pill-1" aria-hidden="true"><svg className="bic c-github"><use href="#b-github" /></svg>GitHub</div>
            <div className="f-pill pill-2" aria-hidden="true"><svg className="bic c-react"><use href="#b-react" /></svg>React.js</div>
            <div className="f-pill pill-3" aria-hidden="true"><svg className="bic c-wordpress"><use href="#b-wordpress" /></svg>WordPress</div>
            <div className="f-pill pill-4" aria-hidden="true"><svg className="ic c-api"><use href="#i-api" /></svg>API Int.</div>
            <div className="code-bar">
              <div className="tdots" aria-hidden="true"><span /><span /><span /></div>
              <span className="code-title">developer.js</span>
              <span className="badge-react">React</span>
            </div>
            <div className="code-body" ref={box} aria-label="Sample code" />
          </div>
        </div>
      </div>
    </section>
  );
}
