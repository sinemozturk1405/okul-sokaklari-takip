const stages = [
  "Saha ölçümü",
  "Model çekimi",
  "Tasarım",
  "Yol düzenlemesi",
  "Bordür / çevre düzenlemesi",
  "Boyama"
];

const stageOwners = {
  "Saha ölçümü": "Harita Şube Müdürlüğü",
  "Model çekimi": "CBS Müdürlüğü",
  "Tasarım": "Etüt Proje · Kentsel Tasarım · Park ve Bahçeler",
  "Yol düzenlemesi": "Yol İşleri Şube Müdürlüğü",
  "Bordür / çevre düzenlemesi": "Kent Estetiği",
  "Boyama": "Park ve Bahçeler"
};

const schools = [
  {district:"OSMANGAZİ",name:"Güner Rubacı İlkokulu",neighborhood:"Yenibağlar Mahallesi"},
  {district:"YILDIRIM",name:"Gülhanım Karasu İlkokulu ve Mahmud Celaleddin Ökten Ortaokulu",neighborhood:"Çınarönü Mahallesi"},
  {district:"NİLÜFER",name:"Şehit Faik Gökçen İlkokulu",neighborhood:"Üçevler Mahallesi"},
  {district:"GEMLİK",name:"Atatürk İlkokulu",neighborhood:"Balıkpazarı Mahallesi"},
  {district:"KESTEL",name:"Atatürk İlkokulu",neighborhood:"Vanimehmet Mahallesi"},
  {district:"İNEGÖL",name:"Ertuğrulgazi İlkokul / Ortaokul ve Ertuğrul İmam Hatip Ortaokulu",neighborhood:"Yeni Mahalle"},
  {district:"GÜRSU",name:"Yüksel Bodur İlkokulu",neighborhood:"Yenidoğan Mahallesi"},
  {district:"MUDANYA",name:"12 Eylül İlkokulu",neighborhood:"Hasanbey Mahallesi"}
].map((school,index)=>({...school,id:index+1,updates:{}}));

const list = document.getElementById("schoolList");
const search = document.getElementById("searchInput");
const districtFilter = document.getElementById("districtFilter");

[...new Set(schools.map(s=>s.district))].sort((a,b)=>a.localeCompare(b,"tr")).forEach(district=>{
  const option=document.createElement("option");
  option.value=district;
  option.textContent=district;
  districtFilter.append(option);
});

function render(){
  const query=search.value.trim().toLocaleLowerCase("tr");
  const district=districtFilter.value;
  const filtered=schools.filter(s=>
    (!district||s.district===district) &&
    (s.name+" "+s.district+" "+s.neighborhood).toLocaleLowerCase("tr").includes(query)
  );
  list.innerHTML="";
  filtered.forEach(school=>{
    const values=stages.map(stage=>school.updates[stage]||"Bilgi bekleniyor");
    const completed=values.filter(v=>v==="Tamamlandı").length;
    const active=values.filter(v=>v==="Devam ediyor").length;
    const pct=Math.round(completed/stages.length*100);
    const overall=completed===stages.length?"Tamamlandı":(completed+active>0?"Çalışma başladı":"Bilgi bekleniyor");
    const card=document.createElement("article");
    card.className="school-card";
    const stageMarkup=stages.map((stage,i)=>{
      const value=values[i];
      const cls=value==="Tamamlandı"?"complete":value==="Devam ediyor"?"active":"";
      return '<div class="stage"><div class="stage-label">'+stage+'</div><div class="stage-owner">'+stageOwners[stage]+'</div><div class="stage-value '+cls+'">'+value+'</div></div>';
    }).join("");
    card.innerHTML='<div class="school-head"><div><div class="district">'+school.district+'</div><h3 class="school-name">'+school.name+'</h3><div class="neighborhood">'+school.neighborhood+'</div></div><span class="status '+(overall==="Tamamlandı"?"done":active||completed?"active":"")+'">'+overall+'</span></div><div class="progress-row"><span>İş aşamalarında ilerleme</span><strong>'+pct+'%</strong></div><div class="progress-track"><div class="progress-fill" style="width:'+pct+'%"></div></div><div class="stages">'+stageMarkup+'</div>';
    list.append(card);
  });
  document.getElementById("emptyState").hidden=filtered.length!==0;
  document.getElementById("totalSchools").textContent=schools.length;
  document.getElementById("completedCount").textContent=schools.filter(s=>stages.every(stage=>s.updates[stage]==="Tamamlandı")).length;
  document.getElementById("activeCount").textContent=schools.filter(s=>stages.some(stage=>["Tamamlandı","Devam ediyor"].includes(s.updates[stage]))&&!stages.every(stage=>s.updates[stage]==="Tamamlandı")).length;
  document.getElementById("pendingCount").textContent=schools.filter(s=>stages.every(stage=>!s.updates[stage])).length;
}
search.addEventListener("input",render);
districtFilter.addEventListener("change",render);
render();
