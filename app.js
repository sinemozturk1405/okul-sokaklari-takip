const stageDefinitions = [
  {key:"survey",label:"Saha Ölçümü",owner:"Harita Şb."},
  {key:"model",label:"Model Çekimi",owner:"CBS Md."},
  {key:"design",label:"Tasarım",owner:"Etüt Proje / Kentsel Tasarım"},
  {key:"field",label:"Saha Düzenlemesi",owner:"Yol İşleri"},
  {key:"curb",label:"Bordür / Çevre Düzen.",owner:"Kent Estetiği"},
  {key:"paint",label:"Boyama / Uygulama",owner:"Park Bahçeler"}
];

const schools = [
  {district:"OSMANGAZİ",name:"Güner Rubacı İlkokulu",neighborhood:"Yenibağlar",stages:["complete","complete","complete","ongoing","pending","pending"],general:"Saha Düzenlemesi Devam Ediyor",tone:"orange"},
  {district:"YILDIRIM",name:"Gülhanım Karasu İlkokulu ve Mahmud Celaleddin Ökten Ortaokulu",neighborhood:"Çınarönü",stages:["complete","complete","complete","pending","pending","pending"],general:"Tasarım Tamamlandı · Uygulama Planlanıyor",tone:"blue"},
  {district:"NİLÜFER",name:"Şehit Faik Gökçen İlkokulu",neighborhood:"Üçevler",stages:["complete","complete","ongoing","pending","pending","pending"],general:"Tasarım Devam Ediyor",tone:"yellow"},
  {district:"GEMLİK",name:"Atatürk İlkokulu",neighborhood:"Balıkpazarı",stages:["complete","complete","ongoing","pending","pending","pending"],general:"Tasarım Devam Ediyor",tone:"yellow"},
  {district:"KESTEL",name:"Atatürk İlkokulu",neighborhood:"Vanimehmet",stages:["complete","complete","complete","ongoing","pending","pending"],general:"Saha Düzenlemesi Devam Ediyor",tone:"orange"},
  {district:"İNEGÖL",name:"Ertuğrulgazi İlkokul / Ortaokul ve Ertuğrul İmam Hatip Ortaokulu",neighborhood:"Yeni",stages:["complete","pending","ongoing","pending","pending","pending"],general:"Tasarım Devam Ediyor",tone:"yellow"},
  {district:"GÜRSU",name:"Yüksel Bodur İlkokulu",neighborhood:"Yenidoğan",stages:["complete","pending","ongoing","pending","pending","pending"],general:"Tasarım Devam Ediyor",tone:"yellow"},
  {district:"MUDANYA",name:"12 Eylül İlkokulu",neighborhood:"Hasanbey",stages:["complete","pending","pending","pending","pending","pending"],general:"Saha ve Model Planlanıyor",tone:"gray"}
];

function statusSymbol(status){
  const labels={complete:"Tamamlandı",ongoing:"Devam ediyor",pending:"Planlanmadı / Başlamadı"};
  const glyphs={complete:"✓",ongoing:"⌛",pending:"—"};
  return '<span class="status-symbol '+status+'" role="img" aria-label="'+labels[status]+'">'+glyphs[status]+'</span>';
}
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function schoolTitle(school){
  return '<span class="school-district">'+escapeHTML(school.district)+' –</span><span class="school-name">'+escapeHTML(school.name)+'</span>';
}
function generalPill(school){
  return '<div class="general-pill '+school.tone+'">'+escapeHTML(school.general)+'</div>';
}
function renderDesktop(){
  const tbody=document.getElementById("tableBody");
  if(!tbody){console.error("Takip tablosu alanı bulunamadı.");return;}
  tbody.innerHTML=schools.map((school,index)=>{
    const cells=school.stages.map(status=>'<td class="status-cell">'+statusSymbol(status)+'</td>').join("");
    return '<tr><td>'+(index+1)+'</td><td>'+schoolTitle(school)+'</td><td>'+escapeHTML(school.neighborhood)+'</td>'+cells+'<td class="general-cell">'+generalPill(school)+'</td></tr>';
  }).join("");
}
function renderMobile(){
  const mobileList=document.getElementById("mobileList");
  if(!mobileList){console.error("Mobil okul listesi alanı bulunamadı.");return;}
  mobileList.innerHTML=schools.map((school,index)=>{
    const stageCards=stageDefinitions.map((stage,i)=>
      '<div class="mobile-stage">'+statusSymbol(school.stages[i])+'<div class="mobile-stage-label">'+escapeHTML(stage.label)+'<span class="mobile-stage-owner">('+escapeHTML(stage.owner)+')</span></div></div>'
    ).join("");
    return '<article class="mobile-school-card"><header class="mobile-school-head"><span class="mobile-no">'+(index+1)+'</span><div><div class="mobile-school-district">'+escapeHTML(school.district)+'</div><div class="mobile-school-name">'+escapeHTML(school.name)+'</div><div class="mobile-neighborhood">'+escapeHTML(school.neighborhood)+' Mahallesi</div></div></header><div class="mobile-general">'+generalPill(school)+'</div><div class="mobile-stage-grid">'+stageCards+'</div></article>';
  }).join("");
}
renderDesktop();
renderMobile();