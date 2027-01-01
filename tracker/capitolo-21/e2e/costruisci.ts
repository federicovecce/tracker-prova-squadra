import { execSync } from "node:child_process";

/** Prima dei test: l'interfaccia vera, quella che serve il tracker dopo `npm run build`. */
export default function costruisci() {
  execSync("npm run build", { stdio: "inherit" });
}
