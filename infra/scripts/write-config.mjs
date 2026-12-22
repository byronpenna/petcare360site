// Lee las salidas del deploy (cdk-outputs.json) y genera lib/admin-config.ts
// en el sitio. Son identificadores públicos: van al navegador y se versionan.
import { readFileSync, writeFileSync } from "node:fs";

const out = JSON.parse(readFileSync(new URL("../cdk-outputs.json", import.meta.url), "utf8"))["PetCare360-Admin"];
const target = new URL("../../lib/admin-config.ts", import.meta.url);

writeFileSync(
  target,
  `// Generado por infra/scripts/write-config.mjs tras \`npm run deploy\`. No editar a mano.
export const adminConfig = {
  region: ${JSON.stringify(out.Region)},
  userPoolId: ${JSON.stringify(out.UserPoolId)},
  userPoolClientId: ${JSON.stringify(out.UserPoolClientId)},
  apiUrl: ${JSON.stringify(out.ApiUrl)},
} as const;
`,
);
console.log("lib/admin-config.ts actualizado");
