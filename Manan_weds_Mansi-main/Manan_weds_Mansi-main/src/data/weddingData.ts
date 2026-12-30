import heroImg from "@/assets/wedding-hero.jpg";
import groomPortrait from "@/assets/images/royal_indian_groom_1795604385254.jpg";
import bridePortrait from "@/assets/images/royal_indian_bride_1795604385448.jpg";
import g1 from "@/assets/gallery-1.jpg";
import g2 from "@/assets/gallery-2.jpg";
import g3 from "@/assets/gallery-3.jpg";
import g4 from "@/assets/gallery-4.jpg";
import g5 from "@/assets/gallery-5.jpg";
import g6 from "@/assets/gallery-6.jpg";
import g7 from "@/assets/gallery-7.jpg";
import g8 from "@/assets/gallery-8.jpg";
import g9 from "@/assets/gallery-9.jpg";
import haldiPoster from "@/assets/images/haldi_ceremony_cinema_1795608185200.jpg";
import mehendiPoster from "@/assets/images/mehendi_ceremony_cinema_1795608187030.jpg";
import sangeetPoster from "@/assets/images/sangeet_ceremony_cinema_1795608187230.jpg";
import ceremonyPoster from "@/assets/images/wedding_pheras_cinema_1795608186531.jpg";
import receptionPoster from "@/assets/images/reception_ceremony_cinema_1795608188981.jpg";

export type EventIconType = "haldi" | "mehendi" | "sangeet" | "ceremony" | "reception";

export interface WeddingEventItem {
  id: string;
  name: string;
  sceneTitle: string;
  date: string;
  time: string;
  venue: string;
  attire?: string;
  description: string;
  highlights: string[];
  accentColor: string;
  badgeBg: string;
  icon: EventIconType;
  videoUrl: string;
  isVideoPlaceholder?: boolean;
  posterUrl: string;
  audioUrl: string;
  isAudioPlaceholder?: boolean;
  musicLabel: string;
  mediaSource?: string;
  defaultVolume?: number;
  videoFit?: "contain" | "cover" | "fill";
}

export interface GalleryPhoto {
  id?: string;
  src: string;
  alt: string;
  caption: string;
  category?: string;
  w: number;
  h: number;
}

export interface NearbyHotel {
  name: string;
  distance: string;
  note?: string;
}

export interface WeddingConfig {
  envelope: {
    title: string;
    subtitle: string;
    buttonLabel: string;
    letterHeading: string;
    letterNote: string;
  };
  couple: {
    groomName: string;
    brideName: string;
    groomImage: string;
    brideImage: string;
    couplePhoto: string;
    monogram: string;
    hashtag: string;
    groomParents: string;
    brideParents: string;
  };
  invitationCard: {
    showGaneshEmblem: boolean;
    title: string;
    leadLine: string;
    heartfeltMessage: string;
  };
  dates: {
    ceremonyISO: string;
    ceremonyEndISO: string;
    displayDate: string;
    city: string;
  };
  welcome: {
    celebrationKicker: string;
    togetherLabel: string;
    journeySubtitle: string;
    enterButtonLabel: string;
  };
  hero: {
    kicker: string;
    image: string;
    ctaLabel: string;
  };
  mandap: {
    kicker: string;
    title: string;
    muhuratLabel: string;
    ritualNote: string;
    videoUrl: string;
    isVideoPlaceholder?: boolean;
    posterUrl: string;
    audioUrl: string;
    isAudioPlaceholder?: boolean;
    musicLabel: string;
    mediaSource?: string;
    defaultVolume?: number;
    videoFit?: "contain" | "cover" | "fill";
  };
  blessings: {
    sanskritOpening: string;
    heading: string;
    messageParagraphs: string[];
    specialBlessing: string;
    signature: string;
  };
  events: WeddingEventItem[];
  gallery: GalleryPhoto[];
  venue: {
    name: string;
    addressLine: string;
    cityPostal: string;
    mapEmbedUrl: string;
    directionsUrl: string;
    googleMapsUrl: string;
    nearbyHotels: NearbyHotel[];
    parkingInfo: string;
    transportationGuidance: string;
    contactPerson: string;
    contactPhone: string;
  };
  music: {
    audioUrl: string;
    isAudioPlaceholder?: boolean;
    trackLabel: string;
    mediaSource?: string;
    defaultVolume?: number;
  };
  footer: {
    thankYouMessage: string;
    familySignoff: string;
  };
}

export const CEREMONY_MEDIA: Record<
  EventIconType,
  {
    videoUrl: string;
    isVideoPlaceholder: boolean;
    posterUrl: string;
    audioUrl: string;
    isAudioPlaceholder: boolean;
    musicLabel: string;
    mediaSource: string;
    defaultVolume: number;
    videoFit: "contain" | "cover" | "fill";
  }
> & {
  ambient: {
    audioUrl: string;
    isAudioPlaceholder: boolean;
    trackLabel: string;
    mediaSource: string;
    defaultVolume: number;
  };
} = {
  haldi: {
    videoUrl: "/videos/haldi.mp4",
    isVideoPlaceholder: false,
    posterUrl: haldiPoster,
    audioUrl: "/audio/haldi%20song.mpeg",
    isAudioPlaceholder: false,
    musicLabel: "Haldi Folk Melody",
    mediaSource: "Uploaded audio — Haldi ceremony music",
    defaultVolume: 0.7,
    videoFit: "cover",
  },
  mehendi: {
    videoUrl: "/videos/mehandi.mp4",
    isVideoPlaceholder: false,
    posterUrl: mehendiPoster,
    audioUrl: "/audio/mehandi%20song.mpeg",
    isAudioPlaceholder: false,
    musicLabel: "Mehendi Garden Strings",
    mediaSource: "Uploaded audio — Mehendi ceremony music",
    defaultVolume: 0.7,
    videoFit: "cover",
  },
  sangeet: {
    videoUrl: "/videos/sangeet_video.mp4",
    isVideoPlaceholder: false,
    posterUrl: sangeetPoster,
    audioUrl: "/audio/sangaart_song.mpeg",
    isAudioPlaceholder: false,
    musicLabel: "Sangeet Celebration Rhythm",
    mediaSource: "Uploaded audio — Sangeet ceremony music",
    defaultVolume: 0.75,
    videoFit: "contain",
  },
  ceremony: {
    videoUrl: "/videos/ceremony.mp4",
    isVideoPlaceholder: false,
    posterUrl: ceremonyPoster,
    audioUrl: "/audio/wedding_cermanysong.mpeg",
    isAudioPlaceholder: false,
    musicLabel: "Sacred Shehnai & Pheras",
    mediaSource: "Uploaded audio — Wedding ceremony music",
    defaultVolume: 0.65,
    videoFit: "cover",
  },
  reception: {
    videoUrl: "/videos/reception_video.mp4",
    isVideoPlaceholder: false,
    posterUrl: receptionPoster,
    audioUrl: "/audio/reception.mpeg",
    isAudioPlaceholder: false,
    musicLabel: "Royal Reception Melody",
    mediaSource: "Uploaded audio — Reception ceremony music",
    defaultVolume: 0.7,
    videoFit: "cover",
  },
  ambient: {
    audioUrl: "/audio/WhatsApp%20Audio%202026-11-26%20at%204.31.55%20PM%20copy.mp4",
    isAudioPlaceholder: false,
    trackLabel: "Royal Background Music",
    mediaSource: "Uploaded audio — Background music",
    defaultVolume: 0.35,
  },
};

export const WEDDING_DATA: WeddingConfig = {
  envelope: {
    title: "Wedding Invitation",
    subtitle: "Two Souls • One Destiny · #SabKaMaAn",
    buttonLabel: "Open Your Invitation",
    letterHeading: "॥ श्री गणेशाय नमः ॥",
    letterNote:
      "विघ्न हरण मंगल करण, श्री गणपति महाराज। प्रथम निमन्त्रण आपको, पूर्ण कीजिए सब काज॥ With the Divine Blessings of Shyam Baba Ji and the Love & Blessings of Our Beloved Grandparents.",
  },
  couple: {
    groomName: "Manan",
    brideName: "Mansi",
    groomImage: groomPortrait,
    brideImage: bridePortrait,
    couplePhoto: "",
    monogram: "Ma ♥ An",
    hashtag: "#SabKaMaAn",
    groomParents:
      "S/o Smt. Poonam Anand & Sh. Gagan Anand (Sonu)",
    brideParents:
      "D/o Smt. Jyoti Sharma & Sh. Ajay Sharma",
  },
  invitationCard: {
    showGaneshEmblem: true,
    title: "Wedding Ceremony Invitation",
    leadLine:
      "With the Divine Blessings of Shyam Baba Ji and the Love & Blessings of Our Beloved Grandparents (Smt. Raj Anand & Late Sh. Prem Sagar Anand)",
    heartfeltMessage:
      "Together with our families, we joyfully invite you to celebrate the wedding ceremony of our beloved son Manan with Mansi. Your presence and blessings will make our joy complete.",
  },
  dates: {
    ceremonyISO: "2027-01-23T19:00:00",
    ceremonyEndISO: "2027-01-23T23:30:00",
    displayDate: "Saturday, 23rd January 2027",
    city: "Delhi",
  },
  welcome: {
    celebrationKicker: "Two Souls • One Destiny",
    togetherLabel: "Ma ♥ An",
    journeySubtitle: "Manan weds Mansi · #SabKaMaAn",
    enterButtonLabel: "✦ Enter Wedding Celebration ✦",
  },
  hero: {
    kicker: "With best compliments from all the Anand Family",
    image: heroImg,
    ctaLabel: "Explore the Celebrations",
  },
  mandap: {
    kicker: "The Sacred Mandap",
    title: "Wedding Ceremony & Doli",
    muhuratLabel:
      "Saturday, 23rd January 2027 · Baraat Departure 07:00 PM · Dinner 08:00 PM",
    ritualNote:
      "Baraat will depart from 6/11, Vijay Nagar, Double Storey, Delhi-110009. Doli: Taaron Ki Chhaon Mein. Wedding Venue: Shree Laxmi Palace (Shyam Giri Baba Mandir), Shastri Park, Near IT Building.",
    videoUrl: CEREMONY_MEDIA.ceremony.videoUrl,
    isVideoPlaceholder: CEREMONY_MEDIA.ceremony.isVideoPlaceholder,
    posterUrl: CEREMONY_MEDIA.ceremony.posterUrl,
    audioUrl: CEREMONY_MEDIA.ceremony.audioUrl,
    isAudioPlaceholder: CEREMONY_MEDIA.ceremony.isAudioPlaceholder,
    musicLabel: CEREMONY_MEDIA.ceremony.musicLabel,
    mediaSource: CEREMONY_MEDIA.ceremony.mediaSource,
    defaultVolume: CEREMONY_MEDIA.ceremony.defaultVolume,
    videoFit: CEREMONY_MEDIA.ceremony.videoFit,
  },
  blessings: {
    sanskritOpening: "॥ श्री गणेशाय नमः ॥",
    heading: "With the Blessings of Our Families",
    messageParagraphs: [
      "विघ्न हरण मंगल करण, श्री गणपति महाराज। प्रथम निमन्त्रण आपको, पूर्ण कीजिए सब काज॥",
      "With the Divine Blessings of Shyam Baba Ji and the Love & Blessings of Our Beloved Grandparents — Smt. Raj Anand & Late Sh. Prem Sagar Anand — we invite you to the Wedding Ceremony of their beloved Son Manan (S/o Smt. Poonam Anand & Sh. Gagan Anand [Sonu]) with Mansi (D/o Smt. Jyoti Sharma & Sh. Ajay Sharma).",
    ],
    specialBlessing:
      "May Shyam Baba Ji and our beloved grandparents shower endless love, harmony, and prosperity upon Manan & Mansi. #SabKaMaAn",
    signature:
      "With best compliments from: All the Anand Family, Dhingra Family, Chhabra Family, Shyam Parivar, Bareja Family, Sardar Mahender Singh Bhalla, Sh. Ajit Kasana, Sh. Rakesh Butola (Deepu), Sh. Manish Kumar, Sh. Parveen Kumar, Sh. Sanjay Sharma, Sh. Naman Anand, Sh. Aman Anand & near and dear ones.",
  },
  events: [
    {
      id: "haldi",
      name: "Haldi",
      sceneTitle: "Haldi Ceremony & Lunch",
      date: "Friday, 22nd January 2027",
      time: "12:00 Noon (Lunch 01:00 PM)",
      venue:
        "Resi. 2231-32, Shora Kothi, Ghanta Ghar, Delhi-110007 (Near Rajdhani Public School)",
      attire: "",
      description: "Golden Moments — Haldi followed by lunch.",
      highlights: [],
      accentColor: "#B7791F",
      badgeBg: "#FEF3C7",
      icon: "haldi",
      ...CEREMONY_MEDIA.haldi,
    },
    {
      id: "mehendi",
      name: "Mehendi",
      sceneTitle: "Mehendi & Dinner",
      date: "Friday, 22nd January 2027",
      time: "06:00 PM (Dinner 07:00 PM)",
      venue:
        "Resi. 2231-32, Shora Kothi, Ghanta Ghar, Delhi-110007 (Near Rajdhani Public School)",
      attire: "",
      description: "Golden Moments — Mehendi followed by dinner.",
      highlights: [],
      accentColor: "#276749",
      badgeBg: "#E6F4EA",
      icon: "mehendi",
      ...CEREMONY_MEDIA.mehendi,
    },
    {
      id: "sangeet",
      name: "Baraat",
      sceneTitle: "Departure of Baraat & Dinner",
      date: "Saturday, 23rd January 2027",
      time: "07:00 PM (Dinner 08:00 PM)",
      venue: "6/11, Vijay Nagar, Double Storey, Delhi-110009",
      attire: "",
      description:
        "Departure of Baraat from Vijay Nagar. Doli: Taaron Ki Chhaon Mein.",
      highlights: [],
      accentColor: "#4A0718",
      badgeBg: "#F9E6EC",
      icon: "sangeet",
      ...CEREMONY_MEDIA.sangeet,
    },
    {
      id: "ceremony",
      name: "Wedding Ceremony",
      sceneTitle: "Manan weds Mansi",
      date: "Saturday, 23rd January 2027",
      time: "Night",
      venue:
        "Shree Laxmi Palace (Shyam Giri Baba Mandir), Shastri Park, Near IT Building",
      attire: "",
      description: "Wedding Ceremony of Manan & Mansi at Shree Laxmi Palace.",
      highlights: [],
      accentColor: "#70152C",
      badgeBg: "#FCE8EC",
      icon: "ceremony",
      ...CEREMONY_MEDIA.ceremony,
    },
    {
      id: "reception",
      name: "Doli & Dinner",
      sceneTitle: "Doli — Taaron Ki Chhaon Mein",
      date: "Saturday, 23rd January 2027",
      time: "Following Ceremony",
      venue:
        "Shree Laxmi Palace (Shyam Giri Baba Mandir), Shastri Park, Near IT Building",
      attire: "",
      description: "Doli ceremony followed by dinner at the wedding venue.",
      highlights: [],
      accentColor: "#8C6726",
      badgeBg: "#F7EFE0",
      icon: "reception",
      ...CEREMONY_MEDIA.reception,
    },
  ],
  gallery: [
    { src: g1, alt: "Bridal portrait in traditional crimson lehenga and gold jewelry", caption: "Bridal Radiance", category: "Portraits", w: 768, h: 1024 },
    { src: g2, alt: "Intricate mehendi henna patterns on hands", caption: "Mehendi Artistry", category: "Rituals", w: 1024, h: 768 },
    { src: g3, alt: "Couple silhouette together at golden sunset", caption: "Golden Hour", category: "Portraits", w: 1024, h: 1024 },
    { src: g4, alt: "Fresh marigold garlands and rose petals", caption: "Marigold & Rose", category: "Rituals", w: 1024, h: 768 },
    { src: g5, alt: "Joyful haldi ceremony celebration", caption: "Haldi Morning", category: "Rituals", w: 768, h: 1024 },
    { src: g6, alt: "Wedding rings resting delicately on rose petals", caption: "Sacred Promise", category: "Ceremony", w: 1024, h: 1024 },
    { src: g7, alt: "Sangeet evening illuminated with warm fairy lights", caption: "Sangeet Lights", category: "Ceremony", w: 1024, h: 768 },
    { src: g8, alt: "Couple smiling and laughing together", caption: "Shared Laughter", category: "Portraits", w: 768, h: 1024 },
    { src: g9, alt: "Floral wedding mandap with flowing ivory drapes", caption: "The Mandap", category: "Ceremony", w: 1024, h: 768 },
  ],
  venue: {
    name: "Shree Laxmi Palace (Shyam Giri Baba Mandir)",
    addressLine: "Shastri Park, Near IT Building",
    cityPostal: "Delhi",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Shree%20Laxmi%20Palace%20Shastri%20Park%20Delhi&t=&z=14&ie=UTF8&iwloc=&output=embed",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=Shree+Laxmi+Palace+Shastri+Park+Delhi",
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Shree+Laxmi+Palace+Shastri+Park+Delhi",
    nearbyHotels: [],
    parkingInfo: "",
    transportationGuidance: "",
    contactPerson: "Gagan Anand (Sonu)",
    contactPhone: "9711560739, 9354291153, 7838661736",
  },
  music: {
    ...CEREMONY_MEDIA.ambient,
  },
  footer: {
    thankYouMessage:
      "Two Souls • One Destiny. With best compliments from All the Anand Family and near & dear ones. We look forward to celebrating with you!",
    familySignoff:
      "From: Gagan Anand (Sonu) · 6/11, Vijay Nagar, Double Storey, Delhi-110009 · Mob: 9711560739, 9354291153, 7838661736",
  },
};