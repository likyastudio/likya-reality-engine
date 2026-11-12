import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"],
    globalSetup: ["tests/global-setup.ts"],
    // Integration tests share one scratch SQLite file, so run test files one at a time.
    fileParallelism: false,
    testTimeout: 20_000,
    env: {
      DATABASE_URL: "file:./.tmp/test.db",
      AI_PROVIDER: "scripted",
      NODE_ENV: "test",
    },
  },
});
