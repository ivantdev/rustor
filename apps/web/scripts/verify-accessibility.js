// Playwright CLI: run-code --filename=apps/web/scripts/verify-accessibility.js
// Run from the repository root. Automated checks complement manual keyboard use.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.goto('http://127.0.0.1:4173');
  await page.locator('.react-flow').waitFor();
  await page.getByRole('slider', { name: 'Índice del paso' }).fill('2');
  // Load the audit script as a same-origin review asset; keep production CSP intact.
  await page.route('**/__axe-check.js', route => route.fulfill({ path: 'apps/web/node_modules/axe-core/axe.min.js', contentType: 'text/javascript' }));
  await page.addScriptTag({ url: '/__axe-check.js' });
  await page.unroute('**/__axe-check.js');
  const reports = [];
  const inspect = async (view) => {
    const result = await page.evaluate(async () => {
      const report = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } });
      return { passes: report.passes.length, violations: report.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target) })) };
    });
    reports.push({ view, ...result });
    if (result.violations.length) throw new Error(JSON.stringify(reports));
  };
  await page.setViewportSize({ width: 1440, height: 1024 });
  await inspect('desktop-memory');
  await page.getByRole('textbox', { name: 'Código Rust' }).focus();
  await inspect('single-editable-source');
  await page.getByRole('button', { name: 'Mostrar campos de s2', exact: true }).click();
  await inspect('expanded-stack-fields');
  await page.getByRole('tab', { name: 'Lifetimes', exact: true }).click();
  await inspect('lifetimes');
  await page.getByRole('tab', { name: /Diagnósticos/ }).click();
  await inspect('diagnostics');
  await page.getByRole('tab', { name: 'Input', exact: true }).click();
  await inspect('input');
  await page.getByRole('tab', { name: 'Consola', exact: true }).click();
  await page.getByRole('tab', { name: 'Memoria', exact: true }).click();
  await inspect('desktop-memory-console');
  await page.getByRole('button', { name: 'Ayuda de Rustor' }).click();
  await inspect('help-dialog');
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Memoria', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await inspect('mobile-memory');
  await page.setViewportSize({ width: 320, height: 800 });
  await inspect('small-mobile-memory');
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.getByRole('textbox', { name: 'Código Rust' }).fill('fn main() { let changed = 9; }');
  await inspect('changed-code-with-previous-result');
  await page.getByRole('button', { name: 'Restaurar análisis anterior', exact: true }).click();
  await inspect('restored-code');
  return reports;
}
