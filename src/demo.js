import "dotenv/config";
import { generateScalerCloneProject, openHtmlInBrowser } from "./tools.js";

async function main() {
  await generateScalerCloneProject();
  await openHtmlInBrowser("index.html");
  console.log("Generated the Scaler-style demo page and opened it in the browser.");
}

main().catch((error) => {
  console.error(error?.message ?? error);
  process.exit(1);
});