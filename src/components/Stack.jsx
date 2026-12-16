import { useEffect, useRef, useState } from "react";
import { SKILLS, CATS } from "../data.js";
import { REDUCED } from "../toast.js";

export default function Stack() {
  const [cat, setCat] = useState("all");
  const wrapRef = useRef(null);
  const zoneRef = useRef(null);
  const itemsRef = useRef([]);
  const yawRef = useRef(.7);
  const velRef = useRef(0);
  const RRef = useRef(0);
  const updateRef = useRef(() => {});

  // orbit loop + drag (mounted once)
  useEffect(() => {
    const zone = zoneRef.current;
    if (!zone) return;
    const TILT = -.42;
    const measure = () => { RRef.current = zone.clientWidth / 2 - (zone.clientWidth < 560 ? 58 : 82); };
    const update = () => {
      const cy = Math.cos(TILT), sy = Math.sin(TILT), R = RRef.current;
      for (const it of itemsRef.current) {
        const a = it.th + yawRef.current, x = Math.sin(a) * it.r, z0 = Math.cos(a) * it.r;
        const yy = it.y * cy - z0 * sy, z = it.y * sy + z0 * cy, s = (z + 1) / 2;
        it.el.style.transform = `translate(-50%,-50%) translate(${(x * R).toFixed(1)}px,${(yy * R).toFixed(1)}px) scale(${(.72 + .28 * s).toFixed(3)})`;
        it.el.style.zIndex = (60 + s * 60) | 0;
        it.el.style.opacity = (.45 + .55 * s).toFixed(3);
      }
    };
    updateRef.current = () => { measure(); update(); };
    let dragging = false, px = 0, raf;
    const down = (e) => { dragging = true; px = e.clientX; zone.classList.add("grab"); };
    const move = (e) => {
      if (!dragging) return;
      const dx = e.clientX - px;
      px = e.clientX;
      yawRef.current += dx * .0055;
      velRef.current = Math.max(-.02, Math.min(.02, dx * .0016));
    };
    const up = () => { dragging = false; zone.classList.remove("grab"); };
    if (!REDUCED) raf = requestAnimationFrame(function loop() {
      yawRef.current += .0032 + velRef.current;
      velRef.current *= .95;
      update();
      raf = requestAnimationFrame(loop);
    });
    zone.addEventListener("pointerdown", down);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    updateRef.current();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      zone.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
    };
  }, []);

  // build the sphere for the selected category
  useEffect(() => {
    const wrap = wrapRef.current, zone = zoneRef.current;
    if (!wrap || !zone) return;
    const list = cat === "all" ? SKILLS : SKILLS.filter((s) => s[3] === cat);
    const N = list.length, GA = Math.PI * (3 - Math.sqrt(5));
    wrap.innerHTML = list.map(([n, href, cls], i) =>
      `<li class="sk" style="--pi:${i}"><span class="sk-disc"><svg class="${href.startsWith("i-") ? "ic" : "bic"} ${cls}" aria-hidden="true"><use href="#${href}"/></svg></span><span class="sk-label">${n}</span></li>`
    ).join("");
    itemsRef.current = [...wrap.querySelectorAll(".sk")].map((el, i) => {
      const y = 1 - (i + .5) * 2 / N;
      return { el, y, r: Math.sqrt(1 - y * y), th: GA * i };
    });
    updateRef.current();
  }, [cat]);

  return (
    <section id="stack" className="section alt">
      <div className="container stack-grid">
        <div>
          <p className="eyebrow reveal">Toolbox</p>
          <h2 className="h2 reveal">Technologies I work with</h2>
          <p className="lead reveal">From markup and frameworks to AI tools and hosting — everything I use to design, build, ship and maintain websites, floating in one orbit.</p>
          <div className="ftabs reveal" role="tablist" aria-label="Skill categories">
            {CATS.map(([k, l], i) => (
              <button key={k} className={`ftab${cat === k ? " active" : ""}`} role="tab"
                aria-selected={cat === k} data-cat={k} onClick={() => setCat(k)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="sphere-wrap reveal" aria-label="Skills orbit" ref={zoneRef}>
          <div className="sphere-ring" aria-hidden="true" />
          <div className="sphere-ring r2" aria-hidden="true" />
          <div className="sphere-glow" aria-hidden="true" />
          <ul className="sphere" ref={wrapRef} />
        </div>
      </div>
    </section>
  );
}
