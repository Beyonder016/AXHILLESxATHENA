import { useEffect, useRef, useState } from "react";
import Preloader from "./components/Preloader/preloader";
import Hero from "./components/Hero/hero";
import LiquidCursor from "./components/LiquidCursor/liquid-cursor";
import Products from "./container/products/products";

const parsePrice = (value) =>
  Number.parseFloat(String(value ?? "").replace(/[^0-9.]/g, "")) || 0;

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

const SECTION_AUDIO_SOURCES = {
  hero: "/hero.mp3",
  middle: "/middle.mp3",
  team: "/team.mp3",
  contact: "/contact.mp3",
};

const AUDIO_MUTE_STORAGE_KEY = "main-site-muted";

const getInitialMuted = () => {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(AUDIO_MUTE_STORAGE_KEY) === "1";
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(getInitialMuted);
  const [cartItems, setCartItems] = useState([]);
  const [cartPulseToken, setCartPulseToken] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const isMutedRef = useRef(isMuted);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + parsePrice(item.price) * item.quantity,
    0,
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = loading || isCartOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [loading, isCartOpen]);

  useEffect(() => {
    if (!isCartOpen) return undefined;

    const onEscape = (event) => {
      if (event.key === "Escape") {
        setIsCartOpen(false);
      }
    };

    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("keydown", onEscape);
    };
  }, [isCartOpen]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (typeof window === "undefined") return;

    window.localStorage.setItem(AUDIO_MUTE_STORAGE_KEY, isMuted ? "1" : "0");
    window.dispatchEvent(
      new CustomEvent("main-site:audio-mute", { detail: { muted: isMuted } }),
    );
  }, [isMuted]);

  useEffect(() => {
    if (loading || typeof window === "undefined") return undefined;

    const audio = new Audio();
    audio.preload = "auto";
    audio.loop = true;
    audio.playsInline = true;
    audio.muted = isMutedRef.current;
    let activeTrackKey = "";
    let rafId = 0;
    let needsUserUnlock = false;

    const preloadAudioPool = Object.values(SECTION_AUDIO_SOURCES).map(
      (source) => {
        const preloader = new Audio(source);
        preloader.preload = "auto";
        preloader.load();
        return preloader;
      },
    );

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

    const getOffsetTop = (element) =>
      element.getBoundingClientRect().top + window.scrollY;

    const resolveActiveTrack = () => {
      const heroRoot = document.querySelector(".hero-page");
      const collectionRoot = document.getElementById("collection");
      const storesRoot = document.getElementById("stores");
      const teamRoot = document.getElementById("team");
      const contactRoot = document.getElementById("contact");

      if (
        !heroRoot ||
        !collectionRoot ||
        !storesRoot ||
        !teamRoot ||
        !contactRoot
      ) {
        return "";
      }

      const viewportCenterY = window.scrollY + window.innerHeight * 0.5;
      const collectionTop = getOffsetTop(collectionRoot);
      const storesTop = getOffsetTop(storesRoot);
      const teamTop = getOffsetTop(teamRoot);
      const contactTop = getOffsetTop(contactRoot);

      if (viewportCenterY < collectionTop) return "hero";
      if (viewportCenterY < storesTop) return "middle";
      if (viewportCenterY >= teamTop && viewportCenterY < contactTop) {
        return "team";
      }
      if (viewportCenterY >= contactTop) return "contact";

      return "";
    };

    const attemptPlay = () => {
      if (document.hidden || !activeTrackKey) return;

      audio.play().catch((error) => {
        if (error?.name === "NotAllowedError") {
          queueUnlockListeners();
          return;
        }

        // Retry on the next frame for transient buffering/decode failures.
        window.requestAnimationFrame(() => {
          if (!document.hidden && activeTrackKey) {
            audio.play().catch(() => {});
          }
        });
      });
    };

    const playTrack = (trackKey) => {
      if (!trackKey) {
        audio.pause();
        audio.currentTime = 0;
        activeTrackKey = "";
        return;
      }

      const source = SECTION_AUDIO_SOURCES[trackKey];
      if (!source) return;

      if (activeTrackKey === trackKey) {
        if (audio.paused) {
          attemptPlay();
        }
        return;
      }

      audio.pause();
      audio.currentTime = 0;
      audio.src = source;
      activeTrackKey = trackKey;
      audio.load();
      attemptPlay();
    };

    const syncAudioTrack = () => {
      playTrack(resolveActiveTrack());
    };

    const queueSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncAudioTrack();
      });
    };

    function onUserUnlock() {
      needsUserUnlock = false;
      removeUnlockListeners();
      queueSync();
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        audio.pause();
        return;
      }

      queueSync();
    };

    const onAudioCanPlay = () => {
      if (audio.paused && activeTrackKey) {
        attemptPlay();
      }
    };

    const onAudioStall = () => {
      if (activeTrackKey) {
        queueSync();
      }
    };

    const onMuteToggle = (event) => {
      audio.muted = Boolean(event?.detail?.muted);
    };

    window.addEventListener("scroll", queueSync, { passive: true });
    window.addEventListener("resize", queueSync);
    window.addEventListener("main-site:content-resize", queueSync);
    window.addEventListener("main-site:audio-mute", onMuteToggle);
    document.addEventListener("visibilitychange", onVisibilityChange);
    audio.addEventListener("canplay", onAudioCanPlay);
    audio.addEventListener("stalled", onAudioStall);
    audio.addEventListener("waiting", onAudioStall);

    queueSync();

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      removeUnlockListeners();
      audio.pause();
      audio.removeEventListener("canplay", onAudioCanPlay);
      audio.removeEventListener("stalled", onAudioStall);
      audio.removeEventListener("waiting", onAudioStall);
      audio.removeAttribute("src");
      audio.load();
      preloadAudioPool.forEach((preloader) => {
        preloader.pause();
        preloader.removeAttribute("src");
        preloader.load();
      });
      window.removeEventListener("scroll", queueSync);
      window.removeEventListener("resize", queueSync);
      window.removeEventListener("main-site:content-resize", queueSync);
      window.removeEventListener("main-site:audio-mute", onMuteToggle);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [loading]);

  const handleDone = () => {
    // Keep the initial viewport position consistent when the loader exits.
    window.scrollTo(0, 0);
    setLoading(false);
  };

  const handleAddToCart = (product, quantity = 1) => {
    if (!product?.id) return;

    const safeQuantity = Math.max(1, quantity);
    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === product.id);
      if (existingIndex >= 0) {
        return prev.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + safeQuantity }
            : item,
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || "",
          quantity: safeQuantity,
        },
      ];
    });

    setCartPulseToken((prev) => prev + 1);
  };

  const incrementCartItem = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
    setCartPulseToken((prev) => prev + 1);
  };

  const decrementCartItem = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item,
      ),
    );
  };

  const removeCartItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  const closeCart = () => {
    setIsCartOpen(false);
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  return (
    <>
      <LiquidCursor />
      <Hero
        cartCount={cartCount}
        cartPulseToken={cartPulseToken}
        onCartClick={toggleCart}
      />
      <Products onAddToCart={handleAddToCart} />
      <div
        className={`cart-drawer${isCartOpen ? " is-open" : ""}`}
        aria-hidden={!isCartOpen}
      >
        <button
          type="button"
          className="cart-drawer-overlay"
          aria-label="Close cart"
          onClick={closeCart}
        />
        <aside className="cart-drawer-panel" role="dialog" aria-modal="true">
          <div className="cart-drawer-head">
            <h2>MY CART</h2>
            <button
              type="button"
              className="cart-drawer-close"
              aria-label="Close cart"
              onClick={closeCart}
            >
              x
            </button>
          </div>
          <div className="cart-drawer-items">
            {cartItems.length ? (
              cartItems.map((item) => (
                <article className="cart-item-card" key={item.id}>
                  <div className="cart-item-media">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="cart-item-content">
                    <h3>{item.name}</h3>
                    <p className="cart-item-price">{item.price}</p>
                    <div className="cart-item-row">
                      <div className="cart-item-qty" aria-label={`${item.name} quantity`}>
                        <button
                          type="button"
                          onClick={() => decrementCartItem(item.id)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => incrementCartItem(item.id)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="cart-item-remove"
                        onClick={() => removeCartItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p className="cart-drawer-empty">
                Your cart is empty. Add products using the `+` button.
              </p>
            )}
          </div>
          <div className="cart-drawer-footer">
            <p className="cart-drawer-subtotal">
              <span>Subtotal</span>
              <strong>{formatCurrency(cartSubtotal)}</strong>
            </p>
            <button
              type="button"
              className="cart-drawer-buy"
              disabled={!cartItems.length}
            >
              Buy
            </button>
          </div>
        </aside>
      </div>
      <button
        type="button"
        className={`audio-mute-fab${isMuted ? " is-muted" : ""}`}
        onClick={toggleMute}
        aria-pressed={isMuted}
        aria-label={isMuted ? "Unmute audio" : "Mute audio"}
      >
        {isMuted ? "Muted" : "Sound"}
      </button>
      {loading && <Preloader onDone={handleDone} />}
    </>
  );
}
