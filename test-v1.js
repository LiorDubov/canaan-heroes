const fs=require('fs');
const html=fs.readFileSync('./index.html','utf8');
if(/<script id="engine">/.test(html)) throw new Error('inline v1 engine is still in index.html');
if(!html.includes('src="v2/engine.js"')) throw new Error('index.html does not load v2/engine.js');
if(!html.includes('src="ui.js"')) throw new Error('index.html does not load ui.js');
if(!fs.existsSync('./v2/engine.js')||!fs.existsSync('./ui.js')||!fs.existsSync('./style.css')) throw new Error('missing ui files');
console.log('index.html loads the v2 engine and the split UI');
