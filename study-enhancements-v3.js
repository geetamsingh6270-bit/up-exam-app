// Clean Smart Study v3 — one control row per topic, six integrated features.
(function(){
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d));}catch(e){return d;}};
 const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const roadmap=()=>window.UP_STUDY_ROADMAP||{};
 function renderCleanRoadmap(){
  const sel=document.getElementById("roadmapSubject"),box=document.getElementById("roadmapContent");
  if(!sel||!box||!roadmap()[sel.value])return;
  const subject=sel.value,item=roadmap()[subject],done=get("upRoadmapDone",{}),saved=get("upSavedTopics",[]);
  box.innerHTML='<div class="notice" style="margin:12px 0">'+esc(item.examNote)+'</div>'+item.topics.map((t,i)=>{
   const key=subject+"|"+t[0],note=window.UP_STICKY_DETAILS?.[subject]?.[t[0]]||t[3]||"",quiz=window.UP_TOPIC_QUIZZES?.[key],isDone=!!done[key],isSaved=saved.includes(key);
   const map=String(t[1]||"").split(/[;।,]/).map(x=>x.trim()).filter(Boolean);
   const sentences=note.split(/(?<=[।.!?])\s+/).filter(Boolean);
   const intro=sentences.slice(0,2).join(" "),facts=sentences.slice(2).join(" ");
   return '<article class="answer topic-card" style="margin:12px 0" data-topic="'+esc(key)+'">'+
    '<h3>'+(i+1)+'. '+esc(t[0])+'</h3>'+
    '<section class="topic-map"><b>🧠 टॉपिक माइंड मैप</b><div class="mind-root">'+esc(t[0])+'</div><div class="mind-branches">'+map.map((x,j)=>'<span><i>'+(j+1)+'</i>'+esc(x)+'</span>').join("")+'</div></section>'+
    '<p><b>🎯 80/20 प्राथमिकता:</b> '+esc(t[2])+'</p>'+
    '<section class="sticky-detail"><h4>📌 विस्तृत Sticky Notes</h4><div class="note-block"><b>मूल अवधारणा</b><p>'+esc(intro||note)+'</p></div><div class="note-block"><b>महत्वपूर्ण तथ्य और उदाहरण</b><p>'+esc(facts||"इस टॉपिक के मुख्य शब्द, घटनाएँ और उदाहरण ऊपर दिए नोट में पढ़ें।")+'</p></div><div class="note-block"><b>परीक्षा में ध्यान दें</b><p>तिथि, व्यक्ति, स्थान, अनुच्छेद/सूत्र और मिलते-जुलते विकल्पों का अंतर जाँचें। किसी घोषणा और उसके लागू होने की तारीख को एक न मानें।</p></div><div class="note-block"><b>60 सेकंड रिवीजन</b><p>नोट बंद करके तीन मुख्य तथ्य बोलें और फिर उत्तर मिलाएँ।</p></div></section>'+
    '<div class="topic-actions"><label><input class="topic-done" type="checkbox" '+(isDone?"checked":"")+'> टॉपिक पूरा</label><button type="button" class="secondary save-topic">'+(isSaved?"★ नोट सेव है":"☆ नोट सेव करें")+'</button><button type="button" class="topic-test" '+(quiz?"":"disabled")+'>'+(quiz?quiz.length+" प्रश्नों का टेस्ट":"टेस्ट तैयार किया जा रहा है")+'</button></div></article>';
  }).join("");
  box.querySelectorAll(".topic-card").forEach(card=>{
   const key=card.dataset.topic,check=card.querySelector(".topic-done"),save=card.querySelector(".save-topic"),test=card.querySelector(".topic-test");
   check.addEventListener("change",()=>{const d=get("upRoadmapDone",{});d[key]=check.checked;put("upRoadmapDone",d);renderProgressPanel();});
   save.addEventListener("click",()=>{let a=get("upSavedTopics",[]);a=a.includes(key)?a.filter(x=>x!==key):a.concat(key);put("upSavedTopics",a);save.textContent=a.includes(key)?"★ नोट सेव है":"☆ नोट सेव करें";renderSavedNotes();renderProgressPanel();});
   test.addEventListener("click",()=>{const pool=window.UP_TOPIC_QUIZZES?.[key];if(!pool?.length)return;window.current=pool;window.mode="practice";window.begin("roadmapQuizArea");document.getElementById("roadmapQuizArea")?.scrollIntoView({behavior:"smooth",block:"start"});});
  });
  renderSavedNotes();
 }
 function renderSavedNotes(){
  const box=document.getElementById("savedNotesPanel");if(!box)return;
  const saved=get("upSavedTopics",[]);
  box.innerHTML='<h3>⭐ सेव किए गए नोट्स ('+saved.length+')</h3>'+(saved.length?saved.map(k=>'<button type="button" class="secondary saved-topic-link" data-key="'+esc(k)+'">'+esc(k.replace("|"," — "))+'</button>').join(""):'<p>अभी कोई नोट सेव नहीं है। किसी टॉपिक पर “नोट सेव करें” दबाएँ।</p>');
  box.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const [s,t]=b.dataset.key.split("|"),sel=document.getElementById("roadmapSubject");if(sel){sel.value=s;renderCleanRoadmap();setTimeout(()=>{document.querySelector('[data-topic="'+CSS.escape(b.dataset.key)+'"]')?.scrollIntoView({behavior:"smooth",block:"center"});},50);}}));
 }
 function renderProgressPanel(){
  const panel=document.getElementById("progress");if(!panel)return;
  let box=document.getElementById("smartProgressV3");if(!box){box=document.createElement("section");box.id="smartProgressV3";box.className="card";panel.append(box);}
  const topics=Object.values(roadmap()).reduce((n,s)=>n+s.topics.length,0),done=Object.values(get("upRoadmapDone",{})).filter(Boolean).length,saved=get("upSavedTopics",[]).length,wrong=get("upWrongQuestions",[]).length,book=get("upBookmarkedQuestions",[]).length,pct=topics?Math.round(done/topics*100):0;
  const subjectRows=Object.entries(roadmap()).map(([s,v])=>{const n=v.topics.filter(t=>get("upRoadmapDone",{})[s+"|"+t[0]]).length;return '<p>'+esc(s)+': <b>'+n+'/'+v.topics.length+'</b></p>';}).join("");
  box.innerHTML='<h3>📊 तैयारी प्रगति रिपोर्ट</h3><div class="grid"><div class="stat"><b>'+done+'/'+topics+'</b><span>पूरे टॉपिक</span></div><div class="stat"><b>'+pct+'%</b><span>रोडमैप पूरा</span></div><div class="stat"><b>'+saved+'</b><span>सेव नोट्स</span></div><div class="stat"><b>'+book+'</b><span>सेव प्रश्न</span></div><div class="stat"><b>'+wrong+'</b><span>गलत प्रश्न</span></div></div><div class="progress"><span style="display:block;height:8px;width:'+pct+'%;background:#2456c5;border-radius:8px"></span></div><h4>विषयवार प्रगति</h4>'+subjectRows+'<div class="topic-actions"><button id="reviewWrongV3" class="secondary">गलत प्रश्न दोहराएँ</button><button id="reviewSavedV3" class="secondary">सेव नोट्स देखें</button></div>';
  box.querySelector("#reviewWrongV3").onclick=()=>{const a=get("upWrongQuestions",[]);if(!a.length){alert("अभी गलत प्रश्न सेव नहीं हैं।");return;}window.current=a.map(x=>x.q);window.mode="practice";window.go("roadmap");window.begin("roadmapQuizArea");document.getElementById("roadmapQuizArea")?.scrollIntoView({behavior:"smooth"});};
  box.querySelector("#reviewSavedV3").onclick=()=>{window.go("roadmap");document.getElementById("savedNotesPanel")?.scrollIntoView({behavior:"smooth"});};
 }
 function installQuizTools(){
  if(typeof window.render==="function"&&!window.render.__cleanV3){const old=window.render;const wrapped=function(area){old(area);const q=window.current?.[window.idx],el=document.getElementById(area);if(!q||!el||el.querySelector(".bookmark-v3"))return;const list=get("upBookmarkedQuestions",[]),b=document.createElement("button");b.className="secondary bookmark-v3";b.textContent=list.includes(q[0])?"★ प्रश्न सेव है":"☆ प्रश्न सेव करें";b.onclick=()=>{let a=get("upBookmarkedQuestions",[]);a=a.includes(q[0])?a.filter(x=>x!==q[0]):a.concat(q[0]);put("upBookmarkedQuestions",a);b.textContent=a.includes(q[0])?"★ प्रश्न सेव है":"☆ प्रश्न सेव करें";renderProgressPanel();};el.insertBefore(b,el.children[1]||null);};wrapped.__cleanV3=true;window.render=wrapped;}
  if(typeof window.finish==="function"&&!window.finish.__cleanV3){const old=window.finish;const wrapped=function(area){let bad=get("upWrongQuestions",[]);(window.current||[]).forEach((q,i)=>{if(window.answers?.[i]!==q[2]&&!bad.some(x=>x.q?.[0]===q[0]))bad.push({q,at:new Date().toISOString()});});put("upWrongQuestions",bad);old(area);renderProgressPanel();};wrapped.__cleanV3=true;window.finish=wrapped;}
 }
 const style=document.createElement("style");style.textContent=".topic-map{margin:12px 0;padding:10px;background:#f0f5ff;border-radius:12px}.mind-root{margin:9px auto;text-align:center;max-width:230px;background:#204da5;color:#fff;padding:9px;border-radius:10px;font-weight:700}.mind-branches{display:flex;flex-wrap:wrap;justify-content:center;gap:7px}.mind-branches span{background:white;border:1px solid #d5e1ff;border-radius:9px;padding:7px 9px;font-size:13px}.mind-branches i{font-style:normal;font-weight:700;color:#2456c5;margin-right:5px}.sticky-detail{background:#fff8df;border-left:4px solid #dca52e;border-radius:10px;padding:12px;margin-top:12px;line-height:1.75}.sticky-detail h4{margin:0 0 9px}.note-block{background:#fff;border:1px solid #eee1b8;border-radius:8px;padding:9px;margin:7px 0}.note-block p{margin:5px 0}.topic-actions{display:flex;gap:9px;flex-wrap:wrap;align-items:center;margin-top:12px}.topic-actions label{display:flex;gap:7px;align-items:center;margin:0}.topic-actions input{width:auto}.saved-topic-link{margin:4px}.topic-card h3{margin-top:0}";document.head.append(style);
 const originalGo=window.go;if(typeof originalGo==="function"&&!originalGo.__cleanV3){const wrapped=function(id){originalGo(id);if(id==="roadmap")setTimeout(renderCleanRoadmap,20);if(id==="progress")setTimeout(renderProgressPanel,20);};wrapped.__cleanV3=true;window.go=wrapped;}
 document.addEventListener("change",e=>{if(e.target?.id==="roadmapSubject")renderCleanRoadmap();});
 setTimeout(()=>{installQuizTools();renderCleanRoadmap();renderProgressPanel();},100);
 window.renderCleanRoadmap=renderCleanRoadmap;
})();