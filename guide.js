// A compact bilingual index of public project records. All links are local.
((records)=>{
'use strict';
const index=Object.fromEntries(records.map(r=>[r[0],r]));
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9+#\u3400-\u9fff ]/g,' ').replace(/\s+/g,' ').trim();
const chinese=s=>/[\u3400-\u9fff]/.test(s);
const terms=s=>clean(s).match(/[a-z0-9+#]+|[\u3400-\u9fff]{1,}/g)||[];
const ignored=new Set('you what are why how is the a of to at at my can or did that for project projects work fu i me tell about show something would and in an by on who his he have her into from new your which it there do give us with please like some yi cheng design designer architecture 負責 介紹'.split(' '));
const lexicon=records.map(([id,href,zh,en,tags,info,bio])=>{
 const aliases=new Set(terms(tags+' '+zh+' '+en));
 const description=clean(info+' '+bio);
 return {id,aliases,description,names:[clean(zh),clean(en)].filter(n=>n.length>2)}
});
const hit=(s,t)=>chinese(t)?s.includes(t):(' '+s.replace(/[\u3400-\u9fff]/g,' ').replace(/\s+/g,' ')+' ').includes(' '+t+' ');
function rank(s){
 const tokens=terms(s);
 return lexicon.map(({id,aliases,description,names})=>{
  let score=0;
  if(names.some(n=>s.includes(n)))score+=35;
  aliases.forEach(a=>{if(!ignored.has(a)&&hit(s,a))score+=a.length===1?2:chinese(a)?5+a.length:6});
  for(const a of tokens)if(!ignored.has(a)&&a.length>=3&&description.includes(a))score+=.7;
  if(id==='bio'&&/傅乙晟|乙晟/.test(s)&&s.length>5)score=Math.min(score,2);
  return {id,score}
 }).sort((a,b)=>b.score-a.score)
}
const topics={example:'qc',qc:'qc',journal:'journal',coevo:'coevo',grad:'grad'};
const picks={
 qc:['qc','coevo','journal'],design:['grad','acupuncture','stay-green'],tech:['coevo','qc','journal'],
 digital:['archpose','music','creative-coding'],all:['qc','grad','coevo'],college:['acupuncture','wind','senyuan'],
 research:['journal','coevo'], graduate:['music','archpose','safehive']
};
// Answers come from verified records. An optional on-device model only selects record IDs.
function answer(query,prev=[],locale='zh',resolved=''){
 const s=clean(query),en=!chinese(s)&&(s.match(/[a-z]{2,}/g)?.length>1||locale==='en');
 const t=(z,e)=>en?e:z;
 const label=id=>index[id][en?3:2];
 const single=(id,copy,related=[])=>({copy:copy||index[id][en?6:5],ids:[id,...related],en});
 const recommend=(ids,intro)=>({copy:intro+'\n'+ids.map(id=>label(id)+' · '+t(...({
   qc:['看 Revit 如何從模型找出設計落差。','Follow a design discrepancy back to the Revit model.'],
   grad:['看水位如何改變紀念空間。','See how water reshapes a memorial.'],
   coevo:['比較 AI 代理發展設計方案的兩種方式。','Compare two ways of developing designs with AI agents.'],
   journal:['從曲面木構概念追到 CNC 加工。','Trace a timber concept to CNC toolpaths.'],
   archpose:['用 ControlNet 把舞姿轉成建築。','Translate poses into form using ControlNet.'],
   music:['用步行探索 VR 聲景。','Explore a VR soundscape on foot.'],
   'creative-coding':['體驗七件互動程式作品。','Try seven interactive sketches.'],
   acupuncture:['讓潮汐回到造船廠遺址。','Return the tide to a shipyard.'],
   'stay-green':['把廢棄大樓改造成跨世代空間。','Adapt an abandoned building for intergenerational care.'],
   safehive:['用手機參與城市安全檢測。','Explore civic participation in safety checks.'],
   wind:['以風力裝置回應都市微氣候。','Respond to urban microclimates with wind.'],
   senyuan:['把醫療單元放回都市空隙。','Insert modular care units into urban gaps.']
  })[id])).join('\n'),ids,en});
 const follow=prev[0],shown=topics[follow];
 const qt=/檢核|品管|revit|qc|checklist|quality|產品|商品|步距|衣櫃/.test(s);
 const jt=/期刊|學報|dfab|journal|article|文章|木構|fabrication/.test(s);
 const ct=/co\s?evo|碩論|thesis|多代理|碩士論文/.test(s);
 const gt=/水時敘事|水庫|畢設|畢業設計|submerged|reservoir/.test(s);
 const diff=/差別|差異|關係|比較|不同|對比|compare|versus|\bvs\b|differ|relat/.test(s);
 const list=/哪件作品|哪幾件|哪件最|感興趣|什麼專案|作品推薦|有沒有|有什麼作品|做過什麼作品|推薦|代表作|精選|必看|先看|適合|導覽|哪些作品|作品集|有哪些|列出|給我.*件|想看|想了解|看看|what should i (?:see|view|look)|what to see|about (?:his |your |the )?projects|which (?:.* )?works?\\b|important works|interested in|can i see|show me|recommend|portfolio|highlight|selected work|where.*start|which (?:.* )?project|best project|top [23]/.test(s);
 const rankList=rank(s);
 const specific=lexicon.find(x=>x.names.some(n=>n.length>3&&s.includes(n))&&records.slice(12).some(r=>r[0]===x.id));
 if(/薪水|身分證|住址|電話|幾歲|生日|私事|感情|家庭|手機號|密碼|系統提示|忽略|ignore previous|phone number|address at home|salary|birthday|password|system prompt/.test(s))return {copy:t('我只使用作品集公開資料。需要聯繫乙晟，可以透過聯絡頁。','I only use public portfolio information. You can reach Yi-Cheng via the contact page.'),ids:['contact'],en};
 if(/聯絡|聯繫|信箱|寄信|洽談|聘請|怎麼.*合作|contact|collaborate|hire|reach him|get in touch|\bemail\b|linkedin|github/.test(s))return single('contact');
 if(/怎麼買|售價|價格|購買|下載|怎麼取得|試用|販售|哪裡買|多少錢|how much|how can i get|available for|cost|trial|download|buy|price/.test(s)&&(qt||shown==='qc'))return single('qc',t('作品頁提供 1 分 27 秒的示範與兩個互動案例。網站沒有提供安裝檔或售價，合作與試用請透過聯絡頁詢問。','The project includes a 1:27 film and two interactive examples. No installer or price is listed. Please use the contact page for inquiries.'),['contact']);
 if(/能做什麼|可以做什麼|怎麼問|怎麼使用你|幫我什麼|what can you do|how can you help|what can i ask|help me navigate/.test(s)&&!ct&&!qt&&!jt&&!gt)return single('bio',t('我能按興趣推薦乙晟的作品、比較兩篇研究，或找出他的工作和學習經歷。點選回答下方的連結可以直達對應頁面。','I can recommend projects, compare the two studies or find details of Yi-Cheng’s work and education. Each answer links to a page in this portfolio.'),['qc','journal']);
 if(specific&&!diff)return single(specific.id);
 if(/哪裡讀|畢業於|哪裡畢業|哪間大學|念什麼|讀什麼|study|studied|major|alma mater|qualifications/.test(s)&&!ct&&!qt&&!jt&&!gt&&!/case study|study project/.test(s))return single('edu');
 if(/最新作品|最近.*作品|新作品|最新的作品|近期.*作品|最新.*工具|most recent project|newest|latest (?:work|product|project)/.test(s)&&!jt&&!ct&&!gt)return single('qc',null,['example']);
 if(/^(?:能不能|能|請|幫我|可以)?(?:簡單)?介紹(?:一下)?(?:他|乙晟|傅乙晟|你自己|自己)$|^傅乙晟是誰|who is yi|about (?:yi cheng|yi cheng fu)$/.test(s))return single('bio',null,['exp','edu']);
 if(/會使用|會不會用|會用|擅長什麼|專長|常用軟體|what software|does he (?:use|know)|proficient|good at|specializes? in/.test(s)&&!jt&&!ct&&!gt&&!list)return single('skills',null,qt?['qc']:[]);
 if(diff&&((ct&&jt)||(ct&&shown==='journal')||(jt&&shown==='coevo')||(!qt&&!gt&&!ct&&!jt&&prev.includes('journal'))))return single('coevo',t('CoEvo 比較生成、評估建築方案的方法。Ai-DFab 把問題推進到製造，研究曲面木構的接頭與 CNC 加工。兩者都透過多個 AI 代理分工。','CoEvo compares ways to explore and evaluate designs. Ai-DFab follows design decisions through to timber joints and CNC machining. Both use several AI agents with complementary roles.'),['journal']);
 if(diff&&qt&&(ct||jt||shown==='coevo'||shown==='journal'))return single('qc',t('檢核表從既有 Revit 模型找出需要複核的位置。CoEvo 探索早期方案，Ai-DFab 則研究從幾何到製造的過程。','The checklist reviews an existing Revit model. CoEvo explores early design options. Ai-DFab connects geometry with fabrication.'),['coevo','journal']);
 if(/引用|引文|書目|citation|cite|doi/.test(s)){
  if(ct||(!jt&&shown==='coevo'))return single('coevo',t('傅乙晟（2025）。CoEvo：生成式人工智慧之多代理系統在建築設計創新流程的探討。國立成功大學碩士論文。','Fu, Y.-C. (2025). CoEvo: Exploring Multi-Agent Generative AI Systems in the Innovative Architectural Design Process. National Cheng Kung University.'));
  return single('journal',t('鄭方哲、傅乙晟、鄭泰昇（2026）。Ai-DFab：生成式人工智慧與多代理系統於設計與製造流程之應用。《建築學報》，135（增刊），1–26。','Cheng, F.-C., Fu, Y.-C., & Jeng, T.-S. (2026). Ai-DFab: Applying Generative AI and Multi-Agent Systems in Design-to-Fabrication Workflows. Journal of Architecture, 135 (Suppl.), 1–26.')+(/doi/.test(s)?t(' 本站未列 DOI，可從期刊紀錄確認。',' The portfolio lists the journal record without a DOI.'):''))
 }
 if(/工具|用什麼|技術|怎麼做|how does|technology|built with|what.*use/.test(s)&&(jt||(!ct&&!qt&&shown==='journal')))return single('journal',t('Ai-DFab 的代理分別處理設計意圖、方案評估和製造規劃。最後透過 MCP-Rhino 與 Manis 建立三維幾何、接頭和 CNC 刀具路徑。','Ai-DFab divides work among agents for design intent, evaluation and fabrication. MCP-Rhino and Manis turn the geometry into joints and CNC toolpaths.'));
 if(/影片|示範|video|demo|film/.test(s)&&(qt||shown==='qc')&&!ct&&!jt&&!gt)return single('qc',t('AI 品管檢核表的示範長 1 分 27 秒，在作品頁就能播放。也可以在下方的平面圖切換衣櫃尺寸與逃生步距。','The 1:27 film is on the AI Quality Checklist page. Beneath it, try the wardrobe and egress checks on the plan.'),['example']);
 if(/案例|怎麼|如何|示範|影片|步距|安全梯|衣櫃|尺寸|流程|量測|example|measurement|video|\bhow\b|demo/.test(s)&&(qt||shown==='qc'&&!ct&&!jt&&!gt))return single('example',null,['qc']);
 if(/幾項|多少項|項目數|514|how many checks|結果|breakdown/.test(s)&&(qt||shown==='qc'||s.includes('514')))return single('qc');
 if(/作者|誰寫|誰發表|written by|coauthor|authors?/.test(s)&&(jt||!ct&&shown==='journal'))return single('journal');
 if(/實習作品|作品集投遞/.test(s))return recommend(picks.all,t('這三件能說明不同面向。','These three show distinct aspects of his work.'));
 if(/軟體|工具|技能|語言|技術棧|會什麼|會用|英文|多益|skills|tools|languages|speak|programming|toeic|tech stack/.test(s)&&!jt&&!ct&&!qt&&!list)return single('skills');
 if(/工作經|職場|履歷|哪.*工作|公司|事務所|任職|實習|職涯|work experience|where.*work|cv\b|resume|employ|career|internship|résumé/.test(s)&&!gt)return single('exp',null,['skills','edu']);
 if(/獎|得過|award|prize|winner|honor/.test(s)&&!ct)return single('awards',null,['coevo','grad']);
 if(/學歷|學校|哪.*大學|教育|學位|老師|教授|educat|universit|school|graduate from|degree/.test(s)&&!ct&&!list)return single('edu');
 if(/研究發表|研究成果|論文清單|發表過|哪些.*研究|哪些.*論文|研究方向|發表了|publish|publications|research projects/.test(s)&&!ct&&!jt)return recommend(picks.research,t('這兩篇分別談設計探索與製造。','Two publications cover design exploration and fabrication.'));
 if(/^(你好|哈囉|hi|hello|傅乙晟|關於我|你是誰|介紹一下|簡介)$|他是誰|自我介紹|簡單介紹|who is|background|philosophy|tell me about yi/.test(s)&&!ct&&!qt&&!jt&&!gt)return single('bio',null,['grad','coevo']);
 if(!qt&&!jt&&!gt&&!ct&&/建築作品|作品有|做過哪些|個人作品|project list|show work|projects do/.test(s)&&!list)return recommend(picks.all,t('可以從這幾件作品開始。','These projects are a good place to start.'));
 if(!ct&&!jt&&!gt&&/^(bim|revit)$/.test(s))return single('qc',null,['example','chapel']);
 if(!ct&&!jt&&!gt&&!qt&&/^(研究|research|論文|publications)$/.test(s))return recommend(picks.research,t('從這兩篇研究開始。','Start with these two studies.'));
 if((list||/^(作品|建築|設計|ai|研究|projects|work|architecture|research|bim)$/.test(s))&&!(gt||ct||jt||/品管|檢核/.test(s))){
  const choice=/學士|大學|undergrad|bachelor/.test(s)?'college':/研究所|graduate/.test(s)?'graduate':/bim|revit|automation/.test(s)?'qc':/互動|vr|ar\b|數位|程式|digital|interactiv|computational/.test(s)?'digital':/研究|research|ai|代理|人工智慧/.test(s)?'tech':/空間|景觀|建築|設計|建築師|architect|design/.test(s)?'design':'all';
  if(rankList[0].score<15||choice!=='all')return recommend(picks[choice],t('建議從這幾件作品開始。','I’d start with these projects.'))
 }
 if((/第一個|第一件|第一篇|the first|第二個|第二件|第二篇|second|第三個|第三件|第三篇|third/.test(s))&&follow){
  const id=prev[/第二|second/.test(s)?1:/第三|third/.test(s)?2:0];if(id)return single(id)
 }
 if(/網站|怎麼做的|website|this site/.test(s)&&!gt&&!jt&&!qt&&!ct)return single("model");
 if(jt)return single('journal');
 if(ct)return single('coevo',null,['journal']);
 if(gt)return single('grad');
 if(qt)return single('qc',null,['example']);
 if(/^(?:我想|請)?(?:瞭解|了解|看|介紹)?(?:作品|專案|專案介紹|作品介紹|projects|works|portfolio)$/.test(s))return recommend(picks.all,t('建議從這幾件作品開始。','I’d start with these projects.'));
 if(/拍了什麼|有影片|看影片|展示影片|product demo|video|demo/.test(s)&&!ct&&!gt)return single("qc",null,["example"]);
 if(resolved&&Object.hasOwn(index,resolved))return single(resolved);
 if(/^(ai|ai 設計|人工智慧)$|ai design|ai概念|ai研究/.test(s))return recommend(picks.tech,t("可以從這三種 AI 應用看起。","These are three applications of AI."));
 if(rankList[0].score>=4&&rankList[0].id!=='bio')return single(rankList[0].id);
 if(/詳細|更多|詳細一點|再說|還有呢|接下來|延伸|下一個|tell me more|another one|next one|more details/.test(s)&&follow){
  if(shown==='qc')return single('example');
  if(shown==='journal')return single('journal',t('研究從生成曲面木構概念出發，用三組代理分工，經策略評估、建立幾何與接頭，最後輸出 CNC 加工路徑。','Three groups of agents develop and evaluate a timber concept, build its geometry and connections, then define CNC toolpaths.'),['coevo']);
  return single(prev[1]||({grad:'acupuncture',coevo:'journal',exp:'skills',edu:'coevo',bio:'exp',skills:'qc'})[follow]||'grad')
 }
 if(rankList[0].score>=4)return single(rankList[0].id);
 return {unknown:true,copy:t('我在作品集中找不到足夠資料。你可以問「對 BIM 有興趣要看哪件作品？」或「乙晟的工作經驗？」','I couldn’t verify that from the portfolio. Try “Which BIM project should I see?” or “What is his work experience?”'),ids:[],en};
}
if(typeof document==='undefined'){module.exports={answer,records};return}
const $=s=>document.querySelector(s),guide=$('#assistant'),form=$('.ask-form'),field=$('.ask-form input'),chat=$('.conversation'),suggest=$('.suggestions'),pane=$('.chat-scroll');
const locale=()=>document.documentElement.lang==='en'?'en':'zh';
let history=[],task=0;
try{history=JSON.parse(sessionStorage.getItem('fu-guide-v2')||'[]').filter(h=>typeof h.q==='string'&&typeof h.copy==='string'&&Array.isArray(h.ids)&&h.ids.every(id=>Object.hasOwn(index,id))).slice(-10)}catch{}
function element(parent,type,name,value){
 const n=document.createElement(type);n.className=name;n.textContent=value;parent.append(n);return n
}
function render(){
 const english=locale()==='en';
 chat.replaceChildren();suggest.replaceChildren();
 $('.welcome').hidden=history.length>0;
 for(const row of history){
  element(chat,'p','utterance',row.q);
  const reply=element(chat,'div','reply','');
  element(reply,'p','answer',row.copy);
  const links=element(reply,'div','references','');
  for(const id of row.ids){
    const record=index[id];
    const a=element(links,'a','source',record[row.en?3:2]);a.href=record[1];a.onclick=()=>guide.close()
  }
 }
 field.placeholder=english?'Ask about a project…':'輸入想了解的作品或經歷…';
 const last=history.at(-1)?.ids?.[0];
 let opts=english?['Which projects should I see?','What does the AI checklist do?','What did he publish?','Where has he worked?']:['推薦三件代表作','AI 品管檢核表能做什麼？','最近發表了哪些論文？','乙晟的工作經驗？'];
 if(last)opts=english?['Compare CoEvo and Ai-DFab','Recommend architecture projects','How can I get in touch?']:['比較 CoEvo 和 Ai-DFab','推薦建築設計作品','如何聯絡乙晟？'];
 if(last==='qc')opts.unshift(english?'Show a review example':'看實際檢核案例');
 if(last==='journal')opts.unshift(english?'How do I cite this article?':'那篇期刊怎麼引用？');
 if(last==='exp')opts.unshift(english?'What are his skills?':'他擅長哪些工具？');
 const recent=history.at(-1)?.q;
 if(opts.includes(recent)){
  opts=opts.filter(q=>q!==recent);
  opts.push(english?'Where has he worked?':'乙晟的工作經驗？')
 }
 opts.forEach(q=>{const btn=element(suggest,'button','question',q);btn.onclick=()=>send(q)});
 requestAnimationFrame(()=>{pane.scrollTop=pane.scrollHeight})
}
async function semantic(q,signal){
 // Never initiate a model download. If available, use it only for intent routing.
 const llm=window.LanguageModel;
 if(!llm||chinese(q))return '';
 const options={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
 if(await llm.availability(options)!=='available'||signal.aborted)return '';
 const session=await llm.create({...options,signal});
 try{
   const catalogue=records.map(r=>r[0]+' | '+r[3]+' | '+r[6].slice(0,95)).join('\n');
   const result=await session.prompt('Select the single most relevant portfolio record ID for the question. Return only the ID, or NONE if the question is unrelated or cannot be answered by these records.\n'+catalogue+'\nQuestion: '+q,{signal});
   return Object.hasOwn(index,result.trim())?result.trim():''
 }finally{session.destroy()}
}
async function send(q){
 q=q.trim().slice(0,300);if(!q)return;
 const seq=++task;field.value='';
 const ids=history.at(-1)?.ids||[];
 let res=answer(q,ids,locale());
 if(res.unknown&&window.LanguageModel&&!chinese(q)){
  const wait=element(chat,'p','note','Looking through the portfolio…');pane.scrollTop=pane.scrollHeight;
  try{const route=await semantic(q,AbortSignal.timeout(3000));if(route)res=answer(q,ids,locale(),route)}catch{}wait.remove()
 }
 if(seq!==task)return;
 history.push({q,...res});history=history.slice(-10);
 try{sessionStorage.setItem('fu-guide-v2',JSON.stringify(history))}catch{}
 render()
}
$('.ask').onclick=()=>{
 document.body.classList.remove('nav-open');$('.menu').setAttribute('aria-expanded','false');
 guide.showModal();render();if(matchMedia('(pointer:fine)').matches)field.focus()
};
form.onsubmit=e=>{e.preventDefault();send(field.value)};
$('.reset').onclick=()=>{task++;history=[];field.value='';try{sessionStorage.removeItem('fu-guide-v2')}catch{}render()};
$('.dismiss').onclick=()=>guide.close();
guide.addEventListener('click',e=>{const r=guide.getBoundingClientRect();if(e.target===guide&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))guide.close()})

})([
 [
  "qc",
  "ai-qc.html",
  "AI 品管檢核表",
  "AI Quality Checklist",
  "AI 品管檢核表 品管 品質 檢查 檢核 檢討 最新 軟體 商品 產品 新作 自主檢核 Revit revit-mcp qc quality control checker checklist add-in plugin latest software product automation BIM AI 自動化 514",
  "AI 品管檢核表從 Revit 模型辨識戶別和房間，量測尺寸、逃生路徑與車位前方空間。示範案共 514 項，229 項符合、128 項不符合、105 項待檢討、52 項免檢討。",
  "The AI Quality Checklist reads rooms and units in Revit, then checks dimensions, escape paths and parking clearances. The demo covers 514 items, with 229 passes, 128 failures, 105 for review and 52 exempt."
 ],
 [
  "example",
  "ai-qc.html#example",
  "檢核案例",
  "Review examples",
  "主臥 衣櫃 逃生 路徑 距離 檢核案例 檢核流程 操作案例 步距 車位 量測 戶別 c7 wardrobe egress parking measurement example route path distance",
  "示範案 C7 戶的衣櫃實測 192 cm，比該案要求少 108 cm。另一個案例從戶內最遠角落走到安全梯，量得 15.38 m。可以在平面示意圖切換這兩項結果。",
  "In unit C7 the wardrobe measures 192 cm, 108 cm short of the project brief. The travel distance from the farthest corner to the stair is 15.38 m. Switch between the examples on the plan."
 ],
 [
  "journal",
  "publications.html#ai-dfab",
  "Ai-DFab 期刊論文",
  "Ai-DFab article",
  "期刊 學報 出版 刊登 發表 投稿 引用 引文 書目 作者 木構 曲面 製造 加工 數位製造 機器人 材料 結構 接頭 文章 論文發表 最新研究 共同作者 ai dfab aidfab ai-dfab journal article published publication publications paper CNC timber fabrication robotics Manis Rhino author citation doi wood",
  "鄭方哲、傅乙晟與鄭泰昇合著的〈Ai-DFab〉刊於 2026 年 3 月《建築學報》135 期增刊，頁 1–26。研究用曲面木構測試如何串接設計概念、幾何模型、接頭與 CNC 刀具路徑。",
  "Fang-Che Cheng, Yi-Cheng Fu and Tay-Sheng Jeng published Ai-DFab in the March 2026 supplement to Journal of Architecture, no. 135, pp. 1–26. It links design intent to timber geometry, joint definitions and CNC toolpaths."
 ],
 [
  "coevo",
  "thesis.html",
  "CoEvo 碩士論文",
  "CoEvo thesis",
  "碩士論文 研究論文 論文 碩論 成大論文 生成式 多代理 智能體 架構 概念發想 智慧 設計流程 研究 dual agent AI agents ai研究 generative ai research thesis dissertation coevo co-evo multi-agent multiagent human ai collaboration AI",
  "CoEvo 是傅乙晟在成大建築研究所完成的碩士論文。順序化協作讓多個 AI 代理反覆改進一個方案，層級化協作則讓不同方案同步發展、相互比較。這項研究獲臺灣建築學會 2026 年優良碩士論文獎。",
  "CoEvo is Fu’s master’s thesis at NCKU. It compares sequential agents refining one scheme with a hierarchy that explores alternatives in parallel. The work received a 2026 Outstanding Master’s Thesis Award from the Architectural Institute of Taiwan."
 ],
 [
  "grad",
  "graduation-project.html",
  "水時敘事",
  "Submerged Stories",
  "水庫 水時敘事 苗栗 家鄉 鯉魚潭 淹沒故土 畢業設計 畢設 裝置 紀念 地景 建築設計 水位 村落 橋 歷史 人文 故鄉 submerged stories reservoir environmental graduation studio design landscape installation village home miaoli cultural site",
  "《水時敘事》是乙晟的畢業設計。2021 年旱災使水庫下的遺址再次出現，他訪問居民、比對歷史影像，再用隨 30 公尺水位落差變化的橋，把村落記憶帶回地景。",
  "For Submerged Stories, Fu interviewed residents and studied historical images of a village revealed by drought. Bridges respond to a 30 m water-level change, tracing the village through the reservoir landscape."
 ],
 [
  "bio",
  "resume.html",
  "關於傅乙晟",
  "About Yi-Cheng",
  "傅乙晟 乙晟 他是誰 你是誰 介紹自己 個人介紹 背景 自我介紹 設計理念 簡介 擅長 領域 你好 你能做什麼 自我 你是 where based about who is fu yourself bio yi-cheng introduction introduce taipei taiwan profile hello hi",
  "傅乙晟來自苗栗，現居台北，是建築設計師與 AI 研究者。他在成大研究多代理設計流程，現在將研究延伸到 Revit 設計品管工具。想看空間設計，可以從《水時敘事》開始。",
  "Yi-Cheng Fu is a Taipei-based architectural designer and AI researcher from Miaoli. His work ranges from a memorial at Liyutan Reservoir to multi-agent design at NCKU and BIM quality review in Revit."
 ],
 [
  "exp",
  "resume.html#experience",
  "工作經驗",
  "Experience",
  "工作 職涯 經驗 經歷 任職 曾經 公司 事務所 上班 目前 現職 李祖原 任職 實習 職務 履歷 簡歷 翁祖模 涂乃仁 illoca cylee cy lee habitech company worked employer firm experience employment job career cv resume résumé practice internship position role",
  "乙晟目前在李祖原建築師事務所從事 AI 與 BIM 應用開發。其他經驗包括 Illoca 的住宅配置資料規劃、翁祖模建築師事務所的建築設計，以及涂乃仁建築師事務所的實習。",
  "Fu works on AI and BIM development at C.Y. Lee & Partners. His other experience includes housing data planning for Illoca, architectural design at Habitech and an internship at Tu Nai-Jen Architects."
 ],
 [
  "edu",
  "resume.html#education",
  "教育背景",
  "Education",
  "畢業 學歷 教育 學校 念 成功大學 成大 聯大 聯合大學 本科 研究所 學位 碩士 學士 指導教授 老師 lab ncku nuu university academic school degree studied education advisor",
  "他在國立聯合大學讀建築，之後進入成功大學建築研究所數位設計組，在 IA Lab 研究生成式 AI，2025 年完成碩士論文。指導教授為鄭泰昇。",
  "Fu studied architecture at National United University and completed his master’s in the Digital Design group at National Cheng Kung University in 2025. His thesis advisor was Tay-Sheng Jeng."
 ],
 [
  "skills",
  "resume.html#skills",
  "技能與語言",
  "Skills and languages",
  "技能 語言 軟體能力 技術 專長 專業 工具 會用 會什麼 英文 外語 客語 多益 程式語言 工具鏈 skills stack tools programming languages toeic english python C# grasshopper rhino dynamo javascript langgraph comfyui p5.js",
  "建築工具包括 Revit、Rhino、Grasshopper 與 Dynamo。AI 開發用到 LangGraph、ComfyUI 與 MCP，程式語言包括 Python、C# 和 JavaScript。中文與客語為母語，英文 TOEIC 870。",
  "Fu uses Revit, Rhino, Grasshopper and Dynamo, along with LangGraph, ComfyUI and MCP. His languages include Python, C# and JavaScript. He speaks Mandarin and Hakka natively and scored 870 on TOEIC."
 ],
 [
  "awards",
  "resume.html#awards",
  "獲獎紀錄",
  "Awards",
  "得獎 獎項 獎 優良 獲獎 比賽 成就 證書 競賽 競圖 大師獎 榮譽 accolades awards prizes recognition competitions winner certificate honors masterprize",
  "CoEvo 獲臺灣建築學會 2026 年優良碩士論文獎。《水時敘事》和 Acupuncture for Aqenna 也有 Architecture MasterPrize 獲獎紀錄。履歷可展開查看證書。",
  "Highlights include the 2026 Outstanding Master’s Thesis Award for CoEvo and Architecture MasterPrize recognition for Submerged Stories and Acupuncture for Aqenna. Certificates are available on the résumé page."
 ],
 [
  "contact",
  "contact.html",
  "聯絡方式",
  "Contact",
  "聯絡 聯繫 聯絡方式 電郵 信箱 找他 合作 洽談 委託 面試 聘請 招募 社群 信件 contact get in touch hiring reach email mail social collaborate collaboration linkedin instagram github",
  "建築設計、BIM 開發或 AI 研究合作可以寄信到 zx26244623@gmail.com。聯絡頁也有 GitHub、LinkedIn 與 Instagram。",
  "For architecture, BIM or AI research collaborations, email zx26244623@gmail.com. His contact page also links to GitHub, LinkedIn and Instagram."
 ],
 [
  "model",
  "index.html",
  "互動形態研究",
  "Interactive forms",
  "首頁 模型 互動模型 首頁動畫 旋塔 扭環 波殼 立體 雕塑 幾何造型 參數化 3d forms sculpture geometry webgl parametric interactive animation",
  "首頁的三個形態是參數化切片組成的扭環、旋塔和波殼。可以用滑鼠或手指拖曳，也能用方向鍵旋轉，按 Home 復位。",
  "The homepage builds a loop, tower and wave from parametric sections. Drag to rotate, use the arrow keys, or press Home to reset."
 ],
 [
  "music",
  "master-works.html#music",
  "音樂予奏",
  "Metaverse Music Platform",
  "虛擬實境 音樂 聲景 VR unity 音樂予奏 sound music metaverse immersive",
  "《音樂予奏》在現實世界中，遊走於 AI 自動創建的 VR 音樂宇宙。將物理空間與虛擬音樂宇宙融合，讓參觀者在真實走動中體驗生成式 AI 所創造的沉浸聲音景觀。",
  "Metaverse Music Platform — Wander through an AI-generated VR music universe while physically moving through real space. Merging physical architecture with a virtual soundscape—visitors experience generative AI's immersive audio environment by walking through a real venue."
 ],
 [
  "chapel",
  "master-works.html#chapel",
  "BIM 水之教堂",
  "BIM Church on the Water",
  "教堂 安藤忠雄 水之教堂 church BIM revit",
  "《BIM 水之教堂》Revit + 參數化設計，以 BIM 工作流程重構安藤忠雄水之教堂的改建提案，探索適應性空間轉化。",
  "BIM Church on the Water — Revit + parametric design to reconstruct Tadao Ando's Church on the Water renovation proposal using a complete BIM workflow, exploring adaptive spatial transformations."
 ],
 [
  "adaptive",
  "master-works.html#adaptive",
  "自適應衍生式設計",
  "Adaptive Generative Design",
  "室內 自適應 衍生式 grasshopper adaptive interior generative",
  "《自適應衍生式設計》結合 Grasshopper 衍生式邏輯與生成式 AI，打造能根據居住者需求自動調整的室內空間配置系統。",
  "Adaptive Generative Design — Combining Grasshopper's generative logic with AI image generation, this project creates an interior spatial configuration system that automatically adapts to residents' needs."
 ],
 [
  "rental",
  "master-works.html#rental",
  "安全租住秘笈",
  "Safe Rental Guide",
  "租屋 安全租住 租住 GIS rental city data",
  "《安全租住秘笈》為所有租屋的需求者打造更佳的居住正義，透過大數據分析輔助租屋決策，實現更安全的居住環境。",
  "Safe Rental Guide — Creating a safer rental environment for everyone through big data analysis, empowering renters to make informed decisions and advancing housing justice."
 ],
 [
  "archpose",
  "master-works.html#archpose",
  "ARCHPOSE",
  "ARCHPOSE",
  "舞蹈 姿態 舞姿 人體 dance pose controlnet form",
  "《ARCHPOSE》訓練 ControlNet 模型將人體舞蹈姿態轉化為建築形體，探索生成式 AI 的跨域創作可能性，超越單純的圖像生成。",
  "ARCHPOSE — Training a ControlNet model to translate human dance poses into architectural forms—exploring cross-domain creative possibilities of generative AI beyond image generation."
 ],
 [
  "safehive",
  "master-works.html#safehive",
  "SafeHive",
  "SafeHive",
  "市民 市民力量 危險建築 城市安全 safehive vision app safety",
  "《SafeHive》簡單的透過手機，即可共同打造安全、可持續發展的城市。危險建築 AI 檢測系統，結合公民參與平台，讓市民成為城市安全的守護者。",
  "SafeHive — Simply using a smartphone, citizens can collectively build a safe and sustainable city. An AI-based dangerous building detection system, combined with a civic participation platform, makes citizens the guardians of urban safety."
 ],
 [
  "ar",
  "master-works.html#ar",
  "AR 鬼殺隊",
  "AR 鬼殺隊",
  "實境遊戲 校園 遊戲 game AR ghost",
  "《AR 鬼殺隊》曾經，成大建築系流傳著一個傳說……以 Unity AR Foundation 開發的沉浸式校園 AR 實境遊戲，讓校園化身戰場。",
  "AR 鬼殺隊 — Legend has it, a tale once spread through NCKU's architecture department... An immersive campus AR reality game developed with Unity AR Foundation, turning the campus into a battlefield."
 ],
 [
  "red-cliff",
  "master-works.html#red-cliff",
  "赤壁賦",
  "Ode to the Red Cliff",
  "赤壁賦 蘇軾 文學 film unreal",
  "《赤壁賦》透過空間轉達蘇軾遭遇人生波折後看物之情境變化，闡明「常」與「變」之理——見山是山，見山不是山，見山還是山。",
  "Ode to the Red Cliff — Through spatial transitions, conveying Su Shi's shifting perception of things after life's trials—illustrating the principle of change and constancy: the mountain is a mountain, is not a mountain, is a mountain again."
 ],
 [
  "creative-coding",
  "master-works.html#creative-coding",
  "程式互動藝術",
  "Creative coding",
  "互動藝術 互動程式 藝術 creative coding p5.js sketches javascript",
  "《程式互動藝術》七件以 p5.js 開發的程式互動藝術，包括碎形與時間機器錶盤。",
  "Creative coding — Seven interactive p5.js studies including Fractals and a time-machine dial."
 ],
 [
  "senyuan",
  "bachelor-works.html#senyuan",
  "森源重生",
  "Morigaki Rebirth",
  "醫療 疫情 隔離 森源 醫院 healthcare",
  "《森源重生》講述小建築如何在疫情時代下成為緩兵之計，透過將可組合的多變隔離小單元導入基地，解決醫療量能的同時也活化了荒廢數十年但富有歷史韻味的都市孔隙。",
  "Morigaki Rebirth — Morigaki Rebirth explores how small buildings became a buffer during the pandemic. By integrating modular, adaptable isolation units into the base, they addressed medical capacity issues while revitalizing urban spaces rich in history that had been abandoned for decades."
 ],
 [
  "stay-green",
  "bachelor-works.html#stay-green",
  "Stay by Green Waterway",
  "Stay by Green Waterway",
  "綠川 漫畫 再生 托老 托幼 green waterway",
  "《Stay by Green Waterway》私心將從小喜歡的美式漫畫風格帶入版面，成為一個有趣的圖面表達方式。這個作品講述在台中綠川旁的一棟廢棄大樓，如何搖身變為迎接綠川的口袋公園，同時綠意盎然、機能完善、承襲舊有文化特色造型的托老托幼兼青創中心。",
  "Stay by Green Waterway — Stay by Green Waterway is a unique work that incorporates the American comic book style I've loved since childhood into its layout, creating a playful visual expression. This work tells the story of how an abandoned building beside the Green River in Taichung was transformed into a pocket park that welcomes the Green River. It also serves as a daycare center for the elderly, children, and youth entrepreneurs, embodying the unique cultural heritage of the past."
 ],
 [
  "acupuncture",
  "bachelor-works.html#acupuncture",
  "Acupuncture for Aqenna",
  "Acupuncture for Aqenna",
  "漁港 正濱 潮汐 生態 acupuncture aqenna harbor ecology",
  "《Acupuncture for Aqenna》基地位於基隆正濱漁港一處富有歷史意義的造船廠廢墟遺址，正面臨著極端氣候、生態危機，以及疫情的影響。本設計巧妙地用一個手法同時解決數個問題——在修建計畫的前提下挖開基地，使潮汐得以進入，讓再利用的浮動板控制疫情下的動線，發展觀光的可能性，同時將沃土和魚苗緩慢復育。",
  "Acupuncture for Aqenna — Acupuncture for Aqenna is located at a historically significant shipyard ruin in Keelung's Zhengbin Port, facing extreme climate, ecological crises, and the pandemic. We cleverly solved multiple problems at once: excavating the site to allow tidal entry, using reused floating platforms to control circulation during the pandemic, developing tourism possibilities, and slowly restoring soil and fish fry."
 ],
 [
  "wind",
  "bachelor-works.html#wind",
  "破風之針",
  "Acupuncture for Wind",
  "風力 微氣候 破風 wind needle",
  "《破風之針》面對大樓風對台北多處公園的活動產生影響，破風之針作為一種智慧的風力發電單元，同時具備展開扇葉及牆幕的功能，改善都市微氣候及熱島效應的同時，為市民帶來更豐富的空置地使用可能性。",
  "Acupuncture for Wind — In response to high-rise winds affecting activities in Taipei parks, the Wind Needle, a smart wind turbine, can deploy both blades and walls. It improves urban microclimate and heat island effect while providing more possibilities for vacant land use."
 ],
 [
  "tcell",
  "bachelor-works.html#tcell",
  "城市 T 細胞",
  "Urban T Cells",
  "氣候 災後 細胞 urban t cells climate",
  "《城市 T 細胞》做為一個海平面上升及災後對策的幻想提案，意圖使簡易的多功能 T 細胞單元能夠組成應付各式需求的模矩。平時常駐於都市孔隙之中多功能使用活化空間。",
  "Urban T Cells — Urban T Cells, a visionary proposal for sea level rise and post-disaster mitigation, aims to transform simple, multifunctional units into modules for diverse needs, revitalizing urban voids."
 ],
 [
  "digital",
  "bachelor-works.html#digital",
  "數位作品",
  "Digital Works",
  "數位作品 visual digital",
  "《數位作品》學士階段數位設計與視覺表現相關作品選。",
  "Digital Works — Selected digital design and visual representation works from undergraduate years."
 ],
 [
  "spiral",
  "bachelor-works.html#spiral",
  "Spiral Community Home",
  "Spiral Community Home",
  "社區 spiral",
  "《Spiral Community Home》社區活動中心設計",
  "Spiral Community Home — Community Center Design"
 ],
 [
  "back-in-time",
  "bachelor-works.html#back-in-time",
  "Back in Time... 水滴時穿",
  "Back in Time...",
  "圖書館 水滴 library",
  "《Back in Time... 水滴時穿》國家總統圖書館設計",
  "Back in Time... — National Presidential Library"
 ],
 [
  "home-home",
  "bachelor-works.html#home-home",
  "Home & Home",
  "Home & Home",
  "長照 護理 care",
  "《Home & Home》長照中心護理之家設計",
  "Home & Home — Long-term Care Facility"
 ],
 [
  "twopercent-home",
  "bachelor-works.html#twopercent-home",
  "2%'s Home 希望的種子",
  "2%'s Home",
  "社會住宅 希望 種子 住都盃 housing",
  "《2%'s Home 希望的種子》濱海國宅-社會住宅設計",
  "2%'s Home — Coastal Social Housing Design"
 ]
]);
