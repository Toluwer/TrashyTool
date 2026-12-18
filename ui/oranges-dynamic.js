(function(){
  'use strict';
  const ui=window.UI;
  if(!ui)throw Error('Oranges is required');
  const exemplars=[
    ui.createButton({label:'Button'}),
    ui.createInput({label:'Field'}),
    ui.createSelect([{value:'item',label:'Item'}],{label:'Select'}),
    ui.createCheckbox({label:'Checkbox'}),
    ui.createProgressBar({label:'Progress'})
  ];
  const regions='#workspace,#dock,#workspaceSidebar,.wt-panel,.wt-settings,.bm-fv,.harness-dialog,.office-brief';
  const observed=new WeakSet();
  const selector='button,input,textarea,select,progress';
  const primary='.t-btn,.primary-button,.wt-send,.chat-send,.office-primary,.g-retry,.mv-play';
  function visibility(element){
    if(observed.has(element))return;
    observed.add(element);
    let hiddenByAttribute=false;
    function sync(){
      if(element.hidden){
        if(element.style.display!=='none'){element.style.display='none';hiddenByAttribute=true;}
      }else if(hiddenByAttribute){
        element.style.removeProperty('display');hiddenByAttribute=false;
      }
      if(element.hasAttribute('data-wt-adopted-button')){
        const selected=element.classList.contains('on')||element.classList.contains('active')||element.getAttribute('aria-pressed')==='true';
        if(!element.matches(primary)&&!element.hasAttribute('data-ui-icon-button'))element.dataset.variant=selected?'secondary':'ghost';
      }
    }
    new MutationObserver(sync).observe(element,{attributes:true,attributeFilter:['hidden','class','aria-pressed']});
    sync();
  }
  function apply(root){
    const list=root.matches?.(selector)?[root]:[];
    list.push(...(root.querySelectorAll?.(selector)||[]));
    for(const element of list){
      if(!element.closest(regions)||element.closest('.ProseMirror,.monaco-editor,.cm-editor,[contenteditable=true],.pptx-preview'))continue;
      if(element.matches('button')&&!element.hasAttribute('data-ui-navigation-item')){
        if(!element.hasAttribute('data-ui-button')){
          element.setAttribute('data-ui-button','');element.setAttribute('data-wt-adopted-button','');element.dataset.size='medium';
          element.dataset.variant=element.matches(primary)?'primary':'ghost';
        }
      }else if(element.matches('input[type=checkbox]'))element.setAttribute('data-ui-checkbox','');
      else if(element.matches('progress')){element.setAttribute('data-ui-progress','');element.dataset.size='medium';}
      else if(element.matches('select,textarea,input:is([type=text],[type=search],[type=email],[type=password],[type=tel],[type=url],[type=number],:not([type]))')&&!element.hasAttribute('data-ui-field')){
        element.setAttribute('data-ui-field','');element.dataset.size='medium';
      }
      if(element.matches('button, input, select, textarea, progress'))visibility(element);
    }
  }
  apply(document);
  const observer=new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)apply(node);});
  observer.observe(document.body,{childList:true,subtree:true});
  window.WTOrangesDynamic={observer,exemplars};
})();
