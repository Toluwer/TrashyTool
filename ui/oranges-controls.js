(function(){
  'use strict';
  const ui=window.UI;
  if(!ui)throw Error('Oranges library is unavailable');
  const handles=[];
  const icons={mvBack:'arrow-left',mvFull:'maximize',mvPrev:'chevron-left',mvNext:'chevron-right',beamSearchBtn:'search',beamDrawerBtn:'menu',beamSearchX:'x',beamReplyX:'x',beamEditX:'x',beamWhX:'x',beamEmojiBtn:'smile',chatAttachBtn:'paperclip',beamSend:'send',brookRefresh:'refresh-cw',brookHome:'arrow-left',beamHome:'arrow-left',beamDrawerX:'x'};
  const primary=/^(testBtn|beamEnterBtn|beamSend|beamRetry|beamPwSave|beamAdmGo|beamAdmPost)$/;
  const fields=['assistantPrompt','testInput','listSearch','mvSearch','bkSearch','beamNameIn','beamPwIn','beamTokIn','beamSearchIn','beamMsg','beamPwOld','beamPwNew','beamAdmIn','beamAdmNote'];
  const buttons=['mvRetry','mvPrev','mvNext','mvFull','mvBack','testBtn','testerClear','testHome','brookRefresh','brookHome','beamEnterBtn','beamLogoutBtn','beamModeBtn','beamGuestBtn','beamAcctBtn','beamRelay2','beamHang','beamHome','beamSearchBtn','beamDrawerBtn','beamSearchX','beamReplyX','beamEditX','beamWhX','beamEmojiBtn','chatAttachBtn','beamSend','beamRetry','beamRelayBtn','beamPwSave','beamPwX','beamAdmGo','beamAdmX','beamAdmRoster','beamAdmClear','beamAdmPics','beamAdmTrim','beamAdmPost','beamAdmQuit','beamDrawerX','beamDpic','beamDpw','beamDout','beamExportBtn','beamDhang','beamDadm'];
  function replace(old,handle){
    const el=handle.element;
    for(const a of old.attributes)if(!['data-ui-button','data-ui-icon-button','data-ui-field','data-size','data-variant'].includes(a.name))el.setAttribute(a.name,a.value);
    if(old instanceof HTMLInputElement||old instanceof HTMLTextAreaElement){el.value=old.value;el.defaultValue=old.defaultValue;}
    handles.push(handle);old.replaceWith(el);return el;
  }
  function label(el){return el.getAttribute('aria-label')||el.title||el.labels?.[0]?.textContent.trim()||el.placeholder||el.textContent.trim()||el.id||'Control';}
  function field(old){
    if(!old||old.hasAttribute('data-ui-field'))return;
    const props={label:label(old),placeholder:old.placeholder||'',value:old.value,disabled:old.disabled,readOnly:old.readOnly,required:old.required,name:old.name||''};
    if(old instanceof HTMLTextAreaElement)replace(old,ui.createTextarea({...props,rows:old.rows,resize:old.id==='testInput'?'vertical':'none'}));
    else if(old instanceof HTMLInputElement&&['text','search','email','password','tel','url','number'].includes(old.type))replace(old,ui.createInput({...props,type:old.type}));
  }
  function button(old){
    if(!old||old.hasAttribute('data-ui-button'))return;
    const icon=icons[old.id],variant=primary.test(old.id)?'primary':old.id==='beamAdmClear'?'danger':'ghost';
    const props={label:label(old),variant,disabled:old.disabled,type:old.type||'button'};
    if(icon){replace(old,ui.createIconButton({...props,icon}));}
    else if(!old.querySelector('svg,img,input')&&old.textContent.trim()){replace(old,ui.createButton(props));}
  }
  function surface(old){
    if(!old)return;
    const handle=ui.createSurface({variant:'standard',density:'flush'});
    const el=handle.element;
    for(const attr of old.attributes)el.setAttribute(attr.name,attr.value);
    while(old.firstChild)el.append(old.firstChild);
    el.style.removeProperty('padding');el.style.removeProperty('border-radius');
    if(old.tagName==='SECTION')el.setAttribute('role','region');
    handles.push(handle);old.replaceWith(el);
  }
  function mountTester(){
    const page=document.getElementById('testView');
    const select=selector=>page.querySelector(selector);
    function mount(old,handle,moveChildren=true){
      const el=handle.element;
      for(const a of old.attributes){
        if(a.name!=='style')el.setAttribute(a.name,a.value);
      }
      if(old.style.display==='none')el.style.display='none';
      if(moveChildren)while(old.firstChild)el.append(old.firstChild);
      old.replaceWith(el);
      handles.push(handle);
      return handle;
    }
    const content=mount(select('.tester-workspace'),ui.createContainer({maxWidth:620,padding:16}));
    content.setResponsive([{minWidth:641,layout:{padding:24}},{minWidth:851,layout:{maxWidth:1000,paddingTop:32,paddingBottom:32}}]);
    const layout=mount(select('.tester-layout'),ui.createGrid({columns:1,gap:16,align:'start'}));
    layout.setResponsive([{minWidth:851,layout:{columns:2,gap:24}}]);
    for(const selector of ['.tester-input-panel','.tester-results-panel']){
      const panel=mount(select(selector),ui.createSurface({density:'regular'}));
      panel.element.setAttribute('role','region');
      panel.setLayout({display:'flex',flexDirection:'column',gap:12,minWidth:0});
    }
    const label=select('.tester-field-label');
    const labelText=ui.createText({text:label.textContent,variant:'label'});
    label.replaceChildren(labelText.element);
    handles.push(labelText);
    mount(select('.tester-input-footer'),ui.createStack({direction:'horizontal',gap:8,align:'center',justify:'end',wrap:true}));
    mount(select('#testSub'),ui.createText({variant:'caption',tone:'secondary'}),false).setLayout({grow:1});
    const heading=select('#testerResultsTitle');
    const title=mount(heading,ui.createText({as:'h2',text:heading.textContent,variant:'heading'}),false);
    title.element.parentElement.replaceWith(title.element);
    const empty=mount(select('#testerEmpty'),ui.createEmptyState({title:'No results yet',icon:null}),false);
    empty.setLayout({minHeight:90,justifyContent:'center'});
    empty.setResponsive([{minWidth:641,layout:{minHeight:160}}]);
    mount(select('#testErr'),ui.createText({as:'p',tone:'danger'}),false);
    mount(select('#testProg'),ui.createText({as:'p',tone:'secondary',variant:'caption'}),false);
    handles.find(handle=>handle.element.id==='testInput')?.setLayout({width:'100%',minHeight:132});
    handles.find(handle=>handle.element.id==='testBtn')?.setLayout({minWidth:72});
  }
  document.querySelectorAll('.chat-login').forEach(surface);
  fields.forEach(id=>field(document.getElementById(id)));
  buttons.forEach(id=>button(document.getElementById(id)));
  document.querySelectorAll('#brookTabs button,.mv-tabs button').forEach(button);
  mountTester();
  window.WTOrangesControls={handles,field,button};
})();