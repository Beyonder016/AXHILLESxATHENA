import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import "./preloader.css";

export default function Preloader({ onDone }) {
  const root = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(CustomEase);
    CustomEase.create("hop", "0.9, 0, 0.1, 1");

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        delay: 0.3,
        defaults: { ease: "hop" },
        onComplete: () => {
          // tell App "preloader finished"
          if (typeof onDone === "function") onDone();
        },
      });

      const counts = root.current.querySelectorAll(".kr-count");

      counts.forEach((count, index) => {
        const digits = count.querySelectorAll(".kr-digit h1");

        tl.to(digits, { y: "0%", duration: 1, stagger: 0.075 }, index * 1);

        if (index < counts.length) {
          tl.to(
            digits,
            { y: "-100%", duration: 1, stagger: 0.075 },
            index * 1 + 1,
          );
        }
      });

      tl.to(".kr-spinner", { opacity: 0, duration: 0.3 });

      tl.to(".kr-word h1", { y: "0%", duration: 1 }, "<");

      tl.to(".kr-divider", {
        scaleY: "100%",
        duration: 1,
        onComplete: () =>
          gsap.to(".kr-divider", { opacity: 0, duration: 0.3, delay: 0.3 }),
      });

      tl.to("#kr-word-1 h1", { y: "100%", duration: 1, delay: 0.3 });
      tl.to("#kr-word-2 h1", { y: "-100%", duration: 1 }, "<");

      tl.to(".kr-block", {
        clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
        duration: 1,
        stagger: 0.1,
        delay: 0.75,
      });

      // fade out the whole loader at the end (optional but nice)
      tl.to(".kr-loader", { opacity: 0, duration: 0.4 }, ">-0.2");
    }, root);

    return () => ctx.revert();
  }, [onDone]);

  return (
    <div ref={root} className="kr-loader">
      <div className="kr-overlay">
        <div className="kr-block"></div>
        <div className="kr-block"></div>
      </div>

      <div className="kr-intro-logo">
        <div className="kr-word" id="kr-word-1">
          <h1>
            <span>Achilles</span>
          </h1>
        </div>
        <div className="kr-word" id="kr-word-2">
          <h1>Athena</h1>
        </div>
      </div>

      <div className="kr-divider"></div>

      <div className="kr-spinner-container">
        <div className="kr-spinner"></div>
      </div>

      <div className="kr-counter">
        <div className="kr-count">
          <div className="kr-digit">
            <h1>0</h1>
          </div>
          <div className="kr-digit">
            <h1>0</h1>
          </div>
        </div>
        <div className="kr-count">
          <div className="kr-digit">
            <h1>2</h1>
          </div>
          <div className="kr-digit">
            <h1>7</h1>
          </div>
        </div>
        <div className="kr-count">
          <div className="kr-digit">
            <h1>6</h1>
          </div>
          <div className="kr-digit">
            <h1>5</h1>
          </div>
        </div>
        <div className="kr-count">
          <div className="kr-digit">
            <h1>9</h1>
          </div>
          <div className="kr-digit">
            <h1>8</h1>
          </div>
        </div>
        <div className="kr-count">
          <div className="kr-digit">
            <h1>9</h1>
          </div>
          <div className="kr-digit">
            <h1>9</h1>
          </div>
        </div>
      </div>
    </div>
  );
}
