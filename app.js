const SUPABASE_URL="https://vqjlqzlkhinmkeustyxm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_3by-IXZxADpaAYlUBfcTdw_6cFa_Z1I";
const TABLE_NAME="school_tracker_state";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);

const defaultStages=[
  {id:"saha-olcumu",name:"Saha Ölçümü",unit:"Harita Şb."},
  {id:"model-cekim",name:"Model Çekimi",unit:"CBS Md."},
  {id:"tasarim",name:"Tasarım",unit:"Etüt Proje / Kentsel Tasarım"},
  {id:"saha-duzenlemesi",name:"Saha Düzenlemesi",unit:"Yol İşleri"},
  {id:"bordur-cevre",name:"Bordür / Çevre Düzen.",unit:"Kent Estetiği"},
  {id:"boyama-uygulama",name:"Boyama / Uygulama",unit:"Park Bahçeler"}
];
const defaultSchools=[
  {id:"school-1",district:"OSMANGAZİ",name:"Güner Rubacı İlkokulu",neighborhood:"Yenibağlar Mahallesi",statuses:{}},
  {id:"school-2",district:"YILDIRIM",name:"Gülhanım Karasu İlkokulu ve Mahmud Celaleddin Ökten Ortaokulu",neighborhood:"Çınarönü Mahallesi",statuses:{}},
  {id:"school-3",district:"NİLÜFER",name:"Şehit Faik Gökçen İlkokulu",neighborhood:"Üçevler Mahallesi",statuses:{}},
  {id:"school-4",district:"GEMLİK",name:"Atatürk İlkokulu",neighborhood:"Balıkpazarı Mahallesi",statuses:{}},
  {id:"school-5",district:"KESTEL",name:"Atatürk İlkokulu",neighborhood:"Vanimehmet Mahallesi",statuses:{}},
  {id:"school-6",district:"İNEGÖL",name:"Ertuğrulgazi İlkokul / Ortaokul ve Ertuğrul İmam Hatip Ortaokulu",neighborhood:"Yeni Mahalle",statuses:{}},
  {id:"school-7",district:"GÜRSU",name:"Yüksel Bodur İlkokulu",neighborhood:"Yenidoğan Mahallesi",statuses:{}},
  {id:"school-8",district:"MUDANYA",name:"12 Eylül İlkokulu",neighborhood:"Hasanbey Mahallesi",statuses:{}}
];
let state={schools:clone(defaultSchools),stages:clone(defaultStages)};
let currentSession=null;
let dbReady=false;
let saving=false;
let channel=null;

function clone(value){return JSON.parse(JSON.stringify(value))}
function makeId(prefix){return prefix+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7)}
function safe(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function note(message,isError=false){
  const el=document.getElementById("saveNote");
  el.textContent=message;
  el.classList.toggle("save-error",isError);
}
function authMessage(message,isError=false){
  const el=document.getElementById("authStatus");
  el.textContent=message;
  el.classList.toggle("auth-error",isError);
}
function canEdit(){return Boolean(currentSession&&dbReady)}
function normalized(data){
  if(!data||!Array.isArray(data.schools)||!Array.isArray(data.stages))throw new Error("Veri biçimi geçersiz.");
  return {
    schools:data.schools.map(s=>({...s,statuses:s.statuses&&typeof s.statuses==="object"?s.statuses:{}})),
    stages:data.stages.map(s=>({...s}))
  };
}
function clearPrivateView(){
  state={schools:[],stages:[]};
  document.getElementById("tableHead").innerHTML="";
  document.getElementById("tableBody").innerHTML="";
  document.getElementById("mobileList").innerHTML="";
}
function updateAuthUI(){
  const loggedIn=Boolean(currentSession);
  document.getElementById("authForm").hidden=loggedIn;
  document.getElementById("logoutButton").hidden=!loggedIn;
  document.getElementById("authTitle").textContent=loggedIn?"Oturum Açık":"Yetkili Girişi";
  document.getElementById("authMessage").textContent=loggedIn
    ?"Giriş başarılı. Okul takip sistemin açılıyor."
    :"Okul takip sistemini açmak için e-posta adresin ve şifrenle giriş yap.";
  document.getElementById("protectedArea").hidden=!(loggedIn&&dbReady);
  document.getElementById("editorPanel").hidden=!canEdit();
}
function completedCount(school){
  return state.stages.filter(stage=>school.statuses?.[stage.id]===true).length;
}
function makeToggle(school,stage){
  const done=school.statuses?.[stage.id]===true;
  return '<button type="button" class="stage-toggle '+(done?"is-done":"")+'" data-toggle-school="'+safe(school.id)+'" data-toggle-stage="'+safe(stage.id)+'" aria-pressed="'+done+'" '+(!canEdit()||saving?"disabled":"")+' aria-label="'+safe(school.name)+" – "+safe(stage.name)+(done?" tamamlandı, geri al":" tamamlandı olarak işaretle")+'">'+(done?"✓":"—")+'</button>';
}
function removeButton(attr,id,label){
  return '<button type="button" class="remove-button" '+attr+'="'+safe(id)+'" '+(!canEdit()||saving?"disabled":"")+' aria-label="'+safe(label)+'" title="Sil">−</button>';
}
function renderHeader(){
  const stageHeaders=state.stages.map(stage=>
    '<th><span>'+safe(stage.name)+'</span><small>('+safe(stage.unit)+')</small><div class="remove-stage">'+removeButton("data-remove-stage",stage.id,stage.name+" sürecini sil")+'</div></th>'
  ).join("");
  document.getElementById("tableHead").innerHTML=
    '<tr class="group-row"><th rowspan="2" class="school-table-no">S.No</th><th rowspan="2" class="school-table-name">Okul Adı</th><th rowspan="2" class="school-table-neighborhood">Mahalle</th><th colspan="'+Math.max(state.stages.length,1)+'" class="process-group">Süreç / Sorumlu Birimler</th><th rowspan="2" class="school-table-general">Genel Durum</th><th rowspan="2" class="school-table-actions">Sil</th></tr>'+
    '<tr class="stage-head-row">'+(stageHeaders||"<th>Henüz süreç eklenmedi</th>")+"</tr>";
}
function renderDesktop(){
  const tbody=document.getElementById("tableBody");
  tbody.innerHTML=state.schools.map((school,index)=>{
    const cells=state.stages.map(stage=>"<td>"+makeToggle(school,stage)+"</td>").join("");
    return '<tr class="school-row"><td>'+(index+1)+'</td><td class="school-name-cell">'+safe(school.district)+" – "+safe(school.name)+'</td><td>'+safe(school.neighborhood)+'</td>'+cells+'<td><span class="general-progress">'+completedCount(school)+" / "+state.stages.length+' tamamlandı</span></td><td>'+removeButton("data-remove-school",school.id,school.name+" okulunu sil")+"</td></tr>";
  }).join("");
  if(!state.schools.length)tbody.innerHTML='<tr><td colspan="'+(5+state.stages.length)+'" class="empty-cell">Henüz okul eklenmedi.</td></tr>';
}
function renderMobile(){
  document.getElementById("mobileList").innerHTML=state.schools.map((school,index)=>{
    const stages=state.stages.map(stage=>
      '<div class="mobile-stage">'+makeToggle(school,stage)+'<div class="mobile-stage-name">'+safe(stage.name)+'<span class="mobile-stage-unit">'+safe(stage.unit)+"</span></div></div>"
    ).join("");
    return '<article class="mobile-school-card"><header class="mobile-school-head"><span class="mobile-no">'+(index+1)+'</span><div><div class="mobile-school-name">'+safe(school.district)+" – "+safe(school.name)+'</div><div class="mobile-neighborhood">'+safe(school.neighborhood)+'</div></div>'+removeButton("data-remove-school",school.id,school.name+" okulunu sil")+'</header><div class="mobile-progress">'+completedCount(school)+" / "+state.stages.length+' süreç tamamlandı</div><div class="mobile-stage-list">'+(stages||"<p>Henüz süreç eklenmedi.</p>")+"</div></article>";
  }).join("");
  if(!state.schools.length)document.getElementById("mobileList").innerHTML='<p class="empty-cell">Henüz okul eklenmedi.</p>';
}
function render(){renderHeader();renderDesktop();renderMobile()}

async function attachRealtime(){
  if(channel){await db.removeChannel(channel);channel=null}
  if(!currentSession||!dbReady)return;
  channel=db.channel("school-tracker-live")
    .on("postgres_changes",{event:"*",schema:"public",table:TABLE_NAME},payload=>{
      if(!currentSession||!payload.new?.data)return;
      try{
        state=normalized(payload.new.data);
        note("✓ Başka bir cihazdan gelen güncelleme alındı.");
        render();
      }catch(error){console.error("Canlı veri okunamadı",error)}
    }).subscribe();
}
async function loadSharedState(){
  dbReady=false;
  updateAuthUI();
  authMessage("Giriş başarılı. Ortak kayıtlar yükleniyor…");
  const {data,error}=await db.from(TABLE_NAME).select("data").eq("id",1).maybeSingle();
  if(error){
    clearPrivateView();
    authMessage("Veritabanına erişilemedi: "+error.message,true);
    dbReady=false;updateAuthUI();return;
  }
  try{
    if(data?.data)state=normalized(data.data);
    else state={schools:clone(defaultSchools),stages:clone(defaultStages)};
    dbReady=true;
    updateAuthUI();
    render();
    note("✓ Ortak veritabanına bağlandı. Değişiklikler çevrim içi eşitlenir.");
    authMessage("Giriş başarılı. Tüm okul takip alanları açıldı.");
    await attachRealtime();
  }catch(error){
    clearPrivateView();
    authMessage("Veriler okunamadı: "+error.message,true);
    dbReady=false;updateAuthUI();
  }
}
async function saveSharedState(){
  if(!currentSession){authMessage("Düzenlemek için giriş yapmalısın.",true);return false}
  if(!dbReady){note("Veritabanı hazır değil.",true);return false}
  saving=true;render();note("Değişiklikler ortak veritabanına kaydediliyor…");
  const {error}=await db.from(TABLE_NAME).upsert({
    id:1,data:state,updated_at:new Date().toISOString()
  },{onConflict:"id"});
  saving=false;
  if(error){
    note("Kayıt yapılamadı: "+error.message,true);
    render();return false;
  }
  note("✓ Kaydedildi. Diğer cihazlarda da güncellenecek.");
  render();return true;
}
async function initAuthAndData(){
  const {data,error}=await db.auth.getSession();
  if(error)authMessage("Oturum kontrol edilemedi: "+error.message,true);
  currentSession=data?.session||null;
  if(!currentSession){
    dbReady=false;
    clearPrivateView();
    updateAuthUI();
    authMessage("Giriş bilgilerini girerek devam et.");
    return;
  }
  updateAuthUI();
  await loadSharedState();
}

document.getElementById("authForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const email=document.getElementById("emailInput").value.trim();
  const password=document.getElementById("passwordInput").value;
  const button=document.getElementById("loginButton");
  button.disabled=true;button.textContent="Giriş yapılıyor…";
  authMessage("Kimlik bilgileri doğrulanıyor…");
  const {data,error}=await db.auth.signInWithPassword({email,password});
  button.disabled=false;button.textContent="Giriş Yap";
  if(error){authMessage("Giriş yapılamadı. E-posta veya şifreni kontrol et.",true);return}
  currentSession=data.session;
  document.getElementById("passwordInput").value="";
  updateAuthUI();
  await loadSharedState();
});
document.getElementById("logoutButton").addEventListener("click",async()=>{
  const {error}=await db.auth.signOut();
  if(error){authMessage("Çıkış yapılamadı: "+error.message,true);return}
  if(channel){await db.removeChannel(channel);channel=null}
  currentSession=null;dbReady=false;clearPrivateView();updateAuthUI();
  authMessage("Oturum kapatıldı. Sisteme erişmek için yeniden giriş yap.");
});
document.getElementById("schoolForm").addEventListener("submit",async event=>{
  event.preventDefault();
  if(!canEdit()||saving)return;
  const district=document.getElementById("districtInput").value.trim();
  const name=document.getElementById("schoolNameInput").value.trim();
  const neighborhood=document.getElementById("neighborhoodInput").value.trim();
  if(!district||!name||!neighborhood)return;
  state.schools.push({id:makeId("school"),district,name,neighborhood,statuses:{}});
  event.target.reset();render();await saveSharedState();
});
document.getElementById("stageForm").addEventListener("submit",async event=>{
  event.preventDefault();
  if(!canEdit()||saving)return;
  const name=document.getElementById("stageNameInput").value.trim();
  const unit=document.getElementById("stageUnitInput").value.trim();
  if(!name||!unit)return;
  state.stages.push({id:makeId("stage"),name,unit});
  event.target.reset();render();await saveSharedState();
});
document.addEventListener("click",async event=>{
  const toggle=event.target.closest("[data-toggle-school]");
  if(toggle){
    if(!canEdit()||saving)return;
    const school=state.schools.find(item=>item.id===toggle.dataset.toggleSchool);
    if(!school)return;
    if(!school.statuses)school.statuses={};
    const stageId=toggle.dataset.toggleStage;
    school.statuses[stageId]=school.statuses[stageId]!==true;
    render();await saveSharedState();return;
  }
  const removeSchool=event.target.closest("[data-remove-school]");
  if(removeSchool){
    if(!canEdit()||saving)return;
    const school=state.schools.find(item=>item.id===removeSchool.dataset.removeSchool);
    if(!school||!window.confirm('"'+school.name+'" okulunu listeden kaldırmak istiyor musun?'))return;
    state.schools=state.schools.filter(item=>item.id!==school.id);
    render();await saveSharedState();return;
  }
  const removeStage=event.target.closest("[data-remove-stage]");
  if(removeStage){
    if(!canEdit()||saving)return;
    const stage=state.stages.find(item=>item.id===removeStage.dataset.removeStage);
    if(!stage||!window.confirm('"'+stage.name+'" sürecini ve bu sütundaki işaretleri silmek istiyor musun?'))return;
    state.stages=state.stages.filter(item=>item.id!==stage.id);
    state.schools.forEach(school=>{if(school.statuses)delete school.statuses[stage.id]});
    render();await saveSharedState();
  }
});
initAuthAndData();