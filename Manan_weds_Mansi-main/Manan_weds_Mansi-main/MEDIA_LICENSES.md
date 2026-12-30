# Media Attribution & License Records

This document tracks licensing, attribution, and Content ID details for every video and music file used in the Royal Palace Wedding Invitation website.

> **Important:** Never assume a stock video or music track is royalty-free or cleared for your use without checking its specific license terms, attribution requirements, and Content ID status.

---

## 1. Ceremony Video Assets (`public/videos/`)

| Ceremony | Filename | Status | Original Source URL | Creator Name | License Type | Download Date | Attribution Requirement | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Haldi | `public/videos/haldi.mp4` | Sample Preview (Placeholder) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | Replace with 1080p+ Haldi turmeric & family celebration clip, then set `isVideoPlaceholder: false` in `src/data/weddingData.ts`. |
| Mehendi | `public/videos/mehendi.mp4` | Sample Preview (Placeholder) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | Replace with 1080p+ Mehendi hand close-up & decor clip, then set `isVideoPlaceholder: false`. |
| Sangeet | `public/videos/sangeet.mp4` | Sample Preview (Placeholder) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | Replace with 1080p+ couple & family dance performance clip, then set `isVideoPlaceholder: false`. |
| Wedding Ceremony | `public/videos/ceremony.mp4` | Sample Preview (Placeholder) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | Replace with 1080p+ bridal rituals, saat pheras & havan clip, then set `isVideoPlaceholder: false`. |
| Reception | `public/videos/reception.mp4` | Sample Preview (Placeholder) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | Replace with 1080p+ couple grand entry & stage celebration clip, then set `isVideoPlaceholder: false`. |

---

## 2. Ceremony & Ambient Music Assets (`public/audio/`)

| Ceremony | Filename | Status | Original Source URL | Creator Name | License Type | Download Date | Attribution Requirement | Content ID Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Haldi | `public/audio/haldi-music.mp3` | Sample Preview (Web Audio) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _Verify before upload_ |
| Mehendi | `public/audio/mehendi-music.mp3` | Sample Preview (Web Audio) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _Verify before upload_ |
| Sangeet | `public/audio/sangeet-music.mp3` | Sample Preview (Web Audio) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _Verify before upload_ |
| Wedding Ceremony | `public/audio/wedding-music.mp3` | Sample Preview (Web Audio) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _Verify before upload_ |
| Reception | `public/audio/reception-music.mp3` | Sample Preview (Web Audio) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _Verify before upload_ |
| Global Ambient (Optional) | `public/audio/ambient-music.mp3` | Sample Preview (Web Audio) | _Pending licensed download_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _Verify before upload_ |

---

## 3. How to Record a Newly Added Asset

When you replace a placeholder file with a downloaded stock video or royalty-free audio file:

1. Check the platform's license page (e.g., Pexels, Pixabay, Mixkit, Free Music Archive, Artlist, Uppbeat, Epidemic Sound) and confirm whether attribution is required and whether YouTube/social Content ID claims apply.
2. Drop the downloaded file into `public/videos/` or `public/audio/` using the matching filename above.
3. Update `CEREMONY_MEDIA` in `src/data/weddingData.ts`:
   - Set `isVideoPlaceholder: false` (for videos) or `isAudioPlaceholder: false` (for music).
   - Set `mediaSource` to the creator & license summary (e.g., `"Pixabay License — Creator Name"`).
4. Fill in the corresponding row in the tables above with all 7 fields (Filename, Original source URL, Creator name, License type, Download date, Attribution requirement, and Content ID status).
