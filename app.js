const $=id=>document.getElementById(id);
const BODY_NOTICE="이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
const COMMENT_NOTICE="쿠팡 파트너스 활동으로 일정액의 수수료를 제공받습니다.";

const fields={
 productName:$("productName"),partnerLink:$("partnerLink"),targetUser:$("targetUser"),
 tone:$("tone"),useCase:$("useCase"),feature1:$("feature1"),feature2:$("feature2"),
 feature3:$("feature3"),checkPoint:$("checkPoint")
};
const outputs={threadBody:$("threadBody"),engagementComment:$("engagementComment"),linkComment:$("linkComment")};

const clean=v=>String(v||"").trim().replace(/\s+/g," ");
const featureSentence=v=>{const t=clean(v);if(!t)return"";return/[.!?。]$/.test(t)?t:`${t}.`;};

function showToast(msg){
 const el=$("toast");el.textContent=msg;el.classList.add("show");
 clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove("show"),1600);
}

function valid(){
 const name=clean(fields.productName.value),link=clean(fields.partnerLink.value);
 if(!name){showToast("상품명을 입력하세요.");fields.productName.focus();return false;}
 if(!link){showToast("쿠팡 파트너스 링크를 입력하세요.");fields.partnerLink.focus();return false;}
 try{const u=new URL(link);if(!["http:","https:"].includes(u.protocol))throw 0;}
 catch{showToast("http 또는 https로 시작하는 링크를 입력하세요.");fields.partnerLink.focus();return false;}
 return true;
}

function buildBody(data){
 const f=data.features.length?data.features:["확인된 세부 기능은 상품 상세페이지에서 직접 확인해 주세요."];
 const common={
  natural:[
   BODY_NOTICE,"",
   `${data.useCase?data.useCase+"처럼":"일상에서"} 작은 불편이 반복되면 생각보다 신경이 많이 쓰이죠.`,"",
   `${data.product}은 ${data.target}이 간편하게 활용할 제품을 찾을 때 살펴볼 수 있는 선택지예요.`,"",
   ...f.flatMap((x,i)=>i?["",x]:[x]),
   ...(data.check?["",`구매 전에는 ${data.check}도 함께 확인하는 것이 좋습니다.`]:[]),"",
   "여러분은 이런 제품을 고를 때 어떤 기준을 가장 먼저 보시나요?"
  ],
  problem:[
   BODY_NOTICE,"",
   `${data.useCase||"필요한 순간"}마다 준비가 번거롭다면 제품을 고르는 기준부터 달라져야 해요.`,"",
   `${data.product}은 ${data.target}이 일상 속 불편을 줄이고 싶을 때 비교해 볼 수 있는 제품입니다.`,"",
   ...f.flatMap((x,i)=>i?["",x]:[x]),
   ...(data.check?["",`다만 ${data.check}은 사용 환경에 맞는지 꼭 확인해 보세요.`]:[]),"",
   "비슷한 제품을 살 때 가장 불편했던 점은 무엇이었나요?"
  ],
  check:[
   BODY_NOTICE,"",
   `${data.product}을 고를 때는 눈에 띄는 기능보다 실제 사용 환경을 먼저 보는 게 중요해요.`,"",
   `${data.target}이라면 ${data.useCase||"평소 사용할 장소"}에서 얼마나 자주 쓸지 생각해 보는 것이 좋습니다.`,"",
   ...f.flatMap((x,i)=>i?["",x]:[x]),
   ...(data.check?["",`구매 전 확인할 항목은 ${data.check}입니다.`]:[]),"",
   "여러분은 기능과 휴대성 중 어느 쪽을 더 중요하게 보시나요?"
  ],
  simple:[
   BODY_NOTICE,"",
   `${data.useCase||"일상"}에서 간편하게 사용할 제품을 찾는다면 비교해 볼 만해요.`,"",
   `${data.product}은 ${data.target}을 위한 선택지입니다.`,"",
   ...f.flatMap((x,i)=>i?["",x]:[x]),
   ...(data.check?["",`${data.check}은 구매 전에 확인해 보세요.`]:[]),"",
   "여러분이라면 어떤 점을 가장 먼저 확인하시겠어요?"
  ]
 };
 return common[data.tone].join("\n");
}

function makeContent(){
 if(!valid())return;
 const data={
  product:clean(fields.productName.value),link:clean(fields.partnerLink.value),
  target:clean(fields.targetUser.value),tone:fields.tone.value,useCase:clean(fields.useCase.value),
  features:[featureSentence(fields.feature1.value),featureSentence(fields.feature2.value),featureSentence(fields.feature3.value)].filter(Boolean),
  check:clean(fields.checkPoint.value)
 };
 outputs.threadBody.value=buildBody(data);
 const questions=[
  "이런 제품은 어디에서 가장 자주 쓰게 될까요? ①집 ②사무실 ③출퇴근길 ④야외활동",
  "구매할 때 먼저 보는 조건은 무엇인가요? ①가격 ②편의성 ③휴대성 ④관리 편의성",
  "비슷한 제품을 사용해 본 분들은 만족했던 점과 아쉬웠던 점이 각각 무엇이었나요?",
  "하나만 고른다면 어떤 쪽인가요? ①기능이 많은 제품 ②가볍고 단순한 제품"
 ];
 const seed=[...data.product].reduce((s,c)=>s+c.charCodeAt(0),0);
 outputs.engagementComment.value=questions[seed%questions.length];
 outputs.linkComment.value=`${COMMENT_NOTICE}\n\n${data.product}의 현재 가격과 자세한 구성은 아래 링크에서 확인할 수 있어요👇\n${data.link}`;
 updateCounts();saveDraft();showToast("글 3종을 만들었습니다.");
}

function updateCounts(){
 [[outputs.threadBody,$("bodyCount"),450],[outputs.engagementComment,$("engagementCount"),0],[outputs.linkComment,$("linkCount"),160]].forEach(([a,c,l])=>{
  c.textContent=a.value.length;c.parentElement.classList.toggle("over",!!l&&a.value.length>l);
 });
}
async function copyTarget(id,button){
 const text=$(id).value.trim();if(!text){showToast("복사할 내용이 없습니다.");return;}
 try{await navigator.clipboard.writeText(text);}catch{$(id).focus();$(id).select();document.execCommand("copy");}
 const old=button.textContent;button.textContent="복사됨";showToast("복사했습니다.");setTimeout(()=>button.textContent=old,1100);
}
function sample(){
 fields.productName.value="휴대용 선풍기";fields.partnerLink.value="https://link.coupang.com/a/예시링크";
 fields.targetUser.value="외출이 잦은 분";fields.tone.value="natural";fields.useCase.value="출퇴근길이나 야외 대기";
 fields.feature1.value="손에 들고 사용할 수 있음";fields.feature2.value="책상 위에 두고 사용할 수 있음";
 fields.feature3.value="충전식으로 사용할 수 있음";fields.checkPoint.value="무게, 크기, 충전 방식과 사용 시간";
 saveDraft();showToast("예시를 입력했습니다.");
}
function saveDraft(){
 const d={};Object.entries(fields).forEach(([k,e])=>d[k]=e.value);Object.entries(outputs).forEach(([k,e])=>d[k]=e.value);
 localStorage.setItem("threadsNoApiDraft",JSON.stringify(d));
}
function restore(){
 try{const d=JSON.parse(localStorage.getItem("threadsNoApiDraft")||"{}");
 Object.entries(fields).forEach(([k,e])=>{if(d[k]!==undefined)e.value=d[k]});
 Object.entries(outputs).forEach(([k,e])=>{if(d[k]!==undefined)e.value=d[k]});}catch{}
 updateCounts();
}
function resetAll(){
 Object.values(fields).forEach(e=>{if(e.tagName!=="SELECT")e.value=""});
 fields.targetUser.value="외출이 잦은 분";fields.tone.value="natural";
 Object.values(outputs).forEach(e=>e.value="");localStorage.removeItem("threadsNoApiDraft");clearImage();updateCounts();showToast("초기화했습니다.");
}

/* Image editor */
const canvas=$("imageCanvas"),ctx=canvas.getContext("2d");let img=null,fileBase="product";
const bg={warm:["#f8efe4","#ead7c4"],sky:["#e8f4ff","#cfe8ff"],mint:["#eaf8f2","#cfeee1"],gray:["#f2f4f7","#dfe3e8"],white:["#fff","#f5f5f5"]};
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function draw(){
 const colors=bg[$("backgroundStyle").value],g=ctx.createLinearGradient(0,0,1080,1080);g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);ctx.fillStyle=g;ctx.fillRect(0,0,1080,1080);
 ctx.save();ctx.globalAlpha=.35;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(920,145,220,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(120,960,170,0,Math.PI*2);ctx.fill();ctx.restore();
 if(!img)return;
 const p=Number($("paddingRange").value),x=p,y=p,w=1080-2*p,h=1080-2*p,r=42;
 ctx.save();if($("shadowToggle").checked){ctx.shadowColor="rgba(15,23,42,.25)";ctx.shadowBlur=44;ctx.shadowOffsetY=22;}ctx.fillStyle="#fff";roundRect(x,y,w,h,r);ctx.fill();ctx.restore();
 ctx.save();roundRect(x,y,w,h,r);ctx.clip();
 const ir=img.width/img.height,br=w/h,mode=$("fitMode").value;let dw,dh;
 if((mode==="contain"&&ir>br)||(mode==="cover"&&ir<br)){dw=w;dh=w/ir}else{dh=h;dw=h*ir}
 const dx=x+(w-dw)/2,dy=y+(h-dh)/2;if(mode==="contain"){ctx.fillStyle="#fff";ctx.fillRect(x,y,w,h)}ctx.drawImage(img,dx,dy,dw,dh);ctx.restore();
 ctx.save();ctx.strokeStyle="rgba(255,255,255,.85)";ctx.lineWidth=5;roundRect(x,y,w,h,r);ctx.stroke();ctx.restore();
}
function uploadImage(e){
 const f=e.target.files?.[0];if(!f)return;if(!["image/png","image/jpeg","image/webp"].includes(f.type)){showToast("PNG, JPG, WebP만 가능합니다.");return;}
 fileBase=f.name.replace(/\.[^.]+$/,"")||"product";const reader=new FileReader();reader.onload=()=>{const im=new Image();im.onload=()=>{img=im;$("canvasPlaceholder").classList.add("hidden");$("downloadBtn").disabled=false;draw();showToast("상품사진을 불러왔습니다.");};im.src=reader.result};reader.readAsDataURL(f);
}
function clearImage(){img=null;$("imageUpload").value="";$("downloadBtn").disabled=true;$("canvasPlaceholder").classList.remove("hidden");ctx.clearRect(0,0,1080,1080);}
function download(){
 if(!img){showToast("상품사진을 선택하세요.");return;}draw();canvas.toBlob(blob=>{const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=`${fileBase}_threads_1080.png`;a.click();URL.revokeObjectURL(u);showToast("PNG를 저장했습니다.");},"image/png",1);
}

/* PWA */
let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").classList.remove("hidden")});
$("installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").classList.add("hidden")});
if("serviceWorker"in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

$("generateBtn").addEventListener("click",makeContent);$("sampleBtn").addEventListener("click",sample);$("resetBtn").addEventListener("click",resetAll);
document.querySelectorAll(".copy").forEach(b=>b.addEventListener("click",()=>copyTarget(b.dataset.target,b)));
Object.values(fields).forEach(e=>{e.addEventListener("input",saveDraft);e.addEventListener("change",saveDraft)});
Object.values(outputs).forEach(e=>e.addEventListener("input",()=>{updateCounts();saveDraft()}));
$("imageUpload").addEventListener("change",uploadImage);["backgroundStyle","fitMode","shadowToggle"].forEach(id=>$(id).addEventListener("change",draw));$("paddingRange").addEventListener("input",draw);$("downloadBtn").addEventListener("click",download);$("clearImageBtn").addEventListener("click",clearImage);
restore();
