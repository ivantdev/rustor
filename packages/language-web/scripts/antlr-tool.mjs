import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const ANTLR_VERSION = "4.13.2";
export const ANTLR_JAR_NAME = `antlr4-${ANTLR_VERSION}-complete.jar`;
export const ANTLR_JAR_URL = `https://repo1.maven.org/maven2/org/antlr/antlr4/${ANTLR_VERSION}/${ANTLR_JAR_NAME}`;
export const ANTLR_JAR_SHA256 = "eae2dfa119a64327444672aff63e9ec35a20180dc5b8090b7a6ab85125df4d76";

export const PACKAGE_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const TOOLS_DIR = join(PACKAGE_ROOT, "tools");
export const ANTLR_JAR_PATH = join(TOOLS_DIR, ANTLR_JAR_NAME);
