// Real API/runner/MIR. Supply fixtures {tree, input} from examples/extended-language/.
async (page, fixtures) => {
  const checks=[];
  const assert=(value,name)=>{if(!value)throw new Error(name);checks.push(name);};
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  let posts=0;
  page.on('request',request=>{if(request.method()==='POST'&&request.url().endsWith('/api/v1/analyze'))posts++;});
  await page.goto('http://127.0.0.1:8088');
  const editor=page.getByRole('textbox',{name:'Código Rust'});
  const input=page.getByRole('textbox',{name:'Entrada estándar (stdin)'});
  const slider=page.getByRole('slider',{name:'Índice del paso'});
  const exportTrace=async()=>{
    const pending=page.waitForEvent('download');
    await page.getByRole('button',{name:'Exportar traza JSON'}).click();
    let text='';for await(const chunk of await(await pending).createReadStream())text+=chunk.toString();
    return JSON.parse(text);
  };
  const submit=async(source)=>{
    await editor.fill(source);
    const pending=page.waitForResponse(response=>response.url().endsWith('/api/v1/analyze'));
    await page.getByRole('button',{name:'Analizar',exact:true}).click();
    const response=await pending;
    assert(response.status()===200,`real API: HTTP ${response.status()}`);
    const body=await response.json();
    await page.getByRole('status').filter({hasText:'Análisis completo.'}).waitFor();
    return body.trace;
  };
  await editor.fill(fixtures.tree);
  await page.getByText('Revisando el borrador…', {exact:true}).waitFor({state:'hidden'});
  await page.locator('details').filter({has:page.getByText('Validación local (ANTLR)',{exact:true})}).locator('summary').first().click();
  assert(!(await page.getByRole('main').innerText()).includes('unsupported_item'),'local validation does not reject struct or impl');
  const tree=await submit(fixtures.tree);
  assert(tree.modelVersion.startsWith('rustor-mir-'),'trace comes from MIR');
  assert(JSON.stringify(await exportTrace())===JSON.stringify(tree),'export exactly matches real MIR trace');
  const index=tree.snapshots.findIndex(step=>step.runtime?.heap.ids.length===6&&step.runtime.stack.frames.length>=2);
  assert(index>0,'tree has six allocations and recursive calls');
  const before=posts;
  await slider.fill(String(index));
  await page.locator('.react-flow__node').filter({hasText:'root'}).first().waitFor();
  assert(await page.locator('.react-flow__edge').count()>0,'observed pointer connections are visible');
  await page.getByRole('tab',{name:/Vista textual/}).click();
  await page.getByRole('table',{name:'Variables, campos y recursos observados'}).waitFor();
  await page.getByRole('table').getByRole('button',{name:'main.root',exact:true}).click();
  assert((await page.getByRole('complementary').filter({has:page.getByRole('heading',{name:'Inspector',exact:true})}).innerText()).includes('Node'),'inspector shows selected struct');
  await page.getByRole('tab',{name:'Memoria',exact:true}).click();
  await page.getByRole('button',{name:'Último paso',exact:true}).click();
  assert((await page.getByRole('tabpanel',{name:/Consola/}).innerText()).includes('Found 7: false'),'stdout reflects completed tree');
  assert(posts===before,'replay and inspection send no POST');
  await page.screenshot({path:'output/playwright/mir-tree.png',fullPage:true});

  await input.fill('8\n3\n10\nsalir\n');
  assert(await slider.isDisabled()&&await page.locator('.react-flow').count()===0,'editing stdin hides previous memory');
  const loop=await submit(fixtures.input);
  await page.getByRole('button',{name:'Último paso',exact:true}).click();
  assert(loop.snapshots.at(-1).stdout==='3 valores; suma 21\n','stdin loop has correct output');
  assert((await exportTrace()).stdin==='8\n3\n10\nsalir\n','export preserves execution input');
  await input.fill('5\n');
  await page.getByRole('button',{name:'Restaurar análisis anterior',exact:true}).click();
  assert(await input.inputValue()==='8\n3\n10\nsalir\n','restore recovers source and input');
  await input.fill('5\n');
  const changed=await submit(fixtures.input);
  assert(changed.stdinSha256!==loop.stdinSha256&&changed.snapshots.at(-1).stdout==='1 valores; suma 5\n','different stdin creates a different execution');
  await input.fill('');
  await input.evaluate((element)=>{
    const clipboard=new DataTransfer();clipboard.setData('text/plain','8\r\n3\r\n10');
    element.dispatchEvent(new ClipboardEvent('paste',{clipboardData:clipboard,bubbles:true,cancelable:true}));
  });
  const crlf=await submit(fixtures.input);
  assert(crlf.stdin==='8\r\n3\r\n10'&&crlf.snapshots.at(-1).stdout==='3 valores; suma 21\n','pasted CRLF and missing final newline remain exact');
  const encoded=JSON.stringify(crlf);
  await page.locator('input[type=file]').setInputFiles({name:'mir-input.json',mimeType:'application/json',buffer:Buffer.from(encoded)});
  await page.getByRole('status').filter({hasText:'Traza importada y validada.'}).waitFor();
  assert(JSON.stringify(await exportTrace())===encoded,'import/export preserves complete MIR execution');
  await page.screenshot({path:'output/playwright/mir-stdin.png',fullPage:true});
  assert(errors.length===0,`no browser runtime errors: ${errors.join('; ')}`);
  return checks;
}
