import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import Lenis from "lenis";
import Billboard from "../Billboard/billboard";
import "./hero.css";

gsap.registerPlugin(ScrollTrigger, Flip);

const defaultLeftLinks = [{ label: "Products", href: "#collection" }];

const defaultRightLinks = [{ label: "Cart", href: "#" }];

function Hero({
  navbarImageSrc = "/navbar-img.jpg",
  navbarVideoSrc = "/navbar-video1.mp4",
  heroBackgroundSrc = "/herocan.png",
  logoSrc = "/logozz.png",
  leftLinks = defaultLeftLinks,
  rightLinks = defaultRightLinks,
  heroText = "For those who rise higher than the ordinary",
  heroSideText = "The taste of Olympus.",
  cartCount = 0,
  cartPulseToken = 0,
  onCartClick = () => {},
  className = "",
}) {
  const rootRef = useRef(null);
  const lenisRef = useRef(null);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    const root = rootRef.current;
    if (!root) return;

    let resizeTimer;
    let navbarTrigger = null;
    const lenis = new Lenis({ anchors: true });
    lenisRef.current = lenis;
    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    const refreshScrollContext = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    const onScrollLockToggle = (event) => {
      if (event?.detail?.locked) {
        lenis.stop();
      } else {
        lenis.start();
        window.requestAnimationFrame(refreshScrollContext);
      }
    };
    const onContentResize = () => {
      window.requestAnimationFrame(refreshScrollContext);
    };

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("main-site:scroll-lock", onScrollLockToggle);
    window.addEventListener("main-site:content-resize", onContentResize);

    const ctx = gsap.context(() => {
      const navbarBg = root.querySelector(".navbar-background");
      const navbarBackgroundImage = root.querySelector(
        ".navbar-background-image",
      );
      const navbarItems = root.querySelector(".navbar-items");
      const navbarLinks = root.querySelectorAll(".navbar-links");
      const navbarLogo = root.querySelector(".navbar-logo");
      const navbarBackdrop = root.querySelector(".navbar-backdrop");

      if (
        !navbarBg ||
        !navbarItems ||
        !navbarLinks.length ||
        !navbarLogo ||
        !navbarBackdrop
      ) {
        return;
      }

      const reset = () => {
        if (navbarTrigger) {
          navbarTrigger.kill();
          navbarTrigger = null;
        }

        const resetTargets = [
          navbarBg,
          navbarItems,
          navbarLogo,
          ...navbarLinks,
        ];
        if (navbarBackgroundImage) {
          resetTargets.push(navbarBackgroundImage);
        }

        gsap.set(resetTargets, {
          clearProps: "all",
        });
        navbarLogo.classList.remove("navbar-logo-pinned");
      };

      const initNavbarAnimations = () => {
        const isDesktop = window.innerWidth >= 720;
        if (!isDesktop) {
          navbarLogo.classList.add("navbar-logo-pinned");
          gsap.set(navbarLogo, { width: 250 });
          gsap.set([navbarBg, navbarItems], { width: "100%", height: "100vh" });
          if (navbarBackgroundImage) {
            gsap.set(navbarBackgroundImage, { scale: 1.08, opacity: 1 });
          }
          return;
        }

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const initialWidth = navbarBg.offsetWidth;
        const initialHeight = navbarBg.offsetHeight;
        const initialLinksWidths = Array.from(navbarLinks).map(
          (link) => link.offsetWidth,
        );

        const state = Flip.getState(navbarLogo);
        navbarLogo.classList.add("navbar-logo-pinned");
        gsap.set(navbarLogo, { width: 250 });
        const flip = Flip.from(state, {
          duration: 1,
          ease: "none",
          paused: true,
        });

        // Keep link widths fixed during backdrop expansion to avoid per-frame
        // layout reads that can desync the animation under heavy load.
        gsap.set(navbarLinks, {
          width: (index) => initialLinksWidths[index],
        });

        const applyProgress = (progress) => {
          gsap.set([navbarBg, navbarItems], {
            width: gsap.utils.interpolate(
              initialWidth,
              viewportWidth,
              progress,
            ),
            height: gsap.utils.interpolate(
              initialHeight,
              viewportHeight,
              progress,
            ),
          });

          if (navbarBackgroundImage) {
            gsap.set(navbarBackgroundImage, {
              scale: gsap.utils.interpolate(1.02, 1.2, progress),
              opacity: gsap.utils.interpolate(0.7, 1, progress),
            });
          }

          flip.progress(progress);
        };

        navbarTrigger = ScrollTrigger.create({
          trigger: navbarBackdrop,
          start: "top top",
          end: `+=${viewportHeight}px`,
          scrub: 1,
          onUpdate: (self) => {
            applyProgress(self.progress);
          },
          onRefresh: (self) => {
            applyProgress(self.progress);
          },
        });

        applyProgress(0);
      };

      const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          reset();
          initNavbarAnimations();
          ScrollTrigger.refresh();
        }, 250);
      };

      initNavbarAnimations();
      window.addEventListener("resize", onResize);

      return () => {
        clearTimeout(resizeTimer);
        window.removeEventListener("resize", onResize);
        reset();
      };
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(onTick);
      window.removeEventListener("main-site:scroll-lock", onScrollLockToggle);
      window.removeEventListener("main-site:content-resize", onContentResize);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  const onNavbarLinkClick = (event, href) => {
    if (typeof href !== "string" || !href.startsWith("#") || href.length < 2) {
      return;
    }

    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();

    if (lenisRef.current) {
      lenisRef.current.scrollTo(href, { duration: 1.15 });
      return;
    }

    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onRightLinkClick = (event, link) => {
    const isCart = link?.label?.toLowerCase?.() === "cart";
    if (isCart) {
      event.preventDefault();
      onCartClick();
      return;
    }

    onNavbarLinkClick(event, link?.href);
  };

  return (
    <div ref={rootRef} className={`hero-page ${className}`.trim()}>
      <div className="navbar-backdrop">
        <div className="navbar-img">
          {navbarVideoSrc ? (
            <video
              src={navbarVideoSrc}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={navbarImageSrc}
            />
          ) : (
            <img src={navbarImageSrc} alt="" />
          )}
        </div>
        <div className="navbar-background">
          {heroBackgroundSrc ? (
            <img
              className="navbar-background-image"
              src={heroBackgroundSrc}
              alt=""
              loading="eager"
              decoding="async"
            />
          ) : null}
        </div>
      </div>

      <div className="navbar-items">
        <div className="navbar-links">
          {leftLinks.map((link) => (
            <a
              key={`left-${link.label}`}
              href={link.href || "#"}
              onClick={(event) => onNavbarLinkClick(event, link.href)}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="navbar-links">
          {rightLinks.map((link) => {
            const isCart = link.label.toLowerCase() === "cart";

            if (isCart) {
              return (
                <button
                  key={`right-${link.label}`}
                  type="button"
                  className="navbar-link-button navbar-cart-link"
                  onClick={onCartClick}
                >
                  {link.label}
                  {cartCount > 0 ? (
                    <span
                      key={cartPulseToken}
                      className="navbar-cart-badge"
                      aria-live="polite"
                    >
                      {cartCount}
                    </span>
                  ) : null}
                </button>
              );
            }

            return (
              <a
                key={`right-${link.label}`}
                href={link.href || "#"}
                onClick={(event) => onRightLinkClick(event, link)}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        <div className="navbar-logo">
          <a href="#">
            <img src={logoSrc} alt="Logo" />
          </a>
        </div>
      </div>

      <section className="hero-section hero">
        <p className="hero-side-text">{heroSideText}</p>
        <h1 className="hero-title">{heroText}</h1>
      </section>

      <section className="hero-section about">
        <Billboard />
      </section>
    </div>
  );
}

export default Hero;
