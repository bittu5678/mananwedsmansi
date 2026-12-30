import { useEffect, useState, useMemo } from "react";
import { Helmet, HelmetProvider } from "react-helmet-async";
import {
  Calendar,
  Menu,
  Moon,
  Sun,
  X,
  MessageCircle,
  Heart,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { WEDDING_DATA } from "@/data/weddingData";
import { WeddingMediaProvider, useWeddingMedia } from "@/context/WeddingMediaContext";
import { useTheme } from "@/context/ThemeContext";
import {
  FloralCorner,
  OrnamentalDivider,
  FloatingPetals,
} from "@/components/wedding/FloralOrnaments";
import { RoyalEnvelope } from "@/components/wedding/RoyalEnvelope";
import { GrandWelcome } from "@/components/wedding/GrandWelcome";
import { RoyalInvitationCardSection } from "@/components/wedding/RoyalInvitationCardSection";
import { RoyalMandapSection } from "@/components/wedding/RoyalMandapSection";
import { FamilyBlessingsSection } from "@/components/wedding/FamilyBlessingsSection";
import { EventsSection } from "@/components/wedding/EventsSection";
import { GallerySection } from "@/components/wedding/GallerySection";
import { TravelGuideSection } from "@/components/wedding/TravelGuideSection";
import { SendWishesSection } from "@/components/wedding/SendWishesSection";
import { MusicPlayer } from "@/components/wedding/MusicPlayer";
import { MediaCustomizationModal } from "@/components/wedding/MediaCustomizationModal";

const useCountdown = (targetIso: string) => {
  const targetMs = useMemo(() => new Date(targetIso).getTime(), [targetIso]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const diff = Math.max(0, targetMs - now);
  return {
    finished: diff === 0,
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff / 3600000) % 24),
    m: Math.floor((diff / 60000) % 60),
    s: Math.floor((diff / 1000) % 60),
  };
};

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "invitation", label: "Invitation" },
  { id: "mandap", label: "Mandap" },
  { id: "events", label: "Events" },
  { id: "gallery", label: "Gallery" },
  { id: "location", label: "Travel" },
  { id: "wishes", label: "Wishes" },
];

const CountdownBox = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center rounded-xl border border-[#C9A45C]/45 bg-[#3A0513]/55 backdrop-blur-sm px-4 py-3 sm:px-6 sm:py-4 min-w-[72px] sm:min-w-[96px]">
    <span className="font-serif-display text-3xl sm:text-5xl text-white font-semibold tabular-nums leading-none">
      {String(value).padStart(2, "0")}
    </span>
    <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#E8D5A3] mt-1.5">
      {label}
    </span>
  </div>
);

const WeddingContent = () => {
  const { weddingData, galleryPhotos, openMediaStudio } = useWeddingMedia();
  const { theme, toggleTheme } = useTheme();
  const { couple, dates, hero, events, venue, music, footer } = weddingData;

  const countdown = useCountdown(dates.ceremonyISO);
  const [entered, setEntered] = useState(() => {
    try {
      return window.sessionStorage.getItem("wedding_welcome_seen") === "true";
    } catch {
      return false;
    }
  });
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [startMusicOnEnter, setStartMusicOnEnter] = useState(false);
  const [showCurtain, setShowCurtain] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Trigger velvet parda curtain opening once the guest enters the main celebration
  useEffect(() => {
    if (!entered) return;
    const id = window.requestAnimationFrame(() => setShowCurtain(true));
    return () => window.cancelAnimationFrame(id);
  }, [entered]);

  // NOTE: Auto-open is now handled inside RoyalEnvelope.tsx itself
  // (this avoids skipping the opening animation)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  // Updated WhatsApp Share message for Manan & Mansi
  const buildWhatsappShareUrl = () => {
    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const text = `आप सादर आमंत्रित हैं — ${couple.groomName} एवं ${couple.brideName} के शुभ विवाह में।\n\n📅 शुभ विवाह: ${dates.displayDate}\n📍 स्थान: ${venue.name}, ${venue.addressLine}, ${venue.cityPostal}\n📞 संपर्क: ${venue.contactPerson} — ${venue.contactPhone}\n\n#SabKaMaAn\n\nविस्तृत निमंत्रण देखें:\n${pageUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      toast.success("Invitation link copied");
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      toast.error("Could not copy link automatically");
    }
  };

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "Event",
      name: `${couple.groomName} & ${couple.brideName} Wedding`,
      description: `Join us in celebrating the wedding of ${couple.groomName} & ${couple.brideName} on ${dates.displayDate} in ${dates.city}.`,
      startDate: new Date(dates.ceremonyISO).toISOString(),
      endDate: new Date(dates.ceremonyEndISO).toISOString(),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: venue.name,
        address: {
          "@type": "PostalAddress",
          streetAddress: venue.addressLine,
          addressLocality: dates.city,
          addressCountry: "IN",
        },
      },
    }),
    [
      couple.brideName,
      couple.groomName,
      dates.ceremonyEndISO,
      dates.ceremonyISO,
      dates.city,
      dates.displayDate,
      venue.addressLine,
      venue.name,
    ]
  );

  return (
    <HelmetProvider>
      <Helmet>
        <title>
          {couple.groomName} &amp; {couple.brideName} — Wedding Invitation | {dates.displayDate}
        </title>
        <meta
          name="description"
          content={`Join us for the wedding celebrations of ${couple.groomName} & ${couple.brideName} on ${dates.displayDate} at ${venue.name}, ${dates.city}.`}
        />
        <meta
          property="og:title"
          content={`${couple.groomName} & ${couple.brideName} — Wedding Invitation`}
        />
        <meta
          property="og:description"
          content={`Save the date: ${dates.displayDate} — ${venue.name}, ${dates.city}`}
        />
        <meta property="og:type" content="website" />
        <link rel="preload" as="image" href={hero.image} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* 1A. ROYAL ENVELOPE OPENING (auto-opens internally) */}
      {!entered && !envelopeOpened && (
        <RoyalEnvelope data={WEDDING_DATA} onOpened={() => setEnvelopeOpened(true)} />
      )}

      {/* 1B. PRESERVED 6-SCENE BRIDE & GROOM CINEMATIC ENTRANCE */}
      {!entered && envelopeOpened && (
        <GrandWelcome
          data={WEDDING_DATA}
          onEnter={(withMusic) => {
            setStartMusicOnEnter(withMusic);
            setEntered(true);
          }}
        />
      )}

      {/* Subtle Floating Petals after Welcome Screen */}
      <FloatingPetals enabled={entered} />

      <div className="min-h-screen bg-background text-foreground overflow-x-hidden transition-colors duration-300">
        {/* NAVIGATION HEADER */}
        <header
          className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
            scrolled
              ? "bg-[#FFF8EA]/95 dark:bg-[#19090E]/95 backdrop-blur-md shadow-sm py-3 border-b border-[#C9A45C]/35"
              : "bg-gradient-to-b from-[#4A0718]/80 to-transparent py-4"
          }`}
        >
          <nav
            aria-label="Wedding sections navigation"
            className="max-w-6xl mx-auto px-5 flex items-center justify-between gap-4"
          >
            <button
              type="button"
              onClick={() => scrollTo("home")}
              className={`font-script text-2xl sm:text-3xl transition-colors whitespace-nowrap shrink-0 ${
                scrolled ? "text-primary" : "text-[#FFF8EA]"
              }`}
            >
              {couple.monogram}
            </button>

            <ul className="hidden lg:flex items-center gap-4 xl:gap-5">
              {NAV_LINKS.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(n.id)}
                    className={`text-[11px] xl:text-xs uppercase tracking-[0.18em] font-medium transition-colors whitespace-nowrap shrink-0 hover:text-[#C9A45C] ${
                      scrolled ? "text-foreground" : "text-[#FFF8EA]/95"
                    }`}
                  >
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                aria-pressed={theme === "dark"}
                title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors shrink-0 ${
                  scrolled
                    ? "border-[#C9A45C]/50 bg-background/80 text-foreground hover:bg-secondary"
                    : "border-[#E8D5A3]/45 bg-[#3A0513]/55 text-[#FFF8EA] hover:bg-[#3A0513]/85"
                }`}
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-[#E8D5A3]" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => scrollTo("wishes")}
                className="hidden lg:inline-flex items-center bg-primary text-primary-foreground px-5 py-2 rounded-full text-xs uppercase tracking-[0.18em] font-medium hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0 border border-[#C9A45C]/55"
              >
                Send Wishes
              </button>

              <button
                type="button"
                className="lg:hidden p-2 rounded-md"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
              >
                {menuOpen ? (
                  <X className={scrolled ? "text-foreground" : "text-white"} />
                ) : (
                  <Menu className={scrolled ? "text-foreground" : "text-white"} />
                )}
              </button>
            </div>
          </nav>

          {menuOpen && (
            <div className="lg:hidden bg-[#FFF8EA]/98 dark:bg-[#19090E]/98 backdrop-blur-md border-t border-[#C9A45C]/35 shadow-soft max-h-[80vh] overflow-y-auto">
              <ul className="px-5 py-4 space-y-1.5 max-w-6xl mx-auto">
                {NAV_LINKS.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => scrollTo(n.id)}
                      className="block w-full text-left py-2.5 px-2 text-sm font-medium text-foreground hover:text-primary rounded-md"
                    >
                      {n.label}
                    </button>
                  </li>
                ))}
                <li className="pt-2 border-t border-[#C9A45C]/25">
                  <button
                    type="button"
                    onClick={() => scrollTo("wishes")}
                    className="w-full py-2.5 rounded-full bg-primary text-primary-foreground text-xs uppercase tracking-[0.2em] font-medium"
                  >
                    Send Wishes
                  </button>
                </li>
              </ul>
            </div>
          )}
        </header>

        {/* 2. HERO SECTION */}
        <section
          id="home"
          className="relative min-h-[92vh] sm:h-screen sm:min-h-[680px] flex items-center justify-center text-center overflow-hidden"
        >
          <img
            src={hero.image}
            alt={`${couple.groomName} and ${couple.brideName} wedding hero celebration`}
            width={1920}
            height={1280}
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#4A0718]/75 via-[#70152C]/45 to-[#4A0718]/88" />

          {/* Preserved Velvet Curtain (Parda) Opening Animation */}
          {showCurtain && (
            <>
              <div aria-hidden="true" className="curtain-valance" />
              <div aria-hidden="true" className="curtain-panel curtain-left" />
              <div aria-hidden="true" className="curtain-panel curtain-right" />
              <span aria-hidden="true" className="curtain-tassel tassel-left" />
              <span aria-hidden="true" className="curtain-tassel tassel-right" />
            </>
          )}

          {/* Floral Corner Filigree */}
          <FloralCorner
            position="top-left"
            className="w-28 h-28 text-[#E8D5A3]/60 absolute top-16 left-4 hidden sm:block"
          />
          <FloralCorner
            position="top-right"
            className="w-28 h-28 text-[#E8D5A3]/60 absolute top-16 right-4 hidden sm:block"
          />

          <div className="relative z-10 px-5 max-w-4xl pt-16">
            <p className="font-script text-2xl sm:text-4xl text-[#E8D5A3] mb-3 animate-fade-up">
              {hero.kicker}
            </p>
            <h1 className="font-serif-display text-4xl sm:text-6xl md:text-7xl text-white font-light leading-tight">
              {couple.groomName}{" "}
              <span className="font-script text-[#E8D5A3] inline-block animate-float mx-2">
                &amp;
              </span>{" "}
              {couple.brideName}
            </h1>

            <div
              className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 my-6 text-[#FFF8EA]/95 animate-fade-up"
              style={{ animationDelay: "0.25s" }}
            >
              <span className="h-px w-10 sm:w-16 bg-[#E8D5A3]/60" />
              <Calendar className="w-4 h-4 text-[#E8D5A3]" aria-hidden="true" />
              <span className="uppercase tracking-[0.22em] text-xs sm:text-sm">
                {dates.displayDate} · {dates.city}
              </span>
              <span className="h-px w-10 sm:w-16 bg-[#E8D5A3]/60" />
            </div>

            <div
              className="flex flex-wrap items-center justify-center gap-3.5 mt-8 animate-fade-up"
              style={{ animationDelay: "0.4s" }}
            >
              <button
                type="button"
                onClick={() => scrollTo("invitation")}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#E8D5A3] via-[#C9A45C] to-[#E8D5A3] hover:brightness-105 text-[#352018] px-7 py-3.5 rounded-full font-semibold tracking-[0.16em] uppercase text-xs sm:text-sm shadow-soft transition-transform hover:scale-[1.03]"
              >
                <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                {hero.ctaLabel}
              </button>
              <a
                href={buildWhatsappShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#E8D5A3]/65 bg-[#4A0718]/55 hover:bg-[#4A0718]/80 text-[#FFF8EA] px-6 py-3.5 rounded-full font-medium tracking-[0.14em] uppercase text-xs sm:text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Share on WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* 3. LIVE COUNTDOWN */}
        <section
          aria-label="Wedding countdown"
          className="section-royal py-14 sm:py-16 px-5 border-y border-[#C9A45C]/35"
        >
          <div className="max-w-4xl mx-auto text-center">
            <p className="font-script text-3xl text-[#E8D5A3] mb-1">Counting down to forever</p>
            <h2 className="font-serif-display text-2xl sm:text-3xl text-white font-medium">
              {countdown.finished
                ? "The Wedding Celebrations Have Begun"
                : "Until the Sacred Pheras"}
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mt-7">
              <CountdownBox value={countdown.d} label="Days" />
              <CountdownBox value={countdown.h} label="Hours" />
              <CountdownBox value={countdown.m} label="Minutes" />
              <CountdownBox value={countdown.s} label="Seconds" />
            </div>
            <p className="mt-5 text-xs uppercase tracking-[0.24em] text-[#E8D5A3]/90">
              {couple.hashtag} · {venue.name}
            </p>
          </div>
        </section>

        {/* 4. FAMILY BLESSINGS */}
        <FamilyBlessingsSection
          data={WEDDING_DATA}
          whatsappShareUrl={buildWhatsappShareUrl()}
          copiedLink={copiedLink}
          onCopyLink={handleCopyLink}
        />

        {/* 5. ANIMATED ROYAL INVITATION CARD SHOWCASE */}
        <RoyalInvitationCardSection data={WEDDING_DATA} />

        {/* 6. MAGICAL ROYAL MANDAP */}
        <RoyalMandapSection data={weddingData} />

        {/* 7. INTERACTIVE WEDDING EVENTS */}
        <EventsSection
          events={events}
          groomName={couple.groomName}
          brideName={couple.brideName}
          onNavigateVenue={() => scrollTo("location")}
          onNavigateMandap={() => scrollTo("mandap")}
        />

        {/* 8. COUPLE MEMORIES GALLERY & LIGHTBOX (Cloud Photos connected) */}
        <GallerySection gallery={galleryPhotos} />

        {/* 9. GUEST TRAVEL GUIDE & VENUE */}
        <TravelGuideSection data={WEDDING_DATA} />

        {/* 10. SEND YOUR WISHES */}
        <SendWishesSection coupleLabel={`${couple.groomName} & ${couple.brideName}`} />

        {/* 12. ROYAL PALACE FOOTER */}
        <footer className="section-royal palace-pattern text-[#FFF8EA] py-16 sm:py-20 px-5">
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <p className="font-script text-5xl sm:text-6xl text-[#E8D5A3]">
              {couple.groomName} &amp; {couple.brideName}
            </p>
            <p className="uppercase tracking-[0.28em] text-xs text-[#E8D5A3]/90">
              {dates.displayDate} · {dates.city}
            </p>

            <OrnamentalDivider light />

            <p className="text-sm sm:text-base text-[#FFF8EA]/90 max-w-xl mx-auto leading-relaxed">
              {footer.thankYouMessage}
            </p>
            <p className="text-xs text-[#E8D5A3]/85">{footer.familySignoff}</p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <a
                href={buildWhatsappShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#E8D5A3]/50 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Share on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => scrollTo("home")}
                className="border border-[#E8D5A3]/35 hover:bg-white/10 text-[#FFF8EA] px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] transition-colors"
              >
                Back to Top
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    window.sessionStorage.removeItem("wedding_welcome_seen");
                  } catch {
                    /* ignore */
                  }
                  setShowCurtain(false);
                  setEnvelopeOpened(false);
                  setEntered(false);
                }}
                className="border border-[#E8D5A3]/35 hover:bg-white/10 text-[#FFF8EA] px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] transition-colors"
              >
                Replay Entrance
              </button>
              <button
                type="button"
                onClick={() => openMediaStudio("haldi")}
                className="inline-flex items-center gap-1.5 border border-[#E8D5A3]/35 hover:bg-white/10 text-[#E8D5A3] px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.16em] transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Owner Media Studio
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* 13. OPTIONAL BACKGROUND MUSIC PLAYER (No Autoplay) */}
      {entered && (
        <MusicPlayer
          audioUrl={music.audioUrl}
          isAudioPlaceholder={music.isAudioPlaceholder}
          trackLabel={music.trackLabel}
          defaultVolume={music.defaultVolume}
          shouldStartPlaying={startMusicOnEnter}
        />
      )}

      {/* 14. PROTECTED OWNER MEDIA CUSTOMIZATION STUDIO */}
      <MediaCustomizationModal />
    </HelmetProvider>
  );
};

const Wedding = () => (
  <WeddingMediaProvider>
    <WeddingContent />
  </WeddingMediaProvider>
);

export default Wedding;