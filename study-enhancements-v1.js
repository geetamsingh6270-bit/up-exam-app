// Six study upgrades for UP Exam app
(function(){
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d));}catch(e){return d;}};
 const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 function enhanceRoadmap(){
  const box=document.getElementById("roadmapContent"),sel=document.getElementById("roadmapSubject");
  if(!box||!sel||!window.UP_STUDY_ROADMAP)return;
  const subject=sel.value,topics=UP_STUDY_ROADMAP[subject].topics,done=read("upRoadmapDone",{}),saved=read("upSavedTopics",[]);
  box.querySelectorAll(".answer").forEach((card,i)=>{
   const t=topics[i];if(!t||card.dataset.enhanced)return;card.dataset.enhanced="1";
   const key=subject+"|"+t[0],quiz=window.UP_TOPIC_QUIZZES&&UP_TOPIC_QUIZZES[key];
   const map=document.createElement("div");map.innerHTML='<b>🗺️ माइंड मैप</b><div style="display:flex;flex-wrap:wrap;gap:6px;margin:7px 0 12px">'+t[1].split(/[;,।]/).map(x=>x.trim()).filter(Boolean).map(x=>'<span style="background:#eaf0ff;color:#2147a5;border-radius:18px;padding:5px 9px;font-size:13px">'+esc(x)+'</span>').join("")+'</div>';
   const title=card.querySelector("b");if(title)title.after(map);
   const note=card.querySelector("div[style*='background:#fff8df']");
   if(note&&!note.dataset.expanded){note.dataset.expanded="1";note.insertAdjacentHTML("beforeend",'<hr style="border:0;border-top:1px solid #eadcae"><b>📚 रिवीजन के 5 चरण</b><ol style="padding-left:20px;margin:6px 0"><li>मुख्य परिभाषा/नियम अपनी भाषा में बोलें।</li><li>महत्वपूर्ण तिथि, अनुच्छेद, सूत्र या संस्था दोहराएँ।</li><li>एक उदाहरण स्वयं हल करें।</li><li>मिलते-जुलते तथ्यों का अंतर लिखें।</li><li>बिना देखे 60 सेकंड में टॉपिक समझाएँ।</li></ol><b>⚠️ परीक्षा जाँच</b><p>विकल्पों में मिलते-जुलते तथ्य, अपवाद और प्रश्न में दी गई इकाई/समय को ध्यान से जाँचें।</p>');}
   const actions=document.createElement("div");actions.className="row";actions.style.marginTop="10px";
   const check=document.createElement("label");check.style.cssText="display:flex;gap:7px;align-items:center;margin:0";check.innerHTML='<input type="checkbox" style="width:auto"> टॉपिक पूरा';
   check.querySelector("input").checked=!!done[key];check.querySelector("input").onchange=e=>{const d=read("upRoadmapDone",{});d[key]=e.target.checked;write("upRoadmapDone",d);refreshProgress();};
   const save=document.createElement("button");save.className="secondary";save.textContent=saved.includes(key)?"★ सेव है":"☆ नोट सेव करें";save.onclick=()=>{let a=read("upSavedTopics",[]);a=a.includes(key)?a.filter(x=>x!==key):a.concat(key);write("upSavedTopics",a);save.textContent=a.includes(key)?"★ सेव है":"☆ नोट सेव करें";refreshProgress();};
   const test=document.createElement("button");test.textContent=quiz?quiz.length+" MCQ टेस्ट":"टॉपिक टेस्ट तैयार हो रहा है";test.disabled=!quiz;test.onclick=()=>{current=quiz;mode="practice";begin("roadmapQuizArea");document.getElementById("roadmapQuizArea").scrollIntoView({behavior:"smooth"});};
   actions.append(check,save,test);card.append(actions);
  });
 }
 function refreshProgress(){
  const p=document.getElementById("progress");if(!p)return;
  let box=document.getElementById("smartProgress");if(!box){box=document.createElement("div");box.id="smartProgress";box.className="card";p.append(box);}
  const done=Object.values(read("upRoadmapDone",{})).filter(Boolean).length,saved=read("upSavedTopics",[]).length,wrong=read("upWrongQuestions",[]).length,book=read("upBookmarkedQuestions",[]).length;
  box.innerHTML='<h3>📊 स्मार्ट तैयारी रिपोर्ट</h3><div class="grid">'+[['टॉपिक पूरे',done],['सेव नोट्स',saved],['सेव प्रश्न',book],['गलत प्रश्न रिवीजन',wrong]].map(x=>'<div class="stat"><b>'+x[1]+'</b><span>'+x[0]+'</span></div>').join("")+'</div><div class="row" style="margin-top:10px"><button class="secondary" id="reviewWrongBtn">गलत प्रश्न दोहराएँ</button><button class="secondary" id="reviewSavedBtn">सेव नोट्स देखें</button></div>';
  box.querySelector("#reviewWrongBtn").onclick=()=>{const a=read("upWrongQuestions",[]);if(!a.length){alert("अभी गलत प्रश्न सेव नहीं हैं।");return;}current=a.map(x=>x.q);mode="practice";begin("roadmapQuizArea");go("roadmap");document.getElementById("roadmapQuizArea").scrollIntoView({behavior:"smooth"});};
  box.querySelector("#reviewSavedBtn").onclick=()=>{const a=read("upSavedTopics",[]);alert(a.length?"सेव नोट्स:\n"+a.join("\n"):"अभी कोई नोट सेव नहीं है।");};
 }
 const oldRender=window.render;
 if(typeof oldRender==="function")window.render=function(area){oldRender(area);const q=current[idx];if(!q)return;const el=document.getElementById(area);if(!el)return;const saved=read("upBookmarkedQuestions",[]),b=document.createElement("button");b.className="secondary";b.style.margin="8px 0";b.textContent=saved.includes(q[0])?"★ प्रश्न सेव है":"☆ प्रश्न सेव करें";b.onclick=()=>{let a=read("upBookmarkedQuestions",[]);a=a.includes(q[0])?a.filter(x=>x!==q[0]):a.concat(q[0]);write("upBookmarkedQuestions",a);b.textContent=a.includes(q[0])?"★ प्रश्न सेव है":"☆ प्रश्न सेव करें";refreshProgress();};el.insertBefore(b,el.children[1]||null);};
 const oldFinish=window.finish;
 if(typeof oldFinish==="function")window.finish=function(area){const bad=read("upWrongQuestions",[]);current.forEach((q,i)=>{if(answers[i]!==q[2]&&!bad.some(x=>x.q[0]===q[0]))bad.push({q:q,at:new Date().toISOString()});});write("upWrongQuestions",bad);oldFinish(area);refreshProgress();};
 const oldGo=window.go;
 if(typeof oldGo==="function")window.go=function(id){oldGo(id);if(id==="progress")refreshProgress();if(id==="roadmap")setTimeout(enhanceRoadmap,0);};
 document.addEventListener("change",e=>{if(e.target&&e.target.id==="roadmapSubject")setTimeout(enhanceRoadmap,0);});
 document.addEventListener("DOMContentLoaded",()=>{enhanceRoadmap();refreshProgress();});
 setTimeout(()=>{enhanceRoadmap();refreshProgress();},0);
 window.enhanceRoadmap=enhanceRoadmap;
})();