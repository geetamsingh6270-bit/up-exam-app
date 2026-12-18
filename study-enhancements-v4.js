// Clean single-render roadmap v4. Replaces legacy duplicate topic cards and controls.
(function(){
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d));}catch(e){return d;}};
 const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 function draw(){
  const sel=document.getElementById("roadmapSubject"),box=document.getElementById("roadmapContent");
  if(!sel||!box||!window.UP_STUDY_ROADMAP?.[sel.value])return;
  const subject=sel.value,item=UP_STUDY_ROADMAP[subject],done=get("upRoadmapDone",{}),saved=get("upSavedTopics",[]);
  box.innerHTML='<div class="notice" style="margin:12px 0">'+esc(item.examNote)+'</div>'+item.topics.map((t,i)=>{
   const key=subject+"|"+t[0],note=window.UP_STICKY_DETAILS?.[subject]?.[t[0]]||t[3]||"",quiz=window.UP_TOPIC_QUIZZES?.[key],map=String(t[1]||"").split(/[;,।]/).map(x=>x.trim()).filter(Boolean);
   const sentences=note.split(/(?<=[।.!?])\s+/).filter(Boolean);
   return '<article class="answer clean-topic-v4" data-key="'+esc(key)+'"><h3>'+(i+1)+'. '+esc(t[0])+'</h3>'+
    '<section class="map-v4"><b>🧠 माइंड मैप</b><div class="map-center">'+esc(t[0])+'</div><div class="map-nodes">'+map.map((x,j)=>'<button type="button" class="map-topic-v5" onclick="window.openTopicDetailV6(this)" data-subtopic="'+esc(x)+'">'+esc(x)+'</button>').join("")+'</div></section>'+
    '<p><b>🎯 80/20 प्राथमिकता:</b> '+esc(t[2])+'</p>'+
    '<section class="notes-v4"><h4>📌 विस्तृत Sticky Notes</h4><div class="note-v4"><b>मूल अवधारणा</b><p>'+esc(sentences.slice(0,2).join(" ")||note)+'</p></div><div class="note-v4"><b>महत्वपूर्ण तथ्य / उदाहरण</b><p>'+esc(sentences.slice(2).join(" ")||"इस टॉपिक के तथ्य ऊपर दिए नोट में पढ़ें और उन्हें कालक्रम/वर्ग के अनुसार याद करें।")+'</p></div><div class="note-v4"><b>परीक्षा में ध्यान दें</b><p>तिथि, व्यक्ति, स्थान, अनुच्छेद/सूत्र और मिलते-जुलते विकल्पों का अंतर जाँचें।</p></div><div class="note-v4"><b>60 सेकंड रिवीजन</b><p>नोट बंद करके तीन मुख्य तथ्य बोलें और फिर मिलान करें।</p></div></section>'+
    '<div class="actions-v4"><label><input type="checkbox" class="done-v4" '+(done[key]?"checked":"")+'> टॉपिक पूरा</label><button class="secondary save-v4">'+(saved.includes(key)?"★ नोट सेव है":"☆ नोट सेव करें")+'</button><button class="test-v4" '+(quiz?"":"disabled")+'>'+(quiz?quiz.length+" प्रश्नों का टेस्ट":"टेस्ट जल्द उपलब्ध होगा")+'</button></div></article>';
  }).join("");
  box.querySelectorAll(".clean-topic-v4").forEach(card=>{
   const key=card.dataset.key,check=card.querySelector(".done-v4"),save=card.querySelector(".save-v4"),test=card.querySelector(".test-v4");
   check.onchange=()=>{let d=get("upRoadmapDone",{});d[key]=check.checked;put("upRoadmapDone",d);progress();};
   save.onclick=()=>{let a=get("upSavedTopics",[]);a=a.includes(key)?a.filter(x=>x!==key):a.concat(key);put("upSavedTopics",a);save.textContent=a.includes(key)?"★ नोट सेव है":"☆ नोट सेव करें";savedPanel();progress();};
   test.onclick=()=>{const q=window.UP_TOPIC_QUIZZES?.[key];if(!q?.length)return;window.current=q;window.mode="practice";window.begin("roadmapQuizArea");document.getElementById("roadmapQuizArea")?.scrollIntoView({behavior:"smooth"});};
  });
  savedPanel();
 }
 function savedPanel(){const p=document.getElementById("savedNotesPanel");if(!p)return;const a=get("upSavedTopics",[]);p.innerHTML='<b>⭐ सेव किए नोट्स ('+a.length+')</b>'+(a.length?a.map(k=>'<button class="secondary saved-v4-link" data-key="'+esc(k)+'">'+esc(k.replace("|"," — "))+'</button>').join(""):'<p>अभी कोई नोट सेव नहीं है। टॉपिक पर “नोट सेव करें” दबाएँ।</p>');p.querySelectorAll("button").forEach(b=>b.onclick=()=>{const [s]=b.dataset.key.split("|"),sel=document.getElementById("roadmapSubject");sel.value=s;draw();document.querySelector('[data-key="'+CSS.escape(b.dataset.key)+'"]')?.scrollIntoView({behavior:"smooth"});});}
 function progress(){const p=document.getElementById("progress");if(!p)return;let el=document.getElementById("progress-v4");if(!el){el=document.createElement("section");el.id="progress-v4";el.className="card";p.append(el);}const all=Object.values(UP_STUDY_ROADMAP).reduce((n,x)=>n+x.topics.length,0),d=get("upRoadmapDone",{}),n=Object.values(d).filter(Boolean).length,s=get("upSavedTopics",[]),w=get("upWrongQuestions",[]),b=get("upBookmarkedQuestions",[]);el.innerHTML='<h3>📊 तैयारी रिपोर्ट</h3><div class="grid"><div class="stat"><b>'+n+'/'+all+'</b><span>टॉपिक पूरे</span></div><div class="stat"><b>'+Math.round(n/all*100)+'%</b><span>प्रगति</span></div><div class="stat"><b>'+s.length+'</b><span>सेव नोट्स</span></div><div class="stat"><b>'+b.length+'</b><span>सेव प्रश्न</span></div><div class="stat"><b>'+w.length+'</b><span>गलत प्रश्न</span></div></div><button id="wrong-v4" class="secondary">गलत प्रश्न दोहराएँ</button>';el.querySelector("#wrong-v4").onclick=()=>{if(!w.length){alert("अभी गलत प्रश्न सेव नहीं हैं।");return;}window.current=w.map(x=>x.q);window.mode="practice";window.go("roadmap");window.begin("roadmapQuizArea");};}
 const style=document.createElement("style");style.textContent=".clean-topic-v4{margin:12px 0;padding:16px;border-radius:16px}.map-v4{background:#f0f5ff;border-radius:12px;padding:12px;margin:10px 0}.map-center{margin:9px auto;background:#204da5;color:white;padding:9px 14px;border-radius:10px;text-align:center;font-weight:700;max-width:240px}.map-nodes{display:flex;flex-wrap:wrap;justify-content:center;gap:7px}.map-nodes span{background:white;border:1px solid #d6e2fa;border-radius:9px;padding:7px 10px}.notes-v4{background:#fff8df;border-left:4px solid #dba42c;padding:12px;border-radius:10px;margin-top:12px;line-height:1.7}.notes-v4 h4{margin:0 0 9px}.note-v4{background:#fff;border:1px solid #eee2bd;padding:9px;border-radius:9px;margin:8px 0}.note-v4 p{margin:4px 0}.actions-v4{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin-top:12px}.actions-v4 label{display:flex;gap:6px;align-items:center;margin:0}.actions-v4 input{width:auto}.saved-v4-link{margin:5px}";document.head.append(style);
 document.addEventListener("change",e=>{if(e.target?.id==="roadmapSubject")draw();});
 const oldGo=window.go;if(typeof oldGo==="function"&&!oldGo.__v4){const f=function(id){oldGo(id);if(id==="roadmap")draw();if(id==="progress")progress();};f.__v4=true;window.go=f;}
 const oldFinish=window.finish;if(typeof oldFinish==="function"&&!oldFinish.__v4){const f=function(area){let a=get("upWrongQuestions",[]);(window.current||[]).forEach((q,i)=>{if(window.answers?.[i]!==q[2]&&!a.some(x=>x.q?.[0]===q[0]))a.push({q,at:new Date().toISOString()});});put("upWrongQuestions",a);oldFinish(area);progress();};f.__v4=true;window.finish=f;}
 setTimeout(()=>{draw();progress();},120);
 window.drawCleanRoadmapV4=draw;
})();