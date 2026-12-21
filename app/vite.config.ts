import { defineConfig } from 'vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

// Two pages: participant view (index.html) and wizard panel (wizard.html).
// `npm run dev:https` (mode 'https') serves over HTTPS with a self-signed certificate: browsers allow the webcam
// only on https or localhost, so the participant view needs this when opened through the LAN (Network:) address.
export default defineConfig(({ mode }) => ({
  build: { rollupOptions: { input: { main: 'index.html', wizard: 'wizard.html' } } },
  server: { host: true }, // also reachable on the LAN, for a wizard on a second device
  plugins: [
    ...(mode === 'https' ? [basicSsl()] : []),
    {
      // Forwards src/bus.ts messages between every open page, so participant and wizard can be on different devices.
      name: 'aid466-relay',
      configureServer(server) {
        server.ws.on('aid466', msg => server.ws.send('aid466', msg))
      },
    },
  ],
}))
