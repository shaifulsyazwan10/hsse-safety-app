const {chromium,devices}=require('playwright');const fs=require('fs');const http=require('http');const path=require('path');
const QA=__dirname,SP=path.resolve(QA,'..');const res=[];const ok=(n,c,i='')=>{res.push(!!c);console.log((c?'PASS ':'FAIL ')+n+(i?' — '+i:''))};
const GAS='http://127.0.0.1:8790/';const DOCS='/home/user/hsse-safety-app/docs';
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/drive-config.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.HSSE_DRIVE_URL="'+GAS+'";')}
  const f=path.join(DOCS,u==='/'?'index.html':u);if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200);return r.end(fs.readFileSync(f))}r.writeHead(404);r.end()}).listen(8778);
(async()=>{await fetch(GAS+'admin?email=shaifulsyazwan%40octagonmaju.com.my&v=Start1234');await fetch(GAS+'admin?email=hsse7%40octagonmaju.com.my&v=Masitah123');
 const b=await chromium.launch();const errs=[];
 const dev=async(opt,em,pw,pre)=>{const c=await b.newContext(opt);await c.addInitScript(()=>{window.HSSE_DRIVE_TEST=true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
   await p.route(/cdnjs/,r=>r.fulfill({path:SP+'/node_modules/'+(r.request().url().includes('jspdf')?'jspdf/dist/jspdf.umd.min.js':'html2canvas/dist/html2canvas.min.js'),contentType:'text/javascript'}));
   await p.goto('http://localhost:8778/');await p.waitForSelector('#li_email');
   if(pre){await p.evaluate(pre);await p.reload();await p.waitForSelector('#li_email')}
   await p.fill('#li_email',em);await p.fill('#li_pw',pw);await p.click('#li_go');await p.waitForTimeout(1500);
   if(await p.isVisible('#ac_old')){await p.fill('#ac_old',pw);await p.fill('#ac_new',pw+'X');await p.fill('#ac_new2',pw+'X');await p.click('#ac_go');await p.waitForTimeout(400)}
   return {c,p}};
 const idle=async p=>{for(let i=0;i<60;i++){const n=await p.evaluate(async()=>(await driveQueue()).length);if(!n)return;await p.waitForTimeout(400)}};
 const sync=async p=>{await p.evaluate(async()=>{await pullSync()});await p.waitForTimeout(400)};
 // Masitah's phone already holds an older draft made before this update (no device id)
 const M=await dev({...devices['iPhone 13']},'hsse7@octagonmaju.com.my','Masitah123',async()=>{await IDB.set('hsse-audits',[{id:'olddraft',formId:'x',status:'draft',site:'PS Old Draft',client:'Petron',conductedOn:'2026-12-01',work:'Signage',auditBy:'Masitah',answers:{},secOn:{},sharingPhotos:[],sectionPhotos:{},createdAt:'2026-12-01T01:00:00Z',updatedAt:'2026-12-01T01:00:00Z'}])});
 await M.p.waitForTimeout(1500);await idle(M.p);
 // Masitah starts a new audit and leaves the form
 await M.p.click('[data-tab="list"]');await M.p.click('#btnNew');await M.p.fill('#f_site','PS Karak');await M.p.selectOption('#f_client','Shell');await M.p.fill('#f_work','Canopy light');await M.p.selectOption('#f_auditBy','Masitah');
 await M.p.evaluate(()=>document.querySelector('[data-secon="wah"][data-val="1"]').click());await M.p.waitForTimeout(200);await M.p.evaluate(()=>document.querySelector('[data-q="wah1"] [data-ans="Y"]').click());await M.p.waitForTimeout(1200);
 const [fc]=await Promise.all([M.p.waitForEvent('filechooser'),M.p.evaluate(()=>document.querySelector('[data-addph="share"]').click())]);await fc.setFiles(QA+'/big0.jpg');await M.p.waitForTimeout(3000);
 await M.p.click('[data-tab="list"]');await M.p.waitForTimeout(800);await idle(M.p);
 const S=await dev({viewport:{width:1300,height:900}},'shaifulsyazwan@octagonmaju.com.my','Start1234');await S.p.waitForTimeout(1500);await sync(S.p);
 await S.p.click('[data-tab="list"]');const lt=await S.p.textContent('.list');
 ok('Shaiful sees the audit Masitah is doing (In progress)',lt.includes('PS Karak')&&lt.includes('In progress')&&lt.includes('started by Masitah'),lt.replace(/\s+/g,' ').slice(0,200));
 ok('Shaiful also sees Masitah\'s older draft from before the update',lt.includes('PS Old Draft'));
 await S.p.locator('.row',{hasText:'PS Karak'}).click();await S.p.waitForTimeout(400);
 ok('Opens read-only with her answers so far',await S.p.isVisible('#btnDl')&&!(await S.p.isVisible('#btnEdit'))&&(await S.p.textContent('#app')).includes('In progress by Masitah')&&(await S.p.textContent('#app')).includes('Canopy light'));
 // Masitah continues and submits
 await M.p.locator('.row',{hasText:'PS Karak'}).click();await M.p.waitForTimeout(300);ok('Masitah can still continue her own draft',await M.p.isVisible('#f_site'));
 await M.p.evaluate(()=>{const a=current;a.engineer='Johan';a.contractor='S&F';a.contractors=['S&F'];a.sigAuditor='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';SECTIONS.forEach(s=>{if(s.id!=='wah'){a.secOn=a.secOn||{};a.secOn[s.id]=false}});a.answers.wah2={v:'NA'};a.status='closed';a.closedAt=new Date().toISOString();saveNow().then(()=>driveSend('audit',a.id))});
 await M.p.waitForTimeout(1500);await idle(M.p);await sync(S.p);await S.p.click('[data-tab="list"]');
 const row=S.p.locator('.row',{hasText:'PS Karak'});ok('After submit, Shaiful sees it Closed',(await row.textContent()).includes('Closed'));
 await row.click();await S.p.waitForTimeout(3000);ok('Submitted audit shows her photo',await S.p.evaluate(()=>[...document.querySelectorAll('.ph img')].some(i=>i.naturalWidth>0)));
 ok('Anyone can reopen a submitted audit',await S.p.isVisible('#btnEdit'));
 // Shaiful's own draft stays editable for him
 await S.p.click('[data-tab="list"]');await S.p.click('#btnNew');await S.p.fill('#f_site','PS Shaiful Draft');await S.p.waitForTimeout(1000);await S.p.click('[data-tab="list"]');
 await S.p.locator('.row',{hasText:'PS Shaiful Draft'}).click();ok('Own draft opens in the form',await S.p.isVisible('#f_site'));
 await idle(S.p);await sync(M.p);await M.p.click('[data-tab="list"]');ok('Masitah sees Shaiful\'s draft in progress',(await M.p.textContent('.list')).includes('PS Shaiful Draft'));
 // production draft
 await M.p.click('[data-tab="pa"]');await M.p.click('#btnNew');await M.p.fill('#pa_sup','Haziq');await M.p.fill('#pa_area','Line 3');await M.p.click('#pa_draft');await M.p.waitForTimeout(400);await M.p.click('[data-tab="pa"]');await idle(M.p);
 await sync(S.p);await S.p.click('[data-tab="pa"]');ok('Production audit drafts are shared too',(await S.p.textContent('.list')).includes('Line 3')&&(await S.p.textContent('.list')).includes('In progress'));
 await S.p.locator('.row',{hasText:'Line 3'}).click();ok('…and open read-only',await S.p.isVisible('#paPdf')&&!(await S.p.isVisible('#paEdit'))&&!(await S.p.isVisible('#paCont')));
 const st=JSON.parse(await (await fetch(GAS+'state')).text());const t=st.tabs.find(x=>x.name==='Site Audits');
 ok('Drafts do not create Drive folders or Sheet rows',!JSON.stringify(t.rows).includes('PS Shaiful Draft')&&JSON.stringify(t.rows).includes('PS Karak'));
 ok('No script errors',errs.length===0,errs.slice(0,2).join('|'));
 console.log(`${res.filter(Boolean).length}/${res.length} passed`);await b.close();srv.close()})().catch(e=>{console.error('CRASH',e);process.exit(1)});
