(function(){
  'use strict';
  const node=(tag,text)=>{const element=document.createElement(tag);if(text!=null)element.textContent=text;return element;};
  const glyphs={house:'home',files:'documents','file-plus':'documents',sparkles:'ai','arrow-up':'arrowUp',x:'close',ellipsis:'more','thumbs-up':'thumb','panel-top':'panel',presentation:'slides'};
  function icon(name){
    const wrap=node('span');
    wrap.className='control-icon';
    wrap.setAttribute('aria-hidden','true');
    if(window.WTIcon)wrap.innerHTML=WTIcon(glyphs[name]||name);
    return wrap;
  }
  function button({label,variant='secondary',icon:graphic,iconOnly=false,onClick,type='button',disabled=false}){
    const b=node('button');
    b.type=type;b.disabled=disabled;b.dataset.variant=variant;
    if(graphic)b.append(icon(graphic));
    if(iconOnly){b.dataset.iconOnly='true';b.setAttribute('aria-label',label);b.title=label;}
    else{const text=node('span',label);text.className='control-label';b.append(text);}
    if(onClick)b.addEventListener('click',onClick);
    return b;
  }
  function field({label,type='text',value='',placeholder='',rows,onChange}){
    const input=node(rows?'textarea':'input');
    if(rows)input.rows=rows;else input.type=type;
    input.value=value;input.placeholder=placeholder;
    input.setAttribute('aria-label',label);
    if(onChange)input.addEventListener('change',()=>onChange(input.value));
    return input;
  }
  function select(options,{label,value,onChange}){
    const element=node('select');element.setAttribute('aria-label',label);
    for(const option of options){const item=node('option',option.label);item.value=option.value;item.disabled=!!option.disabled;element.append(item);}
    if(value!=null)element.value=value;
    if(onChange)element.addEventListener('change',()=>onChange(element.value));
    return element;
  }
  function toggle({label,checked,onChange}){
    const input=node('input');input.type='checkbox';input.checked=!!checked;input.setAttribute('role','switch');input.setAttribute('aria-label',label);
    if(onChange)input.addEventListener('change',()=>onChange(input.checked));
    return input;
  }
  window.WTView={node,button,field,select,toggle,icon};
})();
