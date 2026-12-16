import { useEffect, useState, useRef } from "react";
import Icons from "./components/Icons.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Marquee from "./components/Marquee.jsx";
import About from "./components/About.jsx";
import Stack from "./components/Stack.jsx";
import Experience from "./components/Experience.jsx";
import Projects from "./components/Projects.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import Snow from "./components/Snow.jsx";
import { toast, REDUCED } from "./toast.js";
import { CLIENT, LAB } from "./data.js";

function Toast() {
  const [msg, setMsg] = useState("");
  const t = useRef();
  useEffect(() => {
    const on = (e) => {
      setMsg(e.detail);
      clearTimeout(t.current);
      t.current = setTimeout(() => setMsg(""), 2800);
    };
    window.addEventListener("pk-toast", on);
    return () => { window.removeEventListener("pk-toast", on); clearTimeout(t.current); };
  }, []);
  return <div id="toast" className={msg ? "show" : undefined} role="status" aria-live="polite">{msg}</div>;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.querySelectorAll("[data-stagger]").forEach((g) =>
      g.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", i * 80 + "ms")));

    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: "0px 0px -40px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        document.querySelectorAll(`.nav a, .mobile-menu a[href="#${e.target.id}"]`)
          .forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id && !a.classList.contains("btn")));
      }
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

    const onScroll = () => {
      const y = scrollY, h = document.documentElement;
      document.getElementById("header")?.classList.toggle("scrolled", y > 10);
      const bar = document.getElementById("progress");
      if (bar) bar.style.width = (y / (h.scrollHeight - innerHeight) * 100) + "%";
      document.getElementById("toTop")?.classList.toggle("show", y > 600);
    };
    addEventListener("scroll", onScroll, { passive: true });

    const onClick = (e) => {
      const demo = e.target.closest(".demo-link");
      if (demo) { e.preventDefault(); toast("Demo link — replace with your live project URL."); return; }
      if (document.body.classList.contains("menu-open") && !e.target.closest("#mobileMenu,#burger")) setMenuOpen(false);
    };
    document.addEventListener("click", onClick);
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    onScroll();
    return () => {
      removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      io.disconnect(); spy.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
  }, [menuOpen]);

  return (
    <>
      <Icons />
      <a className="skip" href="#main">Skip to content</a>
      <div className="progress" id="progress" aria-hidden="true" />
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Stack />
        <Experience />
        <Projects
          id="work"
          eyebrow="Portfolio"
          title="Recent Work"
          lead="Real projects shipped for real clients — they keep coming in as you scroll."
          list={CLIENT}
          lab={false}
        />
        <Projects
          id="lab"
          eyebrow="Experiments"
          title="Vibe-coded Projects"
          lead="Fun builds and experiments I’ve vibe-coded with different tech and AI tools."
          list={LAB}
          lab={true}
        />
        <Contact />
      </main>
      <Footer />
      <button className="to-top" id="toTop" aria-label="Back to top"
        onClick={() => scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" })}>
        <svg className="ic" aria-hidden="true"><use href="#i-up" /></svg>
      </button>
      <Toast />
      <Snow />
    </>
  );
}
