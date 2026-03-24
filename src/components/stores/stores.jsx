import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./stores.css";

gsap.registerPlugin(ScrollTrigger);

const CHAPTER_AUDIO_SOURCES = [
  "/stores-chapter-1.mp3",
  "/stores-chapter-2.mp3",
  "/stores-chapter-3.mp3",
  "/stores-chapter-4.mp3",
  "/stores-chapter-5.mp3",
  "/stores-chapter-6.mp3",
];

const AUDIO_MUTE_STORAGE_KEY = "main-site-muted";

export default function Stores() {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const chapterPool = CHAPTER_AUDIO_SOURCES.map((source) => {
      const chapter = new Audio(source);
      chapter.preload = "none";
      chapter.playsInline = true;
      return chapter;
    });
    const primedChapterIndices = new Set();

    let activeChapterIndex = -1;
    let needsUserUnlock = false;

    const setChapterMute = (muted) => {
      chapterPool.forEach((chapter) => {
        chapter.muted = muted;
      });
    };

    const initialMuted =
      typeof window !== "undefined" &&
      window.localStorage.getItem(AUDIO_MUTE_STORAGE_KEY) === "1";
    setChapterMute(initialMuted);

    const primeChapter = (index) => {
      if (index < 0 || index >= chapterPool.length) return;
      if (primedChapterIndices.has(index)) return;

      const chapter = chapterPool[index];
      chapter.preload = "auto";
      chapter.load();
      primedChapterIndices.add(index);
    };

    const primeChapterWindow = (index) => {
      primeChapter(index);
      primeChapter(index + 1);
    };

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", onUserUnlock);
      window.removeEventListener("touchstart", onUserUnlock);
      window.removeEventListener("keydown", onUserUnlock);
    };

    const queueUnlockListeners = () => {
      if (needsUserUnlock) return;
      needsUserUnlock = true;
      window.addEventListener("pointerdown", onUserUnlock, {
        once: true,
        passive: true,
      });
      window.addEventListener("touchstart", onUserUnlock, {
        once: true,
        passive: true,
      });
      window.addEventListener("keydown", onUserUnlock, { once: true });
    };

    const attemptPlay = (chapter) => {
      chapter.play().catch((error) => {
        if (error?.name === "NotAllowedError") {
          queueUnlockListeners();
          return;
        }

        window.requestAnimationFrame(() => {
          chapter.play().catch(() => {});
        });
      });
    };

    function onUserUnlock() {
      needsUserUnlock = false;
      removeUnlockListeners();
      if (activeChapterIndex >= 0) {
        attemptPlay(chapterPool[activeChapterIndex]);
      }
    }

    const playChapter = (index) => {
      if (index < 0 || index >= chapterPool.length) return;
      primeChapterWindow(index);

      if (activeChapterIndex === index) {
        const currentChapter = chapterPool[index];
        if (currentChapter.paused) {
          attemptPlay(currentChapter);
        }
        return;
      }

      if (activeChapterIndex >= 0) {
        const previousChapter = chapterPool[activeChapterIndex];
        previousChapter.pause();
        previousChapter.currentTime = 0;
      }

      const nextChapter = chapterPool[index];
      nextChapter.currentTime = 0;
      activeChapterIndex = index;
      attemptPlay(nextChapter);
    };

    const stopChapterIfActive = (index) => {
      if (activeChapterIndex !== index) return;
      const activeChapter = chapterPool[index];
      activeChapter.pause();
      activeChapter.currentTime = 0;
      activeChapterIndex = -1;
    };

    const stopAllChapters = () => {
      chapterPool.forEach((chapter) => {
        chapter.pause();
        chapter.currentTime = 0;
      });
      activeChapterIndex = -1;
    };

    const onContentResize = () => {
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    const onMuteToggle = (event) => {
      setChapterMute(Boolean(event?.detail?.muted));
    };

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray(".stores-section");

      sections.forEach((section, index) => {
        const container = section.querySelector(".stores-container");
        if (!container) return;

        gsap.to(container, {
          rotation: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top 20%",
            scrub: true,
          },
        });

        ScrollTrigger.create({
          trigger: section,
          start: "top 72%",
          end: "bottom 40%",
          onEnter: () => playChapter(index),
          onEnterBack: () => playChapter(index),
          onLeave: () => {
            primeChapter(index + 1);
            stopChapterIfActive(index);
          },
          onLeaveBack: () => {
            primeChapter(index - 1);
            stopChapterIfActive(index);
          },
        });

        if (index === sections.length - 1) return;

        ScrollTrigger.create({
          trigger: section,
          start: "bottom bottom",
          end: "bottom top",
          pin: true,
          pinSpacing: false,
        });
      });

      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onLeave: stopAllChapters,
        onLeaveBack: stopAllChapters,
      });
    }, root);

    primeChapterWindow(0);
    window.addEventListener("main-site:content-resize", onContentResize);
    window.addEventListener("main-site:audio-mute", onMuteToggle);
    window.dispatchEvent(new Event("main-site:content-resize"));

    return () => {
      removeUnlockListeners();
      stopAllChapters();
      chapterPool.forEach((chapter) => {
        chapter.removeAttribute("src");
        chapter.load();
      });
      window.removeEventListener("main-site:content-resize", onContentResize);
      window.removeEventListener("main-site:audio-mute", onMuteToggle);
      ctx.revert();
      window.dispatchEvent(new Event("main-site:content-resize"));
    };
  }, []);

  return (
    <div className="stores-root" ref={rootRef}>
      <section className="stores-section stores-one">
        <div className="stores-container">
          <div className="stores-col">
            <h1>THE ASCENT</h1>
          </div>
          <div className="stores-col">
            <p>
              Before the fall, there was a moment of perfect ascent. Icarus rose
              beyond mortal reach, chasing not the sun, but something greater —
              the taste of the divine. In that fleeting height, something
              awakened.
            </p>
          </div>
        </div>
      </section>

      <section className="stores-section stores-two">
        <div className="stores-container">
          <div className="stores-col">
            <h1>THE SPILL</h1>
          </div>
          <div className="stores-col">
            <p>
              As the wax gave way and the sky reclaimed him, the heavens did not
              remain untouched. A drop — rare, radiant, and unknown — fell not
              as tragedy, but as transformation.
            </p>
          </div>
        </div>
      </section>

      <section className="stores-section stores-three">
        <div className="stores-container">
          <div className="stores-col">
            <h1>THE DISCOVERY</h1>
          </div>
          <div className="stores-col">
            <p>
              Where sky met sea, the gods took notice. Poseidon guarded it,
              Athena studied it, and Dionysus saw what others could not — not
              loss, but creation waiting to be refined.
            </p>
          </div>
        </div>
      </section>

      <section className="stores-section stores-four">
        <div className="stores-container">
          <h1>THE FIRST POUR</h1>
          <p>
            Dionysus shaped the fallen essence into something new. Not wine, not
            spirit — but a balance of power and elegance. A liquid that carried
            both the rise and the fall within it.
          </p>
        </div>
      </section>

      <section className="stores-section stores-five">
        <div className="stores-container">
          <div className="stores-col">
            <h1>THE OATH</h1>
          </div>
          <div className="stores-col">
            <p>
              Athena gave it purpose. Achilles gave it strength. Together, they
              sealed its legacy — not for the many, but for those who seek more
              than ordinary indulgence.
            </p>
          </div>
        </div>
      </section>

      <section className="stores-section stores-six">
        <div className="stores-container">
          <div className="stores-col">
            <h1>THE LEGACY</h1>
          </div>
          <div className="stores-col">
            <p>
              What began as a fall became a ritual. Passed through time, refined
              through craft, it lives now under one name — a creation born of
              ambition, carried by myth, and poured for those who rise.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
