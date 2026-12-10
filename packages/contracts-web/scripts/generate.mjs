import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import standaloneCode from 'ajv/dist/standalone/index.js';
import { compile } from 'json-schema-to-typescript';

const repository = fileURLToPath(new URL('../../../', import.meta.url));
const generated = fileURLToPath(new URL('../generated/', import.meta.url));
const temp = await mkdtemp(join(tmpdir(), 'rustor-schema-'));
const check = process.argv.includes('--check');

try {
  execFileSync('cargo', ['run', '--locked', '--quiet', '-p', 'rustor-contracts', '--bin', 'export-contracts', '--', temp], {
    cwd: repository,
    stdio: 'inherit',
  });
  const schemaText = await readFile(join(temp, 'contract.schema.json'), 'utf8');
  const schema = JSON.parse(schemaText);
  const backendLimits = await readFile(join(temp, 'backend-limits.json'), 'utf8');
  const limits = JSON.parse(backendLimits);
  const types = await compile(schema, 'ContractTypes', {
    bannerComment: '// Generado por pnpm contracts:generate.',
    additionalProperties: false,
  });
  const ajv = new Ajv({ strict: true, ownProperties: true, inlineRefs: false, code: { source: true, esm: true, lines: true } });
  ajv.addSchema(schema);
  const exports = {};
  const declarations = ['// Generado por pnpm contracts:generate.'];
  for (const [name, { $ref }] of Object.entries(schema.properties)) {
    const validate = `validate${name[0].toUpperCase()}${name.slice(1)}Shape`;
    exports[validate] = schema.$id + $ref;
    declarations.push(`export function ${validate}(value: unknown): value is import('./types.js').${$ref.split('/').at(-1)};`);
  }
  const validators = standaloneCode(ajv, exports);
  if (/\brequire\(/.test(validators)) {
    throw new Error('Los validadores generados deben ser módulos ESM autónomos.');
  }
  const outputs = {
    'contract.schema.json': schemaText,
    'backend-limits.json': backendLimits,
    'language.schema.json': await readFile(join(temp, 'language.schema.json'), 'utf8'),
    'limits.json': await readFile(join(temp, 'limits.json'), 'utf8'),
    'subset-catalog.json': await readFile(join(temp, 'subset-catalog.json'), 'utf8'),
    'types.d.ts': types,
    'validators.js': `// Generado por pnpm contracts:generate.\n${validators.trimEnd()}\n`,
    'validators.d.ts': `${declarations.join('\n')}\n`,
    'limits.js': `// Generado por pnpm contracts:generate.\nexport const limits = Object.freeze(${JSON.stringify(limits, null, 2)});\n`,
    'limits.d.ts': `// Generado por pnpm contracts:generate.\nexport const limits: Readonly<${JSON.stringify(limits, null, 2)}>;\n`,
  };
  if (!check) await mkdir(generated, { recursive: true });
  for (const [name, content] of Object.entries(outputs)) {
    const path = join(generated, name);
    if (check) {
      if (await readFile(path, 'utf8') !== content) throw new Error(`Regenera ${name} con pnpm contracts:generate.`);
    } else {
      await writeFile(path, content);
    }
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
