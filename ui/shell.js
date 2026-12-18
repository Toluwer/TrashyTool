(function(){
  'use strict';
  const by=id=>document.getElementById(id);
  const workspace=by('workspace');
  const nav=by('dock');
  const destinations=[
    ['start','choiceHome','Home','home'],
    ['ai','choiceAI','Assistant','ai'],
    ['documents','choiceDocuments','Documents','documents'],
    ['beam','choiceBeam','Chat','chat'],
    ['brook','choiceBrook','Brookwood','school']
  ];
  const legacy=document.createElement('div');
  legacy.hidden=true;legacy.inert=true;
  nav.querySelectorAll('.dock-item').forEach(button=>{
    if(!destinations.some(([,id])=>id===button.id))legacy.append(button);
  });
  document.body.append(legacy);
  nav.querySelectorAll('.rail-brand').forEach(element=>element.remove());
  nav.className='workspace-navigation';
  nav.setAttribute('aria-label','Workspaces');
  for(const [route,id,label,glyph] of destinations){
    let b=by(id);
    if(!b){
      b=WTView.button({label,icon:glyph,variant:'ghost',onClick:()=>{
        if(route==='ai')window.__wtAi.open();
        if(route==='documents')window.showView('documents');
      }});
      b.id=id;
    }else{
      const caption=document.createElement('span');caption.textContent=label;caption.className='control-label';
      b.replaceChildren(WTView.icon(glyph),caption);
    }
    b.className='dock-item';
    b.type='button';b.title=label;b.setAttribute('aria-label',label);
    nav.append(b);
  }
  for(const id of ['container','testView','moviesView']){
    const region=by(id);
    if(region){region.hidden=true;region.inert=true;}
  }
  const header=document.querySelector('.app-header');
  if(header){
    const label=by('workspaceName');
    header.replaceChildren(label);
    header.className='visually-hidden';
  }
  const frame=document.createElement('div');frame.className='app-layout';
  const sidebar=document.createElement('aside');sidebar.className='app-sidebar';sidebar.setAttribute('aria-label','Navigation');
  const compact=WTView.button({label:'Collapse navigation',icon:'panel',iconOnly:true,variant:'ghost'});
  compact.className='nav-collapse';compact.setAttribute('aria-controls','dock');
  let collapsed=false;
  try{collapsed=localStorage.getItem('wt-nav-compact')==='1';}catch{}
  function syncChrome(){
    frame.classList.toggle('compact',collapsed);
    const label=collapsed?'Expand navigation':'Collapse navigation';
    compact.title=label;compact.setAttribute('aria-label',label);compact.setAttribute('aria-expanded',String(!collapsed));
  }
  compact.onclick=()=>{collapsed=!collapsed;syncChrome();try{localStorage.setItem('wt-nav-compact',collapsed?'1':'0');}catch{}};
  sidebar.append(nav,compact);
  workspace.before(frame);frame.append(sidebar,workspace);
  syncChrome();
  const home=by('assistantForm'),prompt=by('assistantPrompt');
  home.addEventListener('submit',e=>{
    e.preventDefault();if(!window.__wtAi)return;
    window.__wtAi.setCfg({on:1});window.__wtAi.open();
    const input=document.querySelector('.wt-in');
    if(input){input.value=prompt.value;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();}
  });
  prompt.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();home.requestSubmit();}});
  const tabs=by('brookTabs');
  tabs.setAttribute('aria-label','School information sections');
  function syncTabs(){tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))));}
  new MutationObserver(syncTabs).observe(tabs,{attributes:true,attributeFilter:['class'],subtree:true});syncTabs();
  tabs.addEventListener('click',e=>{if(e.target.closest('[data-bktab]'))workspace.scrollTop=0;});
  window.WTChatView.mount();
  window.WTOffice.mount();
  function select(name){
    const selected=destinations.find(item=>item[0]===name);
    if(!selected)return;
    document.body.dataset.view=name;
    if(by('workspaceName'))by('workspaceName').textContent=selected[2];
    for(const [route,id] of destinations){
      const b=by(id),active=name===route;
      b.classList.toggle('on',active);
      if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    }
  }
  window.wtShellSync=name=>{select(name);workspace.scrollTop=0;workspace.focus({preventScroll:true});};
  document.querySelectorAll('input,textarea,select').forEach(input=>{if(!input.hasAttribute('aria-label')&&!input.labels?.length&&input.placeholder)input.setAttribute('aria-label',input.placeholder);});
  document.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return;
    const modal=[...document.querySelectorAll('.beam-pwback:not([hidden]),.bm-fv:not([hidden])')].filter(n=>n.getBoundingClientRect().height>0).pop();
    if(!modal)return;
    const controls=[...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(n=>n.getBoundingClientRect().height>0);
    const first=controls[0],last=controls.at(-1);
    if(!first)return;
    if(event.shiftKey&&(document.activeElement===first||!modal.contains(document.activeElement))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(document.activeElement===last||!modal.contains(document.activeElement))){event.preventDefault();first.focus();}
  });
  select('start');
  document.documentElement.removeAttribute('data-wt-boot');
  document.documentElement.setAttribute('data-wt-ready','');
  if(window.parent!==window)window.parent.postMessage({type:'wt-shell-ready'},'*');
})();
