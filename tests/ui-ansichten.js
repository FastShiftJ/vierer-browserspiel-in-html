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
// 5 Ansichten
p=await open({viewport:{width:1280,height:800}});await pick(p,'opp-zweit');await keys(p,'');for(const k of '12233434464'){await p.keyboard.press(k);await p.waitForTimeout(700)}await p.waitForTimeout(900);await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-wide.png')});
p=await open({viewport:{width:720,height:820},colorScheme:'dark'});await p.keyboard.press('4');await p.waitForTimeout(1900);await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-mid.png')});
p=await open({viewport:{width:360,height:640}});console.log('360:',await p.evaluate(()=>document.documentElement.scrollWidth));

p=await open({viewport:{width:1280,height:800}});await p.click('label:has(#opp-schwer)');await p.click('label:has(#mode-chaos)');await p.keyboard.press('4');await p.waitForTimeout(3800);await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-chaos.png')});
console.log('Überlauf:',await p.evaluate(()=>[...document.querySelectorAll('.btn,.pl,.seg label')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.textContent)));
p=await open({viewport:{width:360,height:740}});await p.click('label:has(#opp-schwer)');await p.click('label:has(#mode-chaos)');await p.waitForTimeout(100);console.log('Überlauf 360:',await p.evaluate(()=>[...document.querySelectorAll('.btn,.pl,.seg label')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.textContent)));await p.screenshot({path:require('path').join(require('os').tmpdir(),'vierer-p360.png'),fullPage:true});
console.log('Fehler:',errs);assert.equal(errs.length,0);await b.close();
})().catch(e=>{console.error('FEHLGESCHLAGEN',e);process.exit(1)});
