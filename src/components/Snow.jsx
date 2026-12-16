import { useEffect, useRef } from "react";
import { REDUCED } from "../toast.js";

export default function Snow() {
  const ref = useRef(null);

  useEffect(() => {
    const now = new Date(), m = now.getMonth(), day = now.getDate();
    const winter = m === 11 || m <= 1 || (m === 2 && day <= 19);
    const xmas = m === 11 && day <= 25;
    document.body.classList.toggle("winter-on", winter);
    document.body.classList.toggle("xmas-on", xmas);
    if (!winter || REDUCED) {
      return () => { document.body.classList.remove("winter-on", "xmas-on"); };
    }
    const cv = ref.current;
    const ctx = cv.getContext("2d");
    if (!ctx) return () => {};
    let W = 0, H = 0, flakes = [], raf;
    const dpr = () => Math.min(2, devicePixelRatio || 1);
    const mk = (anyY) => {
      const d = dpr();
      return {
        x: Math.random() * W, y: anyY ? Math.random() * H : -12 * d,
        r: (.7 + Math.random() * 1.8) * d, vy: (.4 + Math.random() * .9) * d,
        sw: (Math.random() - .5) * .7 * d, ph: Math.random() * 6.28, o: .4 + Math.random() * .5
      };
    };
    const resize = () => {
      const d = dpr();
      W = cv.width = Math.round(innerWidth * d);
      H = cv.height = Math.round(innerHeight * d);
      flakes = Array.from({ length: Math.min(160, Math.round(innerWidth / 8.5)) }, () => mk(true));
    };
    resize();
    addEventListener("resize", resize);
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = document.documentElement.dataset.theme === "dark" ? "#ffffff" : "#a9c6ea";
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.sw + Math.sin(f.ph += .009) * .35;
        if (f.y > H + 12) Object.assign(f, mk(false));
        if (f.x < -12) f.x = W + 10; else if (f.x > W + 12) f.x = -10;
        ctx.globalAlpha = f.o;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      document.body.classList.remove("winter-on", "xmas-on");
    };
  }, []);

  return <canvas id="snow" ref={ref} aria-hidden="true" />;
}
