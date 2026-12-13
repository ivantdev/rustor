// Playwright CLI: run-code --filename=apps/web/scripts/verify-thread-failure.js
// Real HTTP analyses; isolated browser storage and no mocked responses.
async (page) => {
  const context = await page.context().browser().newContext();
  const review = await context.newPage();
  const checks = [], errors = [];
  const assert = (ok, label) => { if (!ok) throw Error(label); checks.push(label); };
  const source = "use std::thread;\n\nfn sumar(datos: Vec<u32>) -> u32 {\n    let mut total: u32 = 0;\n    for numero in datos {\n        total += numero;\n    }\n    let v = [0];\n    v[1];\n    total\n}\n\nfn main() {\n    let datos = vec![2_u32, 4, 6];\n    // El vector se mueve al hilo; main conserva el JoinHandle.\n    let trabajo = thread::spawn(move || {\n        let parcial = sumar(datos);\n        parcial * 2\n    });\n    let local: u32 = 3;\n    let resultado = trabajo.join().expect(\"El hilo terminó con error\");\n    println!(\"{} + {} = {}\", resultado, local, resultado + local);\n}\n";
  try {
    review.on('pageerror', (error) => errors.push(error.message));
    await review.setViewportSize({ width: 1440, height: 1024 });
    await review.goto('http://127.0.0.1:18088');
    await review.locator('[data-canvas-ready="true"]').waitFor();
    const editor = review.getByRole('textbox', { name: 'Código Rust', exact: true });
    const slider = review.getByRole('slider', { name: 'Índice del paso' });
    const diagnostics = review.getByRole('tabpanel', { name: /^Diagnósticos/ });
    const analyze = async (code, message) => {
      await editor.fill(code);
      const response = review.waitForResponse((r) => r.url().endsWith('/api/v1/analyze'));
      await review.getByRole('button', { name: 'Analizar', exact: true }).click();
      assert((await response).status() === 200, 'real analysis responds HTTP 200');
      await review.getByRole('status').filter({ hasText: message }).first().waitFor();
      assert(await review.getByRole('tab', { name: /^Diagnósticos/ }).getAttribute('aria-selected') === 'true', 'error automatically opens diagnostics');
    };
    await analyze(source, 'El programa tiene errores.');
    assert((await diagnostics.innerText()).includes('unconditional_panic'), 'exact source shows rustc lint instead of internal service error');
    assert((await diagnostics.innerText()).includes('the length is 1 but the index is 1'), 'diagnostic explains the failing constant bounds');
    assert(await review.getByText('Revisa los diagnósticos', { exact: true }).isVisible(), 'editor identifies rejected compilation');
    assert(await review.getByText('Resultado anterior', { exact: true }).isVisible(), 'rejected source does not claim prior canvas is a new execution');
    assert(await review.getByText('Traza hasta el fallo', { exact: true }).count() === 0, 'compile error does not fabricate runtime steps');
    await review.getByRole('button', { name: 'Ampliar panel de salida', exact: true }).click();
    await review.screenshot({ path: 'output/playwright/thread-compile-error.png', fullPage: true });
    for (const code of [source.replace('v[1];', 'let index = total as usize;\n    v[index];'), '#![allow(unconditional_panic)]\n' + source]) {
      await analyze(code, 'Ejecución interrumpida.');
      assert((await diagnostics.innerText()).includes('mir_execution_error') && !(await diagnostics.innerText()).includes('rustc · error'), 'accepted worker failure is a runtime diagnostic');
      assert(Number(await slider.getAttribute('max')) > 10 && await slider.inputValue() === await slider.getAttribute('max'), 'worker failure preserves steps and selects terminal');
      const stack = review.getByRole('table', { name: 'Memoria Stack', exact: true });
      assert((await stack.innerText()).includes('Hilo 1') && (await stack.innerText()).includes('sumar'), 'last observed memory identifies failing worker and function');
      assert(await review.getByText('Resultado anterior', { exact: true }).count() === 0, 'partial worker trace belongs to current source');
      await review.getByRole('button', { name: 'Paso anterior', exact: true }).click();
      assert(Number(await slider.inputValue()) === Number(await slider.getAttribute('max')) - 1, 'worker prefix remains replayable');
      await review.getByRole('button', { name: 'Último paso', exact: true }).click();
      await review.getByRole('tab', { name: 'Consola', exact: true }).click();
      assert((await review.getByRole('tabpanel', { name: 'Consola', exact: true }).innerText()).includes('(sin salida en stdout)'), 'unreached main println produces no fabricated output');
      await review.getByRole('tab', { name: /^Diagnósticos/ }).click();
    }
    await review.screenshot({ path: 'output/playwright/thread-runtime-error.png', fullPage: true });
    assert(!errors.length, 'no browser exceptions: ' + errors.join(', '));
    return { checks: checks.length, results: checks };
  } finally { await context.close(); }
}
