import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
const files=readdirSync(new URL('ui/',root));
const appCss=files.filter(name=>name.endsWith('.css')&&name!=='loading.css');
assert.deepEqual(appCss,[],'Application stylesheets must not exist');
const html=readFileSync(new URL('WebTool.html',root),'utf8');
const head=html.slice(0,html.indexOf('</head>'));
assert.doesNotMatch(head,/<style\b/i,'The generated app must not include author stylesheets in its head');
assert.doesNotMatch(head,/<link\b[^>]*rel=["']stylesheet/i);
assert.match(html,/<!-- oranges-interface:start -->/);
assert.match(html,/<!-- oranges-layout:start -->/);
assert.match(html,/createNavigationBar\(groups/);
for(const file of ['build-ui','upgrade-workspaces','upgrade-generation','upgrade-oranges']){
  const source=readFileSync(new URL('scripts/'+file+'.mjs',root),'utf8');
  assert.doesNotMatch(source,/read\(['"]ui\/(?!loading\.css)[^'"]+\.css['"]\)/);
}
console.log('Oranges source audit passed: no application stylesheets.');
