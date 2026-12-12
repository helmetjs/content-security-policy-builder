import { defineConfig } from "tsdown";

export default defineConfig({
  attw: true,
  cjsDefault: false,
  dts: true,
  entry: ["mod.ts"],
  exports: true,
  fixedExtension: true,
  format: ["esm", "cjs"],
  target: "node22",
});
