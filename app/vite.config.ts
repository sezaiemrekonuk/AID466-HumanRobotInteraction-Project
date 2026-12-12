import { defineConfig } from 'vite'

// Two pages: participant view (index.html) and wizard panel (wizard.html).
export default defineConfig({
  build: { rollupOptions: { input: { main: 'index.html', wizard: 'wizard.html' } } },
  server: { host: true }, // also reachable on the LAN, for a wizard on a second device
  plugins: [
    {
      // Forwards src/bus.ts messages between every open page, so participant and wizard can be on different devices.
      name: 'aid466-relay',
      configureServer(server) {
        server.ws.on('aid466', msg => server.ws.send('aid466', msg))
      },
    },
  ],
})
