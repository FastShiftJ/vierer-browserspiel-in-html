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
// 3 KI schwer: Seite bleibt fluessig, Undo
p=await open();await pick(p,'opp-schwer');await p.waitForTimeout(100);
await p.evaluate(()=>{window.gap=0;let l=performance.now();const f=t=>{const n=performance.now();gap=Math.max(gap,n-l);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
const box=await p.locator('#cols').boundingBox();
await p.mouse.click(box.x+box.width*3.5/7,box.y+box.height/2);await p.waitForFunction(()=>document.querySelector('#msg').textContent==='KI denkt nach');
await p.waitForFunction(()=>document.querySelector('#msg').textContent==='Du bist dran',{timeout:9000});
console.log('größte Bildlücke ms während KI denkt:',Math.round(await p.evaluate(()=>gap)),'Steine',await p.locator('.st:not(.ghost)').count());
assert.equal(await p.locator('.st:not(.ghost)').count(),2);await p.keyboard.press('u');await p.waitForTimeout(40);assert.equal(await p.locator('.st:not(.ghost)').count(),0);
// Undo waehrend KI denkt
await p.keyboard.press('2');await p.waitForTimeout(800);await p.keyboard.press('Control+z');await p.waitForTimeout(2500);assert.equal(await p.locator('.st:not(.ghost)').count(),0);assert.equal(await msg(p),'Du bist dran');console.log('Undo ok');
// verlieren und Undo nimmt Punkt zurueck
await pick(p,'mode-chaos');for(let i=0;i<40&&!(await p.isVisible('#next'));i++){await p.keyboard.press(String(1+i%7));await p.waitForTimeout(400)}
if(await p.isVisible('#next')){const w=await p.textContent('#w2');console.log(await msg(p),'KI-Punkte',w);await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-lose.png')});await p.keyboard.press('u');await p.waitForTimeout(60);assert.equal(+(await p.textContent('#w2')),w-1)}
await p.click('#snd');assert.equal(await p.getAttribute('#snd','aria-pressed'),'false');
console.log('Fehler:',errs);assert.equal(errs.length,0);await b.close();
})().catch(e=>{console.error('FEHLGESCHLAGEN',e);process.exit(1)});
