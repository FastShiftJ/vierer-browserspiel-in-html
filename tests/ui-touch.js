const {chromium}=require('playwright'),assert=require('assert'),U=require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href;
(async()=>{
const {core,S}=require('./core.js');let p;setTimeout(()=>{console.error('ZEITLIMIT');process.exit(2)},55000).unref();
const b=await chromium.launch();const errs=[];
const open=async(o={},st)=>{const c=await b.newContext({viewport:{width:1280,height:800},...o});await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&errs.push(m.text()));
 await p.goto(U);return p};
const msg=p=>p.textContent('#msg');
const keys=async(p,s)=>{for(const k of s){await p.keyboard.press(k);await p.waitForTimeout(45)}};
const starter=async(p,w)=>{for(let i=0;i<4;i++){if((await msg(p)).startsWith(w+' ist'))return;await keys(p,'1n')}throw Error('Anstoss '+w)};
const pick=(p,id)=>p.check('#'+id,{force:true});
// 4 Touch
const {devices}=require('playwright');p=await open({...devices['iPhone 13']});await pick(p,'opp-zweit');await pick(p,'mode-chaos');await p.evaluate(()=>scrollTo(0,0));
const g=await p.locator('#cols').boundingBox();for(const c of [3,3,2,4,2,5]){await p.touchscreen.tap(g.x+g.width*(c+.5)/7,g.y+g.height*.6);await p.waitForTimeout(950)}
assert.equal(await p.locator('.st:not(.ghost)').count(),6);console.log('Touch ok, Breite',await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]));
await p.click('#b-bomb');await p.waitForTimeout(100);await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-phone.png')});
await p.touchscreen.tap(g.x+g.width*3.5/7,g.y+g.height*.6);await p.waitForTimeout(680);await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-boom.png')});await p.waitForTimeout(1200);
await p.click('#b-flip');await p.touchscreen.tap(g.x+g.width*3.5/7,g.y+g.height*.6);await p.waitForTimeout(330);await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-flip.png')});
console.log('Fehler:',errs);assert.equal(errs.length,0);await b.close();
})().catch(e=>{console.error('FEHLGESCHLAGEN',e);process.exit(1)});
