// Playwright CLI: run-code --filename=apps/web/scripts/capture-design.js
// Manual design demos, not evidence of Rust execution.
async (page) => {
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:4173');
  await page.evaluate(() => document.fonts.ready);
  const slider = page.getByRole('slider', { name: 'Índice del paso' });
  await page.locator('[data-canvas-ready="true"]').waitFor();
  await slider.fill('2');
  await page.getByRole('table', { name: 'Memoria Stack', exact: true }).getByRole('button', { name: 's2', exact: true }).click();
  await page.getByRole('button', { name: 'Mostrar campos de s2', exact: true }).click();
  await page.getByRole('button', { name: 'Mostrar campos de heap:1', exact: true }).click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.getByRole('button', { name: 'Encuadrar escena', exact: true }).click();
  await page.waitForFunction(() => {
    const flow = document.querySelector('.react-flow').getBoundingClientRect();
    return [...document.querySelectorAll('.react-flow__node')].every(node => {
      const bounds = node.getBoundingClientRect();
      return bounds.top >= flow.top && bounds.bottom <= flow.bottom && bounds.left >= flow.left && bounds.right <= flow.right;
    });
  });
  await page.waitForFunction(() => document.querySelectorAll('.react-flow__edge-path').length === 2);
  await page.screenshot({ path: 'docs/calidad/evidencias/web-tablas.png' });
  await page.getByRole('combobox', { name: 'Ejemplo didáctico' }).selectOption('borrow');
  await page.getByRole('textbox', { name: 'Código Rust' }).filter({ hasText: 'let x' }).waitFor();
  await slider.fill('2');
  await page.getByRole('button', { name: 'Cerrar aviso' }).click();
  await page.getByRole('tab', { name: 'Lifetimes', exact: true }).click();
  await page.getByRole('table', { name: /Lifetimes por snapshot/ }).waitFor();
  await page.screenshot({ path: 'docs/calidad/evidencias/web-lifetimes.png' });
  await page.getByRole('tab', { name: 'Memoria', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Encuadrar escena', exact: true }).click();
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await page.locator('.react-flow__edge').first().waitFor();
  await page.screenshot({ path: 'docs/calidad/evidencias/web-tablas-movil.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1024 });
  return ['memory 1440×1024, move step 2', 'lifetimes 1440×1024, active loan', 'memory mobile 390×844'];
}
