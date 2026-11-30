const pptxgen = require('pptxgenjs');
const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'DukaanSaathi Team';
pptx.subject = 'R2 prototype pitch deck';
pptx.title = 'DukaanSaathi';
pptx.company = 'DukaanSaathi';
pptx.lang = 'en-IN';
pptx.theme = { headFontFace: 'Aptos Display', bodyFontFace: 'Aptos', lang: 'en-IN' };
pptx.defineSlideMaster({
  title: 'MASTER',
  background: { color: 'F6F7F2' },
  objects: [
    { line: { x: 0.55, y: 7.12, w: 12.25, h: 0, line: { color: 'E2E9E1', width: 0.7 } } },
    { text: { text: 'DUKAANSAATHI  /  VOICE-FIRST INVENTORY COPILOT', options: { x: 0.58, y: 7.18, w: 7, h: 0.16, fontFace: 'Aptos', fontSize: 7, bold: true, charSpacing: 1.2, color: '7D8C80', margin: 0 } } },
    { text: { text: 'R2 PROTOTYPE', options: { x: 11.2, y: 7.18, w: 1.55, h: 0.16, fontFace: 'Aptos', fontSize: 7, bold: true, charSpacing: 1.2, color: '7D8C80', align: 'right', margin: 0 } } },
  ],
  slideNumber: { x: 12.95, y: 7.17, color: '7D8C80', fontFace: 'Aptos', fontSize: 7 },
});
const C = { green:'1F6947', green2:'2A8759', dark:'183629', ink:'1D2B22', muted:'728077', line:'E4EAE2', white:'FFFFFF', pale:'EAF3EB', cream:'F6F7F2', amber:'D28B3A', amberP:'FFF2DF', blue:'537BA8', blueP:'EDF3FA', red:'B85E53', redP:'FCEDEB' };
function txt(slide,text,x,y,w,h,size,color=C.ink,bold=false,opts={}){slide.addText(text,{x,y,w,h,fontFace:opts.fontFace||'Aptos',fontSize:size,color,bold,margin:0,breakLine:false,fit:'shrink',valign:opts.valign||'mid',align:opts.align||'left',paraSpaceAfterPt:0,charSpacing:opts.charSpacing||0,bullet:opts.bullet,...opts});}
function rect(slide,x,y,w,h,fill,line=fill,r=0.12){slide.addShape(pptx.ShapeType.roundRect,{x,y,w,h,rectRadius:r,fill:{color:fill},line:{color:line,width:0.8},radius:r});}
function pill(slide,label,x,y,w,fill=C.pale,color=C.green){rect(slide,x,y,w,0.27,fill,fill,0.08);txt(slide,label,x+0.07,y+0.015,w-0.14,0.22,7.5,color,true,{charSpacing:0.9,align:'center'});}
function header(slide,kicker,title,sub){txt(slide,kicker.toUpperCase(),0.62,0.42,12,0.22,8,C.green2,true,{charSpacing:1.6});txt(slide,title,0.62,0.78,12,0.55,25,C.dark,true,{fontFace:'Aptos Display'});if(sub)txt(slide,sub,0.64,1.38,11.8,0.34,10,C.muted,false);}

// Slide 1 — Problem, users, market, solution
{
  const s=pptx.addSlide('MASTER');
  s.background={color:C.cream};
  rect(s,0.55,0.45,12.25,6.35,C.dark,C.dark,0.2);
  pill(s,'VOICE-FIRST AGENTIC AI  ·  INDIA',0.9,0.82,2.55,'315A45','D9EBDD');
  txt(s,'DukaanSaathi',0.9,1.35,7.3,0.72,35,'FFFFFF',true,{fontFace:'Aptos Display'});
  txt(s,'Your entire dukaan.\nOne intelligent conversation.',0.92,2.15,7.1,1.0,22,'DDECE1',true,{fontFace:'Aptos Display',breakLine:false,valign:'top'});
  txt(s,'A voice-first inventory and procurement copilot for neighbourhood kirana stores.',0.94,3.38,6.5,0.6,13,'C3D7C9',false,{valign:'top'});
  // market cards
  rect(s,8.55,0.97,3.75,1.2,'28543F','426B55',0.15);
  txt(s,'1.4 CRORE+',8.85,1.2,3.1,0.45,26,'FFFFFF',true,{fontFace:'Aptos Display'});
  txt(s,'KIRANA STORES IN INDIA',8.88,1.72,3.0,0.2,8,'C8DDCF',true,{charSpacing:1.0});
  rect(s,8.55,2.35,3.75,1.2,'28543F','426B55',0.15);
  txt(s,'75–80%',8.85,2.57,3.1,0.45,26,'FFFFFF',true,{fontFace:'Aptos Display'});
  txt(s,'OF FMCG SALES THROUGH GENERAL TRADE',8.88,3.1,3.15,0.2,7.1,'C8DDCF',true,{charSpacing:0.6});
  txt(s,'THE DAILY PROBLEM',0.94,4.34,3.0,0.22,8,'9CC8A9',true,{charSpacing:1.4});
  const problems=[['01','Stockouts','Fast-moving products run out; sales are missed.'],['02','Expiry & dead stock','Slow-moving goods trap cash and create wastage.'],['03','Manual decisions','Stock checks and supplier bills live in notes, memory and paper.']];
  problems.forEach((p,i)=>{
    const x=0.95+i*3.82;
    txt(s,p[0],x,4.72,0.35,0.26,9,'95C5A3',true);
    txt(s,p[1],x+0.42,4.69,2.9,0.28,12,'FFFFFF',true);
    txt(s,p[2],x+0.42,5.06,2.95,0.62,9,'BFD2C5',false,{valign:'top'});
  });
  txt(s,'THE SOLUTION',0.95,6.0,1.2,0.2,8,'9CC8A9',true,{charSpacing:1.2});
  txt(s,'Speak a stock update → confirm it → get an explainable reorder plan → approve it.',2.25,5.96,9.8,0.3,11,'FFFFFF',true);
  txt(s,'Source: Ministry of Commerce & Industry / PIB, 12 June 2026. India’s General Trade ecosystem comprises over 1.4 crore kirana stores and accounts for nearly 75–80% of FMCG sales.',0.95,6.57,11.25,0.28,6.5,'B4CABB',false,{valign:'top'});
}

// Slide 2 — Core flow & voice-first product
{
  const s=pptx.addSlide('MASTER');
  header(s,'01 / The product','One core flow: from voice to an approved purchase plan','The prototype focuses on one useful job, not a full retail operating system.');
  rect(s,0.62,1.95,12.05,1.05,C.dark,C.dark,0.15);
  txt(s,'“Aaj 5 packet Maggi aaye.”',0.95,2.19,7.3,0.42,22,'FFFFFF',true,{fontFace:'Aptos Display'});
  pill(s,'HINDI / HINGLISH VOICE INPUT',9.2,2.32,2.75,'315A45','D9EBDD');
  const steps=[
    ['1','SPEAK','Shopkeeper records received or sold stock in natural language.'],
    ['2','CONFIRM','App identifies product, quantity and movement; owner confirms before saving.'],
    ['3','UNDERSTAND','Live stock is compared with reorder levels and urgency.'],
    ['4','PREPARE','A proposed basket compares sample supplier prices and stays within budget.'],
    ['5','APPROVE','Shopkeeper reviews the reasons and explicitly approves a demo order.'],
  ];
  steps.forEach((it,i)=>{
    const x=0.65+i*2.45;
    rect(s,x,3.35,2.18,1.63,C.white,C.line,0.12);
    s.addShape(pptx.ShapeType.ellipse,{x:x+0.16,y:3.53,w:0.34,h:0.34,fill:{color:C.pale},line:{color:C.pale}});
    txt(s,it[0],x+0.16,3.56,0.34,0.25,9,C.green,true,{align:'center'});
    txt(s,it[1],x+0.16,4.02,1.85,0.22,8,C.green,true,{charSpacing:0.8});
    txt(s,it[2],x+0.16,4.32,1.83,0.52,8.2,C.muted,false,{valign:'top'});
    if(i<4)txt(s,'→',x+2.18,4.0,0.25,0.3,15,C.green2,true,{align:'center'});
  });
  rect(s,0.65,5.35,5.85,1.05,C.pale,C.pale,0.12);
  txt(s,'WHAT WORKS IN THIS BUILD',0.9,5.56,5.2,0.18,8,C.green,true,{charSpacing:1.0});
  txt(s,'Voice/text command → parse → confirm → SQLite stock update → budget-aware basket → approval record.',0.9,5.84,5.15,0.36,9,C.dark,true,{valign:'top'});
  rect(s,6.72,5.35,5.85,1.05,'FFF2DF','F4E4C9',0.12);
  txt(s,'HONEST PROTOTYPE BOUNDARY',6.97,5.56,5.2,0.18,8,'A56D27',true,{charSpacing:1.0});
  txt(s,'Sample catalogue and supplier offers. Approval records a demo order; it does not contact suppliers or change on-hand stock.',6.97,5.84,5.15,0.36,9,'755D3F',false,{valign:'top'});
}

// Slide 3 — Dependencies, fallbacks, trust
{
  const s=pptx.addSlide('MASTER');
  header(s,'02 / Technology & resilience','Useful without a secret key. Honest about its limits.','Local-first application logic keeps the core demo runnable and the financial arithmetic deterministic.');
  const layers=[
    ['VOICE INPUT','Browser Web Speech API','Mic permission + supported browser/device. Hindi and English recognition quality varies.'],
    ['INTERPRETATION','Deterministic prototype parser','Recognises a seeded catalogue and common Hindi/Hinglish/Devanagari stock phrases. No hosted LLM required.'],
    ['BUSINESS LOGIC','FastAPI + Python','Validates stock changes, prevents negative inventory, calculates reorder quantities and enforces the budget.'],
    ['DATA','SQLite local database','Stores product records, movements and demo purchase approvals. Persistent Docker volume.'],
  ];
  layers.forEach((it,i)=>{
    const y=1.95+i*0.93;
    rect(s,0.67,y,7.2,0.75,C.white,C.line,0.1);
    pill(s,it[0],0.86,y+0.2,1.45,C.pale,C.green);
    txt(s,it[1],2.52,y+0.13,2.28,0.22,10,C.dark,true);
    txt(s,it[2],4.85,y+0.11,2.72,0.5,8,C.muted,false,{valign:'mid'});
  });
  rect(s,8.15,1.95,4.45,2.02,C.dark,C.dark,0.15);
  txt(s,'IF A VOICE SERVICE FAILS',8.48,2.23,3.7,0.24,9,'A7CEB3',true,{charSpacing:1.0});
  txt(s,'Use the text command field.',8.48,2.67,3.7,0.28,14,'FFFFFF',true);
  txt(s,'The same parser, confirmation and backend workflow still run. Manual correction remains available.',8.48,3.08,3.65,0.55,9,'C8DCCF',false,{valign:'top'});
  rect(s,8.15,4.2,4.45,1.55,C.white,C.line,0.12);
  txt(s,'COST & PROVIDER PLAN',8.47,4.46,3.8,0.2,8,C.green,true,{charSpacing:1});
  txt(s,'No paid API in this prototype. For production, benchmark Indic ASR/TTS and OCR providers behind replaceable adapters; keep manual and text fallbacks if cost or availability changes.',8.47,4.8,3.72,0.72,8.7,C.muted,false,{valign:'top'});
  rect(s,0.67,5.92,11.93,0.48,C.blueP,C.blueP,0.1);
  txt(s,'VOICE DATA NOTE',0.88,6.05,1.45,0.18,7.5,C.blue,true,{charSpacing:0.8});
  txt(s,'Browser speech recognition may use browser-managed services; the prototype does not promise offline speech recognition. No audio is sent to our own server.',2.45,6.02,9.75,0.23,8,C.ink,false);
}

// Slide 4 — Launch, metrics, channel
{
  const s=pptx.addSlide('MASTER');
  header(s,'03 / Launch plan','Prove value in one neighbourhood before scaling','Start with real shopkeepers, observe their workflow and measure the operational change.');
  const launch=[
    ['01','Find the first 10–15 stores','Recruit through local wholesalers, distributors, kirana associations and merchant referrals.'],
    ['02','Run an 8–12 week pilot','Capture a baseline for stock checks, stockouts, expiry losses and ordering time; train owners on voice updates.'],
    ['03','Improve, then expand','Fix language and catalogue gaps from real utterances. Expand through distributor relationships after value is demonstrated.'],
  ];
  launch.forEach((it,i)=>{
    const x=0.68+i*4.02;
    rect(s,x,2.03,3.72,1.47,C.white,C.line,0.12);
    pill(s,it[0],x+0.2,2.25,0.53,C.pale,C.green);
    txt(s,it[1],x+0.2,2.68,3.25,0.28,12,C.dark,true);
    txt(s,it[2],x+0.2,3.05,3.25,0.35,8.5,C.muted,false,{valign:'top'});
  });
  txt(s,'PILOT SUCCESS TARGETS  ·  HYPOTHESES TO TEST, NOT CLAIMED RESULTS',0.72,3.9,11.8,0.2,8,C.green,true,{charSpacing:1.0});
  const metrics=[['15%','fewer stockout incidents'],['20%','less time on stock checks'],['90%','correct product + quantity extraction on a test set']];
  metrics.forEach((it,i)=>{
    const x=0.7+i*4.03;
    rect(s,x,4.3,3.72,0.96,C.pale,C.pale,0.1);
    txt(s,it[0],x+0.17,4.48,1.0,0.35,20,C.green,true,{fontFace:'Aptos Display'});
    txt(s,it[1],x+1.15,4.48,2.35,0.38,9,C.dark,true);
  });
  rect(s,0.7,5.58,11.8,0.88,C.dark,C.dark,0.12);
  txt(s,'WHAT WE WILL TRACK',0.96,5.78,1.72,0.2,7.8,'A8CFB5',true,{charSpacing:0.9});
  txt(s,'Stockout rate · expiry loss · time spent on stock checks · stock-record accuracy · recommendation acceptance · merchant retention',2.85,5.73,9.2,0.42,9,'FFFFFF',true);
  txt(s,'The targets will be adjusted after baseline measurement. A larger national store count is a potential reach estimate, not our initial serviceable market.',0.75,6.62,11.7,0.2,7,C.muted,false);
}

pptx.writeFile({ fileName: '/mnt/data/dukaansaathi-prototype/DukaanSaathi-Pitch-Deck.pptx' });
