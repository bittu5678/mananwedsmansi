Place your downloaded royalty-free Indian wedding MP3 files in this folder using these exact filenames:

- haldi-music.mp3
- mehendi-music.mp3
- sangeet-music.mp3
- wedding-music.mp3
- reception-music.mp3

After adding each licensed MP3 file:
1. Open `src/data/weddingData.ts` and set `isAudioPlaceholder: false` for that ceremony in `CEREMONY_MEDIA` (and fill in `mediaSource`).
2. Record the source URL, creator, license type, download date, attribution, and Content ID status in `MEDIA_LICENSES.md`.

Note: Until real MP3 files are added and `isAudioPlaceholder` is set to `false`, the website plays a clearly labelled built-in "Sample Preview" melody.
