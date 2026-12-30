import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  RotateCcw,
  User,
  Heart,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { OrnamentalDivider } from "./FloralOrnaments";
import { ScrollReveal } from "./ScrollReveal";
import {
  COUNTRY_CODES,
  buildWeddingWishMessage,
  buildWhatsAppClickToChatUrl,
  validateAndFormatWhatsAppNumber,
} from "@/lib/whatsappWishes";

interface PublicWish {
  id: string;
  name: string;
  wish: string;
  createdAt: string;
}

interface PreparedWhatsAppWish {
  url: string;
  recipientDisplay: string;
  guestName: string;
  senderCountryCode: string;
  senderLocalDigits: string;
  wish: string;
  message: string;
}

interface SendWishesSectionProps {
  coupleLabel: string;
}

function triggerWhatsAppNavigation(url: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

export const SendWishesSection = ({ coupleLabel }: SendWishesSectionProps) => {
  const [guestName, setGuestName] = useState("");

  const [senderCountryOption, setSenderCountryOption] = useState("+91");
  const [senderCustomCode, setSenderCustomCode] = useState("+");
  const [senderNumber, setSenderNumber] = useState("");

  const [recipientCountryOption, setRecipientCountryOption] = useState("+91");
  const [recipientCustomCode, setRecipientCustomCode] = useState("+");
  const [recipientNumber, setRecipientNumber] = useState("");

  const [wishMessage, setWishMessage] = useState("");

  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    senderMobile?: string;
    recipientMobile?: string;
    wish?: string;
  }>({});

  const [preparedWhatsApp, setPreparedWhatsApp] = useState<PreparedWhatsAppWish | null>(null);
  const [savingToWall, setSavingToWall] = useState(false);
  const [wallError, setWallError] = useState("");
  const [savedToWallId, setSavedToWallId] = useState<string | null>(null);

  const [publicWishes, setPublicWishes] = useState<PublicWish[]>([]);
  const [persistenceReady, setPersistenceReady] = useState<boolean>(true);
  const [loadingWishes, setLoadingWishes] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetch("/api/wishes", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Wishes service unavailable");
        return (await res.json()) as {
          persistenceReady?: boolean;
          wishes?: PublicWish[];
        };
      })
      .then((payload) => {
        if (!active) return;
        setPersistenceReady(payload.persistenceReady !== false);
        if (Array.isArray(payload.wishes)) {
          setPublicWishes(payload.wishes);
        }
      })
      .catch(() => {
        if (!active) return;
      })
      .finally(() => {
        if (active) setLoadingWishes(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const resolvedSenderCode =
    senderCountryOption === "custom" ? senderCustomCode : senderCountryOption;
  const resolvedRecipientCode =
    recipientCountryOption === "custom" ? recipientCustomCode : recipientCountryOption;

  const handleSendOnWhatsApp = (e: FormEvent) => {
    e.preventDefault();
    setWallError("");
    setSavedToWallId(null);

    const nextErrors: {
      name?: string;
      senderMobile?: string;
      recipientMobile?: string;
      wish?: string;
    } = {};

    const trimmedName = guestName.trim();
    const trimmedWish = wishMessage.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }

    const senderValidation = validateAndFormatWhatsAppNumber(
      resolvedSenderCode,
      senderNumber,
      "Sender's WhatsApp number"
    );
    if (!senderValidation.ok) {
      nextErrors.senderMobile = senderValidation.error;
    }

    const recipientValidation = validateAndFormatWhatsAppNumber(
      resolvedRecipientCode,
      recipientNumber,
      "Recipient WhatsApp number"
    );
    if (!recipientValidation.ok) {
      nextErrors.recipientMobile = recipientValidation.error;
    }

    if (trimmedWish.length < 3 || trimmedWish.length > 500) {
      nextErrors.wish = "Please write your wedding wishes (3 to 500 characters).";
    }

    setFieldErrors(nextErrors);
    if (
      Object.keys(nextErrors).length > 0 ||
      !senderValidation.ok ||
      !recipientValidation.ok
    ) {
      setPreparedWhatsApp(null);
      return;
    }

    const message = buildWeddingWishMessage({
      guestName: trimmedName,
      coupleLabel,
      wish: trimmedWish,
    });
    const whatsappUrl = buildWhatsAppClickToChatUrl(
      recipientValidation.e164Digits,
      message
    );

    setPreparedWhatsApp({
      url: whatsappUrl,
      recipientDisplay: recipientValidation.displayNumber,
      guestName: trimmedName,
      senderCountryCode: senderValidation.countryCode,
      senderLocalDigits: senderValidation.localDigits,
      wish: trimmedWish,
      message,
    });

    triggerWhatsAppNavigation(whatsappUrl);
  };

  const handleSaveToBlessingsWall = async () => {
    if (!preparedWhatsApp || savingToWall || savedToWallId) return;

    setWallError("");
    setSavingToWall(true);
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: preparedWhatsApp.guestName,
          countryCode: preparedWhatsApp.senderCountryCode,
          mobileNumber: preparedWhatsApp.senderLocalDigits,
          wish: preparedWhatsApp.wish,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        wish?: PublicWish;
      };

      if (!response.ok || !payload.ok || !payload.wish) {
        const message =
          payload.error ||
          "Could not save to the Blessings Wall right now because storage is unavailable.";
        setWallError(message);
        toast.error(message);
        return;
      }

      setPublicWishes((prev) => [payload.wish as PublicWish, ...prev]);
      setSavedToWallId(payload.wish.id);
      toast.success("Your wishes have also been added to the Wedding Blessings Wall.");
    } catch {
      const offlineMsg =
        "Unable to reach the server right now. Please try again in a moment.";
      setWallError(offlineMsg);
      toast.error(offlineMsg);
    } finally {
      setSavingToWall(false);
    }
  };

  const handleResetForm = () => {
    setGuestName("");
    setSenderNumber("");
    setRecipientNumber("");
    setWishMessage("");
    setFieldErrors({});
    setPreparedWhatsApp(null);
    setWallError("");
    setSavedToWallId(null);
  };

  const formatWishDate = (isoString: string) => {
    try {
      return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date(isoString));
    } catch {
      return "";
    }
  };

  return (
    <section
      id="wishes"
      aria-labelledby="wishes-heading"
      className="section-luxe py-20 sm:py-28 px-5 border-b border-gold/25 transition-colors duration-300 relative overflow-hidden"
    >
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-gold/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="text-center mb-10 sm:mb-12">
          <p className="font-script text-3xl sm:text-4xl text-primary mb-1.5">
            blessings &amp; love
          </p>
          <h2
            id="wishes-heading"
            className="font-serif-display text-4xl sm:text-5xl font-medium text-foreground"
          >
            Send Your Wishes ❤️
          </h2>
          <OrnamentalDivider className="mt-4" />
          <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Your love and blessings will make our special day even more memorable. Send your
            personalized wishes directly to any family member or loved one on WhatsApp.
          </p>
        </div>

        <ScrollReveal className="card-luxe ornate-frame rounded-2xl p-6 sm:p-10 space-y-6 shadow-xl backdrop-blur-sm bg-background/80">
          <form onSubmit={handleSendOnWhatsApp} className="space-y-6" noValidate>
            
            {/* 1. Guest Name */}
            <div className="group">
              <label
                htmlFor="wish-guest-name"
                className="block text-sm font-medium mb-1.5 text-foreground group-focus-within:text-primary transition-colors"
              >
                Guest Name <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <User
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors"
                  aria-hidden="true"
                />
                <input
                  id="wish-guest-name"
                  name="guestName"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  maxLength={80}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full pl-10 pr-3.5 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all shadow-sm"
                />
              </div>
              {fieldErrors.name && (
                <p className="text-destructive text-xs mt-1.5 animate-fade-in" role="alert">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            {/* 2. Sender's WhatsApp Number */}
            <div className="group">
              <label
                htmlFor="wish-sender-number"
                className="block text-sm font-medium mb-1.5 text-foreground group-focus-within:text-primary transition-colors"
              >
                Sender&apos;s WhatsApp Number{" "}
                <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex gap-2 sm:w-52 shrink-0">
                  <div className="flex-1">
                    <label htmlFor="wish-sender-country-code" className="sr-only">
                      Sender Country Code
                    </label>
                    <select
                      id="wish-sender-country-code"
                      name="senderCountryCode"
                      value={senderCountryOption}
                      onChange={(e) => {
                        setSenderCountryOption(e.target.value);
                        if (fieldErrors.senderMobile) {
                          setFieldErrors((prev) => ({ ...prev, senderMobile: undefined }));
                        }
                      }}
                      className="w-full px-3 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all shadow-sm"
                    >
                      {COUNTRY_CODES.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                      <option value="custom">Other (+...)</option>
                    </select>
                  </div>

                  {senderCountryOption === "custom" && (
                    <div className="w-24 shrink-0 animate-fade-in">
                      <label htmlFor="wish-sender-custom-code" className="sr-only">
                        Sender Custom Country Code
                      </label>
                      <input
                        id="wish-sender-custom-code"
                        type="text"
                        inputMode="tel"
                        value={senderCustomCode}
                        onChange={(e) => {
                          const val = e.target.value.startsWith("+")
                            ? e.target.value
                            : `+${e.target.value}`;
                          setSenderCustomCode(val);
                          if (fieldErrors.senderMobile) {
                            setFieldErrors((prev) => ({ ...prev, senderMobile: undefined }));
                          }
                        }}
                        maxLength={5}
                        placeholder="+91"
                        className="w-full px-2.5 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all shadow-sm"
                      />
                    </div>
                  )}
                </div>

                <div className="relative flex-1">
                  <Phone
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors"
                    aria-hidden="true"
                  />
                  <input
                    id="wish-sender-number"
                    name="senderNumber"
                    type="tel"
                    inputMode="tel"
                    required
                    value={senderNumber}
                    onChange={(e) => {
                      setSenderNumber(e.target.value);
                      if (fieldErrors.senderMobile) {
                        setFieldErrors((prev) => ({ ...prev, senderMobile: undefined }));
                      }
                    }}
                    maxLength={20}
                    placeholder="Your WhatsApp number (e.g. 98765 43210)"
                    aria-invalid={Boolean(fieldErrors.senderMobile)}
                    className="w-full pl-10 pr-3.5 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all shadow-sm"
                  />
                </div>
              </div>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Lock className="w-3 h-3 shrink-0 text-green-600 dark:text-green-500" aria-hidden="true" />
                <span></span>
              </p>
              {fieldErrors.senderMobile && (
                <p className="text-destructive text-xs mt-1 animate-fade-in" role="alert">
                  {fieldErrors.senderMobile}
                </p>
              )}
            </div>

            {/* 3. Recipient WhatsApp Number */}
            <div className="group">
              <label
                htmlFor="wish-recipient-number"
                className="block text-sm font-medium mb-1.5 text-foreground group-focus-within:text-primary transition-colors"
              >
                Recipient WhatsApp Number{" "}
                <span className="text-destructive" aria-hidden="true">*</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex gap-2 sm:w-52 shrink-0">
                  <div className="flex-1">
                    <label htmlFor="wish-recipient-country-code" className="sr-only">
                      Recipient Country Code
                    </label>
                    <select
                      id="wish-recipient-country-code"
                      name="recipientCountryCode"
                      value={recipientCountryOption}
                      onChange={(e) => {
                        setRecipientCountryOption(e.target.value);
                        if (fieldErrors.recipientMobile) {
                          setFieldErrors((prev) => ({ ...prev, recipientMobile: undefined }));
                        }
                      }}
                      className="w-full px-3 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all shadow-sm"
                    >
                      {COUNTRY_CODES.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                      <option value="custom">Other (+...)</option>
                    </select>
                  </div>

                  {recipientCountryOption === "custom" && (
                    <div className="w-24 shrink-0 animate-fade-in">
                      <label htmlFor="wish-recipient-custom-code" className="sr-only">
                        Recipient Custom Country Code
                      </label>
                      <input
                        id="wish-recipient-custom-code"
                        type="text"
                        inputMode="tel"
                        value={recipientCustomCode}
                        onChange={(e) => {
                          const val = e.target.value.startsWith("+")
                            ? e.target.value
                            : `+${e.target.value}`;
                          setRecipientCustomCode(val);
                          if (fieldErrors.recipientMobile) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              recipientMobile: undefined,
                            }));
                          }
                        }}
                        maxLength={5}
                        placeholder="+91"
                        className="w-full px-2.5 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all shadow-sm"
                      />
                    </div>
                  )}
                </div>

                <div className="relative flex-1">
                  <MessageCircle
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors"
                    aria-hidden="true"
                  />
                  <input
                    id="wish-recipient-number"
                    name="recipientNumber"
                    type="tel"
                    inputMode="tel"
                    required
                    value={recipientNumber}
                    onChange={(e) => {
                      setRecipientNumber(e.target.value);
                      if (fieldErrors.recipientMobile) {
                        setFieldErrors((prev) => ({ ...prev, recipientMobile: undefined }));
                      }
                    }}
                    maxLength={20}
                    placeholder="Enter any WhatsApp number to message"
                    aria-invalid={Boolean(fieldErrors.recipientMobile)}
                    className="w-full pl-10 pr-3.5 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all shadow-sm"
                  />
                </div>
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
               
              </p>
              {fieldErrors.recipientMobile && (
                <p className="text-destructive text-xs mt-1 animate-fade-in" role="alert">
                  {fieldErrors.recipientMobile}
                </p>
              )}
            </div>

            {/* 4. Wedding Wishes */}
            <div className="group">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="wish-message"
                  className="block text-sm font-medium text-foreground group-focus-within:text-primary transition-colors"
                >
                  Wedding Wishes <span className="text-destructive" aria-hidden="true">*</span>
                </label>
                <span className={`text-[11px] tabular-nums transition-colors ${wishMessage.length >= 500 ? 'text-destructive font-bold' : 'text-muted-foreground'}`}>
                  {wishMessage.length}/500
                </span>
              </div>
              <textarea
                id="wish-message"
                name="wish"
                required
                rows={4}
                value={wishMessage}
                onChange={(e) => {
                  setWishMessage(e.target.value);
                  if (fieldErrors.wish) {
                    setFieldErrors((prev) => ({ ...prev, wish: undefined }));
                  }
                }}
                maxLength={500}
                placeholder={`Write your heartfelt blessings and wedding wishes for ${coupleLabel}...`}
                aria-invalid={Boolean(fieldErrors.wish)}
                className="w-full px-3.5 py-3 rounded-lg border border-input bg-background/50 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-background transition-all resize-y shadow-sm"
              />
              {fieldErrors.wish && (
                <p className="text-destructive text-xs mt-1 animate-fade-in" role="alert">
                  {fieldErrors.wish}
                </p>
              )}
            </div>

            {/* 5. Send on WhatsApp Button */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 relative group overflow-hidden inline-flex items-center justify-center gap-2.5 bg-[#128C7E] hover:bg-[#0E7468] text-white py-3.5 px-6 rounded-full font-medium tracking-[0.16em] uppercase text-xs sm:text-sm shadow-[0_0_20px_rgba(18,140,126,0.4)] hover:shadow-[0_0_30px_rgba(18,140,126,0.6)] transition-all duration-300 border border-white/20"
              >
                <span className="absolute inset-0 rounded-full animate-ping bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" style={{ animationDuration: '3s' }} />
                <MessageCircle className="w-4 h-4 relative z-10" aria-hidden="true" />
                <span className="relative z-10">Send on WhatsApp</span>
              </button>

              {(guestName || senderNumber || recipientNumber || wishMessage || preparedWhatsApp) && (
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="inline-flex items-center justify-center gap-2 border border-gold/50 bg-background hover:bg-secondary text-foreground px-5 py-3.5 rounded-full text-xs uppercase tracking-[0.14em] font-medium transition-all hover:scale-105"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </form>

          {/* Honest WhatsApp Opening Guidance Panel */}
          {preparedWhatsApp && (
            <div
              role="status"
              className="rounded-xl border border-gold/45 bg-secondary/30 dark:bg-[#2A0E17]/60 p-5 space-y-4 transition-all animate-fade-up shadow-lg"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-500/10 rounded-full shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-[#128C7E] dark:text-[#4ADE80]" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-medium text-foreground">
                    WhatsApp is opening. Please press Send to deliver your wishes.
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Chat prepared for recipient{" "}
                    <span className="font-medium text-foreground tabular-nums">
                      {preparedWhatsApp.recipientDisplay}
                    </span>
                    . Your message is prefilled in WhatsApp and will only be delivered after you
                    press Send inside WhatsApp.
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-gold/30 bg-background/60 px-4 py-3 text-xs sm:text-sm text-foreground/90 whitespace-pre-line font-sans leading-relaxed shadow-inner">
                {preparedWhatsApp.message}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={preparedWhatsApp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-all hover:scale-105 shadow-md"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open WhatsApp Chat</span>
                </a>

                {!loadingWishes && persistenceReady && (
                  <button
                    type="button"
                    disabled={savingToWall || Boolean(savedToWallId)}
                    onClick={() => void handleSaveToBlessingsWall()}
                    className="inline-flex items-center gap-2 rounded-full border border-gold/55 bg-background hover:bg-secondary disabled:opacity-65 text-foreground px-5 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-all hover:scale-105 shadow-sm"
                  >
                    {savingToWall ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        <span>Saving...</span>
                      </>
                    ) : savedToWallId ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                        <span>Saved to Wall</span>
                      </>
                    ) : (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                        <span>Save to Blessings Wall</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {wallError && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/45 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive flex items-start gap-2 animate-fade-in"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{wallError}</span>
                </div>
              )}
            </div>
          )}
        </ScrollReveal>

        {/* Recent Blessings Wall */}
        {publicWishes.length > 0 && (
          <div className="mt-12 space-y-6" aria-label="Shared wedding wishes">
            <div className="flex items-center justify-center gap-3">
              <OrnamentalDivider className="w-16 opacity-50" />
              <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-gold" />
                Recent Blessings Shared ({publicWishes.length})
              </p>
              <OrnamentalDivider className="w-16 opacity-50" />
            </div>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {publicWishes.slice(0, 6).map((item) => (
                <article
                  key={item.id}
                  className="group card-luxe rounded-xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform duration-300 shadow-sm hover:shadow-md border border-gold/20 hover:border-gold/50 bg-background/60 backdrop-blur-sm relative overflow-hidden"
                >
                  <div className="absolute -top-4 -right-4 text-gold/5 group-hover:text-gold/10 transition-colors rotate-12">
                    <Heart className="w-24 h-24 fill-current" />
                  </div>
                  
                  <p className="text-sm text-foreground/90 leading-relaxed italic relative z-10">
                    “{item.wish}”
                  </p>
                  
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-gold/20 text-xs relative z-10 mt-auto">
                    <span className="font-semibold text-primary truncate flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px]">
                        {item.name.charAt(0).toUpperCase()}
                      </span>
                      {item.name}
                    </span>
                    {item.createdAt && (
                      <span className="text-muted-foreground shrink-0 bg-secondary/50 px-2 py-1 rounded-md">
                        {formatWishDate(item.createdAt)}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Styles for local animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-fade-up { animation: fade-up 0.5s ease-out forwards; }
      `}</style>
    </section>
  );
};