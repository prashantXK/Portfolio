export const toast = (msg) =>
  window.dispatchEvent(new CustomEvent("pk-toast", { detail: msg }));

export const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
