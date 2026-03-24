import { useEffect, useRef } from "react";
import "./liquid-cursor.css";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "[role='button']",
  "input:not([type='hidden'])",
  "textarea",
  "select",
  "summary",
  "label",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export default function LiquidCursor() {
  const cursorRef = useRef(null);
  const frameRef = useRef(0);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const isVisibleRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mediaQuery.matches) return undefined;

    const cursorEl = cursorRef.current;
    if (!cursorEl) return undefined;

    document.body.classList.add("liquid-cursor-enabled");

    const setPointerState = (eventTarget) => {
      if (!(eventTarget instanceof Element)) {
        cursorEl.classList.remove("is-pointer");
        return;
      }

      const isPointerTarget = Boolean(eventTarget.closest(INTERACTIVE_SELECTOR));
      cursorEl.classList.toggle("is-pointer", isPointerTarget);
    };

    const onPointerMove = (event) => {
      targetRef.current.x = event.clientX;
      targetRef.current.y = event.clientY;

      if (!isVisibleRef.current) {
        currentRef.current.x = event.clientX;
        currentRef.current.y = event.clientY;
        isVisibleRef.current = true;
        cursorEl.classList.add("is-visible");
      }

      setPointerState(event.target);
    };

    const onPointerDown = () => {
      cursorEl.classList.add("is-pressed");
    };

    const onPointerUp = () => {
      cursorEl.classList.remove("is-pressed");
    };

    const onPointerLeaveViewport = () => {
      isVisibleRef.current = false;
      cursorEl.classList.remove("is-visible", "is-pointer", "is-pressed");
    };

    const tick = () => {
      const target = targetRef.current;
      const current = currentRef.current;

      current.x += (target.x - current.x) * 0.22;
      current.y += (target.y - current.y) * 0.22;

      cursorEl.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`;
      frameRef.current = window.requestAnimationFrame(tick);
    };

    frameRef.current = window.requestAnimationFrame(tick);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("pointerleave", onPointerLeaveViewport, { passive: true });
    window.addEventListener("blur", onPointerLeaveViewport, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameRef.current);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("pointerleave", onPointerLeaveViewport);
      window.removeEventListener("blur", onPointerLeaveViewport);
      document.body.classList.remove("liquid-cursor-enabled");
    };
  }, []);

  return (
    <>
      <div className="liquid-cursor" ref={cursorRef} aria-hidden="true" />
      <svg className="liquid-cursor-filter" aria-hidden="true" focusable="false">
        <filter id="liquidCursorDisplacementFilter">
          <feTurbulence
            type="turbulence"
            baseFrequency="0.01"
            numOctaves="2"
            result="turbulence"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="turbulence"
            scale="200"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </>
  );
}
