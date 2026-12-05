const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(800);
for(const id of ['q1','q2','q3','q4']){await (await p.$('#'+id)).screenshot({path:`mock_${id}.png`});}
await b.close()})();
