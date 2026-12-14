const stageDefinitions = [
  {key:"survey",label:"Saha Ölçümü",owner:"Harita Şube Müdürlüğü"},
  {key:"model",label:"Model Çekimi",owner:"CBS Müdürlüğü"},
  {key:"design",label:"Tasarım",owner:"Etüt Proje / Kentsel Tasarım"},
  {key:"field",label:"Saha Düzenlemesi",owner:"Yol Bakım ve Onarım"},
  {key:"curb",label:"Bordür / Çevre Düzen.",owner:"Kent Estetiği"},
  {key:"paint",label:"Boyama / Uygulama",owner:"Park ve Bahçeler"}
];

// Durumlar, paylaşılan son proje bilgilendirmesine ve önceki takip tablosuna göre işlendi.
const schools = [
  {
    district:"OSMANGAZİ",name:"Güner Rubacı İlkokulu",neighborhood:"Yenibağlar",
    stages:["complete","complete","ongoing","pending","pending","pending"],
    general:"Tasarımın sahaya adaptasyonu sürüyor",tone:"yellow",
    details:[
      "Harita Şube Müdürlüğü saha ölçümlerini tamamladı ve sonuçları iletti.",
      "CBS üç boyutlu modelleme çekimlerini gerçekleştirdi.",
      "Ulaşım Planlama proje çalışmasını tamamladı; tasarım ulaşım klasörüne eklendi.",
      "Etüt Proje, Kentsel Tasarım ve Park ve Bahçeler ekipleri tasarımı sahaya adapte edecek. Saha değerlendirmeleri için son tarih: 17.12.2026.",
      "Yol Bakım ve Onarım ekipleri bordür ve yol kaynaklı eksiklikleri giderecek.",
      "Boyama çalışmalarına, yol hazırlıkları tamamlandıktan ve hava koşulları uygun olduğunda başlanacak."
    ]
  },
  {
    district:"YILDIRIM",name:"Gülhanım Karasu İlkokulu ve Mahmud Celaleddin Ökten Ortaokulu",neighborhood:"Çınarönü",
    stages:["complete","complete","complete","pending","pending","pending"],
    general:"Tasarım tamamlandı · Uygulama planlanıyor",tone:"blue",
    details:[]
  },
  {
    district:"NİLÜFER",name:"Şehit Faik Gökçen İlkokulu",neighborhood:"Üçevler",
    stages:["complete","complete","ongoing","pending","pending","pending"],
    general:"Tasarım devam ediyor",tone:"yellow",
    details:[]
  },
  {
    district:"GEMLİK",name:"Atatürk İlkokulu",neighborhood:"Balıkpazarı",
    stages:["complete","complete","ongoing","pending","pending","pending"],
    general:"Tasarım devam ediyor",tone:"yellow",
    details:[]
  },
  {
    district:"KESTEL",name:"Atatürk İlkokulu",neighborhood:"Vanimehmet",
    stages:["complete","complete","complete","complete","complete","complete"],
    general:"Saha uygulaması tamamlandı",tone:"blue",
    details:[
      "Okul önü dönüşüm çalışmaları tamamlandı.",
      "CBS Şube Müdürlüğü mevcut duruma ilişkin fotoğraflama çalışmasını gerçekleştirdi.",
      "Fotoğraflar Ortak > Sokaklar Çocukların > CBS > Kestel klasörüne yüklendi.",
      "Proje logolu trafik levhaları hazırlandı."
    ]
  },
  {
    district:"İNEGÖL",name:"Ertuğrulgazi İlkokul / Ortaokul ve Ertuğrul İmam Hatip Ortaokulu",neighborhood:"Yeni",
    stages:["complete","pending","ongoing","pending","pending","pending"],
    general:"Tasarım devam ediyor",tone:"yellow",
    details:[]
  },
  {
    district:"GÜRSU",name:"İsabey Yüksel Bodur İlkokulu",neighborhood:"Yenidoğan",
    stages:["complete","pending","ongoing","ongoing","pending","pending"],
    general:"Trafik koordinasyonu ve bariyer planlaması sürüyor",tone:"orange",
    details:[
      "Harita ölçümleri tamamlandı ve teslim edildi.",
      "UKOME kararı doğrultusunda okul önündeki sokak Trafik Zabıta ekipleri tarafından trafiğe kapatıldı.",
      "Demir bariyerlerin okul yönetimine teslim edilmesi planlandı. Okul yönetimi, yasaklı saatlerde bariyerleri giriş ve çıkışlara yerleştirecek.",
      "Büyükşehir Belediyesi Zabıta ekipleri sabah ve akşam saatlerinde destek verecek.",
      "İlçe zabıtası ile Büyükşehir zabıta ekiplerinin koordineli çalışması planlandı.",
      "Kalıcı uygulamanın işleyişi yeniden değerlendirilecek."
    ]
  },
  {
    district:"MUDANYA",name:"12 Eylül İlkokulu",neighborhood:"Hasanbey",
    stages:["complete","pending","pending","pending","pending","pending"],
    general:"Saha ve model planlanıyor",tone:"gray",
    details:[]
  }
];

const commonItems = [
  {
    icon:"▣",title:"Trafik levhaları",
    text:"Tüm okulların trafik levhaları proje logosuyla hazırlandı.",
    status:"Hazır"
  },
  {
    icon:"⌁",title:"QR kod ve animasyon videosu",
    text:"QR kod içerikleri ve animasyon videosuna ilişkin hazırlıklar Akıllı Şehircilik Şube Müdürlüğü tarafından yürütülüyor.",
    status:"Hazırlık sürüyor"
  }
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
function renderDetail(school){
  if(!school.details || school.details.length===0) return "";
  return '<tr class="school-detail-row"><td colspan="10"><details class="school-detail"><summary>Çalışma ayrıntıları ve sonraki adımlar</summary><ul>'+
    school.details.map(item=>'<li>'+escapeHTML(item)+'</li>').join("")+
    '</ul></details></td></tr>';
}
function renderDesktop(){
  const tbody=document.getElementById("tableBody");
  if(!tbody){console.error("Takip tablosu alanı bulunamadı.");return;}
  tbody.innerHTML=schools.map((school,index)=>{
    const cells=school.stages.map(status=>'<td class="status-cell">'+statusSymbol(status)+'</td>').join("");
    return '<tr><td>'+(index+1)+'</td><td>'+schoolTitle(school)+'</td><td>'+escapeHTML(school.neighborhood)+'</td>'+cells+'<td class="general-cell">'+generalPill(school)+'</td></tr>'+renderDetail(school);
  }).join("");
}
function renderMobile(){
  const mobileList=document.getElementById("mobileList");
  if(!mobileList){console.error("Mobil okul listesi alanı bulunamadı.");return;}
  mobileList.innerHTML=schools.map((school,index)=>{
    const stageCards=stageDefinitions.map((stage,i)=>
      '<div class="mobile-stage">'+statusSymbol(school.stages[i])+'<div class="mobile-stage-label">'+escapeHTML(stage.label)+'<span class="mobile-stage-owner">('+escapeHTML(stage.owner)+')</span></div></div>'
    ).join("");
    const details=school.details && school.details.length
      ? '<div class="mobile-details"><details class="school-detail"><summary>Çalışma ayrıntıları ve sonraki adımlar</summary><ul>'+school.details.map(item=>'<li>'+escapeHTML(item)+'</li>').join("")+'</ul></details></div>'
      : '';
    return '<article class="mobile-school-card"><header class="mobile-school-head"><span class="mobile-no">'+(index+1)+'</span><div><div class="mobile-school-district">'+escapeHTML(school.district)+'</div><div class="mobile-school-name">'+escapeHTML(school.name)+'</div><div class="mobile-neighborhood">'+escapeHTML(school.neighborhood)+' Mahallesi</div></div></header><div class="mobile-general">'+generalPill(school)+'</div><div class="mobile-stage-grid">'+stageCards+'</div>'+details+'</article>';
  }).join("");
}
function renderCommon(){
  const target=document.getElementById("commonWork");
  if(!target){console.error("Ortak çalışmalar bölümü bulunamadı.");return;}
  target.innerHTML=commonItems.map(item=>
    '<article class="common-card"><span class="common-icon" aria-hidden="true">'+item.icon+'</span><div><h3>'+escapeHTML(item.title)+'</h3><p>'+escapeHTML(item.text)+'</p><span class="common-status">'+escapeHTML(item.status)+'</span></div></article>'
  ).join("");
}
renderDesktop();
renderMobile();
renderCommon();