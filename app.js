const STORAGE_KEY="sokaklar-okul-takip-v1";

const defaultStages=[
  {id:"saha-olcumu",name:"Harita Ölçümü",unit:"Harita Şube Müdürlüğü"},
  {id:"model-cekim",name:"CBS Modelleme / Fotoğraflama",unit:"CBS Şube Müdürlüğü"},
  {id:"tasarim",name:"Ulaşım Planı",unit:"Ulaşım Planlama Müdürlüğü"},
  {id:"saha-duzenlemesi",name:"Tasarımın Sahaya Adaptasyonu",unit:"Etüt Proje / Kentsel Tasarım / Park ve Bahçeler"},
  {id:"bordur-cevre",name:"Yol ve Bordür Eksikleri",unit:"Yol Bakım ve Onarım / Yol Yapım"},
  {id:"boyama-uygulama",name:"Boyama / Saha Uygulaması",unit:"Kent Estetiği Şube Müdürlüğü"},
  {id:"trafik-levhalari",name:"Trafik Levhaları",unit:"Trafik Şube Müdürlüğü"},
  {id:"trafik-duzenlemesi",name:"Trafik Düzenlemesi",unit:"UKOME / Trafik Zabıta"},
  {id:"qr-animasyon",name:"QR Kod / Animasyon Videosu",unit:"Akıllı Şehircilik Şube Müdürlüğü"}
];

const defaultSchools=[
  {id:"school-1",district:"OSMANGAZİ",name:"Güner Rubacı İlkokulu",neighborhood:"Yenibağlar Mahallesi"},
  {id:"school-2",district:"YILDIRIM",name:"Gülhanım Karasu İlkokulu ve Mahmud Celaleddin Ökten Ortaokulu",neighborhood:"Çınarönü Mahallesi"},
  {id:"school-3",district:"NİLÜFER",name:"Şehit Faik Gökçen İlkokulu",neighborhood:"Üçevler Mahallesi"},
  {id:"school-4",district:"GEMLİK",name:"Atatürk İlkokulu",neighborhood:"Balıkpazarı Mahallesi"},
  {id:"school-5",district:"KESTEL",name:"Atatürk İlkokulu",neighborhood:"Vanimehmet Mahallesi"},
  {id:"school-6",district:"İNEGÖL",name:"Ertuğrulgazi İlkokul / Ortaokul ve Ertuğrul İmam Hatip Ortaokulu",neighborhood:"Yeni Mahalle"},
  {id:"school-7",district:"GÜRSU",name:"İsabey Yüksel Bodur İlkokulu",neighborhood:"Yenidoğan Mahallesi"},
  {id:"school-8",district:"MUDANYA",name:"12 Eylül İlkokulu",neighborhood:"Hasanbey Mahallesi"}
];

function clone(value){return JSON.parse(JSON.stringify(value))}
function loadState(){
  const initialStatuses={
    "school-1":{"saha-olcumu":true,"model-cekim":true,"tasarim":true,"saha-duzenlemesi":false,"bordur-cevre":false,"boyama-uygulama":false,"trafik-levhalari":true,"trafik-duzenlemesi":false,"qr-animasyon":false},
    "school-5":{"saha-olcumu":true,"model-cekim":true,"tasarim":true,"saha-duzenlemesi":true,"bordur-cevre":true,"boyama-uygulama":true,"trafik-levhalari":true,"trafik-duzenlemesi":false,"qr-animasyon":false},
    "school-7":{"saha-olcumu":true,"model-cekim":false,"tasarim":false,"saha-duzenlemesi":false,"bordur-cevre":false,"boyama-uygulama":false,"trafik-levhalari":true,"trafik-duzenlemesi":true,"qr-animasyon":false}
  };
  try{
    const saved=localStorage.getItem(STORAGE_KEY);
    if(!saved){
      const schools=clone(defaultSchools).map(s=>({...s,statuses:{...(initialStatuses[s.id]||{}),...(s.id==="school-1"?{}:{}),...(s.id==="school-5"?{}:{}),...(s.id==="school-7"?{}:{}),"trafik-levhalari":true,"qr-animasyon":false}}));
      return {schools,stages:clone(defaultStages)};
    }
    const parsed=JSON.parse(saved);
    if(!Array.isArray(parsed.schools)||!Array.isArray(parsed.stages))throw new Error("Kayıt biçimi geçersiz");
    const stages=clone(defaultStages).map(base=>{
      const savedStage=parsed.stages.find(s=>s.id===base.id);
      return savedStage?{...base,...savedStage}:base;
    });
    parsed.stages.forEach(stage=>{if(!stages.some(s=>s.id===stage.id))stages.push(stage);});
    const schools=clone(defaultSchools).map(base=>{
      const savedSchool=parsed.schools.find(s=>s.id===base.id);
      return savedSchool
        ? {...base,...savedSchool,statuses:{...(savedSchool.statuses&&typeof savedSchool.statuses==="object"?savedSchool.statuses:{}),...(initialStatuses[base.id]||{}),"trafik-levhalari":true,"qr-animasyon":false}}
        : {...base,statuses:{...(initialStatuses[base.id]||{}),"trafik-levhalari":true,"qr-animasyon":false}};
    });
    parsed.schools.filter(s=>!defaultSchools.some(base=>base.id===s.id)).forEach(s=>schools.push({...s,statuses:{...(s.statuses||{}),"trafik-levhalari":true,"qr-animasyon":false}}));
    return {schools,stages};
  }catch(error){
    console.warn("Kayıtlar okunamadı; başlangıç listesi yüklendi.",error);
    return {schools:clone(defaultSchools).map(s=>({...s,statuses:{...(initialStatuses[s.id]||{}),"trafik-levhalari":true,"qr-animasyon":false}})),stages:clone(defaultStages)};
  }
}
const state=loadState();

function makeId(prefix){
  return prefix+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7);
}
function safe(value){
  return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function persist(){
  const note=document.getElementById("saveNote");
  try{
    localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
    note.textContent="✓ Değişiklikler bu tarayıcıya kaydedildi.";
    note.classList.remove("save-error");
  }catch(error){
    note.textContent="Bu tarayıcı kaydı desteklemiyor. Değişiklikler sayfa açıkken geçici kalabilir.";
    note.classList.add("save-error");
  }
}
function completedCount(school){
  return state.stages.filter(stage=>school.statuses?.[stage.id]===true).length;
}
function makeToggle(school,stage,compact=false){
  const done=school.statuses?.[stage.id]===true;
  return '<button type="button" class="stage-toggle '+(done?"is-done":"")+'" data-toggle-school="'+safe(school.id)+'" data-toggle-stage="'+safe(stage.id)+'" aria-pressed="'+done+'" aria-label="'+safe(school.name)+" – "+safe(stage.name)+(done?" tamamlandı, geri al":" tamamlandı olarak işaretle")+'">'+(done?"✓":"—")+'</button>';
}
function renderHeader(){
  const head=document.getElementById("tableHead");
  const stageHeaders=state.stages.map(stage=>
    '<th><span>'+safe(stage.name)+'</span><small>('+safe(stage.unit)+')</small><div class="remove-stage"><button type="button" class="remove-button" data-remove-stage="'+safe(stage.id)+'" aria-label="'+safe(stage.name)+' sürecini sil" title="Süreci sil">−</button></div></th>'
  ).join("");
  head.innerHTML=
    '<tr class="group-row"><th rowspan="2" class="school-table-no">S.No</th><th rowspan="2" class="school-table-name">Okul Adı</th><th rowspan="2" class="school-table-neighborhood">Mahalle</th><th colspan="'+Math.max(state.stages.length,1)+'" class="process-group">Süreç / Sorumlu Birimler</th><th rowspan="2" class="school-table-general">Genel Durum</th><th rowspan="2" class="school-table-actions">Sil</th></tr>'+
    '<tr class="stage-head-row">'+(stageHeaders||'<th>Henüz süreç eklenmedi</th>')+'</tr>';
}
function renderDesktop(){
  const tbody=document.getElementById("tableBody");
  tbody.innerHTML=state.schools.map((school,index)=>{
    const cells=state.stages.map(stage=>
      '<td>'+makeToggle(school,stage)+'</td>'
    ).join("");
    const count=completedCount(school);
    const total=state.stages.length;
    return '<tr class="school-row"><td>'+(index+1)+'</td><td class="school-name-cell">'+safe(school.district)+' – '+safe(school.name)+'</td><td>'+safe(school.neighborhood)+'</td>'+cells+'<td><span class="general-progress">'+count+' / '+total+' tamamlandı</span></td><td><button type="button" class="remove-button" data-remove-school="'+safe(school.id)+'" aria-label="'+safe(school.name)+' okulunu sil" title="Okulu sil">−</button></td></tr>';
  }).join("");
  if(state.schools.length===0){
    tbody.innerHTML='<tr><td colspan="'+(5+state.stages.length)+'" class="empty-cell">Henüz okul eklenmedi. “＋ Okul Ekle” alanını kullanabilirsin.</td></tr>';
  }
}
function renderMobile(){
  const mobile=document.getElementById("mobileList");
  mobile.innerHTML=state.schools.map((school,index)=>{
    const stages=state.stages.map(stage=>
      '<div class="mobile-stage">'+makeToggle(school,stage,true)+'<div class="mobile-stage-name">'+safe(stage.name)+'<span class="mobile-stage-unit">'+safe(stage.unit)+'</span></div></div>'
    ).join("");
    const count=completedCount(school);
    return '<article class="mobile-school-card"><header class="mobile-school-head"><span class="mobile-no">'+(index+1)+'</span><div><div class="mobile-school-name">'+safe(school.district)+' – '+safe(school.name)+'</div><div class="mobile-neighborhood">'+safe(school.neighborhood)+'</div></div><button type="button" class="remove-button" data-remove-school="'+safe(school.id)+'" aria-label="Okulu sil" title="Okulu sil">−</button></header><div class="mobile-progress">'+count+' / '+state.stages.length+' süreç tamamlandı</div><div class="mobile-stage-list">'+(stages||'<p>Henüz süreç eklenmedi.</p>')+'</div></article>';
  }).join("");
  if(state.schools.length===0)mobile.innerHTML='<p class="empty-cell">Henüz okul eklenmedi. Yukarıdaki formdan okul ekleyebilirsin.</p>';
}
function render(){
  renderHeader();
  renderDesktop();
  renderMobile();
}
document.getElementById("schoolForm").addEventListener("submit",event=>{
  event.preventDefault();
  const district=document.getElementById("districtInput").value.trim();
  const name=document.getElementById("schoolNameInput").value.trim();
  const neighborhood=document.getElementById("neighborhoodInput").value.trim();
  if(!district||!name||!neighborhood)return;
  state.schools.push({id:makeId("school"),district,name,neighborhood,statuses:{"trafik-levhalari":true,"qr-animasyon":false}});
  event.target.reset();
  persist();
  render();
});
document.getElementById("stageForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=document.getElementById("stageNameInput").value.trim();
  const unit=document.getElementById("stageUnitInput").value.trim();
  if(!name||!unit)return;
  const id=makeId("stage");
  state.stages.push({id,name,unit});
  event.target.reset();
  persist();
  render();
});
document.addEventListener("click",event=>{
  const toggle=event.target.closest("[data-toggle-school]");
  if(toggle){
    const school=state.schools.find(item=>item.id===toggle.dataset.toggleSchool);
    if(!school)return;
    if(!school.statuses)school.statuses={};
    const stageId=toggle.dataset.toggleStage;
    school.statuses[stageId]=school.statuses[stageId]!==true;
    persist();
    render();
    return;
  }
  const removeSchool=event.target.closest("[data-remove-school]");
  if(removeSchool){
    const school=state.schools.find(item=>item.id===removeSchool.dataset.removeSchool);
    if(!school)return;
    if(!window.confirm('"'+school.name+'" okulunu listeden kaldırmak istiyor musun?'))return;
    state.schools=state.schools.filter(item=>item.id!==school.id);
    persist();
    render();
    return;
  }
  const removeStage=event.target.closest("[data-remove-stage]");
  if(removeStage){
    const stage=state.stages.find(item=>item.id===removeStage.dataset.removeStage);
    if(!stage)return;
    if(!window.confirm('"'+stage.name+'" sürecini ve bu sütundaki işaretleri silmek istiyor musun?'))return;
    state.stages=state.stages.filter(item=>item.id!==stage.id);
    state.schools.forEach(school=>{if(school.statuses)delete school.statuses[stage.id];});
    persist();
    render();
  }
});
render();