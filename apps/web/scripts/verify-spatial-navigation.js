// Real HTTP/MIR + Chromium. Supply { scanner, recursive } source strings.
// Scanner fixture: examples/extended-language/scanner-binary.rs. No responses are mocked.
async (page, fixtures) => {
 const checks=[]; const assert=(ok,label)=>{if(!ok)throw Error(label);checks.push(label)};
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1440,height:1024});await page.goto('http://127.0.0.1:18088');
 const editor=page.getByRole('textbox',{name:'Código Rust',exact:true});const slider=page.getByRole('slider',{name:'Índice del paso'});
 let requests=0; page.on('request',r=>{if(r.url().endsWith('/api/v1/analyze'))requests++});
 const submit=async(source,input)=>{
 await editor.fill(source);await page.getByRole('tab',{name:'Input',exact:true}).click();await page.getByRole('textbox',{name:'Entrada estándar (stdin)'}).fill(input);
 const pending=page.waitForResponse(r=>r.url().endsWith('/api/v1/analyze'));await page.getByRole('button',{name:'Analizar',exact:true}).click();assert((await pending).status()===200,'HTTP analysis succeeds');
 await page.getByRole('status').filter({hasText:'Análisis completo.'}).waitFor();
 return page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('rustor-workspace',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});const saved=await new Promise(resolve=>{const r=db.transaction('analysis').objectStore('analysis').get('latest');r.onsuccess=()=>resolve(r.result)});db.close();const t=saved.trace;const index=t.snapshots.findIndex(s=>s.runtime?.stack.frames.some(f=>f.locals.some(l=>l.name==='incoming')));const s=t.snapshots[index];const f=s?.runtime.stack.frames.at(-1);return {count:t.snapshots.length,stdout:t.snapshots.at(-1).stdout,index,scopes:f?.scopes,locals:f?.locals.map(l=>({id:l.id,name:l.name,scopeId:l.scopeId,value:l.value})),heap:s?.runtime.heap.locations}});
 };
 await page.route('**/__axe-spatial.js',route=>route.fulfill({path:'apps/web/node_modules/axe-core/axe.min.js',contentType:'text/javascript'}));await page.addScriptTag({url:'/__axe-spatial.js'});await page.unroute('**/__axe-spatial.js');
 const accessible=async label=>{const violations=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});return r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});assert(!violations.length,label+': '+JSON.stringify(violations))};
 const scanner=await submit(fixtures.scanner,'11\n11000100110\n');assert(scanner.stdout==='2\n','Scanner outputs 2');assert(scanner.scopes.length===2 && scanner.scopes[1].parentId===scanner.scopes[0].id,'nested for scopes captured');
 const s=scanner.locals.find(l=>l.name==='s');assert(s.scopeId===scanner.scopes[0].id,'slice belongs to outer for');assert(s.value.value.range===11&&scanner.heap[s.value.value.path.segment.value.index].value.value.length===15,'slice references full backing allocation with preserved range');
 await slider.fill(String(scanner.index));await page.locator('.react-flow__edge').first().waitFor();
 const scopeTable=page.getByRole('table',{name:'Ámbitos y bindings',exact:true});
 assert((await scopeTable.innerText()).match(/for/g)?.length===2,'two for scope rows visible');
 const edges=await page.locator('.react-flow__edge').evaluateAll(es=>es.map(e=>({id:e.dataset.id,stroke:e.querySelector('path.react-flow__edge-path')?.getAttribute('stroke'),style:e.querySelector('path.react-flow__edge-path')?.getAttribute('style')})));
 assert(edges.some(e=>e.id===`pointer:runtime-local:frame%3A1:${encodeURIComponent(s.id)}`&&/C4B5FD|196, 181, 253/i.test(e.style??e.stroke??'')),'purple pointer edges rendered');
 const vp=async()=>page.locator('.react-flow__viewport').evaluate(e=>{const m=new DOMMatrixReadOnly(getComputedStyle(e).transform);return{x:m.e,y:m.f,z:m.a}});
 const flow=await page.locator('.react-flow').boundingBox();const p={x:flow.x+flow.width*.4,y:flow.y+110};await page.mouse.move(p.x,p.y);
 let before=await vp();await page.keyboard.down('Control');await page.mouse.wheel(0,-90);await page.keyboard.up('Control');await page.waitForTimeout(150);let after=await vp();assert(after.z>before.z,'Ctrl wheel zooms in');
 const px=p.x-flow.x,py=p.y-flow.y;assert(Math.abs((px-before.x)/before.z-(px-after.x)/after.z)<2&&Math.abs((py-before.y)/before.z-(py-after.y)/after.z)<2,'zoom remains anchored at cursor');
 await page.keyboard.down('Control');await page.mouse.wheel(0,90);await page.keyboard.up('Control');await page.waitForTimeout(100);assert((await vp()).z<after.z,'Ctrl wheel zooms out');
 before=await vp();await page.mouse.wheel(0,65);await page.waitForTimeout(100);after=await vp();assert(after.y<before.y&&after.z===before.z,'plain wheel pans vertically');
 before=after;await page.keyboard.down('Shift');await page.mouse.wheel(0,65);await page.keyboard.up('Shift');await page.waitForTimeout(100);after=await vp();assert(after.x<before.x&&after.z===before.z,'Shift wheel pans horizontally');
 await page.getByRole('button',{name:'Restablecer distribución',exact:true}).click();
 const a=page.locator('.react-flow__node[data-id="scopes"]');const b=page.locator('.react-flow__node[data-id="stack"]');
 await a.locator('h2').click();await b.locator('h2').click({modifiers:['Shift']});assert(await page.locator('.react-flow__node.selected').count()===2,'Shift click selects two tables');
 const pos=async node=>node.evaluate(e=>{const m=new DOMMatrixReadOnly(getComputedStyle(e).transform);return{x:m.e,y:m.f}});const a0=await pos(a),b0=await pos(b);const box=await a.locator('h2').boundingBox();await page.mouse.move(box.x+30,box.y+10);await page.mouse.down();await page.mouse.move(box.x+85,box.y+45,{steps:8});await page.mouse.up();const a1=await pos(a),b1=await pos(b);assert(a1.x!==a0.x&&Math.abs((a1.x-a0.x)-(b1.x-b0.x))<1&&Math.abs((a1.y-a0.y)-(b1.y-b0.y))<1,'selected tables move together with relative positions preserved');
 const ka=await pos(a),kb=await pos(b);await a.getByRole('button',{name:/Mover Ámbitos/}).focus();await page.keyboard.press('ArrowRight');assert((await pos(a)).x-ka.x===24&&(await pos(b)).x-kb.x===24,'keyboard movement also moves selected group');
 await page.keyboard.press('Escape');assert(await page.locator('.react-flow__node.selected').count()===0,'Escape clears table selection');
 await page.getByRole('button',{name:'Encuadrar escena',exact:true}).click();await page.waitForTimeout(250);
 const ar=await a.boundingBox(),br=await b.boundingBox();const x0=Math.min(ar.x,br.x)-5,y0=Math.min(ar.y,br.y)-5,x1=Math.max(ar.x+ar.width,br.x+br.width)+5,y1=Math.max(ar.y+ar.height,br.y+br.height)+5;
 await page.keyboard.down('Shift');await page.mouse.move(x0,y0);await page.mouse.down();await page.mouse.move(x1,y1,{steps:10});await page.mouse.up();await page.keyboard.up('Shift');assert(await a.evaluate(e=>e.classList.contains('selected'))&&await b.evaluate(e=>e.classList.contains('selected')),'Shift rectangle selects tables');assert(await page.evaluate(()=>!window.getSelection()?.toString()),'rectangle selection does not select page text');
 await page.keyboard.press('Escape');
 const heaps=page.locator('.react-flow__node').filter({has:page.locator('article[data-table="heap"]')});
 for(let i=0;i<await heaps.count();i++)await heaps.nth(i).locator('h2').click({modifiers:i?['Shift']:[]});
 const hb=await heaps.first().locator('h2').boundingBox();const scale=(await vp()).z;await page.mouse.move(hb.x+20,hb.y+8);await page.mouse.down();await page.mouse.move(hb.x+20+700*scale,hb.y+8,{steps:8});await page.mouse.up();await page.keyboard.press('Escape');await page.getByRole('button',{name:'Encuadrar escena',exact:true}).click();await page.waitForTimeout(250);
 await accessible('nested scopes and group selection pass Axe');await page.screenshot({path:'output/playwright/spatial-scanner.png',fullPage:true});
 const fold=scopeTable.getByRole('button',{name:'for',exact:true}).first();await fold.click();assert(!await scopeTable.getByRole('button',{name:'s',exact:true}).isVisible(),'folding outer for hides its locals');assert(await scopeTable.getByRole('button',{name:'t',exact:true}).isVisible(),'folding for preserves main locals');await fold.click();
 const line=fixtures.scanner.split('\n').findIndex(x=>x.includes('let s = input.bytes()'))+1;
 const caret=async n=>{await editor.focus();await page.keyboard.press('ControlOrMeta+a');await page.keyboard.press('ArrowLeft');for(let i=1;i<n;i++)await page.keyboard.press('ArrowDown');await page.keyboard.press('Home')};
 await caret(line);const nav=page.getByRole('button',{name:`Ver ejecución de línea ${line}`,exact:true});assert(await nav.isEnabled(),'executed source line is navigable');const req=requests;await nav.click();assert(Number(await slider.inputValue())<scanner.index&&requests===req,'source navigation seeks locally without analysis');
 const brand=page.locator('img[src="/favicon.svg"]');assert(await brand.count()===1&&await page.locator('link[rel="icon"]').getAttribute('href')==='/favicon.svg','favicon and brand share logo asset');
 assert(await page.locator('.cm-lineNumbers .cm-gutterElement').last().evaluate(e=>parseFloat(getComputedStyle(e).paddingRight))>=12,'line numbers have extra spacing');

 const recursive=await submit(fixtures.recursive,'');assert(recursive.stdout==='10\n','recursive program executes');await caret(2);const multiple=page.getByRole('button',{name:'Ver ejecución de línea 2',exact:true});await multiple.click();const choices=page.getByRole('button',{name:/Paso \d+ · visit/});assert(await choices.count()===4,'recursive line offers four occurrences');await accessible('recursive occurrences pass Axe');await page.screenshot({path:'output/playwright/spatial-recursive-menu.png',fullPage:true});const chosen=await choices.nth(2).innerText();await choices.nth(2).click();assert(await slider.inputValue()===chosen.match(/Paso (\d+)/)[1],'chosen recursive occurrence seeks exact snapshot');assert(await multiple.evaluate(e=>document.activeElement===e),'occurrence selection restores trigger focus');await multiple.click();await page.keyboard.press('Escape');assert(await choices.count()===0||!await choices.first().isVisible(),'Escape dismisses occurrences');await multiple.click();await editor.click();assert(!await choices.first().isVisible(),'outside click dismisses occurrences');
 await editor.press('End');await editor.press('Enter');assert(await page.getByRole('button',{name:/Ver ejecución de línea/}).isDisabled(),'stale draft disables source navigation');assert(await page.getByRole('table',{name:'Memoria Stack',exact:true}).isVisible(),'stale edit retains canvas');assert(errors.length===0,`no browser errors: ${errors.join(';')}`);return checks;
}
