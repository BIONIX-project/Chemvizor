export default {
  testDir: "./e2e",
  timeout: 45000,
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:5177",
    viewport: { width: 1440, height: 940 },
    // Обучение не должно перекрывать рабочие сценарии в тестах.
    storageState: {
      cookies: [],
      origins: [
        {
          origin: "http://127.0.0.1:5177",
          localStorage: [
            { name: "bionix.onboarding.autostart", value: "off" },
          ],
        },
        {
          origin: "http://127.0.0.1:5178",
          localStorage: [
            { name: "bionix.onboarding.autostart", value: "off" },
          ],
        },
      ],
    },
  },
  webServer: [
    {
      command: "npm exec -- vite --mode fixture --host 127.0.0.1 --port 5177 --strictPort",
      url: "http://127.0.0.1:5177",
      reuseExistingServer: true,
    },
    {
      command: "npm run live -- --host 127.0.0.1 --port 5178 --strictPort",
      url: "http://127.0.0.1:5178",
      reuseExistingServer: true,
    },
  ],
};
