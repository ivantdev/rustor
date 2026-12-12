// Playwright CLI: run-code --filename=apps/web/scripts/verify-table-rows.js
// Both real analysis paths; no Rust responses are mocked. Uses isolated browser storage.
async (page) => {
  const context = await page.context().browser().newContext();
  const review = await context.newPage();
  const checks = [], errors = [];
  const assert = (value, label) => { if (!value) throw new Error(label); checks.push(label); };
  review.on('pageerror', error => errors.push(error.message));
  try {
    await review.setViewportSize({ width: 1440, height: 1024 });
    await review.goto('http://127.0.0.1:18088');
    await review.locator('[data-canvas-ready="true"]').waitFor();
    const editor = review.getByRole('textbox', { name: 'Código Rust', exact: true });
    const slider = review.getByRole('slider', { name: 'Índice del paso' });
    const stack = review.getByRole('table', { name: 'Memoria Stack', exact: true });
    const group = () => stack.locator(':scope > tbody').filter({ has: review.getByRole('button', { name: 's2', exact: true }) });
    const submit = async source => {
      await editor.fill(source);
      const pending = review.waitForResponse(r => r.url().endsWith('/api/v1/analyze'));
      await review.getByRole('button', { name: 'Analizar', exact: true }).click();
      const response = await pending;
      assert(response.status() === 200, 'real API returns a successful analysis');
      const body = await response.json();
      await review.getByRole('button', { name: 'Cancelar', exact: true }).waitFor({ state: 'hidden' });
      assert(body.outcome === 'trace', 'analysis produces a real trace');
      return body.trace;
    };
    const core = await submit('fn main() {\n    let s1 = String::from("hola");\n    let s2 = s1;\n    let n = 7;\n}');
    const populated = core.snapshots.findLast(s => s.bindings.some(b => b.name === 's2' && b.state === 'live') && s.bindings.some(b => b.name === 'n' && b.state === 'live'));
    await slider.fill(String(populated.index));
    assert((await group().innerText()).includes('String { len: 4, cap: — }'), 'core String uses the compact struct format and preserves missing capacity');
    const heights = await stack.locator(':scope > tbody > tr:first-child').evaluateAll(rows => rows.map(row => row.offsetHeight));
    assert(heights.every(height => height >= 24 && height <= 42), 'Stack rows are compact without shrinking controls below 24px: ' + heights);
    await review.getByRole('button', { name: 'Mostrar campos de s2', exact: true }).click();
    const region = group().getByRole('region', { name: 'Detalles de s2', exact: true });
    assert(await region.isVisible() && await group().locator(':scope > tr').count() === 2, 'details and summary belong to one named row group');
    const expand = review.getByRole('button', { name: 'Ocultar campos de s2', exact: true });
    assert(await expand.getAttribute('aria-controls') === await region.getAttribute('id'), 'expand control is linked to its own details');
    await stack.getByRole('button', { name: 's2', exact: true }).click();
    const visual = await group().evaluate(body => {
      const row = body.children[0], cell = body.children[1].children[0], details = cell.querySelector('section');
      return { background: getComputedStyle(body).backgroundColor, selected: getComputedStyle(document.documentElement).getPropertyValue('--primary-container').trim(), divider: getComputedStyle(cell).borderTopWidth, detailBackground: getComputedStyle(cell).backgroundColor, guide: getComputedStyle(details).borderInlineStartWidth, rowRadius: getComputedStyle(row.children[0]).borderBottomLeftRadius };
    });
    assert(visual.background !== 'rgba(0, 0, 0, 0)' && visual.detailBackground === 'rgba(0, 0, 0, 0)' && visual.divider === '0px' && visual.guide === '2px' && visual.rowRadius === '0px', 'selected summary and details share a continuous background and inset guide, without an internal separator or rounded cut');
    assert((await region.innerText()).includes('heap:1') && (await region.innerText()).includes('cap'), 'ptr, len and cap remain available in the expanded row');
    await review.getByRole('button', { name: 'Encuadrar escena', exact: true }).click();
    await review.waitForFunction(() => {
      const flow = document.querySelector('.react-flow').getBoundingClientRect();
      return Array.from(document.querySelectorAll('article[data-table]')).every(el => {
        const box = el.getBoundingClientRect(); return box.top >= flow.top && box.bottom <= flow.bottom && box.left >= flow.left && box.right <= flow.right;
      });
    });
    await review.screenshot({ path: 'output/playwright/compact-core-rows.png' });
    await expand.click();
    assert(await group().locator(':scope > tr').count() === 1 && !await region.count(), 'collapsing removes only its own details');
    const mir = await submit('fn main() {\n    let s1 = String::from("hola");\n    let s2 = s1;\n    let mut vec = vec![0; 26];\n    vec[1] = 1234;\n}');
    const mirStep = mir.snapshots.findLast(s => s.runtime?.heap.ids.length === 2 && s.runtime.stack.frames.some(f => f.locals.some(l => l.name === 'vec' && !l.moved_paths.length)));
    await slider.fill(String(mirStep.index));
    assert((await group().innerText()).includes('String { len: 4, cap: 4 }'), 'String beside Vec keeps the same format using captured capacity');
    await review.getByRole('button', { name: 'Mostrar campos de s2', exact: true }).click();
    await stack.getByRole('button', { name: 's2', exact: true }).click();
    const vec = review.locator('article[data-table="heap"]').filter({ has: review.getByRole('heading', { name: /^Vec ·/ }) });
    await vec.getByRole('button', { name: /^Mostrar elementos de/ }).click();
    const explorer = vec.getByRole('region', { name: /^Explorar / });
    assert(await explorer.locator('tbody > tr').count() === 16, 'Vec retains its paged explorer without changing allocation layout');
    await explorer.getByRole('button', { name: /^Elementos siguientes/ }).click();
    assert(await explorer.getByRole('rowheader', { name: '[25]', exact: true }).isVisible(), 'Vec elements remain fully explorable');
    await review.getByRole('button', { name: 'Encuadrar escena', exact: true }).click();
    await review.waitForFunction(() => {
      const flow = document.querySelector('.react-flow').getBoundingClientRect();
      return Array.from(document.querySelectorAll('article[data-table]')).every(el => {
        const box = el.getBoundingClientRect(); return box.top >= flow.top && box.bottom <= flow.bottom && box.left >= flow.left && box.right <= flow.right;
      });
    });
    await review.screenshot({ path: 'output/playwright/compact-mir-rows.png' });
    await review.route('**/__axe-check.js', route => route.fulfill({ path: 'apps/web/node_modules/axe-core/axe.min.js', contentType: 'text/javascript' }));
    await review.addScriptTag({ url: '/__axe-check.js' }); await review.unroute('**/__axe-check.js');
    const violations = await review.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa','wcag22aa'] } })).violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })));
    assert(!violations.length, 'expanded row groups and nested collection pass Axe: ' + JSON.stringify(violations));
    assert(!errors.length, 'no browser runtime errors: ' + errors.join(', '));
    return { checks: checks.length, passed: checks };
  } finally { await context.close(); }
}
