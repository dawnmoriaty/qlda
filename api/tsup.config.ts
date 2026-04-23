import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/**/*.ts"],
  // dts: {
  //   compilerOptions: {
  //     composite: false,
  //     incremental: false
  //   }
  // },
  format: ["esm"],
  outDir: "dist",
  clean: true,
  watch: false,
  sourcemap: true,
  target: "esnext",
  splitting: true,
  shims: false,
  minify: false,
  keepNames: true,
  external: ["jsonwebtoken", "fastify", "avvio", "node:*"],
  tsconfig: "./tsconfig.json",
  esbuildOptions(options) {
    options.alias = {
      "@": "./src"
    };
  }
});
