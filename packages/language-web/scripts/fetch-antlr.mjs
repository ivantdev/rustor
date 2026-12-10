import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { ANTLR_JAR_PATH, ANTLR_JAR_SHA256, ANTLR_JAR_URL, TOOLS_DIR } from "./antlr-tool.mjs";

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function existingJarIsValid() {
  try {
    return sha256(await readFile(ANTLR_JAR_PATH)) === ANTLR_JAR_SHA256;
  } catch {
    return false;
  }
}

if (await existingJarIsValid()) {
  console.log(`ANTLR ya verificado en ${ANTLR_JAR_PATH}`);
} else {
  const response = await fetch(ANTLR_JAR_URL);
  if (!response.ok) {
    throw new Error(`no se pudo descargar ${ANTLR_JAR_URL}: HTTP ${response.status}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const digest = sha256(bytes);
  if (digest !== ANTLR_JAR_SHA256) {
    throw new Error(`SHA-256 inesperado para ${ANTLR_JAR_URL}: ${digest}`);
  }
  await mkdir(TOOLS_DIR, { recursive: true });
  const partial = `${ANTLR_JAR_PATH}.partial`;
  await writeFile(partial, bytes);
  await rename(partial, ANTLR_JAR_PATH);
  console.log(`ANTLR ${ANTLR_JAR_URL} verificado (${digest})`);
}
