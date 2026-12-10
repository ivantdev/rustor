import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readdir, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ANTLR_JAR_PATH, ANTLR_JAR_SHA256, ANTLR_VERSION, PACKAGE_ROOT } from "./antlr-tool.mjs";

const GRAMMAR_DIR = join(PACKAGE_ROOT, "grammar");
const TARGET_DIR = join(PACKAGE_ROOT, "src", "generated");
const GRAMMARS = ["RustLexer.g4", "RustParser.g4"];
const ANTLR_TYPE_IMPORTS = new Set(["DecisionState", "TokenStream"]);
const check = process.argv.includes("--check");

const jar = await readFile(ANTLR_JAR_PATH).catch(() => {
  throw new Error(`falta ${ANTLR_JAR_PATH}; ejecute pnpm --filter @rustor/language-web fetch:antlr`);
});
if (createHash("sha256").update(jar).digest("hex") !== ANTLR_JAR_SHA256) {
  throw new Error(`${ANTLR_JAR_PATH} no coincide con el SHA-256 fijado`);
}

const scratch = await mkdtemp(join(tmpdir(), "rustor-antlr-"));
try {
  const result = spawnSync(
    "java",
    [
      "-jar",
      ANTLR_JAR_PATH,
      "-Dlanguage=TypeScript",
      "-visitor",
      "-no-listener",
      "-Xexact-output-dir",
      "-o",
      scratch,
      ...GRAMMARS.map((name) => join(GRAMMAR_DIR, name)),
    ],
    { encoding: "utf8" },
  );
  if (result.error !== undefined) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`ANTLR falló:\n${result.stdout}\n${result.stderr}`);
  }
  const grammarDigest = createHash("sha256");
  for (const name of GRAMMARS) {
    grammarDigest.update(await readFile(join(GRAMMAR_DIR, name)));
  }
  const header = [
    "// @ts-nocheck",
    `// Generado por ANTLR ${ANTLR_VERSION} desde grammar/ (sha256 ${grammarDigest.digest("hex")}).`,
    "// No editar a mano: ejecute pnpm --filter @rustor/language-web generate.",
    "",
  ].join("\n");
  const outputs = new Map();
  for (const name of (await readdir(scratch)).sort()) {
    if (!name.endsWith(".ts")) {
      continue;
    }
    const raw = await readFile(join(scratch, name), "utf8");
    const body = raw
      .replace(/^\/\/ Generated from .*\r?\n/m, "")
      .replace(/import \{([^}]+)\} from (["'])antlr4\2;/, (original, members) => {
        // El runtime ESM para navegador no exporta las interfaces de sus declaraciones TS.
        const names = members.split(",").map((member) => member.trim());
        const types = names.filter((name) => ANTLR_TYPE_IMPORTS.has(name));
        if (types.length === 0) return original;
        const values = names.filter((name) => !ANTLR_TYPE_IMPORTS.has(name));
        return `import { ${values.join(", ")} } from "antlr4";\nimport type { ${types.join(", ")} } from "antlr4";`;
      })
      .replace(/from "\.\/(\w+)";/g, 'from "./$1.js";')
      .replace(/from '\.\/(\w+)';/g, "from './$1.js';")
      .replace(/from ["']\.\/(RustLexerBase|RustParserBase)\.js["'];/g, 'from "../antlr/$1.js";')
      .replace(/\r\n/g, "\n");
    outputs.set(name, header + body);
  }
  if (check) {
    const stale = [];
    const current = new Set((await readdir(TARGET_DIR).catch(() => [])).filter((name) => name.endsWith(".ts")));
    for (const [name, contents] of outputs) {
      const existing = await readFile(join(TARGET_DIR, name), "utf8").catch(() => null);
      if (existing !== contents) {
        stale.push(name);
      }
      current.delete(name);
    }
    stale.push(...current);
    if (stale.length > 0) {
      console.error(`código ANTLR desactualizado: ${stale.join(", ")}`);
      process.exit(1);
    }
    console.log("código ANTLR al día");
  } else {
    await rm(TARGET_DIR, { recursive: true, force: true });
    await mkdir(TARGET_DIR, { recursive: true });
    for (const [name, contents] of outputs) {
      await writeFile(join(TARGET_DIR, name), contents);
    }
    console.log(`generados ${[...outputs.keys()].join(", ")}`);
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}
