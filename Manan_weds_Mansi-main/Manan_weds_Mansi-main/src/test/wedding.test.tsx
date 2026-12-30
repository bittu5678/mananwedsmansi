import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act, within, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Wedding from "@/pages/Wedding";
import { EventsSection } from "@/components/wedding/EventsSection";
import { ThemeProvider } from "@/context/ThemeContext";
import { CEREMONY_MEDIA, WEDDING_DATA } from "@/data/weddingData";
import { useCeremonyAudio } from "@/lib/ceremonyAudio";
import {
  buildWeddingWishMessage,
  buildWhatsAppClickToChatUrl,
  validateAndFormatWhatsAppNumber,
} from "@/lib/whatsappWishes";

const renderWedding = () =>
  render(
    <ThemeProvider>
      <MemoryRouter>
        <Wedding />
      </MemoryRouter>
    </ThemeProvider>
  );

describe("Royal Palace Wedding Invitation Website", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
    Element.prototype.scrollIntoView = vi.fn();
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("configures centralized CEREMONY_MEDIA paths and placeholder flags for all ceremonies", () => {
    expect(CEREMONY_MEDIA.haldi.videoUrl).toBe("/videos/haldi.mp4");
    expect(CEREMONY_MEDIA.haldi.audioUrl).toBe("/audio/haldi-music.mp3");
    expect(CEREMONY_MEDIA.mehendi.videoUrl).toBe("/videos/mehendi.mp4");
    expect(CEREMONY_MEDIA.mehendi.audioUrl).toBe("/audio/mehendi-music.mp3");
    expect(CEREMONY_MEDIA.sangeet.videoUrl).toBe("/videos/sangeet.mp4");
    expect(CEREMONY_MEDIA.sangeet.audioUrl).toBe("/audio/sangeet-music.mp3");
    expect(CEREMONY_MEDIA.ceremony.videoUrl).toBe("/videos/ceremony.mp4");
    expect(CEREMONY_MEDIA.ceremony.audioUrl).toBe("/audio/wedding-music.mp3");
    expect(CEREMONY_MEDIA.reception.videoUrl).toBe("/videos/reception.mp4");
    expect(CEREMONY_MEDIA.reception.audioUrl).toBe("/audio/reception-music.mp3");

    for (const key of ["haldi", "mehendi", "sangeet", "ceremony", "reception"] as const) {
      expect(CEREMONY_MEDIA[key].isVideoPlaceholder).toBe(true);
      expect(CEREMONY_MEDIA[key].isAudioPlaceholder).toBe(true);
      expect(CEREMONY_MEDIA[key].posterUrl).toBeTruthy();
      expect(CEREMONY_MEDIA[key].mediaSource).toContain("Sample Preview");
    }
  });

  it(
    "opens Royal Envelope, plays 6-scene Bride & Groom entrance, enters wedding celebration without music autoplay, and supports Replay Entrance",
    () => {
      vi.useFakeTimers();
      renderWedding();

      // 1. Royal Envelope Opening
      expect(screen.getByRole("dialog", { name: /Royal Wedding Envelope/i })).toBeInTheDocument();
      expect(screen.getByText(/A Royal Invitation/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Open Your Invitation/i }));
      act(() => {
        vi.advanceTimersByTime(1800);
      });

      // 2. Preserved Bride & Groom Cinematic Entrance
      const welcomeDialog = screen.getByRole("dialog", {
        name: /Wedding Invitation Welcome Screen/i,
      });
      expect(welcomeDialog).toBeInTheDocument();
      expect(within(welcomeDialog).getByText(/A Celebration of Love/i)).toBeInTheDocument();
      expect(screen.getByAltText(/Vikram in royal ivory sherwani/i)).toBeInTheDocument();
      expect(screen.getByAltText(/Anjali in traditional red bridal lehenga/i)).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(5600);
      });

      expect(screen.getByText(/Together Forever/i)).toBeInTheDocument();
      expect(screen.getByText(/Two Souls, One Beautiful Journey/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Enter Wedding Celebration/i }));
      act(() => {
        vi.advanceTimersByTime(700);
      });

      expect(
        screen.queryByRole("dialog", { name: /Wedding Invitation Welcome Screen/i })
      ).not.toBeInTheDocument();
      expect(window.sessionStorage.getItem("wedding_welcome_seen")).toBe("true");
      // Music player mounts paused (no autoplay) with volume & mute controls
      expect(screen.getByRole("button", { name: /Play Ceremonial Ambient/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/Ceremonial Ambient volume/i)).toBeInTheDocument();

      // Replay Entrance returns to Royal Envelope cleanly
      fireEvent.click(screen.getByRole("button", { name: /Replay Entrance/i }));
      expect(screen.getByRole("dialog", { name: /Royal Wedding Envelope/i })).toBeInTheDocument();
    },
    15000
  );

  it(
    "renders Royal Mandap, Family Blessings, all 5 interactive Events video/music modals, Travel Guide, and removes Story, Guestbook, and RSVP",
    async () => {
      window.sessionStorage.setItem("wedding_welcome_seen", "true");
      renderWedding();

      // Verify removed sections are completely absent
      expect(screen.queryByRole("heading", { name: /Our Story/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: /Digital Guestbook/i })).not.toBeInTheDocument();
      expect(screen.queryByText(/warm wishes & aashirwad/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/be our guest/i)).not.toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: /^RSVP$/i })).not.toBeInTheDocument();
      expect(document.getElementById("story")).toBeNull();
      expect(document.getElementById("guestbook")).toBeNull();
      expect(document.getElementById("rsvp")).toBeNull();

      // Verify every top nav target exists in DOM
      for (const sectionId of [
        "home",
        "invitation",
        "mandap",
        "events",
        "gallery",
        "location",
        "wishes",
      ]) {
        expect(document.getElementById(sectionId)).not.toBeNull();
      }

      // Royal Mandap 7-Phera Interactive Ceremony, Family Blessings & Animated Royal Invitation Card
      expect(screen.getByRole("heading", { name: /Vedic Pheras & Sacred Fire/i })).toBeInTheDocument();
      expect(screen.getByText(/Phera 1 of 7/i)).toBeInTheDocument();

      // Pause & resume controls
      fireEvent.click(screen.getByRole("button", { name: /Pause pheras animation/i }));
      expect(screen.getByRole("button", { name: /Play pheras animation/i })).toBeInTheDocument();

      // Jump to 7th phera -> illuminates all 7 symbols and shows completion message
      fireEvent.click(screen.getByRole("button", { name: /Phera 7:/i }));
      expect(
        screen.getAllByText(/Seven Sacred Vows, One Lifetime of Togetherness\./i).length
      ).toBeGreaterThanOrEqual(2);

      // Replay Pheras resets to Phera 1 of 7
      fireEvent.click(screen.getByRole("button", { name: /Replay seven pheras ceremony/i }));
      expect(screen.getByText(/Phera 1 of 7/i)).toBeInTheDocument();

      expect(
        screen.getByRole("heading", { name: /With the Blessings of Our Families/i })
      ).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /Wedding Invitation/i })).toBeInTheDocument();
      expect(
        screen.getByText(/We are delighted to invite you to the wedding ceremony of/i)
      ).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /Sacred Ganesh Ji Emblem/i })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Replay Invitation Card/i })
      ).toBeInTheDocument();

      // All 5 interactive events and their ceremony titles
      for (const eventName of ["Haldi", "Mehendi", "Sangeet", "Wedding Ceremony", "Reception"]) {
        expect(screen.getByRole("heading", { name: eventName })).toBeInTheDocument();
      }
      expect(screen.getByText(/Haldi – A Day Full of Happiness/i)).toBeInTheDocument();
      expect(screen.getByText(/Mehendi – A Celebration of Love/i)).toBeInTheDocument();
      expect(screen.getByText(/Sangeet – Music, Dance & Celebration/i)).toBeInTheDocument();
      expect(screen.getByText(/Reception – Celebrating Togetherness/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Watch Celebration/i)).toHaveLength(5);
      expect(screen.getAllByText(/Play Sample Preview/i)).toHaveLength(6);

      // Open Haldi Celebration modal and test Play/Pause/Replay/Mute/Volume video + audio controls
      fireEvent.click(screen.getByRole("button", { name: /^Haldi\b/i }));
      expect(
        await screen.findByText(/Celebration Highlights/i, {}, { timeout: 5000 })
      ).toBeInTheDocument();
      const modal = screen.getByRole("dialog");
      expect(within(modal).getByText(/Marigold phoolon ki holi/i)).toBeInTheDocument();
      expect(within(modal).getByText(/Haldi · Sample Preview/i)).toBeInTheDocument();
      expect(within(modal).getAllByText(/Sample Preview/i).length).toBeGreaterThanOrEqual(2);
      expect(
        within(modal).getByRole("button", { name: /Play Haldi Folk Melody/i })
      ).toBeInTheDocument();

      fireEvent.click(within(modal).getByRole("button", { name: /^Play celebration video$/i }));
      expect(
        await within(modal).findByRole("button", { name: /^Pause celebration video$/i })
      ).toBeInTheDocument();

      fireEvent.click(within(modal).getByRole("button", { name: /^Pause celebration video$/i }));
      expect(
        within(modal).getByRole("button", { name: /^Play celebration video$/i })
      ).toBeInTheDocument();

      fireEvent.click(within(modal).getByRole("button", { name: /^Replay celebration video$/i }));
      expect(
        await within(modal).findByRole("button", { name: /^Pause celebration video$/i })
      ).toBeInTheDocument();

      const muteVideoBtn = within(modal).getByRole("button", { name: /Mute Haldi video/i });
      fireEvent.click(muteVideoBtn);
      expect(
        within(modal).getByRole("button", { name: /Unmute Haldi video/i })
      ).toBeInTheDocument();

      const videoVolumeSlider = within(modal).getByLabelText(/Haldi video volume/i);
      fireEvent.change(videoVolumeSlider, { target: { value: "50" } });
      expect(
        within(modal).getByRole("button", { name: /Mute Haldi video/i })
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Close Celebration/i }));

      // Open Mehendi Celebration modal and test audio controls
      fireEvent.click(screen.getByRole("button", { name: /^Mehendi\b/i }));
      expect(await screen.findByText(/Mehendi · Sample Preview/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Play Mehendi Garden Strings/i })
      ).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: /Close Celebration/i }));

      // Open Sangeet Celebration modal and test audio controls
      fireEvent.click(screen.getByRole("button", { name: /^Sangeet\b/i }));
      expect(await screen.findByText(/Sangeet · Sample Preview/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Play Sangeet Celebration Rhythm/i })
      ).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: /Close Celebration/i }));

      // Open Wedding Ceremony Celebration modal (includes shortcut to full #mandap)
      fireEvent.click(screen.getByRole("button", { name: /^Wedding Ceremony\b/i }));
      expect(await screen.findByText(/Wedding Ceremony · Sample Preview/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Open Full Sacred Mandap/i })).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: /Close Celebration/i }));

      // Open Reception Celebration modal and verify Full-Screen Cinema toggle
      fireEvent.click(screen.getByRole("button", { name: /^Reception\b/i }));
      expect(await screen.findByText(/Reception · Sample Preview/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Play Royal Reception Melody/i })
      ).toBeInTheDocument();

      const fsBtn = screen.getByRole("button", { name: /Enter full-screen cinema/i });
      fireEvent.click(fsBtn);
      expect(
        screen.getByRole("button", { name: /Exit full-screen cinema/i })
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Close Celebration/i }));

      // Live video thumbnails exist for all 5 ceremonies
      expect(screen.getAllByLabelText(/ceremony video thumbnail/i)).toHaveLength(5);

      // Travel Guide actions + empty optional fields hidden
      expect(screen.getByRole("link", { name: /Get Directions/i })).toHaveAttribute(
        "href",
        expect.stringContaining("google.com/maps/dir")
      );
      expect(screen.getByRole("link", { name: /Open in Google Maps/i })).toHaveAttribute(
        "href",
        expect.stringContaining("google.com/maps/search")
      );
      expect(screen.getByRole("button", { name: /Copy Address/i })).toBeInTheDocument();
      expect(screen.queryByText(/Nearby Accommodations/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Travel Assistance Contact/i)).not.toBeInTheDocument();
    },
    15000
  );

  it(
    "coordinates audio so only one ceremony, video audio, or ambient track plays at a time and pauses on modal close",
    async () => {
      window.sessionStorage.setItem("wedding_welcome_seen", "true");
      renderWedding();

      // Start global ambient music
      const playGlobalBtn = screen.getByRole("button", { name: /Play Ceremonial Ambient/i });
      fireEvent.click(playGlobalBtn);
      expect(
        screen.getByRole("button", { name: /Pause Ceremonial Ambient/i })
      ).toBeInTheDocument();

      // Start Sacred Shehnai & Pheras in Mandap -> should automatically pause global ambient music
      const playMandapAudioBtn = screen.getByRole("button", {
        name: /Play Sacred Shehnai & Pheras/i,
      });
      fireEvent.click(playMandapAudioBtn);
      expect(
        screen.getByRole("button", { name: /Pause Sacred Shehnai & Pheras/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Play Ceremonial Ambient/i })
      ).toBeInTheDocument();

      // Open Haldi modal and play Haldi Folk Melody -> should automatically pause Mandap audio
      fireEvent.click(screen.getByRole("button", { name: /^Haldi\b/i }));
      const playHaldiAudioBtn = await screen.findByRole(
        "button",
        { name: /Play Haldi Folk Melody/i },
        { timeout: 5000 }
      );
      fireEvent.click(playHaldiAudioBtn);
      expect(
        screen.getByRole("button", { name: /Pause Haldi Folk Melody/i })
      ).toBeInTheDocument();

      // Playing unmuted video in the same modal automatically stops Haldi music
      const modal = screen.getByRole("dialog");
      fireEvent.click(within(modal).getByRole("button", { name: /^Play celebration video$/i }));
      expect(
        await within(modal).findByRole("button", { name: /^Pause celebration video$/i })
      ).toBeInTheDocument();
      expect(
        within(modal).getByRole("button", { name: /Play Haldi Folk Melody/i })
      ).toBeInTheDocument();

      // Closing modal stops media cleanly and leaves Mandap paused
      fireEvent.click(screen.getByRole("button", { name: /Close Celebration/i }));
      expect(
        screen.getByRole("button", { name: /Play Sacred Shehnai & Pheras/i })
      ).toBeInTheDocument();
    },
    15000
  );

  it("falls back to Sample Preview melody when a configured MP3 fails to load", async () => {
    const fakeAudio = {
      loop: false,
      preload: "none",
      volume: 0.7,
      muted: false,
      play: vi.fn().mockRejectedValue(new Error("404 Not Found")),
      pause: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as HTMLAudioElement;

    vi.spyOn(window, "Audio").mockImplementation(() => fakeAudio);

    const { result } = renderHook(() =>
      useCeremonyAudio({
        playerId: "test-missing-audio",
        eventType: "haldi",
        configuredAudioUrl: "/audio/missing-track.mp3",
        isAudioPlaceholder: false,
        defaultVolume: 0.7,
      })
    );

    expect(result.current.audioSourceType).toBe("configured");

    await act(async () => {
      await result.current.play();
    });

    expect(result.current.audioSourceType).toBe("placeholder");
    expect(result.current.audioError).toMatch(/missing-track\.mp3.*Sample Preview/i);
  });

  it("allows independent ceremony replacement without breaking other ceremonies and never labels missing videos as real media", async () => {
    const customEvents = WEDDING_DATA.events.map((ev) =>
      ev.id === "haldi"
        ? {
            ...ev,
            videoUrl: "/videos/custom-haldi.mp4",
            isVideoPlaceholder: false,
            mediaSource: "Pexels License — Test Creator",
          }
        : ev
    );

    render(
      <EventsSection
        events={customEvents}
        groomName="Vikram"
        brideName="Anjali"
        onNavigateVenue={vi.fn()}
        onNavigateMandap={vi.fn()}
      />
    );

    // Haldi now displays Play Video while the other 4 ceremonies remain Sample Preview
    expect(screen.getAllByText(/Play Sample Preview/i)).toHaveLength(4);
    expect(screen.getByText(/^Play Video$/i)).toBeInTheDocument();

    // Open Haldi modal -> displays real attribution, then simulate missing video file error
    fireEvent.click(screen.getByRole("button", { name: /^Haldi\b/i }));
    const modal = await screen.findByRole("dialog", {}, { timeout: 5000 });
    expect(within(modal).getByText(/Haldi Ceremony Film · Pexels License/i)).toBeInTheDocument();

    const videoEl = within(modal).getByLabelText(/Haldi wedding video player/i);
    fireEvent.error(videoEl);

    expect(within(modal).getByText(/^File Missing$/i)).toBeInTheDocument();
    expect(within(modal).getByText(/Video file missing or unavailable/i)).toBeInTheDocument();
    expect(within(modal).queryByText(/Haldi Ceremony Film/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Close Celebration/i }));

    // Mehendi still opens cleanly with Sample Preview and its own music label
    fireEvent.click(screen.getByRole("button", { name: /^Mehendi\b/i }));
    const mehendiModal = await screen.findByRole("dialog", {}, { timeout: 5000 });
    expect(within(mehendiModal).getByText(/Mehendi · Sample Preview/i)).toBeInTheDocument();
    expect(
      within(mehendiModal).getByRole("button", { name: /Play Mehendi Garden Strings/i })
    ).toBeInTheDocument();
  });

  it("validates and formats WhatsApp numbers and builds exact click-to-chat URLs without hardcoded recipients", () => {
    const formattedIn = validateAndFormatWhatsAppNumber("+91", "098765-43210", "Recipient");
    expect(formattedIn).toEqual({
      ok: true,
      countryCode: "+91",
      localDigits: "9876543210",
      e164Digits: "919876543210",
      displayNumber: "+919876543210",
    });

    const formattedUk = validateAndFormatWhatsAppNumber("+44", "7911 123456", "Sender");
    expect(formattedUk).toEqual({
      ok: true,
      countryCode: "+44",
      localDigits: "7911123456",
      e164Digits: "447911123456",
      displayNumber: "+447911123456",
    });

    expect(validateAndFormatWhatsAppNumber("+91", "123", "Recipient").ok).toBe(false);
    expect(validateAndFormatWhatsAppNumber("+91", "+919876543210", "Recipient").ok).toBe(false);
    expect(validateAndFormatWhatsAppNumber("+91", "0000000000", "Recipient").ok).toBe(false);

    const msg = buildWeddingWishMessage({
      guestName: "Ramesh Uncle",
      coupleLabel: "Vikram & Anjali",
      wish: "Wishing you lifetime joy!",
    });
    expect(msg).toBe(
      "Hello! I am Ramesh Uncle.\nMy wishes for Vikram & Anjali:\nWishing you lifetime joy!"
    );

    const url1 = buildWhatsAppClickToChatUrl("919876543210", msg);
    const url2 = buildWhatsAppClickToChatUrl("447911123456", msg);
    expect(url1).toBe(
      `https://wa.me/919876543210?text=${encodeURIComponent(msg)}`
    );
    expect(url2).toBe(
      `https://wa.me/447911123456?text=${encodeURIComponent(msg)}`
    );
    expect(url1).not.toBe(url2);
  });

  it(
    "validates both WhatsApp numbers, opens dynamic wa.me URL for any chosen recipient, shows honest manual-send guidance, and keeps numbers private",
    async () => {
      window.sessionStorage.setItem("wedding_welcome_seen", "true");

      const clickedUrls: string[] = [];
      const originalClick = HTMLAnchorElement.prototype.click;
      vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
        this: HTMLAnchorElement
      ) {
        if (this.href.startsWith("https://wa.me/")) {
          clickedUrls.push(this.href);
          return;
        }
        originalClick.call(this);
      });

      const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith("/api/media/config")) {
          return new Response(JSON.stringify({ overrides: {} }), { status: 200 });
        }
        if (url.endsWith("/api/wishes") && (!init?.method || init.method === "GET")) {
          return new Response(JSON.stringify({ persistenceReady: true, wishes: [] }), {
            status: 200,
          });
        }
        if (url.endsWith("/api/wishes") && init?.method === "POST") {
          return new Response(
            JSON.stringify({
              ok: true,
              wish: {
                id: "wish-1",
                name: "Ramesh Uncle",
                wish: "May your life together overflow with happiness and blessings!",
                createdAt: "2026-12-01T10:00:00.000Z",
              },
            }),
            { status: 201, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      });

      vi.stubGlobal("fetch", fetchMock);
      renderWedding();

      const wishesSection = document.getElementById("wishes") as HTMLElement;
      expect(
        within(wishesSection).getByRole("heading", { name: /Send Your Wishes ❤️/i })
      ).toBeInTheDocument();

      // Recipient number starts empty (no hardcoded recipient)
      const recipientInput = within(wishesSection).getByLabelText(
        /Recipient WhatsApp Number/i
      ) as HTMLInputElement;
      expect(recipientInput.value).toBe("");

      // Empty submit validates Guest Name, Sender number, Recipient number, and Wishes
      fireEvent.click(within(wishesSection).getByRole("button", { name: /Send on WhatsApp/i }));
      expect(within(wishesSection).getByText(/Please enter your name/i)).toBeInTheDocument();
      expect(
        within(wishesSection).getByText(/Please enter a valid Sender's WhatsApp number/i)
      ).toBeInTheDocument();
      expect(
        within(wishesSection).getByText(/Please enter a valid Recipient WhatsApp number/i)
      ).toBeInTheDocument();
      expect(
        within(wishesSection).getByText(/Please write your wedding wishes/i)
      ).toBeInTheDocument();
      expect(clickedUrls).toHaveLength(0);

      // Invalid phone numbers are rejected
      fireEvent.change(within(wishesSection).getByLabelText(/Guest Name/i), {
        target: { value: "Ramesh Uncle" },
      });
      fireEvent.change(within(wishesSection).getByLabelText(/Sender's WhatsApp Number/i), {
        target: { value: "12ab" },
      });
      fireEvent.change(recipientInput, {
        target: { value: "999" },
      });
      fireEvent.change(within(wishesSection).getByLabelText(/Wedding Wishes/i), {
        target: { value: "May your life together overflow with happiness and blessings!" },
      });
      fireEvent.click(within(wishesSection).getByRole("button", { name: /Send on WhatsApp/i }));
      expect(
        within(wishesSection).getByText(/Please enter digits only for Sender's WhatsApp number/i)
      ).toBeInTheDocument();
      expect(
        within(wishesSection).getByText(/Please enter a valid 6 to 15 digit Recipient WhatsApp number/i)
      ).toBeInTheDocument();
      expect(clickedUrls).toHaveLength(0);

      // Valid submission for Recipient #1 (+91)
      fireEvent.change(within(wishesSection).getByLabelText(/Sender Country Code/i), {
        target: { value: "+44" },
      });
      fireEvent.change(within(wishesSection).getByLabelText(/Sender's WhatsApp Number/i), {
        target: { value: "7911 123456" },
      });
      fireEvent.change(within(wishesSection).getByLabelText(/Recipient Country Code/i), {
        target: { value: "+91" },
      });
      fireEvent.change(recipientInput, {
        target: { value: "098765 43210" },
      });

      fireEvent.click(within(wishesSection).getByRole("button", { name: /Send on WhatsApp/i }));

      const expectedMessage =
        "Hello! I am Ramesh Uncle.\nMy wishes for Vikram & Anjali:\nMay your life together overflow with happiness and blessings!";
      const expectedUrl1 = `https://wa.me/919876543210?text=${encodeURIComponent(expectedMessage)}`;

      expect(clickedUrls).toHaveLength(1);
      expect(clickedUrls[0]).toBe(expectedUrl1);
      expect(
        within(wishesSection).getByText(
          /WhatsApp is opening\. Please press Send to deliver your wishes\./i
        )
      ).toBeInTheDocument();
      expect(
        within(wishesSection).queryByText(/wishes have been sent/i)
      ).not.toBeInTheDocument();
      expect(
        within(wishesSection).getByRole("link", { name: /Open WhatsApp Chat/i })
      ).toHaveAttribute("href", expectedUrl1);

      // Guest can immediately enter a DIFFERENT recipient number (+1)
      fireEvent.change(within(wishesSection).getByLabelText(/Recipient Country Code/i), {
        target: { value: "+1" },
      });
      fireEvent.change(recipientInput, {
        target: { value: "(415) 555-0199" },
      });
      fireEvent.click(within(wishesSection).getByRole("button", { name: /Send on WhatsApp/i }));

      const expectedUrl2 = `https://wa.me/14155550199?text=${encodeURIComponent(expectedMessage)}`;
      expect(clickedUrls).toHaveLength(2);
      expect(clickedUrls[1]).toBe(expectedUrl2);
      expect(
        within(wishesSection).getByRole("link", { name: /Open WhatsApp Chat/i })
      ).toHaveAttribute("href", expectedUrl2);

      // Optional Save to Blessings Wall keeps sender & recipient numbers private
      const saveWallBtn = await within(wishesSection).findByRole("button", {
        name: /Also Save to Blessings Wall/i,
      });
      fireEvent.click(saveWallBtn);
      expect(
        await within(wishesSection).findByText(/Saved to Blessings Wall/i)
      ).toBeInTheDocument();
      const blessingsWall = within(wishesSection).getByLabelText(/Shared wedding wishes/i);
      expect(
        within(blessingsWall).getByText(
          /May your life together overflow with happiness and blessings!/i
        )
      ).toBeInTheDocument();
      expect(within(blessingsWall).queryByText(/7911\s*123456/i)).not.toBeInTheDocument();
      expect(within(blessingsWall).queryByText(/98765/i)).not.toBeInTheDocument();
    },
    15000
  );

  it("supports Light Mode and Dark Mode toggle with localStorage persistence and system fallback", () => {
    window.sessionStorage.setItem("wedding_welcome_seen", "true");
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-color-scheme: dark)",
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
    );

    const { unmount } = renderWedding();
    // Respects prefers-color-scheme: dark on first visit
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    const toLightBtn = screen.getByRole("button", { name: /Switch to light mode/i });
    fireEvent.click(toLightBtn);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(window.localStorage.getItem("royal_wedding_theme")).toBe("light");

    fireEvent.click(screen.getByRole("button", { name: /Switch to dark mode/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(window.localStorage.getItem("royal_wedding_theme")).toBe("dark");
    unmount();

    // Restores saved dark preference even if system is light
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation(() => ({
        matches: false,
        media: "",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
    );
    document.documentElement.classList.remove("dark");
    renderWedding();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it(
    "supports Couple Memories gallery category filtering and Lightbox Escape close",
    () => {
      window.sessionStorage.setItem("wedding_welcome_seen", "true");
      renderWedding();

      expect(screen.getByRole("heading", { name: /Couple Memories/i })).toBeInTheDocument();

      // Filter by Portraits category (3 photos)
      fireEvent.click(screen.getByRole("button", { name: /^Portraits$/i }));
      const firstPhotoBtn = screen.getByRole("button", { name: /Open photo 1 of 3:/i });
      fireEvent.click(firstPhotoBtn);

      expect(screen.getByRole("dialog", { name: /Photo 1 of 3:/i })).toBeInTheDocument();
      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.queryByRole("dialog", { name: /Photo 1 of 3:/i })).not.toBeInTheDocument();
    },
    15000
  );

  it(
    "protects Owner Media Studio behind authentication and manages all 5 ceremonies independently",
    async () => {
      window.sessionStorage.setItem("wedding_welcome_seen", "true");

      const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const authHeader =
          (init?.headers as Record<string, string> | undefined)?.Authorization ?? "";

        if (url.endsWith("/api/media/config")) {
          return new Response(
            JSON.stringify({
              storageProvider: "local",
              cloudConfigured: false,
              bucketName: "wedding-media",
              overrides: {},
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        if (url.endsWith("/api/media/auth/status")) {
          return new Response(
            JSON.stringify({
              authMode: "claimed",
              authenticated: authHeader === "Bearer valid-owner-token",
              storageProvider: "local",
              cloudConfigured: false,
              bucketName: "wedding-media",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        if (url.endsWith("/api/media/auth/login")) {
          const body = JSON.parse(String(init?.body ?? "{}")) as { passcode?: string };
          if (body.passcode === "royal-palace-2026") {
            return new Response(
              JSON.stringify({ token: "valid-owner-token" }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          }
          return new Response(
            JSON.stringify({ error: "Invalid owner passcode." }),
            { status: 401, headers: { "Content-Type": "application/json" } }
          );
        }

        if (url.endsWith("/api/media/save")) {
          return new Response(
            JSON.stringify({
              overrides: {
                sangeet: {
                  musicLabel: "Custom Sangeet Dhol Mix",
                  mediaSource: "Family Studio Audio",
                },
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      });

      vi.stubGlobal("fetch", fetchMock);

      renderWedding();

      // Open Owner Media Studio from footer button
      fireEvent.click(screen.getByRole("button", { name: /Owner Media Studio/i }));
      const studioDialog = await screen.findByRole("dialog");

      // Unauthenticated visitor sees auth gate, not upload tabs
      expect(
        await within(studioDialog).findByText(/Owner Authentication Required/i)
      ).toBeInTheDocument();
      expect(within(studioDialog).queryByRole("tablist")).not.toBeInTheDocument();

      // Wrong passcode rejected
      fireEvent.change(within(studioDialog).getByLabelText(/Owner Passcode/i), {
        target: { value: "wrong-pass" },
      });
      fireEvent.click(within(studioDialog).getByRole("button", { name: /Unlock Media Studio/i }));
      expect(
        await within(studioDialog).findByText(/Invalid owner passcode\./i)
      ).toBeInTheDocument();

      // Valid passcode unlocks all 5 independent ceremony tabs
      fireEvent.change(within(studioDialog).getByLabelText(/Owner Passcode/i), {
        target: { value: "royal-palace-2026" },
      });
      fireEvent.click(within(studioDialog).getByRole("button", { name: /Unlock Media Studio/i }));

      const tablist = await within(studioDialog).findByRole("tablist");
      for (const tabName of ["Haldi", "Mehendi", "Sangeet", "Wedding", "Reception"]) {
        expect(within(tablist).getByRole("tab", { name: tabName })).toBeInTheDocument();
      }

      // Switch to Sangeet tab and save custom track details
      fireEvent.click(within(tablist).getByRole("tab", { name: "Sangeet" }));
      fireEvent.change(within(studioDialog).getByLabelText(/Display Song Title/i), {
        target: { value: "Custom Sangeet Dhol Mix" },
      });
      fireEvent.click(within(studioDialog).getByRole("button", { name: /Save Track Details/i }));
      expect(
        await within(studioDialog).findByText(/Updated track details for Sangeet\./i)
      ).toBeInTheDocument();

      // Sign out returns to auth gate
      fireEvent.click(within(studioDialog).getByRole("button", { name: /Sign Out/i }));
      expect(
        await within(studioDialog).findByText(/Owner Authentication Required/i)
      ).toBeInTheDocument();

      vi.unstubAllGlobals();
    },
    15000
  );
});
