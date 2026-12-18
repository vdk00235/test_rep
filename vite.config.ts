import { Agent } from "node:https";
import { defineConfig, type ProxyOptions } from "vite";
const proxy: Record<string, ProxyOptions> = {
  // The backend also handles referral cookies before redirecting to the site.
  "^/(api/v1|ref)/": {
    target: "https://api.rshqiq.com",
    agent: new Agent({ keepAlive: true, maxFreeSockets: 8, timeout: 30000 }),
    changeOrigin: true,
    cookieDomainRewrite: "",
    configure(server) {
      server.on("proxyRes", (response) => {
        const cookies = response.headers["set-cookie"];
        if (!cookies) return;
        response.headers["set-cookie"] = cookies.map((cookie) =>
          cookie
            .replace(/;\s*Secure\b/gi, "")
            .replace(/SameSite=None/gi, "SameSite=Lax"),
        );
      });
    },
  },
};
const headers = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy": "base-uri 'self'; object-src 'none'; frame-ancestors 'self'"
};
export default defineConfig({
  server: { proxy, headers },
  preview: { proxy, headers },
});
