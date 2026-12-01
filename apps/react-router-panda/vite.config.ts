import pandacss from "@pandacss/vite";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import Inspect from "vite-plugin-inspect";

export default defineConfig({
    devtools: true,
  // css: {
  //   postcss: {
  //     plugins: [pandacss],
  //   },
  // },
  plugins: [
    Inspect({
        build: false,
        open: true
    }),
    pandacss({
      transform: true
    }),
    reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
});
