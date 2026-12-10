import type { PrintPiece } from "@rustor/contracts-web";

/** Igual que `parse_print_format` del adaptador Rust: solo `{}`, `{{` y `}}`. */
export function parsePrintFormat(content: string): PrintPiece[] | null {
  const pieces: PrintPiece[] = [];
  const characters = Array.from(content);
  let text = "";
  let position = 0;
  while (position < characters.length) {
    const character = characters[position++];
    if (character === "{") {
      const following = characters[position++];
      if (following === "{") {
        text += "{";
      } else if (following === "}") {
        if (text !== "") {
          pieces.push({ kind: "text", value: text });
          text = "";
        }
        pieces.push({ kind: "argument" });
      } else {
        return null;
      }
    } else if (character === "}") {
      if (characters[position++] !== "}") {
        return null;
      }
      text += "}";
    } else {
      text += character;
    }
  }
  if (text !== "") {
    pieces.push({ kind: "text", value: text });
  }
  return pieces;
}

export function placeholderCount(pieces: readonly PrintPiece[]): number {
  return pieces.filter((piece) => piece.kind === "argument").length;
}
