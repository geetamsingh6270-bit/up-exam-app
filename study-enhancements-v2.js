// Smart Study UI v2: six working learning tools
(function(){
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d));}catch(e){return d;}};
 const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const safe=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const roadmap=()=>window.UP_STUDY_ROADMAP||{};
 function enhance(){
  const box=document.getElementById("roadmapContent"),sel=document.getElementById("roadmapSubject");
  if(!box||!sel||!roadmap()[sel.value])return;
  const subject=sel.value,topics=roadmap()[subject].topics,done=read("upRoadmapDone",{}),saved=read("upSavedTopics",[]);
  const cards=[...box.querySelectorAll(".answer")].filter(x=>x.querySelector("b"));
  cards.forEach((card,i)=>{
   const t=topics[i];if(!t||card.dataset.smartV2)return;card.dataset.smartV2="1";
   const key=subject+"|"+t[0],note=(window.UP_STICKY_DETAILS?.[subject]?.[t[0]])||t[3]||"",quiz=window.UP_TOPIC_QUIZZES?.[key];
   const map=document.createElement("section");map.className="mindmap";map.innerHTML='<b>🧠 माइंड मैप</b><div class="mindflow"><span>'+safe(t[0])+'</span>'+String(t[1]||"").split(/[;,।]/).map(x=>x.trim()).filter(Boolean).map(x=>'<i>→ '+safe(x)+'</i>').join("")+'</div>';
   const title=card.querySelector("b");if(title)title.after(map);
   const noteBox=[...card.querySelectorAll("div")].find(x=>(x.textContent||"").includes("विस्तृत Sticky Notes"));
   if(noteBox&&!noteBox.querySelector(".note-structure")){
    const parts=note.split(/(?<=[।.!?])\s+/).filter(Boolean);
    const core=parts.slice(0,2),facts=parts.slice(2);
    const structured=document.createElement("div");structured.className="note-structure";
    structured.innerHTML='<div class="note-part"><b>📖 मूल अवधारणा</b><p>'+safe(core.join(" "))+'</p></div><div class="note-part"><b>⭐ महत्वपूर्ण तथ्य / उदाहरण</b><p>'+safe(facts.join(" ")||note)+'</p></div><div class="note-part"><b>⚠️ परीक्षा में ध्यान दें</b><p>तिथि, नाम, अनुच्छेद, इकाई और मिलते-जुलते विकल्पों में अंतर जाँचें। उत्तर केवल प्रश्न में दिए संदर्भ के अनुसार चुनें।</p></div><div class="note-part"><b>🔁 60 सेकंड रिवीजन</b><p>नोट बंद करके इस टॉपिक के तीन मुख्य तथ्य बोलें; फिर नोट से मिलान करें।</p></div>';
    noteBox.append(structured);
   }
   const actions=document.createElement("div");actions.className="smart-actions";
   const complete=document.createElement("label");complete.innerHTML='<input type="checkbox"> <span>टॉपिक पूरा</span>';
   complete.querySelector("input").checked=!!done[key];
   complete.querySelector("input").onchange=e=>{let d=read("upRoadmapDone",{});d[key]=e.target.checked;write("upRoadmapDone",d);progress();};
   const save=document.createElement("button");save.className="secondary";save.textContent=saved.includes(key)?"★ सेव नोट":"☆ नोट सेव करें";
   save.onclick=()=>{let a=read("upSavedTopics",[]);a=a.includes(key)?a.filter(x=>x!==key):a.concat(key);write("upSavedTopics",a);save.textContent=a.includes(key)?"★ सेव नोट":"☆ नोट सेव करें";progress();};
   const test=document.createElement("button");test.textContent=quiz?quiz.length+" प्रश्नों का टॉपिक टेस्ट":"टॉपिक टेस्ट अभी उपलब्ध नहीं";test.disabled=!quiz;
   test.onclick=()=>{window.current=quiz;window.mode="practice";window.begin("roadmapQuizArea");document.getElementById("roadmapQuizArea").scrollIntoView({behavior:"smooth",block:"start"});};
   actions.append(complete,save,test);card.append(actions);
  });
  let savedPanel=document.getElementById("savedNotesPanel");
  if(!savedPanel){savedPanel=document.createElement("div");savedPanel.id="savedNotesPanel";savedPanel.className="answer";box.prepend(savedPanel);}
  savedPanel.innerHTML='<b>⭐ मेरे सेव किए नोट्स ('+saved.length+')</b><div>'+ (saved.length?saved.map(k=>'<button class="secondary saved-note-link" data-key="'+safe(k)+'">'+safe(k.replace("|"," — "))+'</button>').join(" "):'<p class="muted">अभी कोई नोट सेव नहीं है। किसी टॉपिक पर ☆ नोट सेव करें दबाएँ।</p>')+'</div>';
  savedPanel.querySelectorAll("button").forEach(b=>b.onclick=()=>{const key=b.dataset.key;const [s,t]=key.split("|");if(sel.querySelector('option[value="'+CSS.escape(s)+'"]'))sel.value=s;renderRoadmap();setTimeout(()=>{const target=[...box.querySelectorAll(".answer")].find(x=>x.textContent.includes(t));target?.scrollIntoView({behavior:"smooth",block:"center"});},50);});
 }
 function progress(){
  const panel=document.getElementById("progress");if(!panel)return;
  let card=document.getElementById("smartProgressV2");if(!card){card=document.createElement("div");card.id="smartProgressV2";card.className="card";panel.append(card);}
  const total=Object.values(roadmap()).reduce((n,s)=>n+s.topics.length,0),done=Object.values(read("upRoadmapDone",{})).filter(Boolean).length,saved=read("upSavedTopics",[]),wrong=read("upWrongQuestions",[]),book=read("upBookmarkedQuestions",[]);
  const pct=total?Math.round(done/total*100):0;
  card.innerHTML='<h3>📊 आपकी तैयारी का डैशबोर्ड</h3><div class="grid"><div class="stat"><b>'+done+'/'+total+'</b><span>पूरे टॉपिक</span></div><div class="stat"><b>'+pct+'%</b><span>रोडमैप पूरा</span></div><div class="stat"><b>'+saved.length+'</b><span>सेव नोट्स</span></div><div class="stat"><b>'+book.length+'</b><span>सेव प्रश्न</span></div><div class="stat"><b>'+wrong.length+'</b><span>गलत प्रश्न</span></div></div><div class="progress"><span style="width:'+pct+'%"></span></div><div class="smart-actions"><button id="wrongReviewV2" class="secondary">गलत प्रश्न दोहराएँ</button><button id="savedReviewV2" class="secondary">सेव नोट्स देखें</button><button id="bookReviewV2" class="secondary">सेव प्रश्न देखें</button></div>';
  card.querySelector("#wrongReviewV2").onclick=()=>{if(!wrong.length){alert("अभी गलत प्रश्न सेव नहीं हैं।");return;}window.current=wrong.map(x=>x.q);window.mode="practice";go("roadmap");begin("roadmapQuizArea");document.getElementById("roadmapQuizArea").scrollIntoView({behavior:"smooth"});};
  card.querySelector("#savedReviewV2").onclick=()=>{go("roadmap");enhance();document.getElementById("savedNotesPanel")?.scrollIntoView({behavior:"smooth"});};
  card.querySelector("#bookReviewV2").onclick=()=>{if(!book.length){alert("अभी सेव प्रश्न नहीं हैं।");return;}const all=Object.values(window.UP_QUESTION_BANK||{}).flat().concat(...Object.values(window.UP_TOPIC_QUIZZES||{}));window.current=all.filter(q=>book.includes(q[0]));if(!window.current.length){alert("सेव प्रश्न इस बैंक में नहीं मिले।");return;}window.mode="practice";go("roadmap");begin("roadmapQuizArea");};
 }
 const oldRender=window.render;
 if(typeof oldRender==="function"&&!oldRender.__wrappedV2){const wrapped=function(area){oldRender(area);const q=window.current?.[window.idx];if(!q)return;const el=document.getElementById(area);if(!el||el.querySelector(".bookmark-question-v2"))return;const saved=read("upBookmarkedQuestions",[]),b=document.createElement("button");b.className="secondary bookmark-question-v2";b.textContent=saved.includes(q[0])?"★ प्रश्न सेव है":"☆ प्रश्न सेव करें";b.onclick=()=>{let a=read("upBookmarkedQuestions",[]);a=a.includes(q[0])?a.filter(x=>x!==q[0]):a.concat(q[0]);write("upBookmarkedQuestions",a);b.textContent=a.includes(q[0])?"★ प्रश्न सेव है":"☆ प्रश्न सेव करें";progress();};el.insertBefore(b,el.children[1]||null);};wrapped.__wrappedV2=true;window.render=wrapped;}
 const oldFinish=window.finish;
 if(typeof oldFinish==="function"&&!oldFinish.__wrappedV2){const wrapped=function(area){let bad=read("upWrongQuestions",[]);(window.current||[]).forEach((q,i)=>{if(window.answers?.[i]!==q[2]&&!bad.some(x=>x.q[0]===q[0]))bad.push({q:q,at:new Date().toISOString()});});write("upWrongQuestions",bad);oldFinish(area);progress();};wrapped.__wrappedV2=true;window.finish=wrapped;}
 const oldGo=window.go;
 if(typeof oldGo==="function"&&!oldGo.__wrappedV2){const wrapped=function(id){oldGo(id);if(id==="progress")progress();if(id==="roadmap")setTimeout(enhance,20);};wrapped.__wrappedV2=true;window.go=wrapped;}
 document.addEventListener("change",e=>{if(e.target?.id==="roadmapSubject")setTimeout(enhance,30);});
 setTimeout(()=>{enhance();progress();},100);
 window.enhanceRoadmapV2=enhance;
 const style=document.createElement("style");style.textContent=".mindmap{margin:8px 0 12px}.mindflow{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:7px}.mindflow span{background:#173d87;color:#fff;padding:7px 10px;border-radius:9px;font-weight:700}.mindflow i{font-style:normal;background:#eaf0ff;color:#203e78;border-radius:9px;padding:7px 9px;font-size:13px}.note-structure{display:grid;gap:8px;margin-top:10px}.note-part{background:#fff;border:1px solid #f0e2b6;border-radius:9px;padding:9px}.note-part p{margin:5px 0 0}.smart-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}.smart-actions label{display:flex;gap:6px;align-items:center;margin:0}.smart-actions input{width:auto}.saved-note-link{margin:5px 4px 0 0}";document.head.append(style);
})();