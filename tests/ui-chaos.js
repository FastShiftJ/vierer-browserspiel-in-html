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
p=await open({reducedMotion:'reduce'});await pick(p,'opp-zweit');
// 2 Chaos
await p.click('label:has(#mode-chaos)');await p.waitForTimeout(40);assert.match(await msg(p),/^Ring/);
assert(await p.isDisabled('#b-flip'));
await keys(p,'4433');await keys(p,'b4');await p.waitForTimeout(500);let n=await p.locator('.st:not(.ghost)').count();console.log('nach Bombe Steine',n,await msg(p));assert(n<4);assert.match(await msg(p),/^Kreuz/);
await keys(p,'1');await keys(p,'x55');await p.waitForTimeout(50);console.log('nach Doppelzug',await msg(p));assert.match(await msg(p),/^Kreuz/);assert(true);
await keys(p,'d');assert.match(await msg(p),/Dreher/);await p.keyboard.press('Enter');await p.waitForTimeout(100);console.log('nach Dreher',await msg(p));assert.match(await msg(p),/^Ring/);
await keys(p,'b');assert.doesNotMatch(await msg(p),/Bombe/);
await keys(p,'d');await p.keyboard.press('Escape');assert.match(await msg(p),/^Ring ist/);
// Zurueckholen
await p.click('#new');await p.waitForTimeout(40);assert.equal(await p.locator('.st:not(.ghost)').count(),0);await p.click('#toast button');await p.waitForTimeout(40);assert(await p.locator('.st:not(.ghost)').count()>0);
await p.reload();assert(await p.locator('.st:not(.ghost)').count()>0);console.log('Neuladen behält die Runde');
console.log('Fehler:',errs);assert.equal(errs.length,0);await b.close();
})().catch(e=>{console.error('FEHLGESCHLAGEN',e);process.exit(1)});
