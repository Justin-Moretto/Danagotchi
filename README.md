# Danagotchi

Use Node 24 and run `npm start`. Open http://localhost:3000. No dependencies or build step. Run from this directory. The Node server serves public/ and stores shared card messages in data/card.sqlite. Each browser saves its own meters and unlocks.

## Birthday deployment

The Render Blueprint in render.yaml uses a paid Starter web service and a 1 GB persistent disk. Review pricing before approving. Connect this GitHub repository to Render as a new Blueprint on main. Keep a single instance with the disk mounted at /var/data. Future pushes redeploy the game.

Copy the generated CARD_KEY from the service environment and append `/#card=KEY` to the service origin, replacing KEY with the actual value. Use a long random alphanumeric key. Keep this link within the group. Anyone with the link can read and sign the card and access music. The game artwork and source remain public. Reopen the card to load new notes. Names are self-reported. Rotate CARD_KEY to revoke old links. Production requires the key. Never commit it.

Back up the database before deleting the disk. Preview and production databases are independent. Collect real notes on the deployed service.

## Music

Place short MP3 clips you have permission to share in DATA_DIR (default data/), for example dance-1.mp3 and dance-2.mp3. Upload to the persistent disk via service SSH/SCP when hosted. Restart the server. Dance picks a random preloaded clip without immediate repeats. Playback lasts until the clip ends or another action interrupts it. Cooldowns start on tap (Coffee 2s, Dance 10s, Nap 5s). Keep clips small. No recordings are included.

Edit public/room.svg for scenery, public/index.html for the characters, public/game.js for care and public/extras.js for the card, wardrobe, dog and music.

## GitHub Pages

The static deployment uses the gh-pages branch, a Supabase project for shared notes, and encrypted audio. For an existing deployment preserve the original invite key and database. Keep data/invite (64 random hexadecimal characters) outside Git. The URL fragment is #card= followed by this key. The SQL policy checks the SHA-256 digest of the exact invitation string. Do not publish the invitation in Git. Anyone with the full link can sign, read and play audio.

Run supabase.sql in the project SQL editor. Set window.hostedCard in public/config.js to an object with url and publishable (only the Supabase publishable key). With the five MP3s in data/ and the gh-pages worktree in ../work/pages, run these commands from main.

    node pages.mjs ../work/pages
    git -C ../work/pages add .
    git -C ../work/pages commit -m "Update game"
    git -C ../work/pages push

The local server continues to support private SQLite previews when hostedCard is null. Unlocks and meters are per browser. Tap locked choices for hints.
