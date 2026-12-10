export type IntegerDecoding =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly error: "malformed" | "out_of_range" }
  | { readonly ok: false; readonly error: "suffix"; readonly suffix: string };

const I32_MAX = 2_147_483_647n;

function isAsciiDigit(character: string): boolean {
  return character >= "0" && character <= "9";
}

function isAsciiHexDigit(character: string): boolean {
  return isAsciiDigit(character) || (character >= "a" && character <= "f") || (character >= "A" && character <= "F");
}

function digitValue(character: string, radix: number): number | null {
  const value = Number.parseInt(character, 16);
  return Number.isNaN(value) || value >= radix ? null : value;
}

/** Igual que `decode_integer` del adaptador Rust: prefijos `0x`/`0o`/`0b`, `_` y solo sufijo `i32`. */
export function decodeInteger(text: string): IntegerDecoding {
  let radix = 10;
  let rest = text;
  if (text.startsWith("0x")) {
    radix = 16;
    rest = text.slice(2);
  } else if (text.startsWith("0o")) {
    radix = 8;
    rest = text.slice(2);
  } else if (text.startsWith("0b")) {
    radix = 2;
    rest = text.slice(2);
  }
  let bodyLength = rest.length;
  for (let position = 0; position < rest.length; position += 1) {
    const character = rest.charAt(position);
    const accepted = radix === 16 ? isAsciiHexDigit(character) : isAsciiDigit(character);
    if (!(accepted || character === "_")) {
      bodyLength = position;
      break;
    }
  }
  const body = rest.slice(0, bodyLength);
  const suffix = rest.slice(bodyLength);
  if (suffix !== "" && suffix !== "i32") {
    return { ok: false, error: "suffix", suffix };
  }
  let value = 0n;
  let digits = 0;
  for (const character of body) {
    if (character === "_") {
      continue;
    }
    const digit = digitValue(character, radix);
    if (digit === null) {
      return { ok: false, error: "malformed" };
    }
    value = value * BigInt(radix) + BigInt(digit);
    if (value > I32_MAX) {
      value = I32_MAX + 1n;
    }
    digits += 1;
  }
  if (digits === 0) {
    return { ok: false, error: "malformed" };
  }
  if (value > I32_MAX) {
    return { ok: false, error: "out_of_range" };
  }
  return { ok: true, value: Number(value) };
}

function isScalarValue(codePoint: number): boolean {
  return codePoint <= 0x10ffff && !(codePoint >= 0xd800 && codePoint <= 0xdfff);
}

/** Igual que `decode_string` del adaptador Rust; `null` si el literal no es válido. */
export function decodeString(text: string): string | null {
  const normalized = text.replaceAll("\r\n", "\n");
  if (normalized.includes("\r")) {
    return null;
  }
  if (normalized.startsWith("r")) {
    const raw = normalized.slice(1);
    let hashes = 0;
    while (raw.charAt(hashes) === "#") {
      hashes += 1;
    }
    const fence = "#".repeat(hashes);
    const opening = `${fence}"`;
    const closing = `"${fence}`;
    if (!raw.startsWith(opening) || raw.length < opening.length + closing.length || !raw.endsWith(closing)) {
      return null;
    }
    return raw.slice(opening.length, raw.length - closing.length);
  }
  if (normalized.length < 2 || !normalized.startsWith('"') || !normalized.endsWith('"')) {
    return null;
  }
  return decodeEscapes(normalized.slice(1, -1));
}

function decodeEscapes(inner: string): string | null {
  const characters = Array.from(inner);
  let output = "";
  let position = 0;
  const next = (): string | undefined => characters[position++];
  while (position < characters.length) {
    const character = next();
    if (character !== "\\") {
      output += character;
      continue;
    }
    const escape = next();
    switch (escape) {
      case "n":
        output += "\n";
        break;
      case "r":
        output += "\r";
        break;
      case "t":
        output += "\t";
        break;
      case "\\":
        output += "\\";
        break;
      case "0":
        output += "\0";
        break;
      case "'":
        output += "'";
        break;
      case '"':
        output += '"';
        break;
      case "x": {
        const high = digitValue(next() ?? "", 8);
        const low = digitValue(next() ?? "", 16);
        if (high === null || low === null) {
          return null;
        }
        output += String.fromCodePoint(high * 16 + low);
        break;
      }
      case "u": {
        if (next() !== "{") {
          return null;
        }
        let value = 0;
        let digits = 0;
        for (;;) {
          const digit = next();
          if (digit === undefined) {
            return null;
          }
          if (digit === "}") {
            break;
          }
          if (digit === "_" && digits > 0) {
            continue;
          }
          const parsed = digitValue(digit, 16);
          if (parsed === null) {
            return null;
          }
          digits += 1;
          if (digits > 6) {
            return null;
          }
          value = value * 16 + parsed;
        }
        if (digits === 0 || !isScalarValue(value)) {
          return null;
        }
        output += String.fromCodePoint(value);
        break;
      }
      case "\n":
        while ([" ", "\t", "\n", "\r"].includes(characters[position] ?? "")) {
          position += 1;
        }
        break;
      default:
        return null;
    }
  }
  return output;
}

const BYTE_SIMPLE_ESCAPES = new Map<string, string>([
  ["n", "\n"],
  ["r", "\r"],
  ["t", "\t"],
  ["\\", "\\"],
  ["0", "\0"],
  ["'", "'"],
  ['"', '"'],
]);

/** Validación de `b"..."` con las reglas de Rust: solo ASCII y escapes de byte. */
export function decodeByteString(text: string): string | null {
  const normalized = text.replaceAll("\r\n", "\n");
  if (normalized.includes("\r") || normalized.length < 3 || !normalized.startsWith('b"') || !normalized.endsWith('"')) {
    return null;
  }
  const inner = normalized.slice(2, -1);
  let output = "";
  let position = 0;
  while (position < inner.length) {
    const character = inner.charAt(position);
    position += 1;
    if (character.charCodeAt(0) > 0x7f) {
      return null;
    }
    if (character !== "\\") {
      output += character;
      continue;
    }
    const escape = inner.charAt(position);
    position += 1;
    const simple = BYTE_SIMPLE_ESCAPES.get(escape);
    if (simple !== undefined) {
      output += simple;
    } else if (escape === "x") {
      const high = digitValue(inner.charAt(position), 16);
      const low = digitValue(inner.charAt(position + 1), 16);
      if (high === null || low === null) {
        return null;
      }
      position += 2;
      output += String.fromCharCode(high * 16 + low);
    } else if (escape === "\n") {
      while (position < inner.length && [" ", "\t", "\n"].includes(inner.charAt(position))) {
        position += 1;
      }
    } else {
      return null;
    }
  }
  return output;
}
