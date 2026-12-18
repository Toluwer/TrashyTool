(function(){
  'use strict';
  const UI=window.UI;
  if(!UI)throw Error('Oranges is required');
  const by=id=>document.getElementById(id);
  const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
  const native=(props,cls)=>{const h=UI.createButton(props);h.element.className=cls||'';return h.element;};
  const icon=(props,cls)=>{const h=UI.createIconButton(props);h.element.className=cls||'';return h.element;};
  const surface=(cls)=>{const h=UI.createSurface({variant:'standard',density:'regular'}),n=h.element;n.className=cls;h.setLayout({display:'flex',flexDirection:'column',gap:12,minWidth:0});window.WTOrangesControls?.handles.push(h);return n;};
  const routes=[
    ['start','choiceHome','Home','house',''],
    ['ai','choiceAI','AI assistant','sparkles','Start a conversation'],
    ['documents','choiceDocuments','Documents','files','Create or open a file'],
    ['beam','choiceBeam','Chat','message-circle','Open conversations'],
    ['brook','choiceBrook','Brookwood','school','School information'],
    ['movies','choiceMovies','Movies & series','film','Browse the library'],
    ['checker','choiceChecker','Link checker','list-checks','Review results'],
    ['test','choiceTest','Link tester','link','Check an address']
  ];
  const actions=new Map();
  for(const [route,id] of routes){
    const old=by(id);
    if(old){old.removeAttribute('id');old.remove();actions.set(id,()=>old.click());}
    else if(route==='ai')actions.set(id,()=>window.__wtAi.open());
    else if(route==='documents')actions.set(id,()=>window.showView('documents'));
  }
  const previousDock=by('dock');
  const groups=[routes.slice(0,1),routes.slice(1,4),routes.slice(4,6),routes.slice(6)].map((group,index)=>({
    id:'group-'+index,items:group.map(([,id,label,glyph])=>({id,label,icon:glyph}))
  }));
  const navigation=UI.createNavigationBar(groups,{label:'Workspaces',selected:'choiceHome',onChange:id=>actions.get(id)?.()});
  const nav=navigation.element;nav.id='dock';nav.className='dock workspace-nav';
  const items=nav.querySelectorAll('[data-ui-navigation-item]');
  routes.forEach(([,id,label],index)=>{
    const button=items[index];button.id=id;button.classList.add('dock-item','nav-item');
    button.setAttribute('title',label);
    button.querySelector('[data-ui-navigation-label]').classList.add('dk-lab','nav-label');
    button.querySelector('svg')?.parentElement.classList.add('nav-icon');
  });
  nav.querySelectorAll('[data-ui-navigation-group]').forEach(group=>group.classList.add('nav-group'));
  previousDock.replaceWith(nav);
  const app=UI.createRoot(document.body);
  UI.applyTheme(app);
  const frame=UI.createSurface({density:'flush'});
  frame.setLayout({position:'fixed',top:0,right:0,bottom:0,left:0,display:'flex',flexDirection:'column',minWidth:0,overflow:'hidden'});
  app.append(frame);
  const bar=UI.createStack({direction:'horizontal',gap:12,align:'center',padding:12,wrap:true});
  bar.element.id='workspaceSidebar';bar.element.className='workspace-sidebar';
  const brand=UI.createText({text:'Webtool',variant:'heading'});
  const compact=UI.createIconButton({label:'Compact navigation',icon:'panel-top',variant:'ghost'});
  compact.element.className='nav-collapse';compact.element.setAttribute('aria-controls','dock');
  navigation.setLayout({grow:1,minWidth:0});
  bar.append(brand).append(navigation).append(compact);
  frame.append(bar);
  const workspace=by('workspace');
  const content=UI.createBox({grow:1,minHeight:0,minWidth:0,width:'100%',overflow:'hidden'});

  content.element.append(workspace);frame.append(content);
  const header=document.querySelector('.app-header');
  header.hidden=true;
  const skip=document.querySelector('.skip-link');
  if(skip){
    const jump=UI.createButton({label:'Skip to workspace',variant:'ghost',onClick:()=>workspace.focus()});
    skip.replaceWith(jump.element);
    jump.setLayout({position:'fixed',top:0,left:0,zIndex:100});
    jump.element.hidden=true;
    jump.setLayout({display:'none'});
    document.addEventListener('keydown',event=>{
      if(event.key==='Tab'&&document.activeElement===document.body){
        jump.element.hidden=false;jump.setLayout({display:'inline-flex'});jump.element.focus();event.preventDefault();
      }
    });
    jump.element.addEventListener('blur',()=>{jump.element.hidden=true;jump.setLayout({display:'none'});});
  }
  const mobile=matchMedia('(max-width:760px)');
  const narrow=matchMedia('(max-width:1250px)');
  let compactMode=false;
  try{compactMode=localStorage.getItem('wt-nav-compact')==='1';}catch{}
  function syncChrome(){
    if(mobile.matches){
      frame.setLayout({flexDirection:'column'});
      frame.append(navigation);
      navigation.setProps({mode:'bottom'});
      navigation.setLayout({grow:0,width:'100%',overflowX:'auto',overflowY:null});
      bar.element.hidden=true;
      bar.setLayout({display:'none'});
    }else{
      bar.append(navigation).append(compact);
      bar.element.hidden=false;
      bar.setLayout({display:'flex'});
      navigation.setProps({mode:compactMode?'rail':'bar'});
      navigation.setLayout({width:null,overflowY:null});
      if(compactMode){
        frame.setLayout({flexDirection:'row'});
        bar.setLayout({flexDirection:'column',flexWrap:'nowrap',width:64});
        navigation.setLayout({grow:1,overflowY:'auto'});
      }else{
        frame.setLayout({flexDirection:'column'});
        bar.setLayout({flexDirection:'row',width:'100%'});
        navigation.setLayout({grow:1,overflowX:'auto'});
      }
    }
    document.body.classList.toggle('nav-collapsed',compactMode&&!mobile.matches);
    compact.setProps({label:compactMode?'Show navigation labels':'Compact navigation'});
    compact.element.setAttribute('aria-expanded',String(!compactMode));
  }
  compact.element.addEventListener('click',()=>{compactMode=!compactMode;try{localStorage.setItem('wt-nav-compact',compactMode?'1':'0');}catch{}syncChrome();});
  mobile.addEventListener('change',syncChrome);narrow.addEventListener('change',syncChrome);syncChrome();
  const launch=by('toolGrid');
  for(const [route,id,label,glyph,description] of routes.slice(1)){
    const launchButton=UI.createButton({label,icon:glyph,variant:'secondary',size:'large',onClick:()=>by(id).click()});
    launchButton.setLayout({width:'100%',minHeight:72});
    const b=launchButton.element;b.className='tool-card home-app';
    b.dataset.tool=id;b.setAttribute('aria-label',label);
    b.firstElementChild.classList.add('home-app-icon');b.lastElementChild.classList.add('home-app-name');
    const detail=UI.createText({as:'p',text:description,variant:'caption',tone:'secondary'}).element;detail.className='home-app-description';b.lastElementChild.append(detail);
    launch.append(b);
  }
  const form=by('assistantForm'),prompt=by('assistantPrompt');
  form.querySelector('button[type=submit]').replaceWith(icon({label:'Continue to AI',icon:'arrow-up',variant:'primary',size:'large',type:'submit'},'primary-button home-prompt-submit'));
  function resizePrompt(){prompt.style.height='auto';prompt.style.height=Math.min(prompt.scrollHeight,176)+'px';}
  prompt.addEventListener('input',resizePrompt);
  prompt.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();form.requestSubmit();}});
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!window.__wtAi)return;
    window.__wtAi.setCfg({on:1});window.__wtAi.open();
    const input=document.querySelector('.wt-in');if(input){input.value=prompt.value;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();}
  });
  const checker=by('container'),stage=node('div','checker-workspace'),controls=surface('checker-controls'),results=node('section','checker-results');
  const choice=(label,target)=>{const box=node('div','checker-control'),l=node('label','checker-label',label);l.htmlFor=target==='blockerBar'?'blockerTrigger':'postTrigger';box.append(l,by(target));return box;};
  controls.setAttribute('aria-label','Source settings');controls.append(choice('Network','blockerBar'),choice('Source post','postBar'));
  const resultHeader=node('div','checker-results-header'),heading=node('h2','','Results');heading.id='checkerResultsTitle';
  results.setAttribute('aria-labelledby',heading.id);
  resultHeader.append(heading,by('footer'));const resultBody=node('div','checker-results-body');
  by('liveHeader').setAttribute('role','status');by('listSearch').placeholder='Filter results';
  resultBody.append(by('listBar'),by('liveHeader'),by('list'),by('filteredWrap'),by('stateEmpty'),by('stateError'));
  results.append(resultHeader,resultBody);stage.append(controls,results);checker.replaceChildren(stage);
  const testFields=['testResult','testProg','testBatch'].map(by);
  const syncTest=()=>{by('testerEmpty').hidden=testFields.some(n=>n.style.display!=='none');by('testerClear').disabled=by('testBtn').disabled;};
  by('testerClear').addEventListener('click',()=>{by('testInput').value='';by('testInput').focus();});
  const testObserver=new MutationObserver(syncTest);
  testFields.forEach(n=>testObserver.observe(n,{attributes:true,attributeFilter:['style']}));
  testObserver.observe(by('testBtn'),{attributes:true,attributeFilter:['disabled']});syncTest();
  function sections(tabs,label){
    tabs.classList.add('workspace-section-nav');tabs.setAttribute('role','group');tabs.setAttribute('aria-label',label);
    const sync=()=>tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))));
    new MutationObserver(sync).observe(tabs,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});sync();
  }
  const movie=by('moviesView'),movieTabs=movie.querySelector('.mv-tabs'),movieContent=node('div','library-content');
  const movieHead=movie.querySelector('.games-head'),movieToolbar=surface('library-toolbar');
  while(movie.firstChild)movieContent.append(movie.firstChild);
  movieContent.prepend(movieToolbar);movieToolbar.append(movieTabs,movieHead);movie.append(movieContent);
  sections(movieTabs,'Movie and series categories');if(by('mvSearch'))by('mvSearch').setAttribute('aria-label','Search movies and series');
  const school=by('brookView'),schoolContent=node('div','brook-content'),schoolRail=surface('school-navigation');
  schoolRail.append(by('brookTabs'));
  const schoolBar=school.querySelector('.brook-bar'),schoolBody=by('brookBody');
  const schoolToolbar=node('div','school-toolbar');
  schoolToolbar.append(schoolRail,schoolBar);
  schoolContent.append(schoolToolbar,schoolBody);
  school.replaceChildren(schoolContent);sections(by('brookTabs'),'School information sections');
  by('brookTabs').addEventListener('click',e=>{if(e.target.closest('[data-bktab]'))by('workspace').scrollTop=0;});
  window.WTChatView.mount();
  window.WTOffice.mount();
  function select(name){
    document.body.dataset.view=name;navigation.setProps({selected:routes.find(r=>r[0]===name)?.[1]||'choiceHome'});by('workspaceName').textContent=routes.find(r=>r[0]===name)?.[2]||'Home';
    for(const [route,id] of routes){const b=by(id),active=route===name;b.classList.toggle('on',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
  }
  window.wtShellSync=name=>{select(name);const workspace=by('workspace');workspace.scrollTop=0;workspace.focus({preventScroll:true});};
  document.querySelectorAll('input,textarea,select').forEach(input=>{if(!input.hasAttribute('aria-label')&&!input.labels?.length&&input.placeholder)input.setAttribute('aria-label',input.placeholder);});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    const modal=[...document.querySelectorAll('.beam-pwback:not([hidden]),.bm-fv:not([hidden])')].filter(n=>n.getBoundingClientRect().height>0).pop();
    if(!modal)return;
    const focusable=[...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(n=>n.getBoundingClientRect().height>0);
    const first=focusable[0],last=focusable.at(-1);if(!first)return;
    if(e.shiftKey&&(document.activeElement===first||!modal.contains(document.activeElement))){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&(document.activeElement===last||!modal.contains(document.activeElement))){e.preventDefault();first.focus();}
  });
  select('start');document.documentElement.removeAttribute('data-wt-boot');document.documentElement.setAttribute('data-wt-ready','');
  if(window.parent!==window)window.parent.postMessage({type:'wt-shell-ready'},'*');
})();

