import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./project-carousel.css";

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  {
    id: "signal-drift",
    eyebrow: "Vintage Reserve",
    title: "Wines",
    image: "/card-img-1.png",
  },
  {
    id: "skyline-drift",
    eyebrow: "Pure Distill",
    title: "Vodka",
    image: "/card-img-2.png",
  },
  {
    id: "neural-assembly",
    eyebrow: "Signature Mix",
    title: "Cocktail",
    image: "/card-img-3.png",
  },
  {
    id: "learning-loop",
    eyebrow: "Agave Spirit",
    title: "Tequila",
    image: "/card-img-4.png",
  },
];

export default function ProjectCarousel() {
  const rootRef = useRef(null);
  const stickyRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stickySection = stickyRef.current;

    if (!root || !stickySection) return undefined;

    let trigger = null;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray(".project-carousel-card");
      const totalCards = cards.length;

      if (!totalCards) return;

      const segmentSize = 1 / totalCards;
      const cardYOffset = 5;
      const cardScaleStep = 0.075;

      cards.forEach((card, index) => {
        gsap.set(card, {
          xPercent: -50,
          yPercent: -50 + index * cardYOffset,
          rotationX: 0,
          scale: 1 - index * cardScaleStep,
          transformOrigin: "center bottom",
        });
      });

      trigger = ScrollTrigger.create({
        trigger: stickySection,
        start: "top top",
        end: () => `+=${window.innerHeight * 8}px`,
        pin: true,
        pinSpacing: true,
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const activeIndex = Math.min(
            Math.floor(progress / segmentSize),
            totalCards - 1,
          );
          const segmentProgress =
            (progress - activeIndex * segmentSize) / segmentSize;

          cards.forEach((card, index) => {
            if (index < activeIndex) {
              gsap.set(card, {
                yPercent: -250,
                rotationX: 35,
                scale: 1,
              });
            } else if (index === activeIndex) {
              gsap.set(card, {
                yPercent: gsap.utils.interpolate(-50, -200, segmentProgress),
                rotationX: gsap.utils.interpolate(0, 35, segmentProgress),
                scale: 1,
              });
            } else {
              const behindIndex = index - activeIndex;
              const currentYOffset =
                (behindIndex - segmentProgress) * cardYOffset;
              const currentScale =
                1 - (behindIndex - segmentProgress) * cardScaleStep;

              gsap.set(card, {
                yPercent: -50 + currentYOffset,
                rotationX: 0,
                scale: currentScale,
              });
            }
          });
        },
      });
    }, root);

    const onContentResize = () => {
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    window.addEventListener("main-site:content-resize", onContentResize);
    window.dispatchEvent(new Event("main-site:content-resize"));

    return () => {
      if (trigger) {
        trigger.kill();
      }
      ctx.revert();
      window.removeEventListener("main-site:content-resize", onContentResize);
      window.dispatchEvent(new Event("main-site:content-resize"));
    };
  }, []);

  return (
    <div className="project-carousel-root" ref={rootRef}>
      <section className="project-carousel-sticky" ref={stickyRef}>
        {CARDS.map((card, index) => (
          <article
            key={card.id}
            className="project-carousel-card"
            style={{ zIndex: CARDS.length - index + 1 }}
          >
            <div className="project-carousel-col project-carousel-col-copy">
              <p>{card.eyebrow}</p>
              <h1>{card.title}</h1>
            </div>
            <div className="project-carousel-col project-carousel-col-media">
              <img src={card.image} alt={card.title} />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
