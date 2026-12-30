# Royal Palace Wedding Invitation

A royal palace Indian wedding invitation website featuring a sealed envelope opening, cinematic bride & groom entrance, wedding countdown, animated invitation card, Vedic Pheras showcase, interactive ceremony video & music theater (Haldi, Mehendi, Sangeet, Wedding Ceremony, Reception), photo gallery & lightbox, travel guide, Light & Dark Mode theme switcher, **Send Your Wishes ❤️**, and a protected **Owner Media Studio** for uploading real couple videos and songs.

---

## 1. Five Photorealistic Ceremony Video Assets Required

Actual AI-generated MP4 videos cannot be synthesized inside this coding environment. Generate or supply five photorealistic 1080p+ `.mp4` ceremony films (no cartoons, anime, or static slideshows) and either upload them via the **Owner Media Studio** or place them in `public/videos/`:

1. **`public/videos/haldi.mp4`** — Photorealistic Indian bride and groom in traditional yellow outfits, family members applying haldi, natural human expressions, marigold decorations, flower petals, and royal palace surroundings.
2. **`public/videos/mehendi.mp4`** — Photorealistic bride getting mehendi applied, close-up shots of henna designs, hands, bridal details, natural movement, and floral garden decor.
3. **`public/videos/sangeet.mp4`** — Photorealistic bride and groom dancing, joyful family performances, warm stage lighting, and smooth cinematic camera movement.
4. **`public/videos/ceremony.mp4`** — Photorealistic Indian bride and groom at the floral mandap performing Varmala, sacred havan fire rituals, and seven pheras in traditional wedding attire.
5. **`public/videos/reception.mp4`** — Photorealistic royal bride and groom grand stage entrance, elegant palace lighting, flower shower, and candid celebration moments.

---

## 2. Persistent Cloud Storage Setup (Supabase Storage + Vercel)

To make custom couple uploads persist across devices, deployments, and Vercel serverless restarts, configure **Supabase Storage**:

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. In **Storage**, create a public bucket named `wedding-media` (or let the server auto-create it using the service role key on first upload).
3. Copy your project URL and **Service Role Key** from **Project Settings -> API**.
4. Configure the following environment variables (locally in `.env` and in **Vercel -> Project Settings -> Environment Variables**):

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_STORAGE_BUCKET=wedding-media
SUPABASE_WISHES_BUCKET=wedding-wishes
WEDDING_OWNER_PASSCODE=your-private-owner-passcode
```

- **Security note**: Never expose `SUPABASE_SERVICE_ROLE_KEY` or `WEDDING_OWNER_PASSCODE` with a `VITE_` prefix. Both stay strictly on the server (`/api/media/*` and `/api/wishes` via `server.ts` locally and `api/index.ts` on Vercel).
- **Private guest wishes storage**: Guest wishes submitted through **Send Your Wishes ❤️** store mobile numbers privately inside the non-public `SUPABASE_WISHES_BUCKET` (`wedding-wishes`) on Supabase Storage when configured, and public endpoints never expose mobile numbers.
- **Local preview fallback**: When Supabase environment variables are not set during local Node development (`npm run dev`), media uploads and wishes are persisted locally under `.data/`. On Vercel, Supabase Storage credentials are required for permanent cloud uploads and wish submissions.
- **First-run owner claim**: If `WEDDING_OWNER_PASSCODE` is unset in preview, the **Owner Media Studio** prompts you to create an initial owner passcode (minimum 8 characters, hashed with `scrypt`). Always set `WEDDING_OWNER_PASSCODE` in Vercel before deploying publicly.

---

## 3. Uploading Videos & Songs via Owner Media Studio (Recommended)

1. Scroll to the footer of the wedding site and click **Owner Media Studio**.
2. Sign in with your `WEDDING_OWNER_PASSCODE` (or create it on first run in preview).
3. Select any ceremony tab independently (**Haldi**, **Mehendi**, **Sangeet**, **Wedding**, or **Reception**).
4. **Video (`.mp4`, `.webm`, `.mov` up to 150 MB)**:
   - Select a video file to preview it directly inside the studio before saving.
   - Click **Upload & Save Video** and monitor the upload progress bar until saved to Supabase Storage.
5. **Music (`.mp3`, `.wav`, `.ogg`, `.m4a` up to 30 MB)**:
   - Edit **Display Song Title** and **Attribution / Credit Note**, or select a song file and listen in the built-in audio preview player before saving.
   - Click **Upload & Save Song** to store the track persistently.
6. Click **Reset Video**, **Reset Song**, or **Reset Ceremony** at any time to revert back to the built-in **Sample Preview** fallback.

---

## 4. Exact Expected Local Fallback Paths (`src/data/weddingData.ts`)

All default fallbacks are configured centrally in `CEREMONY_MEDIA` inside `src/data/weddingData.ts`:

| Ceremony (`CEREMONY_MEDIA` key) | Video File (`public/videos/`) | Audio File (`public/audio/`) | Default Music Label | Poster Thumbnail (`src/assets/images/`) |
| --- | --- | --- | --- | --- |
| **Haldi** (`haldi`) | `public/videos/haldi.mp4` | `public/audio/haldi-music.mp3` | `Haldi Folk Melody` | `haldi_ceremony_cinema_1795608185200.jpg` |
| **Mehendi** (`mehendi`) | `public/videos/mehendi.mp4` | `public/audio/mehendi-music.mp3` | `Mehendi Garden Strings` | `mehendi_ceremony_cinema_1795608187030.jpg` |
| **Sangeet** (`sangeet`) | `public/videos/sangeet.mp4` | `public/audio/sangeet-music.mp3` | `Sangeet Celebration Rhythm` | `sangeet_ceremony_cinema_1795608187230.jpg` |
| **Wedding Ceremony & Mandap** (`ceremony`) | `public/videos/ceremony.mp4` | `public/audio/wedding-music.mp3` | `Sacred Shehnai & Pheras` | `wedding_pheras_cinema_1795608186531.jpg` |
| **Reception** (`reception`) | `public/videos/reception.mp4` | `public/audio/reception-music.mp3` | `Royal Reception Melody` | `reception_ceremony_cinema_1795608188981.jpg` |
| **Background Ambient (Optional)** (`ambient`) | — | `public/audio/ambient-music.mp3` | `Ceremonial Ambient` | — |

If replacing files directly in the repository instead of uploading via the studio:
1. Place `.mp4` files in `public/videos/` and `.mp3` files in `public/audio/` using the exact names above.
2. Set `isVideoPlaceholder: false` and `isAudioPlaceholder: false` in `CEREMONY_MEDIA`.
3. Record license, source URL, creator, attribution, and Content ID details in [`MEDIA_LICENSES.md`](./MEDIA_LICENSES.md).

---

## 5. Development, Testing & Production Build

```bash
npm run dev       # Start full-stack Express + Vite server on port 3000
npx tsc --noEmit  # Type-check frontend and server TypeScript
npm run lint      # Run ESLint
npm test          # Run Vitest unit & integration suite
npm run build     # Build Vite production bundle
```
