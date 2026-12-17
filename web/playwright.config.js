export default {
  testDir: "./e2e",
  timeout: 45000,
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:5173",
    viewport: { width: 1440, height: 940 },
  },
  webServer: [
    {
      command: "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: true,
    },
    {
      command: "npm run live -- --host 127.0.0.1 --port 5178 --strictPort",
      url: "http://127.0.0.1:5178",
      reuseExistingServer: true,
    },
  ],
};
