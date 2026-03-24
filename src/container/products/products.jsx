import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./products.css";
import ProjectCarousel from "../../components/project-carousel/project-carousel";
import BestsellersHover from "../../components/bestsellers-hover/bestsellers-hover";
import Stores from "../../components/stores/stores";
import Team from "../../components/team/team";
import Contact from "../../components/contact/contact";
import Footer from "../../components/footer/footer";

const PRODUCTS = [
  {
    id: 1,
    name: "Dionysus Noir",
    category: "WINES",
    price: "$123.45",
    description: "Dark fruit. Deep, divine indulgence.",
    fullDescription:
      "A bold red with layered notes of blackberry and spice, crafted for slow, powerful evenings.",
    meta: "Pinot Noir grapes, oak aging, dark cherry, plum, subtle spice.",
    reviews: "86 Reviews",
    sku: "SKU: 649276",
    color: "Onyx Black",
    images: ["/wine1a.png"],
  },
  {
    id: 2,
    name: "Athena Blanc",
    category: "WINES",
    price: "$89.99",
    description: "Crisp, refined, effortlessly elegant.",
    fullDescription:
      "Bright and refreshing with citrus and floral tones, balanced with graceful acidity.",
    meta: "Sauvignon Blanc grapes, green apple, lime zest, white flowers.",
    reviews: "61 Reviews",
    sku: "SKU: 318942",
    color: "Slate Blue",
    images: ["/wine2a.png"],
  },
  {
    id: 3,
    name: "Apollo Rose",
    category: "WINES",
    price: "$149.00",
    description: "Light, radiant, summer in glass.",
    fullDescription:
      "A delicate rose with hints of strawberry and peach, perfect for golden hour moments.",
    meta: "Grenache blend, strawberry, peach, soft minerality.",
    reviews: "104 Reviews",
    sku: "SKU: 774120",
    color: "Muted Gold",
    images: ["/wine3a.png"],
  },
  {
    id: 4,
    name: "Zeus Reserve",
    category: "WINES",
    price: "$59.50",
    description: "Powerful body. Smooth commanding finish.",
    fullDescription:
      "A full-bodied red with intense structure and a rich, lingering finish.",
    meta: "Cabernet Sauvignon, blackcurrant, cedar, tobacco, oak barrel aged.",
    reviews: "49 Reviews",
    sku: "SKU: 502168",
    color: "Burnt Umber",
    images: ["/wine4a.png"],
  },
  {
    id: 5,
    name: "Hermes Spritz",
    category: "COCKTAILS",
    price: "$98.00",
    description: "Light, vibrant, endlessly refreshing.",
    fullDescription:
      "A sparkling citrus-forward drink that feels quick, lively, and effortlessly enjoyable.",
    meta: "Aperol-style bitter, prosecco, soda water, orange slice.",
    reviews: "39 Reviews",
    sku: "SKU: 772914",
    color: "Ash Grey",
    images: ["/wine5a.png"],
  },
  {
    id: 6,
    name: "Ares Old Fashioned",
    category: "COCKTAILS",
    price: "$72.00",
    description: "Bold spirit. No compromise.",
    fullDescription:
      "Strong and unapologetic, this classic carries warmth, depth, and a commanding presence.",
    meta: "Bourbon, sugar cube, Angostura bitters, orange peel.",
    reviews: "28 Reviews",
    sku: "SKU: 881630",
    color: "Bone White",
    images: ["/wine6a.png"],
  },
  {
    id: 7,
    name: "Poseidon Margarita",
    category: "COCKTAILS",
    price: "$132.00",
    description: "Salt, citrus, oceanic intensity.",
    fullDescription:
      "A sharp and refreshing blend with a salty edge, echoing the depth of the sea.",
    meta: "Tequila, lime juice, triple sec, salt rim.",
    reviews: "57 Reviews",
    sku: "SKU: 411928",
    color: "Crimson",
    images: ["/wine7a.png"],
  },
  {
    id: 8,
    name: "Hera Martini",
    category: "COCKTAILS",
    price: "$84.25",
    description: "Clean, cold, perfectly composed.",
    fullDescription:
      "Elegant and minimal, delivering a crisp and smooth finish with every sip.",
    meta: "Gin or vodka, dry vermouth, olive or lemon twist.",
    reviews: "43 Reviews",
    sku: "SKU: 630285",
    color: "Frost Silver",
    images: ["/wine8a.png"],
  },
  {
    id: 9,
    name: "Achilles Frost",
    category: "VODKA",
    price: "$91.00",
    description: "Pure strength. Ice-cold precision.",
    fullDescription:
      "Exceptionally smooth and clean, crafted for those who value strength without noise.",
    meta: "Triple-distilled grain vodka, charcoal filtered, ultra-pure water.",
    reviews: "35 Reviews",
    sku: "SKU: 704119",
    color: "Slate Charcoal",
    images: ["/wine9a.png"],
  },
  {
    id: 10,
    name: "Hades Reposado",
    category: "TEQUILAS",
    price: "$110.75",
    description: "Warm, deep, subtly intense.",
    fullDescription:
      "Aged to perfection with a balance of sweetness and smoky undertones.",
    meta: "Blue agave, oak barrel aged, vanilla, caramel, spice.",
    reviews: "72 Reviews",
    sku: "SKU: 298517",
    color: "Amber Gold",
    images: ["/wine10a.png"],
  },
  {
    id: 11,
    name: "Artemis Blanco",
    category: "TEQUILAS",
    price: "$76.40",
    description: "Pure agave. Wild and untamed.",
    fullDescription:
      "Fresh and vibrant with a sharp, natural agave flavor and herbal notes.",
    meta: "100% blue agave, citrus, pepper, herbal finish.",
    reviews: "46 Reviews",
    sku: "SKU: 915308",
    color: "Electric Lime",
    images: ["/wine11a.png"],
  },
  {
    id: 12,
    name: "Helios Anejo",
    category: "TEQUILAS",
    price: "$138.20",
    description: "Rich, aged, golden perfection.",
    fullDescription:
      "Deep and luxurious with notes of caramel and toasted oak, aged for complexity.",
    meta: "Aged blue agave tequila, oak barrels, caramel, chocolate, spice.",
    reviews: "93 Reviews",
    sku: "SKU: 557640",
    color: "Deep Umber",
    images: ["/wine12a.png"],
  },
];

export default function Products({ onAddToCart = () => {} }) {
  const [activeProduct, setActiveProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showAllProducts, setShowAllProducts] = useState(false);

  useEffect(() => {
    window.dispatchEvent(new Event("main-site:content-resize"));
  }, [showAllProducts]);

  useEffect(() => {
    if (!activeProduct) return undefined;

    const hadPdpOpenClass = document.body.classList.contains("pdp-open");
    const onEscape = (event) => {
      if (event.key === "Escape") {
        setActiveProduct(null);
      }
    };

    document.body.classList.add("pdp-open");
    window.dispatchEvent(
      new CustomEvent("main-site:scroll-lock", { detail: { locked: true } }),
    );
    document.addEventListener("keydown", onEscape);

    return () => {
      if (!hadPdpOpenClass) {
        document.body.classList.remove("pdp-open");
      }
      window.dispatchEvent(
        new CustomEvent("main-site:scroll-lock", { detail: { locked: false } }),
      );
      window.dispatchEvent(new Event("main-site:content-resize"));
      document.removeEventListener("keydown", onEscape);
    };
  }, [activeProduct]);

  const openModal = (product) => {
    setActiveProduct(product);
    setActiveImageIndex(0);
    setQuantity(1);
  };

  const closeModal = () => {
    setActiveProduct(null);
  };

  const onCardKeyDown = (event, product) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openModal(product);
    }
  };

  const onAddButtonClick = (event, product) => {
    event.preventDefault();
    event.stopPropagation();
    onAddToCart(product, 1);
  };

  const onModalAddToCart = () => {
    if (!activeProduct) return;
    onAddToCart(activeProduct, quantity);
    closeModal();
  };

  const visibleProducts = showAllProducts ? PRODUCTS : PRODUCTS.slice(0, 8);

  const modal =
    activeProduct && typeof document !== "undefined"
      ? createPortal(
          <div className="products-page pdp-portal-scope">
            <div
              className="pdp-modal active"
              role="dialog"
              aria-modal="true"
              aria-label={`${activeProduct.name} details`}
            >
              <div className="pdp-overlay" onClick={closeModal} />

              <div
                className="pdp-shell"
                data-lenis-prevent
                data-lenis-prevent-wheel
              >
                <button
                  type="button"
                  className="pdp-close"
                  aria-label="Close"
                  onClick={closeModal}
                >
                  x
                </button>

                <div
                  className="pdp-thumbs"
                  data-lenis-prevent
                  data-lenis-prevent-wheel
                >
                  {activeProduct.images.map((src, index) => (
                    <button
                      key={`${activeProduct.id}-${index}`}
                      type="button"
                      className={`pdp-thumb${index === activeImageIndex ? " active" : ""}`}
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`Show image ${index + 1}`}
                    >
                      <img
                        src={src}
                        alt={`${activeProduct.name} thumbnail ${index + 1}`}
                      />
                    </button>
                  ))}
                </div>

                <div className="pdp-main">
                  <img
                    src={activeProduct.images[activeImageIndex]}
                    alt={activeProduct.name}
                  />
                </div>

                <div
                  className="pdp-info"
                  data-lenis-prevent
                  data-lenis-prevent-wheel
                >
                  <p className="pdp-category">{activeProduct.category}</p>
                  <h2 className="pdp-title">{activeProduct.name}</h2>

                  <div className="pdp-rating-row">
                    <span className="pdp-stars">* * * * *</span>
                    <span className="pdp-reviews">{activeProduct.reviews}</span>
                    <span className="pdp-sku">{activeProduct.sku}</span>
                  </div>

                  <p className="pdp-price">{activeProduct.price}</p>

                  <div className="pdp-detail-block">
                    <p className="pdp-label">DESCRIPTION</p>
                    <p className="pdp-desc">{activeProduct.fullDescription}</p>
                  </div>

                  <div className="pdp-detail-block">
                    <p className="pdp-label">DETAILS</p>
                    <p className="pdp-meta">{activeProduct.meta}</p>
                  </div>

                  <div className="pdp-detail-block">
                    <p className="pdp-label">QUANTITY</p>
                    <div className="pdp-qty">
                      <button
                        type="button"
                        className="pdp-qty-btn"
                        onClick={() =>
                          setQuantity((prev) => Math.max(1, prev - 1))
                        }
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="pdp-qty-value">{quantity}</span>
                      <button
                        type="button"
                        className="pdp-qty-btn"
                        onClick={() => setQuantity((prev) => prev + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="pdp-actions">
                    <button
                      type="button"
                      className="pdp-add-btn"
                      onClick={onModalAddToCart}
                    >
                      ADD TO CART
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <section
      className={`products-page collection-section${showAllProducts ? " show-all-products" : ""}`}
      id="collection"
    >
      <div className="collection-wrap">
        <div className="collection-head">
          <h2>Collection</h2>
          <p>Pick your favorites from our latest drop.</p>
        </div>

        <div className="collection-grid">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="product-card"
              onClick={() => openModal(product)}
              onKeyDown={(event) => onCardKeyDown(event, product)}
              role="button"
              tabIndex={0}
            >
              <div className="product-image-wrap">
                <img src={product.images[0]} alt={product.name} />
              </div>

              <div className="product-body">
                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <div className="product-footer">
                  <div className="product-price">{product.price}</div>
                  <button
                    type="button"
                    className="product-icon-btn"
                    aria-label={`Add ${product.name} to cart`}
                    onClick={(event) => onAddButtonClick(event, product)}
                  >
                    +
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {PRODUCTS.length > 8 && !showAllProducts && (
          <div className="collection-more">
            <button
              type="button"
              className="collection-more-btn"
              onClick={() => setShowAllProducts(true)}
            >
              More
            </button>
          </div>
        )}
      </div>

      <div className="section-anchor" id="project-carousel">
        <ProjectCarousel />
      </div>
      <div className="section-anchor" id="bestsellers-hover">
        <BestsellersHover />
      </div>
      <div className="section-anchor" id="stores">
        <Stores />
      </div>
      <div className="section-anchor" id="team">
        <Team />
      </div>
      <div className="section-anchor" id="contact">
        <Contact />
      </div>
      <Footer />

      <svg
        className="collection-liquid-filter"
        aria-hidden="true"
        focusable="false"
      >
        <filter id="displacementFilter">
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

      {modal}
    </section>
  );
}
