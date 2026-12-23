# Aaleya Boxwala, portfolio

A walkable pixel Vadodara. React and Vite, no other runtime dependencies.

    npm install
    npm run dev      # work on it
    npm test         # puzzles, search, shuttle flight, city art
    npm run build    # output in dist/

## Fill in the details

All text is in `src/content.js`. Entries marked `sample: true` are made up and show a "Sample" tag on the page: replace the text and delete the flag. Give a project an `app: 'https://...'` to get an "Open the app" button. Replace the résumé at `public/aaleya-boxwala-resume.pdf`.



## Where things are

- `src/pixel/`: the art, drawn in code. `sprites.js` is Aaleya, the cat and Magru; `world.js` is the city.
- `src/components/World.jsx`: walking, jumping and stars.
- `src/games/`: badminton, mirror and puzzles. Words, clues and boards are in `src/lib/puzzles.js`.
- `npm run icons`: redraws the favicon, app icons and share image after a sprite change.

## Deploy

Import the folder in Vercel; `vercel.json` handles page routes. Then change `og:image` in `index.html` to the full address, such as `https://your-domain/share.png`, so link previews work.
