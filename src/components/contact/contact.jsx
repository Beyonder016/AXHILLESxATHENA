import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./contact.css";

gsap.registerPlugin(ScrollTrigger);

const CONTACT_ROWS = [
  ["Address", "19 Great Street"],
  ["Current Time", "20:40:30 (GMT)"],
  ["General Inquiries", "hello@deadspacelabs.com"],
  ["New Business Inquiries", "business@deadspacelabs.com"],
  ["Collaborations", "Selective Connections"],
  ["Job Inquiries", "hiring@deadspacelabs.com"],
  ["Telephone", "+44 09 9842 2235"],
  ["Social Media", "@Deadspace"],
];

const CONTACT_ICONS = [
  "/contact-icon-1.png",
  "/contact-icon-2.png",
  "/contact-icon-3.png",
  "/contact-icon-4.png",
  "/contact-icon-5.png",
  "/contact-icon-6.png",
  "/contact-icon-7.png",
];

const LOOP_COPIES = 3;

export default function Contact() {
  const rootRef = useRef(null);
  const visualRef = useRef(null);
  const currentIconIndexRef = useRef(0);
  const lastCenteredRowRef = useRef(null);
  const sectionActiveRef = useRef(false);
  const frameRef = useRef(0);
  const [activeIcon, setActiveIcon] = useState(CONTACT_ICONS[0]);

  const infoBlocks = useMemo(
    () => Array.from({ length: LOOP_COPIES }, (_, index) => index),
    [],
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    const visual = visualRef.current;
    if (!root || !visual) return undefined;

    let rows = [];

    const updateCenteredIcon = () => {
      if (!sectionActiveRef.current) return;

      const viewportCenter = window.innerHeight / 2;
      let closestRow = null;
      let minDistance = Infinity;

      rows.forEach((row) => {
        const rect = row.getBoundingClientRect();
        const rowCenter = rect.top + rect.height / 2;
        const distance = Math.abs(rowCenter - viewportCenter);

        if (distance < minDistance && distance < 25) {
          minDistance = distance;
          closestRow = row;
        }
      });

      if (!closestRow) return;

      if (!lastCenteredRowRef.current) {
        lastCenteredRowRef.current = closestRow;
        return;
      }

      if (closestRow !== lastCenteredRowRef.current) {
        lastCenteredRowRef.current = closestRow;
        currentIconIndexRef.current =
          (currentIconIndexRef.current + 1) % CONTACT_ICONS.length;
        setActiveIcon(CONTACT_ICONS[currentIconIndexRef.current]);
      }
    };

    const queueCenteredIconUpdate = () => {
      if (frameRef.current) return;

      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = 0;
        updateCenteredIcon();
      });
    };

    const ctx = gsap.context(() => {
      rows = gsap.utils.toArray(".contact-info-row");
      const maxGap = window.innerWidth < 1000 ? 5 : 10;

      rows.forEach((row) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: row,
              start: "center center+=100",
              end: "center center-=100",
              scrub: true,
            },
          })
          .to(row, { gap: `${maxGap}rem`, ease: "none", duration: 0.5 })
          .to(row, { gap: "1rem", ease: "none", duration: 0.5 });
      });

      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onEnter: () => {
          sectionActiveRef.current = true;
          visual.classList.add("is-active");
          queueCenteredIconUpdate();
        },
        onEnterBack: () => {
          sectionActiveRef.current = true;
          visual.classList.add("is-active");
          queueCenteredIconUpdate();
        },
        onLeave: () => {
          sectionActiveRef.current = false;
          visual.classList.remove("is-active");
        },
        onLeaveBack: () => {
          sectionActiveRef.current = false;
          visual.classList.remove("is-active");
        },
        onUpdate: queueCenteredIconUpdate,
      });
    }, root);

    window.addEventListener("resize", queueCenteredIconUpdate);
    window.dispatchEvent(new Event("main-site:content-resize"));

    return () => {
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
      window.removeEventListener("resize", queueCenteredIconUpdate);
      ctx.revert();
      window.dispatchEvent(new Event("main-site:content-resize"));
    };
  }, []);

  return (
    <section className="contact-root" ref={rootRef}>
      <div className="contact-visual" ref={visualRef}>
        <div className="contact-icon">
          <img src={activeIcon} alt="" />
        </div>
      </div>

      <div className="contact-scroll-content">
        {infoBlocks.map((block) => (
          <section className="contact-info" key={`contact-block-${block}`}>
            {CONTACT_ROWS.map(([label, value]) => (
              <div className="contact-info-row" key={`${block}-${label}`}>
                <p>{label}</p>
                <p>{value}</p>
              </div>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}
