import { useState } from "react";
import {
  Navigation,
  ExternalLink,
  Copy,
  Check,
  Building2,
  Car,
  Train,
  Phone,
  MapPin,
  Compass,
  Sparkles,
  Hotel,
} from "lucide-react";
import { toast } from "sonner";
import { OrnamentalDivider } from "./FloralOrnaments";
import { ScrollReveal } from "./ScrollReveal";
import type { WeddingConfig } from "@/data/weddingData";

interface TravelGuideSectionProps {
  data: WeddingConfig;
}

export const TravelGuideSection = ({ data }: TravelGuideSectionProps) => {
  const { venue } = data;
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [activeTab, setActiveTab] = useState<"map" | "info">("map");

  const fullAddress = `${venue.name}, ${venue.addressLine}, ${venue.cityPostal}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopiedAddress(true);
      toast.success("Venue address copied to clipboard");
      window.setTimeout(() => setCopiedAddress(false), 2500);
    } catch {
      toast.error("Could not copy address automatically");
    }
  };

  const hasHotels = venue.nearbyHotels && venue.nearbyHotels.length > 0;
  const hasParking = Boolean(venue.parkingInfo && venue.parkingInfo.trim());
  const hasTransport = Boolean(
    venue.transportationGuidance && venue.transportationGuidance.trim()
  );
  const hasContact = Boolean(
    (venue.contactPerson && venue.contactPerson.trim()) ||
      (venue.contactPhone && venue.contactPhone.trim())
  );
  const hasAnyTravelExtras = hasHotels || hasParking || hasTransport || hasContact;

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="py-20 sm:py-28 px-5 bg-background border-b border-gold/25 relative overflow-hidden"
    >
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gold/5 rounded-full blur-[80px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-12 sm:mb-14">
          <p className="font-script text-3xl sm:text-4xl text-primary mb-1.5 flex items-center justify-center gap-2">
            <Compass className="w-6 h-6 animate-spin-slow" />
            celebration destination
          </p>
          <h2
            id="location-heading"
            className="font-serif-display text-4xl sm:text-5xl font-medium text-foreground"
          >
            Guest Travel Guide &amp; Venue
          </h2>
          <OrnamentalDivider className="mt-4" />
        </div>

        {/* Premium Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-secondary/50 border border-gold/30 p-1.5 rounded-full backdrop-blur-md shadow-sm">
            <button
              onClick={() => setActiveTab("map")}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm uppercase tracking-wider font-medium transition-all duration-300 ${
                activeTab === "map"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MapPin className="w-4 h-4" />
              Venue & Map
            </button>
            <button
              onClick={() => setActiveTab("info")}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm uppercase tracking-wider font-medium transition-all duration-300 ${
                activeTab === "info"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="w-4 h-4" />
              Travel Info
            </button>
          </div>
        </div>

        {activeTab === "map" ? (
          <ScrollReveal className="card-luxe ornate-frame rounded-3xl overflow-hidden shadow-xl animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Side: Details & Actions */}
              <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-gold/25 bg-background/40 backdrop-blur-sm z-10 relative">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-primary font-bold bg-primary/10 px-3 py-1 rounded-full mb-4">
                    <Sparkles className="w-3.5 h-3.5" />
                    Royal Celebration Venue
                  </p>
                  <h3 className="font-serif-display text-3xl sm:text-4xl font-medium text-foreground mb-3">
                    {venue.name}
                  </h3>
                  <address className="not-italic text-sm sm:text-base text-muted-foreground leading-relaxed border-l-2 border-gold/40 pl-3">
                    {venue.addressLine}
                    <br />
                    {venue.cityPostal}
                  </address>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex flex-col gap-3">
                  <a
                    href={venue.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-5 py-3.5 rounded-full text-xs sm:text-sm uppercase tracking-[0.14em] font-bold hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/30 overflow-hidden"
                  >
                    <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                    <Navigation className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">Get Directions</span>
                  </a>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={venue.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 border border-gold/50 bg-background/80 text-foreground px-4 py-3 rounded-full text-xs font-medium hover:bg-secondary hover:border-gold transition-all shadow-sm"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-primary" />
                      Google Maps
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className={`inline-flex items-center justify-center gap-1.5 border px-4 py-3 rounded-full text-xs font-medium transition-all shadow-sm ${
                        copiedAddress
                          ? "border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400"
                          : "border-gold/50 bg-background/80 text-foreground hover:bg-secondary hover:border-gold"
                      }`}
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-primary" />
                          Copy Address
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Side: Beautiful Map Frame */}
              <div className="lg:col-span-7 min-h-[320px] sm:min-h-[400px] relative group p-1.5 bg-gradient-to-br from-gold/20 to-transparent">
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-r-3xl" />
                <div className="relative w-full h-full rounded-2xl overflow-hidden border border-gold/30 shadow-inner">
                  <iframe
                    title={`Map to ${venue.name}`}
                    src={venue.mapEmbedUrl}
                    className="w-full h-full min-h-[320px] border-0 grayscale-[20%] contrast-[1.05] group-hover:grayscale-0 transition-all duration-700"
                    loading="lazy"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          </ScrollReveal>
        ) : (
          <div className="animate-fade-in">
            {/* Travel Info Grid */}
            {hasAnyTravelExtras ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {hasHotels && (
                  <div className="group card-luxe rounded-2xl p-6 space-y-4 border border-gold/20 hover:border-gold/50 transition-colors duration-300 shadow-sm hover:shadow-md bg-background/60 backdrop-blur-sm">
                    <div className="flex items-center gap-3 text-primary border-b border-gold/20 pb-3">
                      <div className="p-2.5 bg-primary/10 rounded-xl group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                        <Hotel className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif-display text-2xl font-medium text-foreground">
                        Accommodations
                      </h3>
                    </div>
                    <ul className="space-y-3 text-sm">
                      {venue.nearbyHotels.map((hotel) => (
                        <li
                          key={hotel.name}
                          className="rounded-xl border border-gold/20 bg-background/80 px-4 py-3 hover:bg-secondary/50 transition-colors"
                        >
                          <p className="font-semibold text-foreground text-base">{hotel.name}</p>
                          <p className="text-xs text-primary font-medium mt-0.5">{hotel.distance}</p>
                          {hotel.note && (
                            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{hotel.note}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {hasParking && (
                  <div className="group card-luxe rounded-2xl p-6 space-y-4 border border-gold/20 hover:border-gold/50 transition-colors duration-300 shadow-sm hover:shadow-md bg-background/60 backdrop-blur-sm">
                    <div className="flex items-center gap-3 text-primary border-b border-gold/20 pb-3">
                      <div className="p-2.5 bg-primary/10 rounded-xl group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                        <Car className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif-display text-2xl font-medium text-foreground">
                        Parking
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed pt-1">
                      {venue.parkingInfo}
                    </p>
                  </div>
                )}

                {hasTransport && (
                  <div className="group card-luxe rounded-2xl p-6 space-y-4 border border-gold/20 hover:border-gold/50 transition-colors duration-300 shadow-sm hover:shadow-md bg-background/60 backdrop-blur-sm">
                    <div className="flex items-center gap-3 text-primary border-b border-gold/20 pb-3">
                      <div className="p-2.5 bg-primary/10 rounded-xl group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                        <Train className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif-display text-2xl font-medium text-foreground">
                        Transportation
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed pt-1">
                      {venue.transportationGuidance}
                    </p>
                  </div>
                )}

                {hasContact && (
                  <div className="group card-luxe rounded-2xl p-6 space-y-4 border border-gold/20 hover:border-gold/50 transition-colors duration-300 shadow-sm hover:shadow-md bg-background/60 backdrop-blur-sm">
                    <div className="flex items-center gap-3 text-primary border-b border-gold/20 pb-3">
                      <div className="p-2.5 bg-primary/10 rounded-xl group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                        <Phone className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif-display text-2xl font-medium text-foreground">
                        Travel Assistance
                      </h3>
                    </div>
                    <div className="pt-1 space-y-1">
                      {venue.contactPerson && (
                        <p className="text-sm font-bold text-foreground">{venue.contactPerson}</p>
                      )}
                      {venue.contactPhone && (
                        <a
                          href={`tel:${venue.contactPhone.replace(/\s+/g, "")}`}
                          className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline bg-primary/5 px-3 py-1.5 rounded-lg mt-2 transition-colors hover:bg-primary/10"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {venue.contactPhone}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 bg-secondary/30 rounded-2xl border border-gold/20 backdrop-blur-sm">
                <Compass className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3 animate-spin-slow" />
                <p className="text-muted-foreground text-sm font-medium">Travel details will be updated soon.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
        .animate-spin-slow { animation: spin 8s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </section>
  );
};