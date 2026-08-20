# AAAM Events — Final Angular Frontend

## Locked design
- Lemon Yellow + White + Dark Blue
- Entire Home uses the supplied AAAM video as the fixed cinematic background
- No remote HTTP image URLs in templates/data
- Local design images are under `public/assets/images`
- Existing supplied video media is under `public/assets/videos`
- "Services" is not used; the site uses Events
- Separate Angular TS + HTML + CSS files for every event page
- Capture the Moment is a dedicated interactive Photography page and a featured Home section
- Home, About and Event galleries are dynamic-ready through a shared gallery store
- Admin photo management is included as a frontend demo using localStorage
- Packages show no prices
- Customize Event, Booking and Contact are included
- Backend target: Node.js + Express + MongoDB + Cloudflare

## Run
```bash
npm install
npm start
```

Open `http://localhost:4200`

Admin frontend: `http://localhost:4200/admin`

## Backend handoff
Replace the localStorage gallery/enquiry services with Node API calls. Cloudflare-hosted media URLs can then be stored in MongoDB and returned by the API.
