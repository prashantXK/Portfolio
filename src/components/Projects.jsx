import { useEffect, useRef } from "react";
import Hat from "./Hat.jsx";

function ProjectCard({ p, i, lab }) {
  return (
    <article className={`p-card${lab ? " lab" : ""}`}>
      <div className="p-top"><span className="p-cat">{p.cat}</span><span className="p-num">{String(i + 1).padStart(2, "0")}</span></div>
      <h3 className="p-title">{p.t}</h3>
      <p className="p-desc">{p.d}</p>
      <div className="p-tags">{p.tags.map((t) => <span className="p-tag" key={t}>{t}</span>)}</div>
      <div className="p-shot">
        <div className="b-bar">
          <span className="b-dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="b-url">{p.url || "localhost:3000"}</span>
        </div>
        {p.img ? (
          <div className="b-img"><img className="b-shot" src={p.img} alt={`${p.t} — project preview`} loading="lazy" /></div>
        ) : (
          <div className={`b-hero${p.dark ? " dark" : ""}`} style={{ "--c1": p.c1, "--c2": p.c2, "--hc": p.hc }}>
            <strong className={`b-head${p.up ? " up" : ""}`}>{p.head}</strong>
            {p.sub ? <span className="b-sub">{p.sub}</span> : null}
            {p.q ? (
              <span className="b-search"><svg className="ic" aria-hidden="true"><use href="#i-search" /></svg>{p.q}<i className="b-go" aria-hidden="true" /></span>
            ) : null}
          </div>
        )}
        {p.url ? (
          <a href={`https://${p.url}`} target="_blank" rel="noopener" className="p-visit">Visit Site <Hat /><svg className="ic" aria-hidden="true"><use href="#i-external" /></svg></a>
        ) : (
          <a href="#" className="p-visit demo-link">Visit Site <svg className="ic" aria-hidden="true"><use href="#i-external" /></svg></a>
        )}
      </div>
    </article>
  );
}

export default function Projects({ id, eyebrow, title, lead, list, lab }) {
  const secRef = useRef(null);
  const trackRef = useRef(null);
  const vpRef = useRef(null);

  useEffect(() => {
    const sec = secRef.current, track = trackRef.current, vp = vpRef.current;
    if (!sec || !track || !vp) return;
    let start = 0, end = 0;
    const paint = () => {
      const total = Math.max(1, sec.offsetHeight - innerHeight);
      const p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / total));
      track.style.transform = `translate3d(${(start + (end - start) * p).toFixed(1)}px,0,0)`;
    };
    const layout = () => {
      const extra = track.scrollWidth - vp.clientWidth;
      if (extra > 8) { start = 0; end = -extra; }
      else { start = Math.min(320, vp.clientWidth * .35); end = 0; }
      sec.style.height = (innerHeight + Math.abs(end - start)) + "px";
      paint();
    };
    layout();
    addEventListener("scroll", paint, { passive: true });
    addEventListener("resize", layout);
    return () => { removeEventListener("scroll", paint); removeEventListener("resize", layout); };
  }, []);

  return (
    <section id={id} className={`hsec${lab ? "" : " alt"}`} ref={secRef}>
      <div className="hsticky">
        <div className="container hstage">
          <div className="section-head center">
            <p className="eyebrow reveal">{eyebrow}</p>
            <h2 className="h2 reveal">{title}</h2>
            <p className="lead reveal">{lead}</p>
          </div>
          <div className="hviewport" ref={vpRef}>
            <div className="htrack" role="region" aria-label={title} ref={trackRef}>
              {list.map((p, i) => <ProjectCard key={p.t} p={p} i={i} lab={lab} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
