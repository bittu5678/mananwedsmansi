import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, Camera } from "lucide-react";
import { OrnamentalDivider } from "./FloralOrnaments";
import { WEDDING_DATA, type GalleryPhoto } from "@/data/weddingData";

interface GallerySectionProps {
  gallery?: GalleryPhoto[];
}

const normalizePhoto = (img: Partial<GalleryPhoto> | null | undefined, index: number): GalleryPhoto => ({
  id: img?.id,
  src: img?.src ?? "",
  alt: img?.alt ?? `Wedding memory ${index + 1}`,
  caption: img?.caption ?? "Cherished Moment",
  category: img?.category ?? "Ceremony",
  w: typeof img?.w === "number" && img.w > 0 ? img.w : 1024,
  h: typeof img?.h === "number" && img.h > 0 ? img.h : 768,
});

const GalleryImageCard = ({
  img,
  eager,
}: {
  img: GalleryPhoto;
  eager: boolean;
}) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      style={{ aspectRatio: `${img.w} / ${img.h}` }}
      className={`relative overflow-hidden ${loaded ? "" : "bg-[#2A0613]/80 animate-pulse"}`}
    >
      <img
        src={img.src}
        alt={img.alt}
        width={img.w}
        height={img.h}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 400px"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`w-full h-full object-cover motion-safe:group-hover:scale-110 motion-safe:transition-transform motion-safe:duration-700 ease-out ${
          loaded ? "opacity-100" : "opacity-0"
        } transition-opacity duration-500`}
      />

      {/* Elegant Overlay */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-5 py-4 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500 text-left">
        <p className="text-sm font-bold text-amber-100 flex items-center gap-2">
          <Camera className="w-4 h-4 text-amber-400" />
          {img.caption}
        </p>
        {img.category && (
          <p className="text-[10px] uppercase tracking-[0.2em] text-amber-300/80 mt-1 ml-6">
            {img.category}
          </p>
        )}
      </div>
    </div>
  );
};

export const GallerySection = ({ gallery }: GallerySectionProps) => {
  // 🔒 Safe fallback + normalize every photo
  const safeGallery = useMemo<GalleryPhoto[]>(() => {
    const source =
      Array.isArray(gallery) && gallery.length > 0
        ? gallery
        : Array.isArray(WEDDING_DATA?.gallery) && WEDDING_DATA.gallery.length > 0
          ? WEDDING_DATA.gallery
          : [];

    return source
      .filter((item): item is GalleryPhoto => Boolean(item && item.src))
      .map((item, idx) => normalizePhoto(item, idx));
  }, [gallery]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        safeGallery
          .map((item) => item?.category)
          .filter((c): c is string => Boolean(c))
      )
    );
    return unique.length > 0 ? ["All", ...unique] : [];
  }, [safeGallery]);

  const [activeCategory, setActiveCategory] = useState("All");
  const filteredGallery = useMemo(() => {
    if (activeCategory === "All" || categories.length === 0) return safeGallery;
    return safeGallery.filter((img) => img?.category === activeCategory);
  }, [activeCategory, categories.length, safeGallery]);

  const [lightbox, setLightbox] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  const closeLightbox = useCallback(() => setLightbox(null), []);
  const nextLightbox = useCallback(
    () =>
      setLightbox((i) =>
        i === null || filteredGallery.length === 0 ? null : (i + 1) % filteredGallery.length
      ),
    [filteredGallery.length]
  );
  const prevLightbox = useCallback(
    () =>
      setLightbox((i) =>
        i === null || filteredGallery.length === 0
          ? null
          : (i - 1 + filteredGallery.length) % filteredGallery.length
      ),
    [filteredGallery.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    lastFocusRef.current = document.activeElement as HTMLElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => lightboxCloseRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextLightbox();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevLightbox();
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lastFocusRef.current?.focus?.();
    };
  }, [lightbox, closeLightbox, nextLightbox, prevLightbox]);

  const activeLightboxPhoto =
    lightbox !== null ? filteredGallery[lightbox] ?? null : null;

  return (
    <section
      id="gallery"
      className="section-luxe py-20 sm:py-32 px-5 border-b border-amber-500/20 relative"
      aria-labelledby="gallery-heading"
    >
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-14 sm:mb-16">
          <p className="font-script text-3xl sm:text-4xl text-pink-300 mb-2 drop-shadow-[0_0_15px_rgba(249,168,212,0.4)]">
            cherished moments
          </p>
          <h2
            id="gallery-heading"
            className="font-serif-display text-4xl sm:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 tracking-wide drop-shadow-lg"
          >
            Couple Memories
          </h2>
          <OrnamentalDivider className="mt-6" />
        </div>

        {/* Category Filters */}
        {categories.length > 0 && (
          <div
            role="group"
            aria-label="Filter gallery photos by category"
            className="flex flex-wrap items-center justify-center gap-3 mb-10"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActiveCategory(cat);
                    setLightbox(null);
                  }}
                  className={`px-5 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-bold transition-all duration-300 border-2 ${
                    active
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-[#3A0513] border-transparent shadow-md hover:shadow-lg hover:-translate-y-0.5"
                      : "bg-transparent text-amber-200 border-amber-500/30 hover:bg-amber-900/30 hover:border-amber-400/60"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Royal Masonry Gallery */}
        {filteredGallery.length > 0 ? (
          <ul className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6 list-none p-0" role="list">
            {filteredGallery.map((img, i) => (
              <li key={`${img.src}-${i}`} className="break-inside-avoid mb-6">
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  className="block w-full overflow-hidden rounded-2xl border border-amber-500/30 p-1.5 bg-[#1A030A]/90 backdrop-blur-sm group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(245,158,11,0.2)] transition-all duration-500 ease-out"
                  aria-label={`Open photo ${i + 1} of ${filteredGallery.length}: ${img.alt}`}
                >
                  <div className="overflow-hidden rounded-xl">
                    <GalleryImageCard img={img} eager={i < 3} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-amber-200/70 text-sm py-10">
            Gallery photos will be added soon.
          </p>
        )}
      </div>

      {/* Accessible Cinematic Lightbox */}
      {lightbox !== null && activeLightboxPhoto && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${lightbox + 1} of ${filteredGallery.length}: ${activeLightboxPhoto.alt}`}
          className="fixed inset-0 z-[80] bg-[#1A030A]/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          onClick={closeLightbox}
        >
          {/* Top Bar with Counter */}
          <div className="absolute top-4 left-0 right-0 flex justify-center pointer-events-none">
            <span className="px-4 py-1.5 rounded-full bg-black/50 border border-amber-500/30 text-amber-200 text-xs font-bold tracking-widest">
              {lightbox + 1} / {filteredGallery.length}
            </span>
          </div>

          <button
            ref={lightboxCloseRef}
            type="button"
            className="absolute top-5 right-5 z-50 text-amber-200 bg-black/40 border border-amber-500/30 p-3 rounded-full hover:bg-amber-500 hover:text-[#3A0513] transition-all duration-300 hover:rotate-90 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            onClick={(e) => {
              e.stopPropagation();
              closeLightbox();
            }}
            aria-label="Close photo gallery"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="absolute left-2 sm:left-8 top-1/2 -translate-y-1/2 z-50 text-amber-200 bg-black/40 border border-amber-500/30 p-3 rounded-full hover:bg-amber-500 hover:text-[#3A0513] transition-all duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            onClick={(e) => {
              e.stopPropagation();
              prevLightbox();
            }}
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>

          <figure
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center max-w-[92vw] animate-in zoom-in-95 duration-300"
          >
            <img
              src={activeLightboxPhoto.src}
              alt={activeLightboxPhoto.alt}
              width={activeLightboxPhoto.w}
              height={activeLightboxPhoto.h}
              decoding="async"
              className="max-h-[80vh] w-auto rounded-xl border-2 border-amber-500/40 shadow-[0_0_40px_rgba(245,158,11,0.2)] object-contain"
            />
            <figcaption
              aria-live="polite"
              className="text-amber-100 text-base font-medium mt-5 text-center bg-black/40 px-6 py-2 rounded-full border border-amber-500/20"
            >
              {activeLightboxPhoto.caption}
            </figcaption>
          </figure>

          <button
            type="button"
            className="absolute right-2 sm:right-8 top-1/2 -translate-y-1/2 z-50 text-amber-200 bg-black/40 border border-amber-500/30 p-3 rounded-full hover:bg-amber-500 hover:text-[#3A0513] transition-all duration-300 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            onClick={(e) => {
              e.stopPropagation();
              nextLightbox();
            }}
            aria-label="Next photo"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
};