import { writeFile } from 'node:fs/promises';

import { compileFromFile } from 'json-schema-to-typescript';

// Consumer scaffold until B supplies crates/contracts + packages/contracts-web (G1).
const code = await compileFromFile('src/integrations/contracts/trace.schema.json', {
  bannerComment:
    '/* Generated from the provisional consumer schema. Replace at G1; do not edit. */',
  additionalProperties: false,
});
await writeFile('src/integrations/contracts/trace.generated.ts', code);
