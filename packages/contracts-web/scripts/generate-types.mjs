import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Ajv2020, Name } from "ajv/dist/2020.js";
import standaloneCode from "ajv/dist/standalone/index.js";
import { compile } from "json-schema-to-typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = join(root, "generated", "language.schema.json");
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

const integerFormats = {
  uint32: (value) => Number.isInteger(value) && value >= 0 && value <= 0xffff_ffff,
  int32: (value) => Number.isInteger(value) && value >= -0x8000_0000 && value <= 0x7fff_ffff,
};
const languageAjv = new Ajv2020({
  allErrors: true,
  strict: true,
  ownProperties: true,
  code: { source: true, esm: true, lines: true, formats: new Name("integerFormats") },
});
for (const [name, validate] of Object.entries(integerFormats)) {
  languageAjv.addFormat(name, { type: "number", validate });
}
languageAjv.addSchema(schema);
const validators = standaloneCode(languageAjv, { validateLanguageShape: schema.$id });
if (/\brequire\(/.test(validators)) {
  throw new Error("El validador de lenguaje debe ser un módulo ESM autónomo.");
}
const formats = Object.entries(integerFormats).map(([name, validate]) =>
  `  ${name}: { validate: ${validate.toString()} },`
).join("\n");
const outputs = {
  "src/generated/language.ts": output,
  "generated/language-validator.js": `// Generado por pnpm contracts:generate.\nconst integerFormats = {\n${formats}\n};\n${validators}`,
  "generated/language-validator.d.ts": [
    "// Generado por pnpm contracts:generate.",
    'import type { ValidateFunction } from "ajv";',
    'import type { LanguageResult } from "../src/generated/language.js";',
    "export const validateLanguageShape: ValidateFunction<LanguageResult>;",
    "",
  ].join("\n"),
};
for (const [relativePath, content] of Object.entries(outputs)) {
  const targetPath = join(root, relativePath);
  if (check) {
    const current = await readFile(targetPath, "utf8").catch(() => "");
    if (current !== content) throw new Error(`${targetPath} está desactualizado; ejecute pnpm contracts:generate`);
  } else {
    await mkdir(dirname(targetPath), { recursive: true });
    await writeFile(targetPath, content);
  }
}
