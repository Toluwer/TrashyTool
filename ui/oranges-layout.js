(function(){
  'use strict';
  const ui=window.UI;
  if(!ui)throw Error('Oranges is required');
  const managed=new WeakMap();
  const layoutSpecs=[];
  const row=(gap=8,extra={})=>({display:'flex',flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap,...extra});
  const column=(gap=12,extra={})=>({display:'flex',flexDirection:'column',minWidth:0,gap,...extra});
  const grid=(columns=1,gap=12,extra={})=>({display:'grid',columns,gap,minWidth:0,...extra});
  const page={width:'100%',minWidth:0,padding:16};
  const fill={grow:1,minHeight:0,minWidth:0};
  function adopt(element){
    if(managed.has(element))return managed.get(element);
    const existing=window.WTOrangesControls?.handles.find(handle=>handle.element===element);
    if(existing){managed.set(element,existing);return existing;}
    let handle;
    try{handle=ui.adoptElement(element);}
    catch(error){
      if(!error.message.includes('subtree containing managed elements'))return null;
      const fragment=document.createDocumentFragment();
      while(element.firstChild)fragment.append(element.firstChild);
      try{handle=ui.adoptElement(element);}catch{}finally{element.append(fragment);}
    }
    if(handle)managed.set(element,handle);
    return handle;
  }
  function add(selector,layout,responsive=[]){layoutSpecs.push({selector,layout,responsive});}
  function layout(element,props,responsive=[]){
    const handle=adopt(element);
    if(!handle)return;
    const desired=props.display;
    const hidden=element.hidden||element.style.display==='none';
    const base={...props};
    delete base.display;
    if(Object.keys(base).length)handle.setLayout(base);
    if(responsive.length)handle.setResponsive(responsive);
    if(desired){
      function sync(){
        if(element.hidden){
          if(element.style.display!=='none')element.style.display='none';
          element.dataset.wtLayoutHidden='true';
        }else if(element.dataset.wtLayoutHidden==='true'){
          delete element.dataset.wtLayoutHidden;
          element.style.display=desired;
        }else if(element.style.display!== 'none'&&element.style.display!==desired){
          element.style.display=desired;
        }
      }
      if(!hidden)handle.update({styles:{display:desired}});
      if(element.hidden)element.dataset.wtLayoutHidden='true';
      new MutationObserver(sync).observe(element,{attributes:true,attributeFilter:['style','hidden']});
      sync();
    }
    return handle;
  }
  add('#workspace',{width:'100%',height:'100%',overflow:'auto',minWidth:0,minHeight:0});
  add('#startScreen',column(24,{...page,alignItems:'center',justifyContent:'center',minHeight:'100%'}));
  add('.home-launchpad',column(24,{width:'100%',maxWidth:760}));
  add('.home-heading',row(8,{justifyContent:'center'}));
  add('#assistantForm',row(8,{width:'100%',alignItems:'end'}));
  add('#assistantPrompt',{grow:1,minWidth:0});
  add('#toolGrid',grid(2,12),[{minWidth:800,layout:{columns:3}}]);
  add('.home-app',{width:'100%',minHeight:64});
  add('#testView,#container,#moviesView,#brookView,#beamView,#aiWorkspace,#documentsWorkspace',column(12,{...fill,width:'100%',minHeight:'100%'}));
  add('.checker-workspace,.library-content,.brook-content',column(16,{...page,maxWidth:1080,margin:'0 auto'}));
  add('.checker-controls,.checker-results,.checker-results-body,.checker-control,.library-toolbar,.g-body,.mv-detail,.mv-resume',column(12));
  add('.checker-results-header,.live-row,.list-bar,.games-head,.games-tools,.g-phead,.g-pbtns,.mv-tabs',row());
  add('.checker-workspace',grid(1,16,{...page,maxWidth:1120,margin:'0 auto'}),[{minWidth:900,layout:{columns:2}}]);
  add('.t-result,.t-mlist,.test-err,.t-prog,.state-empty,.state-error',column(8));
  add('#mvGrid',grid(2,12),[{minWidth:560,layout:{columns:3}},{minWidth:850,layout:{columns:5}},{minWidth:1200,layout:{columns:6}}]);
  add('.mv-card,.game-card,.mv-deps,.mv-ep-list',column(8,{minWidth:0}));
  add('.mv-card img,.game-card img,.mv-poster',{width:'100%',aspectRatio:0.667});
  add('#mvPlayer',column(12,{...page,minHeight:'75dvh'}));
  add('#mvFrame',{width:'100%',height:'65dvh'});
  add('.mv-rstrip',row(12,{flexWrap:'nowrap',overflowX:'auto'}));
  add('.school-toolbar,.brook-bar,.brook-bar-right,.brook-tabs,.bk-day-heading,.bk-panel-head,.bk-calendar-head,.bk-dhead,.bk-evrow,.bk-latest-item,.bk-hrow',row(12));
  add('.brook-tabs',{overflowX:'auto'});
  add('.brook-bar',{grow:1});
  add('.bk-search-area',{grow:1,minWidth:100,position:'relative'});
  add('#bkSearch',{width:'100%'});
  add('.bk-search-results',column(8,{position:'absolute',left:0,right:0,top:'100%',zIndex:5,padding:8}));
  add('.brook-body,.brook-wrap,.brook-wrap>section,.bk-main-column,.bk-side-column,.bk-current,.bk-kv,.bk-calendar-layout',column(16));
  add('.bk-overview,.bk-dashboard,.bk-calendar-layout',grid(1,16),[{minWidth:800,layout:{columns:2}}]);
  add('.bk-calendar-days',grid(7,4));
  add('.bk-panel,.bk-banner,.bk-countdown,.bk-brow,.bk-day,.bk-news,.bk-kv>div',column(8,{padding:12}));
  add('.bk-news',row(12,{alignItems:'start',padding:12}));
  add('.bk-news img,.bk-latest-item img',{maxWidth:160});
  add('.brook-logo',{width:24,height:24});
  add('#beamBody',column(12,{...fill,minHeight:'100%'}));
  add('.chat-entry',column(12,{...page,justifyContent:'center',alignItems:'center',minHeight:'100%'}));
  add('.chat-entry-layout',column(16,{width:'100%',maxWidth:460}));
  add('.chat-login',column(12,{width:'100%'}));
  add('.chat-entry-brand,.beam-rowbtn,.beam-links,.chat-conversation-heading,.chat-room-header,.chat-room-actions,.beam-people,.chat-thread-row,.chat-message-header,.bm-acts,.bm-rx,.chat-composer-toolbar,.beam-reply,.bm-cap,.bm-dhead,.bm-drow,.bm-dbtns,.bm-admbtns',row(8));
  add('.chat-brand-icon',{width:40,height:40});
  add('.chat-room',grid(1,12,{...fill,minHeight:'100%'}),[{minWidth:800,layout:{columns:2}}]);
  add('.chat-conversations',column(8,{padding:12,minWidth:0,overflowY:'auto',maxHeight:'32dvh'}),[{minWidth:800,layout:{maxHeight:'100%'}}]);
  add('.chat-thread-list,.chat-timeline,.chat-message-list,.chat-footer,.chat-composer,.chat-message-main,.bm-dsec,.bm-admpanel',column(8,{minWidth:0}));
  add('.chat-timeline',{...fill,height:'100%'});
  add('.chat-message-list',{...fill,overflowY:'auto',padding:12});
  add('.chat-message',row(8,{alignItems:'start',flexWrap:'nowrap'}));
  add('.chat-avatar-slot,.bp-av,.bm-nav',{width:32,height:32,shrink:0});
  add('.bp-av img,.bm-nav img',{width:'100%',height:'100%'});
  add('.chat-message-main',{grow:1,minWidth:0});
  add('.beam-chatrow',column(8));
  add('#beamMsg',{width:'100%'});
  add('.chat-footer',{padding:12});
  add('.beam-emoji,.bm-atpop,.bm-menu,.beam-mepop',column(4,{padding:8,maxHeight:'40dvh',overflowY:'auto'}));
  add('.bm-drawer',column(16,{position:'fixed',top:0,right:0,bottom:0,width:'min(360px, 100vw)',padding:16,zIndex:30,overflowY:'auto'}));
  add('.beam-pwback,.bm-lb,.bm-fv',column(12,{position:'fixed',top:0,right:0,bottom:0,left:0,zIndex:40,padding:24,alignItems:'center',justifyContent:'center',overflow:'auto'}));
  add('.beam-card.pw',column(12,{width:'100%',maxWidth:480}));
  add('#aiWorkspace,#documentsWorkspace',column(12,{...fill,height:'100%',padding:16}));
  add('.wt-head,.wt-foot,.wt-inrow,.ai-context,.ai-taskbar,.wt-upload-item,.harness-toolbar,.harness-setting,.office-header,.office-create-actions,.office-library-tools,.office-file-row,.office-file-open,.office-file-actions,.office-viewer-identity,.office-viewer-controls,.office-toolbar-group,.office-artifact,.office-artifact-actions,.office-editor-header,.office-edit-format,.office-edit-actions,.office-edit-table-row,.office-build-row',row(8));
  add('.ai-composer-surface,.ai-workspace .wt-log,.wt-settings,.wt-rich,.wt-bubble,.wt-activity-body,.wt-upload-list,.office-workspace,.office-toolbar,.office-library,.office-file-list,.office-file-name,.office-viewer,.office-artifact-name,.office-render-surface,.office-editor,.office-editor-outline,.office-editor-fields,.office-editor-preview,.office-edit-field,.harness-local,.harness-source',column(12));
  add('.ai-workspace .wt-log',{...fill,width:'100%',maxWidth:900,margin:'0 auto',overflowY:'auto'});
  add('.ai-workspace .wt-inrow,.ai-composer-surface,.ai-context,.ai-workspace .wt-foot',{width:'100%',maxWidth:900,margin:'0 auto'});
  add('.ai-workspace .wt-in',{grow:1,minWidth:0});
  add('.office-library,.office-viewer,.office-viewer-body,.office-canvas',{...fill,overflow:'auto'});
  add('.office-file-open',{grow:1});
  add('.office-viewer-body',row(12,{flexWrap:'nowrap',alignItems:'stretch'}));
  add('.office-outline',column(8,{width:'min(190px, 25vw)',shrink:0,overflowY:'auto'}));
  add('.office-canvas',column(12,{...fill,overflow:'auto'}));
  add('.office-paper-frame,.office-slide-frame',{width:'100%',height:'100%',minHeight:'50dvh'});
  add('.office-editor-layout,.harness-files-layout,.harness-diff',grid(1,12,{...fill}),[{minWidth:800,layout:{columns:2}}]);
  add('.office-edit-coordinates',grid(2,8));
  add('.office-editor-preview,.harness-output,.harness-trace,.harness-plan,.harness-file-list,.office-editor-fields',{overflow:'auto'});
  add('.office-editor,.office-project-editor',column(12,{position:'fixed',top:0,right:0,bottom:0,left:0,zIndex:30,padding:16,overflow:'auto'}));
  add('.office-brief,.harness-dialog',{width:'min(100%, 900px)',maxHeight:'90dvh',overflow:'auto'});
  add('.harness-editor',{width:'100%',minHeight:220});
  add('.weather-card',column(12,{maxWidth:700,padding:16}));
  add('.weather-heading,.weather-controls,.weather-footer,.weather-hourly,.weather-section-heading,.weather-day',row(8));
  add('.weather-hourly',{flexWrap:'nowrap',overflowX:'auto'});
  add('.weather-metrics',grid(2,12),[{minWidth:600,layout:{columns:3}}]);
  add('.weather-hour,.weather-metric',column(8,{minWidth:0}));
  
  add('pre',{maxWidth:'100%',overflow:'auto'});
  const initialized=new WeakSet();
  function initialize(root){
    const candidates=new Set();
    for(const {selector} of layoutSpecs){
      if(root.matches?.(selector))candidates.add(root);
      for(const element of root.querySelectorAll?.(selector)||[])candidates.add(element);
    }
    for(const element of candidates){
      if(initialized.has(element)||element.closest('.ProseMirror,.pptx-preview,.office-paper-frame,[contenteditable=true]'))continue;
      initialized.add(element);
      const specs=layoutSpecs.filter(spec=>element.matches(spec.selector));
      const props=Object.assign({},...specs.map(spec=>spec.layout));
      const points=new Map();
      for(const spec of specs)for(const item of spec.responsive)points.set(item.minWidth,{...points.get(item.minWidth),...item.layout});
      try{layout(element,props,[...points].map(([minWidth,layout])=>({minWidth,layout})));}catch(error){console.warn('Oranges layout',element.className,error);}
    }
  }
  initialize(document);
  const observer=new MutationObserver(records=>{
    for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)initialize(node);
  });
  observer.observe(document.body,{childList:true,subtree:true});
  window.WTOrangesLayout={initialize,observer};
})();
