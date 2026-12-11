// Playwright CLI: run-code --filename=apps/web/scripts/verify-accessibility.js
// Run from the repository root. Automated checks complement manual keyboard use.
async (page) => {
  await page.goto('http://127.0.0.1:4173');
  await page.locator('.react-flow').waitFor();
  await page.getByRole('slider', { name: 'Índice del paso' }).fill('2');
  await page.addScriptTag({ path: 'apps/web/node_modules/axe-core/axe.min.js' });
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
  await page.getByRole('tab', { name: 'Relaciones', exact: true }).click();
  await inspect('inspector-relations');
  await page.getByRole('tab', { name: 'Historial', exact: true }).click();
  await inspect('inspector-history');
  await page.getByRole('tab', { name: 'Propiedades', exact: true }).click();
  await page.getByRole('tab', { name: /Diagnósticos/ }).click();
  await inspect('diagnostics');
  await page.getByRole('tab', { name: 'Eventos', exact: true }).click();
  await inspect('events');
  await page.getByRole('tab', { name: /Consola \(stdout\)/ }).click();
  await page.getByRole('tab', { name: 'Vista textual', exact: true }).click();
  await inspect('desktop-textual');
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
  await inspect('changed-code-with-suspended-replay');
  await page.getByRole('button', { name: 'Restaurar análisis anterior', exact: true }).click();
  await inspect('restored-code');
  return reports;
}
