const assert=require('node:assert/strict');
const {chromium}=require('./browser.cjs');
const fs=require('node:fs');
const path=require('node:path');
const base=process.env.WEBTOOL_URL||'http://127.0.0.1:8765';
const output=path.resolve('artifacts/native-ui');
fs.mkdirSync(output,{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await page.addInitScript(()=>{
    const now=Date.now();
    localStorage.setItem('bk26.cache',JSON.stringify({ts:now,events:[{title:'Community meeting',start:now+86400000,end:now+90000000,loc:'Main campus',desc:'An upcoming school event.'}],district:[{title:'School holiday',start:now+604800000,end:now+691200000}],news:[{title:'Campus news',text:'School update.'}],announce:'School announcements',bell:{rows:[{n:'Period 1',s:450,e:505},{n:'Period 2',s:510,e:565}]},socials:[]}));
  });
  await page.goto(base+'/WebTool.html');
  await page.locator('html[data-wt-ready]').waitFor({state:'attached'});
  assert.equal(await page.locator('.app-layout').count(),1);
  assert.equal(await page.locator('.rail-brand,.nav-brand').count(),0);
  assert.equal(await page.evaluate(()=>typeof window.UI),'undefined');
  assert.equal(await page.locator('#dock .dock-item').count(),5);
  assert.equal(await page.locator('.tool-card:visible').count(),0);
  assert.equal(await page.locator('#container:visible,#testView:visible,#moviesView:visible').count(),0);
  assert.equal(await page.locator('#assistantPrompt').getAttribute('rows'),'4');
  assert.equal(await page.locator('#dock [aria-current="page"]').count(),1);
  const screens=[['choiceHome','home','#startScreen'],['choiceAI','assistant','#aiWorkspace'],['choiceDocuments','documents','#documentsWorkspace'],['choiceBeam','chat','#beamView'],['choiceBrook','school','#brookView']];
  for(const width of [1440,768,390,320]){
    await page.setViewportSize({width,height:900});
    for(const [id,name,selector] of screens){
      await page.locator('#'+id).click();
      await page.locator(selector).waitFor({state:'visible'});
      assert.equal(await page.locator('#'+id).getAttribute('aria-current'),'page');
      await page.screenshot({path:path.join(output,name+'-'+width+'.png')});
      const dimensions=await page.locator('#workspace').evaluate(n=>({scroll:n.scrollWidth,client:n.clientWidth}));
      assert.ok(dimensions.scroll<=dimensions.client+2,name+' horizontal overflow at '+width+'px');
      const icons=await page.locator('#dock svg').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().width));
      assert.ok(icons.every(w=>w<=24),'Bounded navigation icons');
    }
  }
  await page.setViewportSize({width:1440,height:900});
  await page.locator('#choiceHome').click();
  await page.locator('#assistantPrompt').fill('Draft a school report');
  await page.locator('#assistantForm button[type=submit]').click();
  await page.locator('#aiWorkspace').waitFor({state:'visible'});
  assert.equal(await page.locator('.wt-in').inputValue(),'Draft a school report');
  await page.getByRole('button',{name:'Settings',exact:true}).click();
  await page.locator('.assistant-settings').waitFor({state:'visible'});
  assert.equal(await page.locator('.assistant-settings input[role="switch"]').count(),2);
  await page.getByRole('button',{name:'Done',exact:true}).click();
  assert.equal(await page.locator('.assistant-settings').isVisible(),false);
  await page.locator('#choiceDocuments').click();
  assert.equal(await page.locator('.office-file-search').isVisible(),true);
  assert.equal(await page.locator('.office-header input[type=file]').count(),1);
  await page.locator('#choiceBeam').click();
  assert.equal(await page.locator('#beamNameIn').isVisible(),true);
  await page.locator('#choiceHome').click();
  await page.getByRole('button',{name:'Collapse navigation'}).click();
  assert.equal(await page.locator('.app-layout.compact').count(),1);
  await page.getByRole('button',{name:'Expand navigation'}).click();
  assert.deepEqual(errors,[]);
  await browser.close();
  console.log('Native workspace UI checks passed.');
})().catch(error=>{console.error(error);process.exit(1);});
