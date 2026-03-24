import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import "./team.css";

const WIDGETS = [
  { image: "/team-widget-1.png", name: "Griezmann" },
  { image: "/team-widget-2.png", name: "RDJ" },
  { image: "/team-widget-3.png", name: "Aitana" },
  { image: "/team-widget-4.png", name: "Jake" },
  { image: "/team-widget-5.png", name: "Jennifer" },
  { image: "/team-widget-6.png", name: "Neymar" },
  { image: "/team-widget-7.png", name: "Rebecca" },
  { image: "/team-widget-8.png", name: "Pedri" },
  { image: "/team-widget-9.png", name: "Alexia" },
  { image: "/team-widget-10.png", name: "Messi" },
];

const lerp = (a, b, t) => a + (b - a) * t;

const createSVG = (type, attrs = {}) => {
  const svgElement = document.createElementNS(
    "http://www.w3.org/2000/svg",
    type,
  );
  Object.entries(attrs).forEach(([key, value]) => {
    svgElement.setAttribute(key, value);
  });
  return svgElement;
};

export default function Team() {
  const containerRef = useRef(null);
  const previewRef = useRef(null);
  const titleRef = useRef(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const previewContainer = previewRef.current;
    const title = titleRef.current;

    if (!container || !previewContainer || !title) return undefined;

    let svg = null;
    let indicatorLine = null;
    let centerX = 0;
    let centerY = 0;
    let outerRadius = 0;

    let currentIndicatorRotation = 0;
    let targetIndicatorRotation = 0;
    let currentSpinnerRotation = 0;
    let targetSpinnerRotation = 0;
    let lastTime = performance.now();
    let lastSegmentIndex = -1;
    let animationFrameId = 0;

    const createWidgetSpinner = () => {
      if (svg) {
        svg.remove();
      }

      const viewportSize = Math.min(
        container.clientWidth,
        container.clientHeight,
      );
      outerRadius = viewportSize * 0.4;
      const innerRadius = viewportSize * 0.25;
      const isMobile = container.clientWidth <= 900;
      const rightInset = isMobile ? 14 : 28;
      centerX = Math.max(
        outerRadius + rightInset,
        container.clientWidth - outerRadius - rightInset,
      );
      centerY = container.clientHeight / 2;
      title.style.left = `${centerX}px`;
      title.style.top = `${centerY}px`;

      svg = createSVG("svg", { id: "team-widget-svg" });
      const defs = createSVG("defs");
      svg.appendChild(defs);

      const anglePerSegment = (2 * Math.PI) / WIDGETS.length;

      for (let index = 0; index < WIDGETS.length; index += 1) {
        const startAngle = index * anglePerSegment - Math.PI / 2;
        const endAngle = (index + 1) * anglePerSegment - Math.PI / 2;
        const midAngle = (startAngle + endAngle) / 2;

        const clipPath = createSVG("clipPath", {
          id: `team-widget-clip-${index}`,
        });
        const path = `M ${centerX + outerRadius * Math.cos(startAngle)} ${
          centerY + outerRadius * Math.sin(startAngle)
        } A ${outerRadius} ${outerRadius} 0 0 1 ${
          centerX + outerRadius * Math.cos(endAngle)
        } ${centerY + outerRadius * Math.sin(endAngle)} L ${
          centerX + innerRadius * Math.cos(endAngle)
        } ${centerY + innerRadius * Math.sin(endAngle)} A ${innerRadius} ${innerRadius} 0 0 0 ${
          centerX + innerRadius * Math.cos(startAngle)
        } ${centerY + innerRadius * Math.sin(startAngle)} Z`;

        clipPath.appendChild(createSVG("path", { d: path }));
        defs.appendChild(clipPath);

        const group = createSVG("g", {
          "clip-path": `url(#team-widget-clip-${index})`,
          "data-segment": `${index}`,
        });

        const segmentRadius = (innerRadius + outerRadius) / 2;
        const segmentX = centerX + Math.cos(midAngle) * segmentRadius;
        const segmentY = centerY + Math.sin(midAngle) * segmentRadius;

        const arcLength = outerRadius * anglePerSegment;
        const imageWidth = arcLength * 1.25;
        const imageHeight = (outerRadius - innerRadius) * 1.25;
        const rotation = (midAngle * 180) / Math.PI + 90;

        const image = createSVG("image", {
          href: WIDGETS[index].image,
          width: `${imageWidth}`,
          height: `${imageHeight}`,
          x: `${segmentX - imageWidth / 2}`,
          y: `${segmentY - imageHeight / 2}`,
          preserveAspectRatio: "xMidYMid slice",
          transform: `rotate(${rotation} ${segmentX} ${segmentY})`,
        });

        group.appendChild(image);
        svg.appendChild(group);
      }

      const indicatorInnerRadius = outerRadius * 0.625;
      indicatorLine = createSVG("line", {
        id: "team-widget-indicator",
        x1: `${centerX}`,
        y1: `${centerY - indicatorInnerRadius * 0.85}`,
        x2: `${centerX}`,
        y2: `${centerY - outerRadius * 1.05}`,
      });
      svg.appendChild(indicatorLine);
      container.appendChild(svg);
    };

    const updateContent = () => {
      const relativeRotation =
        (((currentIndicatorRotation - currentSpinnerRotation) % 360) + 360) %
        360;
      const segmentIndex = Math.floor(relativeRotation / 36) % WIDGETS.length;

      if (segmentIndex === lastSegmentIndex) return;
      lastSegmentIndex = segmentIndex;

      title.textContent = WIDGETS[segmentIndex].name;

      const image = document.createElement("img");
      image.src = WIDGETS[segmentIndex].image;
      image.alt = WIDGETS[segmentIndex].name;

      gsap.set(image, { opacity: 0 });
      previewContainer.appendChild(image);
      gsap.to(image, { opacity: 1, duration: 0.1, ease: "power2.out" });

      const allImages = previewContainer.querySelectorAll("img");
      if (allImages.length > 3) {
        for (let index = 0; index < allImages.length - 3; index += 1) {
          previewContainer.removeChild(allImages[index]);
        }
      }
    };

    const animate = () => {
      const currentTime = performance.now();
      let deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;
      deltaTime = Math.min(deltaTime, 0.1);

      targetIndicatorRotation += 18 * deltaTime;
      targetSpinnerRotation -= 18 * 0.25 * deltaTime;

      currentIndicatorRotation = lerp(
        currentIndicatorRotation,
        targetIndicatorRotation,
        0.1,
      );
      currentSpinnerRotation = lerp(
        currentSpinnerRotation,
        targetSpinnerRotation,
        0.1,
      );

      if (indicatorLine) {
        indicatorLine.setAttribute(
          "transform",
          `rotate(${currentIndicatorRotation % 360} ${centerX} ${centerY})`,
        );
      }

      if (svg) {
        svg.querySelectorAll("[data-segment]").forEach((segment) => {
          segment.setAttribute(
            "transform",
            `rotate(${currentSpinnerRotation % 360} ${centerX} ${centerY})`,
          );
        });
      }

      updateContent();
      animationFrameId = window.requestAnimationFrame(animate);
    };

    const onWheel = (event) => {
      const delta = event.deltaY * 0.05;
      targetIndicatorRotation += delta;
      targetSpinnerRotation -= delta;
    };

    const onResize = () => {
      createWidgetSpinner();
      updateContent();
    };

    createWidgetSpinner();
    updateContent();
    animationFrameId = window.requestAnimationFrame(animate);

    container.addEventListener("wheel", onWheel);
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      if (svg) {
        svg.remove();
      }
      previewContainer.innerHTML = "";
    };
  }, []);

  return (
    <section className="team-root">
      <div className="team-widgets" ref={containerRef}>
        <div className="team-section-label">OUR TEAM</div>
        <div className="team-widget-preview-img" ref={previewRef} />
        <div className="team-widget-title" ref={titleRef} />
      </div>
    </section>
  );
}
