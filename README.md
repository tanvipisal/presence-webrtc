# Presence Mode — WebRTC Two-Person Demo

Real 1:1 video calling with immersive shared environments.

---

## Deploy to Railway (recommended, free)

1. Go to railway.app and sign up (free)
2. Click "New Project" → "Deploy from GitHub repo"
   OR click "New Project" → "Empty project" → drag this folder
3. Railway auto-detects Node.js and runs `npm start`
4. Click "Generate Domain" to get your public URL
5. Share that URL with the other person — done!

## Deploy to Render (also free)

1. Go to render.com and sign up
2. New → Web Service → connect repo or upload
3. Build command: `npm install`
4. Start command: `node server.js`
5. Deploy — get your .onrender.com URL

## Run locally

```
npm install
npm start
```
Open http://localhost:3000

---

## How to use

1. Open the URL in your browser
2. Click "Create new room" — a room code is generated
3. Copy the link and send it to the other person
4. They open it, you both join — camera/mic requested automatically
5. Once connected, hit "Enter space" to step into the immersive room together
6. Both people must accept the presence prompt
7. Use the environment switcher (sidebar) to change rooms
8. Interactions (sit together, move closer, share note) sync in real time

---

## Stack

- Node.js + Express (static file server)
- Socket.io (WebRTC signaling + presence sync)
- WebRTC PeerConnection (direct peer-to-peer video/audio)
- Canvas 2D (immersive environment rendering)
- STUN: Google public servers (no TURN needed for most networks)
