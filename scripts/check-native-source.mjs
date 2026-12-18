import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const html=fs.readFileSync(new URL('WebTool.html',root),'utf8');
assert.equal((html.match(/<!-- native-interface:start -->/g)||[]).length,1,'Exactly one interface bundle');
assert.doesNotMatch(html,/<!-- oranges-(?:preview|controls|dynamic|browser|interface|layout):start -->/);
assert.doesNotMatch(html,/\b(?:window\.)?UI\.(?:createButton|createInput|createSurface|createNavigationBar|createRoot|applyTheme)\(/);
assert.doesNotMatch(html,/<a\b[^>]*\bclass="rail-brand"/);
for(const name of ['container','testView','moviesView']){
  const tag=html.match(new RegExp('<(?:div|section)\\b[^>]*id="'+name+'"[^>]*>'))?.[0]||'';
  assert.match(tag,/\bhidden\b/);assert.match(tag,/\binert\b/);
}
for(const name of ['oranges-controls.js','oranges-dynamic.js','oranges-layout.js','vendor/oranges.js']){
  assert.equal(fs.existsSync(new URL('ui/'+name,root)),false);
}
console.log('Native interface source check passed.');
