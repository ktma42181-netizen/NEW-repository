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
const featureSentence=v=>{
 const t=clean(v);
 if(!t)return"";
 return/[.!?。]$/.test(t)?t:`${t}.`;
};

function hasBatchim(text){
 const value=clean(text);
 if(!value)return false;
 const last=value.charCodeAt(value.length-1);
 if(last>=0xAC00&&last<=0xD7A3)return((last-0xAC00)%28)!==0;
 return false;
}

function particle(text,withBatchim,withoutBatchim){
 return hasBatchim(text)?withBatchim:withoutBatchim;
}

const CATEGORY_KEYWORDS={
 fresh:[
  "참외","수박","사과","배","포도","샤인머스켓","복숭아","자두","귤","감귤","오렌지",
  "딸기","블루베리","바나나","망고","키위","체리","토마토","방울토마토","멜론",
  "과일","채소","야채","감자","고구마","옥수수","버섯","마늘","양파","상추","쌈채소",
  "쌀","현미","잡곡","계란","달걀","농산물"
 ],
 food:[
  "라면","과자","간식","초콜릿","젤리","사탕","빵","떡","커피","차","티백","음료","생수",
  "주스","김치","반찬","국","탕","찌개","죽","고기","한우","소고기","돼지고기","닭고기",
  "해산물","생선","참치","통조림","소스","양념","오일","식용유","견과","시리얼","요거트",
  "우유","치즈","냉동식품","만두","볶음밥","도시락","건어물","식품"
 ],
 beauty:[
  "샴푸","린스","트리트먼트","에센스","세럼","크림","로션","스킨","토너","선크림",
  "클렌징","마스크팩","화장품","립스틱","쿠션","파운데이션","향수","바디워시","바디로션",
  "헤어","두피","네일"
 ],
 health:[
  "영양제","비타민","유산균","오메가","프로틴","단백질","건강기능식품","홍삼","콜라겐",
  "루테인","밀크씨슬","철분","칼슘","마그네슘","효소","건강식품"
 ],
 fashion:[
  "티셔츠","셔츠","바지","원피스","자켓","재킷","코트","패딩","니트","가디건","속옷",
  "양말","신발","운동화","구두","샌들","가방","지갑","모자","벨트","의류","패션"
 ],
 appliance:[
  "선풍기","가습기","제습기","청소기","드라이기","고데기","충전기","보조배터리",
  "이어폰","헤드폰","스피커","키보드","마우스","모니터","노트북","태블릿","스마트폰",
  "전기포트","에어프라이어","믹서기","블렌더","전자레인지","전기밥솥","토스터","조명",
  "카메라","프린터","공기청정기","전기장판","히터","가전","전자"
 ],
 living:[
  "세제","섬유유연제","휴지","물티슈","수납","정리함","행거","빨래건조대","밀폐용기",
  "텀블러","컵","프라이팬","냄비","도마","칼","수세미","청소포","걸레","쓰레기봉투",
  "침구","이불","베개","매트","커튼","방향제","탈취제","생활용품","주방용품","욕실용품"
 ]
};

function detectCategory(product){
 const name=clean(product).toLowerCase();
 for(const [category,keywords] of Object.entries(CATEGORY_KEYWORDS)){
  if(keywords.some(keyword=>name.includes(keyword.toLowerCase())))return category;
 }
 return "general";
}

const CATEGORY_DEFAULTS={
 fresh:{
  intro:"날이 더워지면 냉장고에 시원한 과일 하나쯤 찾게 되죠.",
  role:(p,useCase)=>`${p}${particle(p,"은","는")} ${useCase||"식후 디저트나 간단한 간식"}으로 챙겨 보기 좋은 과일·신선식품이에요.`,
  check:"산지, 중량·개수, 선별 기준, 배송 상태와 보관 방법",
  final:p=>`${p}${particle(p,"을","를")} 고를 때 단맛과 식감 중 어느 쪽을 더 중요하게 보시나요?`,
  engagement:p=>`${p}${particle(p,"은","는")} 어떤 상태를 더 좋아하시나요? ①단맛이 진한 것 ②아삭한 식감 ③크기가 고른 것 ④가성비`,
  linkWord:"구성과 중량"
 },
 food:{
  intro:"간식이나 식사 준비를 조금 더 간편하게 하고 싶을 때 온라인 식품을 찾게 되죠.",
  role:(p,useCase)=>`${p}${particle(p,"은","는")} ${useCase||"간식이나 식사 준비"}에 활용하기 좋은 식품이에요.`,
  check:"용량, 원재료, 알레르기 표시, 보관 방법과 소비기한",
  final:p=>`${p}${particle(p,"을","를")} 살 때 맛과 구성 중 어느 쪽을 더 먼저 확인하시나요?`,
  engagement:()=>`식품을 온라인으로 살 때 가장 먼저 보는 것은 무엇인가요? ①원재료 ②용량 ③보관방법 ④가격`,
  linkWord:"현재 가격과 자세한 구성"
 },
 beauty:{
  intro:"매일 쓰는 뷰티 제품은 유명세보다 내 사용 부위와 피부·모발 상태에 맞는지가 더 중요하죠.",
  role:p=>`${p}${particle(p,"은","는")} 평소 관리 루틴에 맞는 제품을 찾는 분이 비교해 볼 수 있는 뷰티 제품이에요.`,
  check:"사용 부위, 용량, 전성분, 사용 방법과 주의사항",
  final:()=>`뷰티 제품을 고를 때 성분과 사용감 중 어느 쪽을 더 중요하게 보시나요?`,
  engagement:()=>`뷰티 제품 구매 기준은 무엇인가요? ①성분 ②사용감 ③용량 ④향`,
  linkWord:"현재 가격과 자세한 구성"
 },
 health:{
  intro:"건강 관련 제품은 광고 문구보다 원재료와 섭취 기준을 먼저 확인하는 게 중요하죠.",
  role:p=>`${p}${particle(p,"은","는")} 자신의 식습관과 섭취 목적에 맞는지 꼼꼼히 비교해야 하는 제품이에요.`,
  check:"원재료, 1일 섭취량, 알레르기 정보, 주의사항과 보관 방법",
  final:()=>`건강식품을 고를 때 원재료와 섭취 편의성 중 무엇을 먼저 보시나요?`,
  engagement:()=>`건강식품 구매 전에 가장 먼저 확인하는 것은? ①원재료 ②함량 ③섭취방법 ④주의사항`,
  linkWord:"현재 가격과 자세한 구성"
 },
 fashion:{
  intro:"옷이나 패션소품은 사진만 보고 고르기보다 실제 치수와 소재를 확인하는 게 중요하죠.",
  role:p=>`${p}${particle(p,"은","는")} 평소 스타일과 착용 목적에 맞는지 비교해 볼 수 있는 패션 상품이에요.`,
  check:"사이즈표, 실측 치수, 소재, 색상과 세탁 방법",
  final:()=>`패션 상품을 고를 때 디자인과 착용감 중 어느 쪽을 더 중요하게 보시나요?`,
  engagement:()=>`온라인으로 옷을 살 때 가장 걱정되는 부분은? ①사이즈 ②색상 차이 ③소재 ④착용감`,
  linkWord:"현재 가격과 옵션"
 },
 appliance:{
  intro:"자주 쓰는 전자제품은 기능이 많아도 실제 사용 환경과 맞지 않으면 손이 잘 안 가죠.",
  role:p=>`${p}${particle(p,"은","는")} 필요한 장소와 사용 빈도를 먼저 생각한 뒤 비교해 볼 만한 제품이에요.`,
  check:"크기, 무게, 전원·충전 방식, 사용 시간과 안전 관련 안내",
  final:()=>`전자제품을 고를 때 성능과 휴대성 중 어느 쪽을 더 중요하게 보시나요?`,
  engagement:()=>`전자제품 구매 기준은 무엇인가요? ①성능 ②크기·무게 ③사용시간 ④관리 편의성`,
  linkWord:"현재 가격과 자세한 구성"
 },
 living:{
  intro:"매일 쓰는 생활용품은 눈에 띄는 기능보다 보관과 관리가 편한지가 더 중요하죠.",
  role:p=>`${p}${particle(p,"은","는")} 집안일이나 정리를 조금 더 편하게 하고 싶은 분이 비교해 볼 수 있는 상품이에요.`,
  check:"크기, 소재, 구성 수량, 사용 장소와 세척·관리 방법",
  final:()=>`생활용품을 고를 때 가격과 관리 편의성 중 어느 쪽을 더 중요하게 보시나요?`,
  engagement:()=>`생활용품 구매 기준은 무엇인가요? ①가격 ②내구성 ③보관 편의성 ④세척·관리`,
  linkWord:"현재 가격과 자세한 구성"
 },
 general:{
  intro:"필요한 물건을 온라인으로 고를 때는 광고 문구보다 실제 사용 조건을 먼저 확인하는 게 중요하죠.",
  role:p=>`${p}${particle(p,"은","는")} 사용 목적과 환경에 맞는지 비교해 볼 수 있는 상품이에요.`,
  check:"크기, 구성, 소재, 사용 방법과 구매 전 주의사항",
  final:()=>`이런 상품을 고를 때 어떤 기준을 가장 먼저 확인하시나요?`,
  engagement:()=>`온라인 구매에서 가장 먼저 보는 것은 무엇인가요? ①가격 ②구성 ③사용 편의성 ④관리 방법`,
  linkWord:"현재 가격과 자세한 구성"
 }
};


const VIRAL_LINK_CONFIG={
 fresh:{
  hooks:[
   p=>`[광고] 냉장고에 시원하게 넣어두면 자꾸 손이 가는 ${p}🍈✨`,
   p=>`[광고] 달달하고 아삭한 간식 생각날 때 ${p}이 떠오르죠😁✨`,
   p=>`[광고] 요즘 과일 뭐 살지 고민이라면 ${p}도 한 번 비교해 보세요✨`
  ],
  label:"시원한 제철 간식 찾는 분들 참고💛",
  emojis:"💛💛💛💛💛💛💛💛💛💛"
 },
 food:{
  hooks:[
   p=>`[광고] 집에 두면 은근 든든한 ${p}😁✨`,
   p=>`[광고] 간식이나 한 끼 준비가 고민될 때 ${p}도 참고해 보세요✨`,
   p=>`[광고] 자꾸 생각나는 먹거리, ${p} 구성부터 확인해 봤어요😋`
  ],
  label:"먹거리 고를 때 구성 확인은 필수✨",
  emojis:"🧡🧡🧡🧡🧡🧡🧡🧡🧡"
 },
 beauty:{
  hooks:[
   p=>`[광고] 매일 쓰는 제품일수록 ${p} 성분과 구성을 꼼꼼히 봐야죠✨`,
   p=>`[광고] 관리 루틴에 맞는 제품을 찾는다면 ${p}도 비교해 보세요😊`,
   p=>`[광고] 뷰티 제품 고를 때 놓치기 쉬운 ${p} 정보부터 확인했어요✨`
  ],
  label:"뷰티템은 성분·용량부터 체크💗",
  emojis:"💗💗💗💗💗💗💗💗💗"
 },
 health:{
  hooks:[
   p=>`[광고] 건강 관련 제품은 ${p} 원재료와 섭취 기준부터 확인해야죠✨`,
   p=>`[광고] 매일 챙기는 제품이라면 ${p} 구성도 꼼꼼히 비교해 보세요`,
   p=>`[광고] ${p}, 광고 문구보다 원재료와 주의사항을 먼저 봤어요😊`
  ],
  label:"건강식품은 원재료·섭취법 확인✨",
  emojis:"💚💚💚💚💚💚💚💚💚"
 },
 fashion:{
  hooks:[
   p=>`[광고] 사진만 보고 고르기 어려운 ${p}, 옵션부터 확인해 봤어요✨`,
   p=>`[광고] 스타일과 착용감 모두 챙기고 싶다면 ${p}도 비교해 보세요😊`,
   p=>`[광고] ${p}은 디자인보다 사이즈와 소재 확인이 먼저죠✨`
  ],
  label:"패션템은 사이즈·소재부터 체크🖤",
  emojis:"🖤🖤🖤🖤🖤🖤🖤🖤"
 },
 appliance:{
  hooks:[
   p=>`[광고] 이건 그냥 ${p}이 아니라 일상을 조금 편하게 만드는 아이템😁✨`,
   p=>`[광고] 자주 쓰는 제품일수록 ${p} 기능과 사용 조건을 봐야죠✨`,
   p=>`[광고] 생활 속 번거로움을 줄여줄 ${p}, 구성부터 확인해 봤어요😊`
  ],
  label:"생활 편의템 찾는 분들 참고✨",
  emojis:"💙💙💙💙💙💙💙💙💙"
 },
 living:{
  hooks:[
   p=>`[광고] 이건 단순한 ${p}이 아니라 집안일을 조금 편하게 해주는 아이템😁✨`,
   p=>`[광고] 사소하지만 써두면 편한 ${p}, 구성부터 확인해 봤어요✨`,
   p=>`[광고] 생활 속 귀찮음을 줄여줄 ${p} 찾는 분들 참고하세요😊`
  ],
  label:"생활 천재 꿀템✨",
  emojis:"💕💕💕💕💕💕💕💕💕💕"
 },
 general:{
  hooks:[
   p=>`[광고] 알고 보면 활용도가 괜찮은 ${p}✨`,
   p=>`[광고] 필요한 순간 은근 유용한 ${p}, 구성부터 확인해 봤어요😊`,
   p=>`[광고] ${p} 고를 때 놓치기 쉬운 정보까지 한 번에 확인해 보세요✨`
  ],
  label:"관심 있는 분들은 상세 구성 참고👇",
  emojis:"💜💜💜💜💜💜💜💜💜"
 }
};

function buildViralLinkComment(data){
 const config=VIRAL_LINK_CONFIG[data.category]||VIRAL_LINK_CONFIG.general;
 const seed=[...data.product].reduce((sum,char)=>sum+char.charCodeAt(0),0);
 const hook=config.hooks[seed%config.hooks.length](data.product);

 return [
  hook,
  config.emojis,
  config.label,
  "현재 가격과 자세한 구성은 여기서 확인해요⬇️⬇️⬇️",
  data.link,
  "",
  BODY_NOTICE
 ].join("\n");
}

function showToast(msg){
 const el=$("toast");
 el.textContent=msg;
 el.classList.add("show");
 clearTimeout(showToast.timer);
 showToast.timer=setTimeout(()=>el.classList.remove("show"),1600);
}

function valid(){
 const name=clean(fields.productName.value),link=clean(fields.partnerLink.value);
 if(!name){showToast("상품명을 입력하세요.");fields.productName.focus();return false;}
 if(!link){showToast("쿠팡 파트너스 링크를 입력하세요.");fields.partnerLink.focus();return false;}
 try{
  const u=new URL(link);
  if(!["http:","https:"].includes(u.protocol))throw 0;
 }catch{
  showToast("http 또는 https로 시작하는 링크를 입력하세요.");
  fields.partnerLink.focus();
  return false;
 }
 return true;
}

function formatFeatures(features){
 return features.flatMap((item,index)=>index===0?[item]:["",item]);
}

function buildCategoryBody(data){
 const config=CATEGORY_DEFAULTS[data.category]||CATEGORY_DEFAULTS.general;
 const check=data.check||config.check;
 const featureLines=data.features.length?formatFeatures(data.features):[];
 let useLine="";
 if(data.useCase&&!['fresh','food'].includes(data.category)){
  useLine=`${data.useCase}에서 활용하기에도 잘 어울려요.`;
 }

 const toneOpeners={
  natural:config.intro,
  problem:data.category==="fresh"||data.category==="food"
   ? "먹을거리도 막상 온라인으로 주문하려면 맛과 상태를 직접 확인하기 어려워 고민되죠."
   : `${data.useCase||"필요한 순간"}마다 불편하다면 상품을 고르는 기준부터 정리해 보는 게 좋아요.`,
  check:data.category==="fresh"||data.category==="food"
   ? `${data.product}${particle(data.product,"을","를")} 온라인으로 살 때는 사진보다 구성과 신선도 관련 정보를 먼저 확인하는 게 중요해요.`
   : `${data.product}${particle(data.product,"을","를")} 고를 때는 눈에 띄는 문구보다 실제 사용 조건을 먼저 보는 게 중요해요.`,
  simple:config.intro
 };

 const lines=[
  BODY_NOTICE,"",
  toneOpeners[data.tone]||config.intro,"",
  config.role(data.product,data.useCase)
 ];

 if(useLine){
  lines.push("",useLine);
 }

 if(featureLines.length){
  lines.push("",...featureLines);
 }

 lines.push("",`구매 전에는 ${check}을 확인해 두는 것이 좋습니다.`,"",config.final(data.product));
 return lines.join("\n");
}

function trimBody(text,max=450){
 if(text.length<=max)return text;
 const parts=text.split("\n\n");
 while(parts.length>4&&parts.join("\n\n").length>max){
  parts.splice(parts.length-2,1);
 }
 let result=parts.join("\n\n");
 if(result.length>max)result=result.slice(0,max-1).trimEnd()+"…";
 return result;
}

function makeContent(){
 if(!valid())return;

 const product=clean(fields.productName.value);
 const category=detectCategory(product);
 const config=CATEGORY_DEFAULTS[category]||CATEGORY_DEFAULTS.general;

 const data={
  product,
  link:clean(fields.partnerLink.value),
  target:clean(fields.targetUser.value),
  tone:fields.tone.value,
  useCase:clean(fields.useCase.value),
  features:[
   featureSentence(fields.feature1.value),
   featureSentence(fields.feature2.value),
   featureSentence(fields.feature3.value)
  ].filter(Boolean),
  check:clean(fields.checkPoint.value),
  category
 };

 outputs.threadBody.value=trimBody(buildCategoryBody(data));
 outputs.engagementComment.value=config.engagement(product);

 outputs.linkComment.value=buildViralLinkComment(data);

 updateCounts();
 saveDraft();
 showToast(`글 3종을 만들었습니다. (${categoryLabel(category)})`);
}

function categoryLabel(category){
 return {
  fresh:"과일·신선식품형",
  food:"식품형",
  beauty:"뷰티형",
  health:"건강식품형",
  fashion:"패션형",
  appliance:"전자·가전형",
  living:"생활용품형",
  general:"일반상품형"
 }[category]||"일반상품형";
}

function updateCounts(){
 [
  [outputs.threadBody,$("bodyCount"),450],
  [outputs.engagementComment,$("engagementCount"),100],
  [outputs.linkComment,$("linkCount"),500]
 ].forEach(([area,counter,limit])=>{
  counter.textContent=area.value.length;
  counter.parentElement.classList.toggle("over",!!limit&&area.value.length>limit);
 });
}

async function copyTarget(id,button){
 const text=$(id).value.trim();
 if(!text){showToast("복사할 내용이 없습니다.");return;}
 try{
  await navigator.clipboard.writeText(text);
 }catch{
  $(id).focus();
  $(id).select();
  document.execCommand("copy");
 }
 const old=button.textContent;
 button.textContent="복사됨";
 showToast("복사했습니다.");
 setTimeout(()=>button.textContent=old,1100);
}

function sample(){
 fields.productName.value="참외";
 fields.partnerLink.value="https://link.coupang.com/a/예시링크";
 fields.targetUser.value="외출이 잦은 분";
 fields.tone.value="natural";
 fields.useCase.value="식후 디저트나 간단한 간식";
 fields.feature1.value="상품 상세페이지에 안내된 중량과 개수 기준으로 구성됨";
 fields.feature2.value="";
 fields.feature3.value="";
 fields.checkPoint.value="산지, 중량·개수, 선별 기준, 배송 상태와 보관 방법";
 saveDraft();
 showToast("참외 예시를 입력했습니다.");
}

function saveDraft(){
 const data={};
 Object.entries(fields).forEach(([key,element])=>data[key]=element.value);
 Object.entries(outputs).forEach(([key,element])=>data[key]=element.value);
 localStorage.setItem("threadsNoApiDraftV2",JSON.stringify(data));
}

function restore(){
 try{
  const data=JSON.parse(localStorage.getItem("threadsNoApiDraftV2")||"{}");
  Object.entries(fields).forEach(([key,element])=>{
   if(data[key]!==undefined)element.value=data[key];
  });
  Object.entries(outputs).forEach(([key,element])=>{
   if(data[key]!==undefined)element.value=data[key];
  });
 }catch{}
 updateCounts();
}

function resetAll(){
 Object.values(fields).forEach(element=>{
  if(element.tagName!=="SELECT")element.value="";
 });
 fields.targetUser.value="외출이 잦은 분";
 fields.tone.value="natural";
 Object.values(outputs).forEach(element=>element.value="");
 localStorage.removeItem("threadsNoApiDraftV2");
 clearImage();
 updateCounts();
 showToast("초기화했습니다.");
}

/* Image editor */
const canvas=$("imageCanvas"),ctx=canvas.getContext("2d");
let img=null,fileBase="product";
const bg={
 warm:["#f8efe4","#ead7c4"],
 sky:["#e8f4ff","#cfe8ff"],
 mint:["#eaf8f2","#cfeee1"],
 gray:["#f2f4f7","#dfe3e8"],
 white:["#fff","#f5f5f5"]
};

function roundRect(x,y,w,h,r){
 ctx.beginPath();
 ctx.moveTo(x+r,y);
 ctx.arcTo(x+w,y,x+w,y+h,r);
 ctx.arcTo(x+w,y+h,x,y+h,r);
 ctx.arcTo(x,y+h,x,y,r);
 ctx.arcTo(x,y,x+w,y,r);
 ctx.closePath();
}

function draw(){
 const colors=bg[$("backgroundStyle").value];
 const gradient=ctx.createLinearGradient(0,0,1080,1080);
 gradient.addColorStop(0,colors[0]);
 gradient.addColorStop(1,colors[1]);
 ctx.fillStyle=gradient;
 ctx.fillRect(0,0,1080,1080);

 ctx.save();
 ctx.globalAlpha=.35;
 ctx.fillStyle="#fff";
 ctx.beginPath();
 ctx.arc(920,145,220,0,Math.PI*2);
 ctx.fill();
 ctx.beginPath();
 ctx.arc(120,960,170,0,Math.PI*2);
 ctx.fill();
 ctx.restore();

 if(!img)return;

 const padding=Number($("paddingRange").value);
 const x=padding,y=padding,w=1080-2*padding,h=1080-2*padding,r=42;

 ctx.save();
 if($("shadowToggle").checked){
  ctx.shadowColor="rgba(15,23,42,.25)";
  ctx.shadowBlur=44;
  ctx.shadowOffsetY=22;
 }
 ctx.fillStyle="#fff";
 roundRect(x,y,w,h,r);
 ctx.fill();
 ctx.restore();

 ctx.save();
 roundRect(x,y,w,h,r);
 ctx.clip();

 const imageRatio=img.width/img.height;
 const boxRatio=w/h;
 const mode=$("fitMode").value;
 let drawWidth,drawHeight;

 if((mode==="contain"&&imageRatio>boxRatio)||(mode==="cover"&&imageRatio<boxRatio)){
  drawWidth=w;
  drawHeight=w/imageRatio;
 }else{
  drawHeight=h;
  drawWidth=h*imageRatio;
 }

 const drawX=x+(w-drawWidth)/2;
 const drawY=y+(h-drawHeight)/2;

 if(mode==="contain"){
  ctx.fillStyle="#fff";
  ctx.fillRect(x,y,w,h);
 }

 ctx.drawImage(img,drawX,drawY,drawWidth,drawHeight);
 ctx.restore();

 ctx.save();
 ctx.strokeStyle="rgba(255,255,255,.85)";
 ctx.lineWidth=5;
 roundRect(x,y,w,h,r);
 ctx.stroke();
 ctx.restore();
}

function uploadImage(event){
 const file=event.target.files?.[0];
 if(!file)return;
 if(!["image/png","image/jpeg","image/webp"].includes(file.type)){
  showToast("PNG, JPG, WebP만 가능합니다.");
  return;
 }

 fileBase=file.name.replace(/\.[^.]+$/,"")||"product";
 const reader=new FileReader();
 reader.onload=()=>{
  const image=new Image();
  image.onload=()=>{
   img=image;
   $("canvasPlaceholder").classList.add("hidden");
   $("downloadBtn").disabled=false;
   draw();
   showToast("상품사진을 불러왔습니다.");
  };
  image.src=reader.result;
 };
 reader.readAsDataURL(file);
}

function clearImage(){
 img=null;
 $("imageUpload").value="";
 $("downloadBtn").disabled=true;
 $("canvasPlaceholder").classList.remove("hidden");
 ctx.clearRect(0,0,1080,1080);
}

function download(){
 if(!img){
  showToast("상품사진을 선택하세요.");
  return;
 }
 draw();
 canvas.toBlob(blob=>{
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download=`${fileBase}_threads_1080.png`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("PNG를 저장했습니다.");
 },"image/png",1);
}

/* PWA */
let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",event=>{
 event.preventDefault();
 deferredPrompt=event;
 $("installBtn").classList.remove("hidden");
});

$("installBtn").addEventListener("click",async()=>{
 if(!deferredPrompt)return;
 deferredPrompt.prompt();
 await deferredPrompt.userChoice;
 deferredPrompt=null;
 $("installBtn").classList.add("hidden");
});

if("serviceWorker"in navigator&&location.protocol!=="file:"){
 window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}

$("generateBtn").addEventListener("click",makeContent);
$("sampleBtn").addEventListener("click",sample);
$("resetBtn").addEventListener("click",resetAll);

document.querySelectorAll(".copy").forEach(button=>{
 button.addEventListener("click",()=>copyTarget(button.dataset.target,button));
});

Object.values(fields).forEach(element=>{
 element.addEventListener("input",saveDraft);
 element.addEventListener("change",saveDraft);
});

Object.values(outputs).forEach(element=>{
 element.addEventListener("input",()=>{
  updateCounts();
  saveDraft();
 });
});

$("imageUpload").addEventListener("change",uploadImage);
["backgroundStyle","fitMode","shadowToggle"].forEach(id=>$(id).addEventListener("change",draw));
$("paddingRange").addEventListener("input",draw);
$("downloadBtn").addEventListener("click",download);
$("clearImageBtn").addEventListener("click",clearImage);

restore();
