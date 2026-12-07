// Copies the dotLottie WebAssembly player into public/brand, where Bonbon loads it from.
// It has to match the installed @lottiefiles/dotlottie-web, so it runs before every dev and build.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve("@lottiefiles/dotlottie-web")), "dotlottie-player.wasm");
const target = fileURLToPath(new URL("../public/brand/dotlottie-player.wasm", import.meta.url));
mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
