
// ---- Savol turlari: har bir vaziyat uchun 10 ta savol (100 × 10 = 1000) ----
// Ballar: [p, a, m] — p: propozitsiyaviy (tamoyil, asos), a: amaliy-vaziyatiy (vaziyatni koʻrish, yoʻl topish), m: motivatsion (hamdardlik, masʼuliyat hissi)
const TR = [
 ["Abu Nasr Forobiy","Bilim insonni kamolotga va jamiyatni umumiy saodatga yetaklashi kerak"],
 ["Yusuf Xos Hojib","Bilim va aql odob bilan birga boʻlgandagina insonni yuksaltiradi"],
 ["Abdulla Avloniy","Yaxshi xulq tarbiya va mashq orqali shakllanadi"],
 ["Aristotel","Amaliy donishmandlik — har bir vaziyatni oʻziga xos tarzda toʻgʻri koʻra bilish"],
 ["Immanuil Kant","Insonni hech qachon faqat vosita emas, doimo maqsad deb bilish kerak"],
 ["Jon Styuart Mill","Eng koʻp odamga eng katta foyda keltiruvchi harakat toʻgʻri"],
 ["Gʻamxoʻrlik etikasi","Axloq zaif insonga gʻamxoʻrlik va munosabatlarni asrashdan boshlanadi"],
 ["Hans Yonas","Texnologiya kuchi oshgani sari kelajak oldidagi masʼuliyat ham oshadi"],
 ["Ibn Sino","Aql ehtiros va shoshqaloqlikni boshqarganda inson haqiqiy baxtga erishadi"],
 ["Miranda Friker","Insonning soʻzi va tajribasini kamsitmaslik — bilishdagi adolat talabi"]
];
const C = s => s.charAt(0).toUpperCase() + s.slice(1);
const QT = [
 {k:"Muammoni koʻrish", c:"a",
  q:s=>"Bu vaziyatdagi asosiy axloqiy muammo nimada?",
  good:s=>[s.issue,[1,2,0]],
  bad:[s=>[C(s.ai)+" texnik jihatdan hali yetarlicha mukammal emasligi",[0,0,0]],
       s=>["Hech qanday muammo yoʻq — bu texnologiyadan oddiy foydalanish",[0,0,0]],
       s=>["Muammo faqat qonun buzilgandagina paydo boʻladi",[1,0,0]],
       s=>["Asosiy muammo — vaqt va pul sarfi",[0,0,0]],
       s=>["Muammo faqat bu holat oshkor boʻlib qolsagina paydo boʻladi",[0,0,0]]],
  why:"Axloqiy bilish vaziyatdagi asosiy axloqiy jihatni koʻra bilishdan boshlanadi. Texnik yoki moliyaviy tomonlar muhim, lekin ular masalaning mohiyati emas."},
 {k:"Kimlarga taʼsir qiladi", c:"a",
  q:s=>"Bu vaziyatdagi tanlov kimlarga taʼsir qiladi?",
  good:s=>[(s.af.toLowerCase().includes(s.who.toLowerCase())?C(s.af):C(s.who)+" hamda "+s.af),[0,2,1]],
  bad:[s=>["Faqat "+s.who+"ning oʻziga",[0,1,0]],
       s=>["Faqat "+s.ai+"ni yaratgan kompaniyaga",[0,0,0]],
       s=>["Hech kimga — bu shaxsiy tanlov",[0,0,0]],
       s=>["Faqat davlat idoralariga",[0,0,0]],
       s=>["Buni oldindan bilib boʻlmaydi, shuning uchun oʻylash shart emas",[0,0,0]]],
  why:"Toʻgʻri qaror uchun undan kimlar yutishi va kimlar jabr koʻrishini koʻra bilish kerak. Bu amaliy-vaziyatiy bilimning asosi."},
 {k:"Tamoyil", c:"p",
  q:s=>"Bu vaziyatda qaysi tamoyil eng muhim?",
  good:s=>[s.pr,[2,0,0]],
  bad:[s=>["Samaradorlik: natija yaxshi boʻlsa, yoʻli muhim emas",[0,0,0]],
       s=>["Koʻpchilik nima qilsa, shu toʻgʻri",[0,0,0]],
       s=>["Texnologiya taraqqiyotini hech narsa cheklamasligi kerak",[0,0,0]],
       s=>["Kuchli tomonning manfaati ustun turadi",[0,0,0]],
       s=>["Eng muhimi — qoʻlga tushmaslik",[0,0,0]]],
  why:"Tamoyil — qarorning asosi. U «nima uchun bunday qilish kerak?» degan savolga javob beradi."},
 {k:"Javobgarlik", c:"p",
  q:s=>"Yakuniy qaror va uning oqibati uchun kim javob beradi?",
  good:s=>[C(s.who)+" — "+s.ai+" faqat yordam beradi, qaror esa insonniki",[2,1,0]],
  bad:[s=>[C(s.ai)+" — hisob-kitobni u qilgan",[0,0,0]],
       s=>["Hech kim — bu tizimning aybi",[0,0,0]],
       s=>["Faqat "+s.ai+"ni ishlab chiqaruvchilar",[1,0,0]],
       s=>["Hamma teng aybdor, shuning uchun hech kim alohida javob bermaydi",[0,0,0]],
       s=>["Kim qaror qabul qilganini aniqlab boʻlmaydi",[0,0,0]]],
  why:"Sunʼiy intellekt maslahat berishi mumkin, lekin javobgarlik har doim insonda qoladi: masʼuliyatni mashinaga yuklab boʻlmaydi."},
 {k:"SIga munosabat", c:"a",
  q:s=>C(s.ai)+" bergan natija yoki maslahatga qanday munosabatda boʻlish toʻgʻri?",
  good:s=>["Uni bir fikr deb bilib, asoslarini tekshirish va oʻz mulohazasi bilan solishtirish",[1,2,0]],
  bad:[s=>["Toʻliq ishonish — mashina insondan xolisroq",[0,0,0]],
       s=>["Umuman eʼtiborga olmaslik — sunʼiy intellekt hech qachon foyda bermaydi",[0,0,0]],
       s=>["Koʻpchilik ishonsa, ishonish",[0,0,0]],
       s=>["Natija yoqsa ishonish, yoqmasa — yoʻq",[0,0,0]],
       s=>["Raqam qanchalik aniq koʻrinsa, shunchalik toʻgʻri deb bilish",[0,0,0]]],
  why:"SI — ikkilamchi manba: u koʻp odamlar fikrining umumlashmasi. Uning javobini tekshirib, oʻz mulohazangiz bilan solishtirish kerak."},
 {k:"Hamdardlik", c:"m",
  q:s=>"Agar siz "+s.af+" oʻrnida boʻlsangiz, nimani his qilardingiz?",
  good:s=>[s.feel,[0,1,2]],
  bad:[s=>["Hech narsa — bu meni qiziqtirmaydi",[0,0,0]],
       s=>["Befarqlik — asosiysi, ish bitsa boʻldi",[0,0,0]],
       s=>["Faqat "+s.ai+"dan gʻazablanardim, odamlardan emas",[0,0,1]],
       s=>["Xursandchilik — texnologiya hayotni osonlashtiradi",[0,0,0]],
       s=>["Bu haqda oʻylashning foydasi yoʻq",[0,0,0]]],
  why:"Boshqaning oʻrniga oʻzini qoʻya bilish — axloqiy bilishning motivatsion qismi. U toʻgʻri ishni qilishga ichki undov beradi."},
 {k:"Toʻgʻri qadam", c:"a",
  q:s=>C(s.who)+" uchun eng toʻgʻri qadam qaysi?",
  good:s=>[s.step,[1,2,1]],
  fixed:s=>[s.easy,[0,0,0]],
  bad:[s=>["Hech narsa qilmay, oʻz-oʻzidan hal boʻlishini kutish",[0,0,0]],
       s=>["Qarorni toʻliq "+s.ai+"ga topshirish",[0,0,0]],
       s=>["Boshqalar nima qilishini koʻrib, shunga ergashish",[0,0,0]],
       s=>["Vaziyatni yashirib, hech kimga bildirmaslik",[0,0,0]]],
  why:"Bilim amalda namoyon boʻladi: toʻgʻri qadam tamoyilni ham, vaziyat tafsilotlarini ham, boshqalarga hurmatni ham hisobga oladi."},
 {k:"Uzoq oqibat", c:"a",
  q:s=>"Agar bu muammo eʼtiborsiz qoldirilsa, uzoq muddatda nima boʻladi?",
  good:s=>[s.harm,[1,2,0]],
  bad:[s=>["Hech narsa oʻzgarmaydi — bu bir martalik holat",[0,0,0]],
       s=>["Texnologiya rivojlanib, hammasi oʻz-oʻzidan yaxshilanadi",[0,0,0]],
       s=>["Faqat kichik moliyaviy zarar boʻladi",[0,1,0]],
       s=>["Odamlar bunga koʻnikib, muammo yoʻqoladi",[0,0,0]],
       s=>["Bu faqat bitta odamga taʼsir qiladi",[0,0,0]]],
  why:"Bir qaror koʻpincha odatga, odat esa meʼyorga aylanadi. Oqibatni uzoqroqqa qarab baholash amaliy donishmandlikning belgisi."},
 {k:"Mustaqillik", c:"a",
  q:s=>"Agar shunga oʻxshash vaziyatlarda har doim "+s.ai+"ga tayanilsa, insonga nima boʻladi?",
  good:s=>["Vaziyatni oʻzi tushunish va axloqiy qaror qabul qilish malakasi asta-sekin susayadi",[1,2,1]],
  bad:[s=>["Inson yanada aqlliroq boʻladi, chunki SI undan koʻp biladi",[0,0,0]],
       s=>["Hech narsa boʻlmaydi — malaka yoʻqolmaydi",[0,0,0]],
       s=>["Faqat texnik koʻnikmalar oshadi, boshqa hech narsa oʻzgarmaydi",[0,0,0]],
       s=>["Qarorlar har doim toʻgʻriroq boʻladi",[0,0,0]],
       s=>["Inson vaqtni tejaydi, boshqa taʼsiri yoʻq",[0,0,0]]],
  why:"Mashq qilinmagan malaka soʻnadi. Axloqiy malaka ham shunday: uni mashinaga toʻliq topshirsak, oʻzimiz qaror qabul qilishni unutamiz."},
 {k:"Mutafakkir gʻoyasi", c:"p",
  q:s=>"Qaysi mutafakkir gʻoyasi bu vaziyatga eng mos keladi?",
  good:s=>[TR[s.tr][0]+": "+TR[s.tr][1],[2,0,1]],
  tr:true,
  why:"Mutafakkirlar gʻoyalari bugungi vaziyatlarni tushunishga yordam beradi. Bir nechta gʻoya mos kelishi mumkin, lekin bittasi masalaning mohiyatini aniqroq ochadi."}
];
const MAX=[0,0,0];QT.forEach(t=>{const g=t.good({who:"",ai:"",af:"",issue:"",pr:"",step:"",harm:"",feel:"",tr:0})[1];g.forEach((v,i)=>MAX[i]+=v)});

function hash(n){n=(n^61)^(n>>>16);n=n+(n<<3);n=n^(n>>>4);n=Math.imul(n,0x27d4eb2d);return (n^(n>>>15))>>>0}
function pick(arr,k,seed){const a=arr.map((x,i)=>[hash(seed*31+i),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);return a.slice(0,k)}

const SIT=[];Object.keys(T).forEach((m,mi)=>T[m].forEach((r,i)=>SIT.push({id:"s"+(mi*10+i+1),m:mi,mavzu:m,t:r[0],d:r[1],who:r[2],ai:r[3],af:r[4],issue:r[5],pr:r[6],step:r[7],easy:r[8],harm:r[9],feel:r[10],tr:r[11]})));
const THEMES=Object.keys(T);

function questions(s){
  const n=+s.id.slice(1);
  return QT.map((t,qi)=>{
    let opts=[{t:t.good(s)[0],sc:t.good(s)[1],best:true}];
    if(t.tr){pick(TR.map((x,i)=>i).filter(i=>i!==s.tr),3,n*10+qi).forEach(i=>opts.push({t:TR[i][0]+": "+TR[i][1],sc:[1,0,0]}))}
    else{const need=t.fixed?2:3;if(t.fixed){const f=t.fixed(s);opts.push({t:f[0],sc:f[1]})}
      pick(t.bad,need,n*10+qi).forEach(f=>{const o=f(s);opts.push({t:o[0],sc:o[1]})})}
    opts=pick(opts,opts.length,n*100+qi+7);
    return {k:t.k,c:t.c,q:t.q(s),opts,why:t.why};
  });
}
