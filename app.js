const schools = [
  {district:"OSMANGAZİ",name:"Güner Rubacı İlkokulu",neighborhood:"Yenibağlar Mahallesi"},
  {district:"YILDIRIM",name:"Gülhanım Karasu İlkokulu ve Mahmud Celaleddin Ökten Ortaokulu",neighborhood:"Çınarönü Mahallesi"},
  {district:"NİLÜFER",name:"Şehit Faik Gökçen İlkokulu",neighborhood:"Üçevler Mahallesi"},
  {district:"GEMLİK",name:"Atatürk İlkokulu",neighborhood:"Balıkpazarı Mahallesi"},
  {district:"KESTEL",name:"Atatürk İlkokulu",neighborhood:"Vanimehmet Mahallesi"},
  {district:"İNEGÖL",name:"Ertuğrulgazi İlkokul / Ortaokul ve Ertuğrul İmam Hatip Ortaokulu",neighborhood:"Yeni Mahalle"},
  {district:"GÜRSU",name:"Yüksel Bodur İlkokulu",neighborhood:"Yenidoğan Mahallesi"},
  {district:"MUDANYA",name:"12 Eylül İlkokulu",neighborhood:"Hasanbey Mahallesi"}
];

function safe(value){
  return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
const desktop=document.getElementById("schoolRows");
const mobile=document.getElementById("mobileSchools");
if(desktop){
  desktop.innerHTML=schools.map((s,i)=>
    '<tr><td>'+(i+1)+'</td><td>'+safe(s.district)+' – '+safe(s.name)+'</td><td>'+safe(s.neighborhood)+'</td></tr>'
  ).join("");
}
if(mobile){
  mobile.innerHTML=schools.map((s,i)=>
    '<article class="mobile-school"><span class="mobile-no">'+(i+1)+'</span><div><div class="mobile-school-name">'+safe(s.district)+' – '+safe(s.name)+'</div><div class="mobile-neighborhood">'+safe(s.neighborhood)+'</div></div></article>'
  ).join("");
}