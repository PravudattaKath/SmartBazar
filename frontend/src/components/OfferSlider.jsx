import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { productService } from "../services/productService";

const SLIDE_STYLES = [
  { background: "from-[#102c4b] via-[#145477] to-[#15847d]", accent: "bg-[#a7f3d0]", glow: "bg-teal-200/20" },
  { background: "from-[#3b164d] via-[#803b78] to-[#da795e]", accent: "bg-orange-200", glow: "bg-fuchsia-200/20" },
  { background: "from-[#172554] via-[#244e88] to-[#6588ba]", accent: "bg-sky-200", glow: "bg-blue-100/20" },
  { background: "from-[#40200d] via-[#9b5421] to-[#e4a63d]", accent: "bg-amber-100", glow: "bg-yellow-100/25" },
];

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function OfferSlider() {
  const [products, setProducts] = useState([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [brokenImages, setBrokenImages] = useState({});
  const timerRef = useRef(null);

  useEffect(() => {
    productService
      .list({ min_discount: 10, sort: "popularity", page_size: 60 })
      .then((data) => {
        const featured = (data.results || []).filter((product) => product.discount_percent > 0).slice(0, 4);
        setProducts(featured);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (paused || products.length < 2) return undefined;
    timerRef.current = setInterval(() => setIndex((current) => (current + 1) % products.length), 5200);
    return () => clearInterval(timerRef.current);
  }, [paused, products.length]);

  const go = (direction) => {
    if (!products.length) return;
    setIndex((current) => (current + direction + products.length) % products.length);
  };

  if (loading) {
    return <div className="skeleton h-[330px] md:h-[370px] rounded-2xl" aria-label="Loading offers" />;
  }

  if (!products.length) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-ink via-[#145477] to-teal p-8 text-white md:p-12">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-teal-100">SMART BAZAR SPECIALS</p>
        <h2 className="mt-3 max-w-xl font-display text-3xl font-extrabold md:text-5xl">Great finds. Better prices.</h2>
        <p className="mt-3 text-white/80">Browse the latest offers across the whole store.</p>
        <Link to="/deals" className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-ink shadow-lg transition hover:-translate-y-0.5">
          Explore offers
        </Link>
      </div>
    );
  }

  const product = products[index] || products[0];
  const style = SLIDE_STYLES[index % SLIDE_STYLES.length];
  const image = brokenImages[product.id] ? `${import.meta.env.BASE_URL}images/products/${product.group || "home"}.svg` : product.image;

  return (
    <div
      className={`relative isolate h-[390px] overflow-hidden rounded-2xl bg-gradient-to-br ${style.background} text-white shadow-xl shadow-ink/15 md:h-[370px]`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      aria-roledescription="carousel"
      aria-label="Featured product offers"
    >
      <div className={`pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full blur-3xl ${style.glow}`} />
      <div className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

      {products.map((item, slideIndex) => {
        const active = slideIndex === index;
        const slideStyle = SLIDE_STYLES[slideIndex % SLIDE_STYLES.length];
        const slideImage = brokenImages[item.id] ? `${import.meta.env.BASE_URL}images/products/${item.group || "home"}.svg` : item.image;
        return (
          <div
            key={item.id}
            className={`absolute inset-0 grid grid-cols-[1.1fr_.9fr] items-center transition-all duration-700 ${
              active ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-5 opacity-0"
            }`}
            aria-hidden={!active}
          >
            <div className="relative z-10 flex h-full flex-col justify-center px-5 py-8 sm:px-8 md:px-12">
              <div className="flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-sm sm:text-xs">
                <Sparkles size={14} className="text-white" />
                Featured deal
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 sm:text-sm">
                {item.category_name || item.group?.replaceAll("-", " ")}
              </p>
              <h2 className="mt-2 line-clamp-2 max-w-xl font-display text-2xl font-extrabold leading-tight sm:text-3xl md:text-4xl">
                {item.name}
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={`rounded-lg px-3 py-1.5 text-sm font-extrabold text-ink shadow-lg ${slideStyle.accent}`}>
                  {item.discount_percent}% OFF
                </span>
                <span className="text-sm text-white/65 line-through">{money(item.price)}</span>
                <span className="text-2xl font-extrabold tracking-tight sm:text-3xl">{money(item.final_price)}</span>
              </div>
              <Link
                to={`/product/${item.id}`}
                tabIndex={active ? 0 : -1}
                className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-ink shadow-xl transition hover:-translate-y-0.5 hover:bg-paper sm:px-6 sm:py-3"
              >
                Shop this deal <span aria-hidden="true">→</span>
              </Link>
            </div>

            <Link
              to={`/product/${item.id}`}
              tabIndex={active ? 0 : -1}
              aria-label={`View ${item.name}`}
              className="group relative flex h-full items-center justify-center overflow-hidden px-3 py-6 sm:px-7 md:px-10"
            >
              <div className={`absolute h-[72%] w-[78%] rounded-full blur-2xl ${slideStyle.glow}`} />
              <div className="absolute bottom-[11%] h-8 w-[65%] rounded-[50%] bg-black/35 blur-xl" />
              <div className="offer-product-stage relative flex h-[82%] w-full items-center justify-center">
                <div className="offer-orbit offer-orbit-one" />
                <div className="offer-orbit offer-orbit-two" />
                <div className="offer-product-platform absolute inset-x-[12%] bottom-[8%] h-7 rounded-[50%] border border-white/40 bg-gradient-to-b from-white/35 to-white/5 shadow-[0_18px_35px_rgba(0,0,0,0.28)] backdrop-blur-sm" />
                <img
                  src={slideImage || `${import.meta.env.BASE_URL}images/products/${item.group || "home"}.svg`}
                  alt={item.name}
                  className="offer-product-image relative z-10 max-h-full max-w-full rounded-xl object-contain drop-shadow-[0_28px_25px_rgba(0,0,0,0.46)] transition duration-700 group-hover:scale-105"
                  onError={() => setBrokenImages((current) => ({ ...current, [item.id]: true }))}
                />
              </div>
              <div className="absolute right-2 top-[18%] grid h-14 w-14 rotate-12 place-items-center rounded-full border border-white/50 bg-white text-center text-[10px] font-black leading-tight text-ink shadow-2xl sm:right-6 sm:h-[72px] sm:w-[72px] sm:text-xs">
                DEAL<br />LIVE
              </div>
            </Link>
          </div>
        );
      })}

      {products.length > 1 && (
        <>
          <button onClick={() => go(-1)} className="absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/25 bg-black/20 p-2 text-white shadow-lg backdrop-blur transition hover:bg-black/40 sm:left-4" aria-label="Previous offer">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => go(1)} className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/25 bg-black/20 p-2 text-white shadow-lg backdrop-blur transition hover:bg-black/40 sm:right-4" aria-label="Next offer">
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-full bg-black/20 px-3 py-2 backdrop-blur-sm">
            {products.map((item, dotIndex) => (
              <button
                key={item.id}
                onClick={() => setIndex(dotIndex)}
                className={`h-2 rounded-full transition-all ${dotIndex === index ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/75"}`}
                aria-label={`Show offer ${dotIndex + 1}`}
                aria-current={dotIndex === index}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
