import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    // Security headers applied by the Vite dev server.
    // For production, replicate these in your web server / CDN config.
    headers: {
      // Prevent MIME-type sniffing — files are served as declared
      'X-Content-Type-Options': 'nosniff',

      // Block this page from being embedded in iframes on other origins
      'X-Frame-Options': 'SAMEORIGIN',

      // Modern browsers ignore X-XSS-Protection; setting to 0 avoids
      // the older bypass vector it introduced in some browsers
      'X-XSS-Protection': '0',

      // Never send the Referer header to external origins
      'Referrer-Policy': 'no-referrer',

      // Disable browser features this app has no business using
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',

      // Content Security Policy — the main defence against data exfiltration.
      //
      //  connect-src 'self' ws://localhost:*
      //    → Blocks all outbound fetch/XHR/WebSocket to external servers.
      //      The ws://localhost:* exception is required for Vite HMR in dev;
      //      remove it from your production CSP.
      //
      //  script-src 'self' 'unsafe-inline' 'unsafe-eval'
      //    → 'unsafe-inline' and 'unsafe-eval' are needed by Vite's dev
      //      bundler. In production (npm run build), inline scripts are
      //      eliminated and you can tighten this to 'self' only.
      //
      //  frame-src *
      //    → Intentionally permissive: users may embed any lab-portal URL
      //      for reference. The iframe is sandboxed in RawDataViewer.jsx.
      //
      //  object-src 'none'
      //    → Disables Flash / plugin embeds entirely.
      //
      //  base-uri 'self'
      //    → Prevents <base href> injection attacks.
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self' ws://localhost:* wss://localhost:*",
        "frame-src *",
        "object-src 'none'",
        "base-uri 'self'",
      ].join('; '),
    },
  },
})
