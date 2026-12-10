// Playwright CLI: run-code --filename=apps/web/scripts/capture-design.js
// Capture the implemented design with manual fixtures, not Rust execution.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.goto('http://127.0.0.1:4173');
  await page.evaluate(() => document.fonts.ready);
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  await slider.fill('2');
  const binding = page.locator('.react-flow__node[data-id="binding:s2"]');
  await binding.waitFor({ state: 'visible' });
  await binding.click();
  await page.getByRole('complementary', { name: 'Inspector' }).getByRole('heading', { name: 's2', exact: true }).waitFor();
  await page.screenshot({ path: 'docs/calidad/evidencias/web-escritorio.png' });
  await page.getByRole('combobox', { name: 'Ejemplo didáctico' }).selectOption('borrow');
  await page.getByRole('textbox', { name: 'Código Rust' }).filter({ hasText: 'let x' }).waitFor();
  await slider.fill('2');
  await page.getByRole('button', { name: 'Cerrar aviso' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await page.locator('.react-flow__edge').waitFor();
  await page.screenshot({ path: 'docs/calidad/evidencias/web-movil.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1024 });
  return ['desktop 1440×1024, move step 2', 'mobile 390×844, borrow step 2'];
}
