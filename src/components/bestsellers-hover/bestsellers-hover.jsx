import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import "./bestsellers-hover.css";

const STROKE_PATH_ONE =
  "M227.549 1818.76C227.549 1818.76 406.016 2207.75 569.049 2130.26C843.431 1999.85 -264.104 1002.3 227.549 876.262C552.918 792.849 773.647 2456.11 1342.05 2130.26C1885.43 1818.76 14.9644 455.772 760.548 137.262C1342.05 -111.152 1663.5 2266.35 2209.55 1972.76C2755.6 1679.18 1536.63 384.467 1826.55 137.262C2013.5 -22.1463 2209.55 381.262 2209.55 381.262";

const STROKE_PATH_TWO =
  "M1661.28 2255.51C1661.28 2255.51 2311.09 1960.37 2111.78 1817.01C1944.47 1696.67 718.456 2870.17 499.781 2255.51C308.969 1719.17 2457.51 1613.83 2111.78 963.512C1766.05 313.198 427.949 2195.17 132.281 1455.51C-155.219 736.292 2014.78 891.514 1708.78 252.012C1437.81 -314.29 369.471 909.169 132.281 566.512C18.1772 401.672 244.781 193.012 244.781 193.012";

const CARDS = [
  {
    id: "card-1",
    title: "Synthetic Silhouette",
    image: "/img5.png",
    strokeColor: "var(--bestsellers-card-1-stroke)",
  },
  {
    id: "card-2",
    title: "Red Form Study",
    image: "/img3.png",
    strokeColor: "var(--bestsellers-card-2-stroke)",
  },
  {
    id: "card-3",
    title: "Material Pause",
    image: "/img6.png",
    strokeColor: "var(--bestsellers-card-3-stroke)",
  },
  {
    id: "card-4",
    title: "Obscured Profile",
    image: "/img2.png",
    strokeColor: "var(--bestsellers-card-4-stroke)",
  },
  {
    id: "card-5",
    title: "Muted Presence",
    image: "/img1.png",
    strokeColor: "var(--bestsellers-card-5-stroke)",
  },
  {
    id: "card-6",
    title: "Spatial Balance",
    image: "/img4.png",
    strokeColor: "var(--bestsellers-card-6-stroke)",
  },
];

const ROWS = [
  [0, 1],
  [2, 3],
  [4, 5],
];

function TitleWords({ title }) {
  return (
    <>
      {title.split(" ").map((word, index) => (
        <span key={`${title}-${index}`} className="bestsellers-hover-word-mask">
          <span className="bestsellers-hover-word">{word}</span>
        </span>
      ))}
    </>
  );
}

function StrokeSVG({ className, stroke, pathData }) {
  return (
    <div className={`bestsellers-hover-svg ${className}`} aria-hidden="true">
      <svg
        width="2453"
        height="2273"
        viewBox="0 0 2453 2273"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={pathData} stroke={stroke} />
      </svg>
    </div>
  );
}

export default function BestsellersHover() {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const teardown = [];
    const ctx = gsap.context(() => {
      const cardContainers = gsap.utils.toArray(".bestsellers-hover-card");

      cardContainers.forEach((cardContainer) => {
        const cardPaths = cardContainer.querySelectorAll(
          ".bestsellers-hover-svg path",
        );
        const titleWords = cardContainer.querySelectorAll(
          ".bestsellers-hover-word",
        );

        gsap.set(titleWords, { yPercent: 100 });

        cardPaths.forEach((path) => {
          path.setAttribute("stroke-width", "200");
          path.setAttribute("stroke-linecap", "round");

          const length = path.getTotalLength();
          path.style.strokeDasharray = `${length}`;
          path.style.strokeDashoffset = `${length}`;
        });

        let timeline = null;

        const onMouseEnter = () => {
          if (timeline) timeline.kill();
          timeline = gsap.timeline();

          cardPaths.forEach((path) => {
            timeline.to(
              path,
              {
                strokeDashoffset: 0,
                attr: { "stroke-width": 700 },
                duration: 1.5,
                ease: "power2.out",
              },
              0,
            );
          });

          timeline.to(
            titleWords,
            {
              yPercent: 0,
              duration: 0.75,
              ease: "power3.out",
              stagger: 0.075,
            },
            0.35,
          );
        };

        const onMouseLeave = () => {
          if (timeline) timeline.kill();
          timeline = gsap.timeline();

          cardPaths.forEach((path) => {
            const length = path.getTotalLength();
            timeline.to(
              path,
              {
                strokeDashoffset: length,
                attr: { "stroke-width": 200 },
                duration: 1,
                ease: "power2.out",
              },
              0,
            );
          });

          timeline.to(
            titleWords,
            {
              yPercent: 100,
              duration: 0.5,
              ease: "power3.out",
              stagger: { each: 0.05, from: "end" },
            },
            0,
          );
        };

        cardContainer.addEventListener("mouseenter", onMouseEnter);
        cardContainer.addEventListener("mouseleave", onMouseLeave);

        teardown.push(() => {
          cardContainer.removeEventListener("mouseenter", onMouseEnter);
          cardContainer.removeEventListener("mouseleave", onMouseLeave);
          if (timeline) timeline.kill();
        });
      });
    }, root);

    return () => {
      teardown.forEach((cleanup) => cleanup());
      ctx.revert();
    };
  }, []);

  return (
    <section className="bestsellers-hover-root" ref={rootRef}>
      <header className="bestsellers-hover-header">
        <h1>The Bestsellers</h1>
      </header>

      {ROWS.map((row, rowIndex) => (
        <div className="bestsellers-hover-row" key={`row-${rowIndex}`}>
          {row.map((cardIndex) => {
            const card = CARDS[cardIndex];
            return (
              <article
                key={card.id}
                className="bestsellers-hover-card"
                id={`bestsellers-${card.id}`}
                style={{ "--bestsellers-primary-stroke": card.strokeColor }}
              >
                <div className="bestsellers-hover-image">
                  <img src={card.image} alt={card.title} />
                </div>

                <StrokeSVG
                  className="bestsellers-hover-svg-primary"
                  stroke="var(--bestsellers-primary-stroke)"
                  pathData={STROKE_PATH_ONE}
                />
                <StrokeSVG
                  className="bestsellers-hover-svg-base"
                  stroke="var(--bestsellers-card-base-stroke)"
                  pathData={STROKE_PATH_TWO}
                />

                <div className="bestsellers-hover-title">
                  <h3>
                    <TitleWords title={card.title} />
                  </h3>
                </div>
              </article>
            );
          })}
        </div>
      ))}
    </section>
  );
}
