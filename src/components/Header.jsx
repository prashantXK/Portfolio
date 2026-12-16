import { useRef, useState } from "react";
import Hat from "./Hat.jsx";

const LINKS = [["#home", "Home"], ["#about", "About"], ["#stack", "Stack"], ["#experience", "Experience"], ["#work", "Work"], ["#contact", "Contact"]];

export default function Header({ menuOpen, setMenuOpen }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const themeTimer = useRef();

  const toggleTheme = () => {
    const html = document.documentElement;
    // DOM is the source of truth — immune to any state/DOM desync
    const next = html.dataset.theme === "dark" ? "light" : "dark";
    html.classList.add("theming");
    html.dataset.theme = next;
    setDark(next === "dark"); // boolean, not the string — keep the icon in sync
    document.getElementById("metaTheme")?.setAttribute("content", next === "dark" ? "#070d19" : "#f5f8fc");
    try { localStorage.setItem("pk-theme", next); } catch {}
    clearTimeout(themeTimer.current);
    themeTimer.current = setTimeout(() => html.classList.remove("theming"), 350);
  };

  return (
    <>
      <header className="header" id="header">
        <div className="container">
          <a href="#home" className="logo">Prashant<span>.</span><Hat /></a>
          <nav className="nav" aria-label="Primary">
            {LINKS.map(([h, l], i) => <a key={h} href={h} className={i === 0 ? "active" : undefined}>{l}</a>)}
          </nav>
          <div className="actions">
            <button className="icon-btn" id="themeBtn" aria-label="Toggle dark mode" onClick={toggleTheme}>
              <svg className="ic" aria-hidden="true"><use href={dark ? "#i-sun" : "#i-moon"} /></svg>
            </button>
            <a href="#contact" className="btn btn-primary btn-sm">Let's Talk <Hat /></a>
            <button className="burger" id="burger" aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen} onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}>
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>
      <nav className="mobile-menu" id="mobileMenu" aria-label="Mobile">
        {LINKS.map(([h, l], i) => <a key={h} href={h} className={i === 0 ? "active" : undefined}>{l}</a>)}
        <a href="#contact" className="btn btn-primary">Let's Talk <Hat /></a>
      </nav>
    </>
  );
}
