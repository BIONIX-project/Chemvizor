export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/three/build/three.core.js")) return "geometry";
          if (id.includes("/node_modules/react-dom/")) return "react-dom";
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    cors: false,
    headers: {
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
    proxy: { "/api": "http://127.0.0.1:8000" },
    watch: {
      ignored: ["**/ui-review/**", "**/test-results/**", "**/.hallmark/**", "**/.taste-skill/**"],
    },
  },
};
