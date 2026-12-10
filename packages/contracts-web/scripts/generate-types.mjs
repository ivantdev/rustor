import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { compile } from "json-schema-to-typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = join(root, "generated", "language.schema.json");
const targetPath = join(root, "src", "generated", "language.ts");
const check = process.argv.includes("--check");

const banner = [
  "/* eslint-disable */",
  "/**",
  " * Generado por scripts/generate-types.mjs desde generated/language.schema.json.",
  " * No editar a mano: el origen es crates/contracts.",
  " */",
].join("\n");

const schema = JSON.parse(await readFile(schemaPath, "utf8"));
const output = await compile(schema, "LanguageResult", {
  bannerComment: banner,
  additionalProperties: false,
  strictIndexSignatures: true,
  unreachableDefinitions: true,
  format: true,
  style: { singleQuote: false, semi: true, printWidth: 100 },
});

if (check) {
  const current = await readFile(targetPath, "utf8").catch(() => "");
  if (current !== output) {
    console.error(`${targetPath} está desactualizado; ejecute pnpm --filter @rustor/contracts-web generate`);
    process.exit(1);
  }
} else {
  await mkdir(dirname(targetPath), { recursive: true });
  await writeFile(targetPath, output);
}
