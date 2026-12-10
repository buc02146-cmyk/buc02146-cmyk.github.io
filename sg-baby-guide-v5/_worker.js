// Cloudflare Pages advanced worker, with a D1 binding named DB.
const CATEGORIES=new Set(["grocery","clinic","medicine","gear","outing","preschool","fruit","living","prep","nursery","passes"]);
const LISTING_SUBCATEGORIES={"nursery":["수유실","가족화장실"],"passes":["연간회원권","시즌패스"],"grocery":["치즈","요거트","분유","버터","떡뻥·간식","이유식 재료","생선·단백질","이유식·간편식","기타"],"gear":["기저귀","유모차","보습 로션·크림","이유식용품","목욕용품","놀이용품","위생·건강","기타"],"outing":["관람·체험","실내 놀이터","야외","식당"],"clinic":["소아과·병원","치과","기타 의료기관"],"medicine":["상비약","기타"],"preschool":["유치원 후기","Infant Care","Childcare","기타 교육"],"living":["예방접종","건강 가이드","어린이집","비자","도우미","기타 생활 정보"]};
const LISTING_CATEGORY_SQL=Object.keys(LISTING_SUBCATEGORIES).map(category=>"'"+category+"'").join(",");
const isFamilyDirectory=category=>category==="nursery"||category==="passes";
const LOCAL_LISTING_CATEGORIES=new Set(["nursery","outing","clinic","passes","preschool"]);
const MEMBER_REVIEW_IDS=new Set([
  "5020fbad-edeb-44af-b675-4d3fb44ae180",
  "f6b8b9b6-2fb9-41e6-9fd1-a284e15c8391",
  "ab96aa2c-b5b6-46c7-b4c8-384fbb253522",
  "a91eb795-974d-4d02-a13a-a90f6fbb74b7",
  "89d5790e-9f43-4d15-b51d-0e45a1bbeee0",
]);
const MEMBER_LISTING_IDS=new Set([
  "610b5a6f-fad0-4f1f-a617-202611300101",
  "566843f2-f4b7-4814-a074-edc05ce139f4",
]);
const TEST_PLAYDATE_PLACE="[TEST] PLQ몰 키즈카페";
const NURSERY_FEATURES=new Set(['changing', 'water', 'chair', 'sink', 'private', 'lock', 'outlet', 'stroller', 'toilet', 'child-seat', 'auto-door']);
const LISTING_REGIONS=new Set(["West","North","Central","East","South","Unknown"]);
const LISTING_AGE_BANDS=new Set(["0-6m","6-12m","12-24m","24m+"]);
const CURATED_LISTINGS=new Set([
  "clinic:Aglow @ United Square",
  "clinic:KKH",
  "clinic:Kinder Clinic (Paragon / Mount E Novena)",
  "clinic:NUH",
  "clinic:Thomson Paediatric Centre | Kids Clinic @ Woodleigh — Dr Grace Lim",
  "gear:ATOPALM MLE Cream",
  "gear:ATOPALM MLE Lotion",
  "gear:Aveeno Baby Daily Moisture Lotion",
  "gear:Bugaboo Dragonfly",
  "gear:Cetaphil Baby Daily Lotion",
  "gear:Doona",
  "gear:Konny Bib Muslin Bandana",
  "gear:MamyPoko Air Fit Marshmallow 팬티",
  "gear:Merries Premium",
  "gear:Mustela Hydra Bébé Body Lotion",
  "gear:Nosiboo Pro 콧물흡입기",
  "gear:Pampers Premium Care",
  "gear:Physiogel Calming Relief A.I. Cream",
  "gear:Physiogel Soothing Care A.I. Cream",
  "gear:Rascal + Friends 밤기저귀",
  "gear:Richell Hinyari Shinai Bath Chair R",
  "gear:Richell Soft Baby Chair",
  "gear:Shnuggle Baby Bath",
  "gear:Silver Cross Dune",
  "gear:Stokke YOYO3",
  "gear:Sudocrem Antiseptic Healing Cream",
  "gear:ZEROID Intensive Oint-Cream",
  "gear:하기스 네이처메이드",
  "gear:하기스 네이처메이드 오버나이트",
  "grocery:Abbott Similac Infant Milk Formula Stage 1 850g",
  "grocery:Aptamil Gold+ Infant Milk Formula Stage 1 900g",
  "grocery:Arla Natural Mozzarella Block 200g",
  "grocery:Fassler Sashimi Grade Salmon Portion Skinless (3pcs)",
  "grocery:Jalna Greek Yoghurt",
  "grocery:Lurpak Unsalted Butter 250g",
  "grocery:Nestlé NAN OPTIPRO Stage 1 800g",
  "grocery:Organic Valley Baby Swiss",
  "grocery:Tamar Valley Greek Style Yoghurt",
  "grocery:맘마밀 실온 이유식",
  "grocery:질마재 유기농 현미귀리 스틱",
  "living:Dependant’s Pass 신청 방법",
  "living:Long-Term Visit Pass 신청/갱신",
  "living:국가 예방접종 일정 (NCIS)",
  "living:도우미(MDW) 고용 핵심 정보",
  "living:도우미(MDW) 고용주 자격 요건",
  "living:아동 발달검사 + 예방접종 권장 시점",
  "living:프리스쿨 검색 (LifeSG)",
  "medicine:Bepanthen Nappy Rash Ointment",
  "medicine:Nurofen for Children 100 mg/5 mL",
  "medicine:Panadol Children Suspension 120 mg/5 mL (1–6세)",
  "medicine:QV Cream",
  "medicine:Stérimar Baby Nasal Hygiene Spray 100 mL",
  "medicine:에스로반 연고 10g (무피로신)",
  "outing:Amazonia @ Great World",
  "outing:Children’s Museum Singapore",
  "outing:Curiosity Cove",
  "outing:Exploria",
  "outing:HomeTeamNS T-Play @ Bukit Batok",
  "outing:Jacob Ballas Children’s Garden",
  "outing:Kiztopia @ Jewel Changi",
  "outing:Kiztopia @ New Bahru",
  "outing:Marché @ 313 Somerset",
  "outing:Marché @ VivoCity",
  "outing:National Gallery Singapore",
  "outing:Paragon 실내 미끄럼틀 (Paragon Junior)",
  "outing:Singapore Oceanarium",
  "outing:T-Play · 지점 미확인 후기",
  "preschool:Little Footprints",
  "preschool:My First Skool",
  "preschool:Superland Preschool",
]);
const H={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const reply=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:H});
const norm=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const helpfulCookieName="sgbg_helpful";
const helpfulTokenPattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
function helpfulBrowserToken(req,cookieName=helpfulCookieName){
  const cookie=(req.headers.get("cookie")||"").split(";").map(value=>value.trim()).find(value=>value.startsWith(cookieName+"="));
  const token=cookie?.slice(cookieName.length+1);
  return helpfulTokenPattern.test(token)?token:null;
}
async function helpfulBrowserHash(token){
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
  return Array.from(new Uint8Array(bytes),value=>value.toString(16).padStart(2,"0")).join("");
}
async function prepareHelpful(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS review_helpful_votes (review_id TEXT NOT NULL REFERENCES product_reviews(id) ON DELETE CASCADE, browser_hash TEXT NOT NULL, PRIMARY KEY(review_id,browser_hash))").run();
}
const linkPhotoHosts=new Set([
  "shopee.sg","www.shopee.sg","s.shopee.sg","sg.shp.ee","lazada.sg","www.lazada.sg","s.lazada.sg",
  "fairprice.com.sg","www.fairprice.com.sg","coldstorage.com.sg","www.coldstorage.com.sg","littlefarms.com","www.littlefarms.com",
  "watsons.com.sg","www.watsons.com.sg","guardian.com.sg","www.guardian.com.sg","konnybaby.com","www.konnybaby.com",
  "mothercare.com.sg","www.mothercare.com.sg","motherswork.com.sg","www.motherswork.com.sg","toppingskids.com","www.toppingskids.com",
  "kiztopia.com","www.kiztopia.com","mandai.com","www.mandai.com","rwsentosa.com","www.rwsentosa.com",
  "klook.com","www.klook.com","amazon.sg","www.amazon.sg","maps.app.goo.gl","www.google.com","maps.google.com",
  "kkh.com.sg","www.kkh.com.sg","nuh.com.sg","www.nuh.com.sg","kinderclinic.com.sg","www.kinderclinic.com.sg"
]);
function publicPhotoUrl(value,base){
  if(typeof value!=="string"||value.length>1500||!value.trim())return null;
  try{
    const url=new URL(value,base);
    if(url.protocol!=="https:"||url.username||url.password||url.port||
       !/^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*$/i.test(url.hostname)||
       /\.(?:local|localhost|internal|test|invalid|example|onion|home|lan)$/i.test(url.hostname))return null;
    return url;
  }catch{return null}
}
function productImage(data){
  if(Array.isArray(data))return data.map(productImage).find(Boolean);
  if(!data||typeof data!=="object")return null;
  if([data["@type"]].flat().includes("Product")){
    const image=Array.isArray(data.image)?data.image[0]:data.image;
    return typeof image==="string"?image:image?.url||image?.contentUrl;
  }
  return productImage(data["@graph"]);
}
async function findLinkPhoto(link){
  let url=publicPhotoUrl(link);
  if(!url||!linkPhotoHosts.has(url.hostname))return null;
  const signal=AbortSignal.timeout(3500);
  try{
    for(let redirects=0;redirects<4;redirects++){
      if(!linkPhotoHosts.has(url.hostname))return null;
      const response=await fetch(url,{redirect:"manual",signal,headers:{accept:"text/html,application/xhtml+xml"}});
      if(response.status>=300&&response.status<400){
        const location=response.headers.get("location");
        await response.body?.cancel();
        url=publicPhotoUrl(location,url);
        if(!url)return null;
        continue;
      }
      if(!response.ok||!response.body||!/(?:text\/html|application\/xhtml\+xml)/i.test(response.headers.get("content-type")||"")){
        await response.body?.cancel();
        return null;
      }
      const reader=response.body.getReader(),decoder=new TextDecoder();
      let html="",size=0;
      try{
        while(size<450000){
          const {done,value}=await reader.read();
          if(done)break;
          html+=decoder.decode(value.subarray(0,450000-size),{stream:true});
          size+=value.length;
        }
        html+=decoder.decode();
      }finally{await reader.cancel().catch(()=>{})}
      let og,other,structured,structuredText='';
      const parser=new HTMLRewriter()
        .on("meta",{element(element){
          const name=(element.getAttribute("property")||element.getAttribute("name")||element.getAttribute("itemprop")||"").toLowerCase();
          const image=publicPhotoUrl(element.getAttribute("content"),url)?.href;
          if(!image)return;
          if(name==="og:image"||name==="og:image:secure_url")og ||= image;
          if(name==="twitter:image"||name==="twitter:image:src"||name==="image")other ||= image;
        }})
        .on('script[type="application/ld+json"]',{
          text(chunk){
            structuredText+=chunk.text;
            if(!chunk.lastInTextNode)return;
            try{structured ||= publicPhotoUrl(productImage(JSON.parse(structuredText)),url)?.href}catch{}
            structuredText="";
          }
        });
      await parser.transform(new Response(html,{headers:{"content-type":"text/html;charset=utf-8"}})).text();
      return structured||og||other||null;
    }
  }catch{}
  return null;
}
async function fillLinkPhotos(db,items){
  const pending=items.filter(item=>item.url&&!item.has_photo&&!item.link_photo_checked).slice(0,3);
  await Promise.all(pending.map(async item=>{
    const photo=await findLinkPhoto(item.url);
    const result=await db.prepare("UPDATE recommendations SET link_photo_url=?,link_photo_checked=1 WHERE id=? AND url=? AND photo_data IS NULL AND link_photo_checked IS NULL").bind(photo,item.id,item.url).run();
    if(result.meta?.changes)item.link_photo_url=photo;
  }));
}
const listingHelpfulCookie="sgbg_listing_helpful";
async function prepareListingHelpful(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS listing_helpful_votes (listing_id TEXT NOT NULL REFERENCES recommendations(id) ON DELETE CASCADE, browser_hash TEXT NOT NULL, PRIMARY KEY(listing_id,browser_hash))").run();
}
async function ensureColumn(db,table,column,definition,columns){
  if(columns.some(item=>item.name===column))return;
  try{await db.prepare("ALTER TABLE "+table+" ADD COLUMN "+column+" "+definition).run()}
  catch(err){if(!/duplicate column/i.test(String(err)))throw err}
}
async function findReviewListing(db,category,reference){
  const id=reference.slice(8);
  if(!helpfulTokenPattern.test(id))return null;
  return db.prepare(`
    SELECT r.id,r.title,(SELECT COUNT(*) FROM recommendations duplicate
      WHERE duplicate.category=r.category AND duplicate.title=r.title AND duplicate.approved=1
        AND duplicate.listing_subcategory IS NOT NULL) AS title_matches
    FROM recommendations r WHERE r.id=? AND r.category=? AND r.approved=1 AND r.listing_subcategory IS NOT NULL
  `).bind(id,category).first();
}
function legacyReviewTitle(category,listing){
  return listing?.title_matches===1&&!CURATED_LISTINGS.has(category+":"+listing.title)?listing.title:"";
}
async function prepareListingRatings(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS listing_ratings (place_key TEXT NOT NULL, browser_hash TEXT NOT NULL, stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5), PRIMARY KEY(place_key,browser_hash))").run();
}
function helpfulCookieHeaders(token,cookieName=helpfulCookieName){
  const headers=new Headers(H);
  if(token)headers.append("set-cookie",cookieName+"="+token+"; Max-Age=31536000; Path=/api; HttpOnly; Secure; SameSite=Lax");
  return headers;
}
async function authorHash(req){
  const token=req.headers.get("x-sgbg-author")||"";
  return helpfulTokenPattern.test(token)?helpfulBrowserHash(token):null;
}
async function adminAuthorized(req,env){
  const supplied=req.headers.get("x-admin-secret")||"";
  if(!supplied||!env.ADMIN_DELETE_SECRET||env.ADMIN_DELETE_SECRET.length<8)return false;
  const [expected,actual]=await Promise.all([helpfulBrowserHash(env.ADMIN_DELETE_SECRET),helpfulBrowserHash(supplied)]);
  let mismatch=0;
  for(let i=0;i<expected.length;i++)mismatch|=expected.charCodeAt(i)^actual.charCodeAt(i);
  return mismatch===0;
}
function listingPhotoError(photo,consent){
  if(consent!==true)return reply({error:"사진 공개에 동의해 주세요."},400);
  if(typeof photo!=="string"||photo.length>230000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo))
    return reply({error:"사진은 170KB 이하의 JPEG로 올려 주세요."},413);
  try{
    const raw=atob(photo.slice("data:image/jpeg;base64,".length));
    if(raw.length<=170000&&raw.startsWith("\xff\xd8\xff"))return null;
  }catch{}
  return reply({error:"지원하지 않는 사진입니다."},415);
}
const JEWEL_PHOTOS=["https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhZCor6VbhcegPJb7sWSapy4goM9910ZtMd8Y6mB2DCMKyCRXFarIHSv_I6VMeALbh6YyW6bqHBVefbKRUUQdftR310ISLBkuSE7UDTHFOxXV5oQP_bqB_YDKyUw8jM7P1FjePWpAFiUWF3/s800/jewelnursingroom2.jpg", "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh0wt3VG3wS_FW_9XMzxGyx5UY_vQ_JANDpfLB8sT0ZerN1kEJ65TYKNnEPZcM3RZxsaJnZlX3MSefUNAKuT1yMEPRAVxiJL9dsLaLEmzfOYOw9OT6CyyC4Q2HsiLUwKTVOpTC-zMENlw_t/s800/jewelnursingroom3.jpg", "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiL2eQi0yM-FeT-dYMwoWfFtTc_1cldhkNdG_EmYqFpeJmykcqhp46Tk2k34shuKeAcw0NJOTUiGzsjblHZRh3IcvhWM8zv28qAb0Xm3gJjF-tBEUyZxwSUitWCp0Rx7KnXHGFEieafKhyY/s800/jewelnursingroom4.jpg"];
const ROOM_PHOTOS="https://www.littledayout.com/wp-content/uploads/";
const ROOM_GUIDES="https://www.littledayout.com/";
const FAMILY_SEEDS=[
  ["101","nursery","The Woodleigh Mall","Central","수유실","https://thewoodleighmall.com/visit",
    "공식 안내에는 B1, L1, L2에 수유실이 표시돼요. 아래 사진과 길 안내는 B1의 가족화장실형 공간입니다.",
    {floor:"B1",directions:"Woodleigh MRT에서 나와 몰 에스컬레이터를 타고 올라오자마자 바로 왼쪽",
      features:["changing","sink","toilet","child-seat","auto-door"],
      notes:"사진에서 유아 변기와 벽걸이 유아 안전의자를 확인할 수 있어요. 정수기와 수유의자는 B1 사진에서 확인되지 않았어요.",
      photos:["/woodleigh-changing.jpg","/woodleigh-entrance.jpg","/woodleigh-sinks.jpg"],photoCredit:"Woodleigh Mall B1 현장 사진 · 이용자 제공"}],
  ["102","nursery","City Square Mall","Central","수유실","https://www.citysquaremall.com.sg/about-us/the-mall/amenities/",
    "몰 안내 기준 B1과 L2 화장실 옆에 베이비 케어룸이 있어요.",
    {floor:"B1 · L2",directions:"각 층 화장실 옆",features:["changing"],
      notes:"이용자 메모: 방문 당시 기저귀갈이대 쪽에 에어컨 바람이 나오지 않았고, 공간이 좁아 이용하기 불편하게 느껴졌어요.",
      photos:[ROOM_PHOTOS+"e02-city-square-mall.jpg"],photoCredit:"예전 방문 사진 · Little Day Out",photoPage:ROOM_GUIDES+"city-square-mall-nursing-room/"}],
  ["103","nursery","Velocity @ Novena Square","Central","수유실",ROOM_GUIDES+"velocity-novena-square-nursing-room/",
    "L2에 기저귀를 갈 수 있는 공간과 잠글 수 있는 별도 수유실이 소개돼 있어요.",
    {floor:"L2",features:["changing","water","chair","sink","private","lock","outlet"],
      notes:"노비나 방문 메모는 Velocity에 우선 정리했어요. 시설과 사진은 2019년 현장 가이드 기준이에요.",
      photos:[ROOM_PHOTOS+"01-Velocity-Nursing-Room.jpg",ROOM_PHOTOS+"02-Velocity-Nursing-Room.jpg"],photoCredit:"2019년 방문 사진 · Little Day Out",photoPage:ROOM_GUIDES+"velocity-novena-square-nursing-room/"}],
  ["104","nursery","Takashimaya","Central","수유실","https://www.takashimayasc.com.sg/",
    "쇼핑센터 층별 안내에 L3 수유실이 표시돼요. 예전 방문 가이드는 백화점 L4의 별도 수유 공간을 소개합니다.",
    {floor:"쇼핑센터 L3 · 백화점 L4(예전 안내)",features:["changing","water","sink","private","lock","stroller"],
      notes:"시설과 사진은 2019년 백화점 L4 방문 자료 기준이에요. L3 시설과 백화점 L4의 현재 운영 여부는 현장 안내를 확인해 주세요. 이용자 메모: 이용하기 좋았어요.",
      photos:[ROOM_PHOTOS+"01-Orchard-Road-Nursing-Rooms-4.jpg",ROOM_PHOTOS+"09-takashimaya-nursing-room-7.jpg"],photoCredit:"2019년 백화점 L4 방문 사진 · Little Day Out",photoPage:ROOM_GUIDES+"takashimaya-nursing-room/"}],
  ["105","nursery","Paragon","Central","수유실",ROOM_GUIDES+"paragon-mall-nursing-room/",
    "L3과 L5에 Parents’ Room이 있어요. 별도 수유 구역, 기저귀갈이 공간과 세면대가 방문 가이드에 소개돼 있습니다.",
    {floor:"L3 · L5",directions:"화장실 근처 · L5는 Lobby A 뒤쪽",features:["changing","water","chair","sink","private","lock","outlet"],
      notes:"이용자 메모: 이용하기 좋았어요. 사진과 세부 시설 정보는 2019년 방문 가이드 기준이에요.",
      photos:[ROOM_PHOTOS+"e05-paragon-nursing-room.jpg",ROOM_PHOTOS+"e04-paragon-nursing-room.jpg"],photoCredit:"2019년 방문 사진 · Little Day Out",photoPage:ROOM_GUIDES+"paragon-mall-nursing-room/"}],
  ["106","nursery","Jewel Changi Airport","East","수유실","https://www.jewelchangiairport.com/en/amenities-services.html",
    "몰 공식 안내에 따르면 B2부터 L4까지 층마다 기저귀갈이대, 온·냉수 정수기, 별도 수유 칸이 있어요.",
    {floor:"B2–L4",features:["changing","water","private","sink"],
      notes:"이용자 메모: 시설이 잘 되어 있다고 들었어요. 세면대는 사진에 나온 공간에서 확인돼요.",
      photos:JEWEL_PHOTOS,photoCredit:"2019년 방문 사진 · Momorange Lifestyle",photoPage:"https://momorangelifestyle.blogspot.com/2019/05/parenthood-nursing-rooms-jewel-changi-airport.html"}],
  ["201","passes","Singapore Zoo · Friends of Mandai Starter (개인)","North","연간회원권","https://www.mandai.com/en/memberships/friends-of-mandai-starter.html",
    "Mandai 야생동물 공원과 일부 실내 체험을 조합해 이용하는 12개월 회원권이에요.",
    {price:265,basis:"성인 1인",duration:"12개월",notes:"가입 시 공원 선택과 실내 시설 방문 횟수 제한을 확인하세요. 어린이·청소년권 S$225는 공식 안내상 현장 가입 대상이에요."}],
  ["202","passes","Singapore Zoo · Friends of Mandai Starter (가족)","North","연간회원권","https://www.mandai.com/en/memberships/friends-of-mandai-starter.html",
    "가족 구성원으로 등록해 함께 이용하는 Mandai Starter 연간회원권이에요.",
    {price:545,basis:"성인 2명 + 어린이·청소년 1명",duration:"12개월",notes:"성인 2명과 어린이·청소년 2명은 S$565. 가입 시 공원 선택, 자격, 추가 인원 요금을 확인하세요."}],
  ["203","passes","Singapore Oceanarium · 시즌패스 (성인)","South","시즌패스","https://www.rwsentosa.com/en/play/singapore-oceanarium/season-pass",
    "센토사 오셔나리움을 유효기간 내 여러 번 방문할 수 있는 시즌패스예요.",
    {price:135,basis:"성인 1인 (13–59세)",duration:"기본 6개월",notes:"2027년 1월 3일까지 구매 시 공식 안내상 1개월 추가. 첫 방문일과 최신 판매 조건을 확인하세요."}],
  ["204","passes","Singapore Oceanarium · 시즌패스 (어린이·시니어)","South","시즌패스","https://www.rwsentosa.com/en/play/singapore-oceanarium/season-pass",
    "센토사 오셔나리움 어린이·시니어용 시즌패스예요.",
    {price:100,basis:"어린이 또는 시니어 1인",duration:"기본 6개월",notes:"2027년 1월 3일까지 구매 시 공식 안내상 1개월 추가. 연령 구분과 첫 방문일을 구매 화면에서 확인하세요."}],
  ["205","passes","National Gallery Singapore · Gallery Insider (시민·PR)","Central","연간회원권","https://www.nationalgallery.sg/sg/en/membership.html",
    "갤러리 전시를 자주 보러 갈 때 비교할 수 있는 12개월 개인 멤버십이에요.",
    {price:20,basis:"싱가포르 시민·PR 1인",duration:"12개월",notes:"공식 안내상 해당 할인 대상은 S$5 할인. 방문하려는 전시의 포함 여부를 확인하세요."}],
  ["206","passes","National Gallery Singapore · Gallery Insider (그 외 국적)","Central","연간회원권","https://www.nationalgallery.sg/sg/en/membership.html",
    "싱가포르 시민·PR 이외 방문자용 Gallery Insider 회원권이에요.",
    {price:35,basis:"그 외 국적 1인",duration:"12개월",notes:"공식 안내상 해당 할인 대상은 S$5 할인. 방문하려는 전시의 포함 여부를 확인하세요."}],
  ["207","passes","Gardens by the Bay · Friends of the Gardens (성인)","Central","연간회원권","https://friends.gardensbythebay.com.sg/p/membership-plans",
    "Flower Dome, Cloud Forest, OCBC Skyway를 포함하는 가입 옵션이에요.",
    {price:68,basis:"성인 1인 (13–59세)",duration:"12개월",notes:"어린이(3–12세) S$34, 시니어(60세 이상) S$60. 시설별 이용 조건을 확인하세요."}],
  ["208","passes","Gardens by the Bay · Friends of the Gardens (가족)","Central","연간회원권","https://friends.gardensbythebay.com.sg/p/membership-plans",
    "Flower Dome, Cloud Forest, OCBC Skyway를 포함하는 가족 멤버십이에요.",
    {price:180,basis:"성인·시니어 2명 + 어린이 최대 3명",duration:"12개월",notes:"가족권의 어린이는 3–12세 기준이에요. 시설별 이용 조건을 확인하세요."}],
  ["209","passes","ArtScience Museum · ArtScience Friends","Central","연간회원권","https://www.marinabaysands.com/museum/artscience-friends-order.html",
    "ArtScience Museum 전시를 반복 관람하거나 일행과 함께 갈 때 비교할 수 있는 멤버십이에요.",
    {price:218,basis:"Duo 시작가",duration:"12개월",notes:"동반 인원, 제외 행사, 전시 예약 방법을 공식 사이트에서 확인하세요."}]
];

const NEW_NURSERY_SEEDS=[
  ["107","nursery","Plaza Singapura","Central","수유실","https://www.capitaland.com/sg/malls/plazasingapura/en/concierge.html",
    "Dhoby Ghaut의 Plaza Singapura 수유실은 L2·L3·L4·L6에 있어요.",
    {floor:"L2 · L3 · L4 · L6",directions:"L2 #02-14 · L3 #03-28 및 #03-48 · L4 #04-37A · L6 #06-14 옆",
      notes:"모임에서 이용하기 좋았다는 의견이 있었어요. 사진은 2019년 방문 자료예요. 층마다 시설이 다를 수 있어요.",
      photos:[ROOM_PHOTOS+"e07-plaza-sing-nursing-room.jpg"],photoCredit:"수유실 방문 사진 · Little Day Out",photoPage:ROOM_GUIDES+"plaza-singapura-nursing-room/"}],
  ["108","nursery","ION Orchard","Central","수유실","https://www.ionorchard.com/en/visitor-information.html",
    "Orchard의 ION Orchard는 B4·B3·L3·L4에 수유실이 있어요. 몰 안내에 따르면 유모차 여러 대가 들어갈 수 있습니다.",
    {floor:"B4 · B3 · L3 · L4",features:["stroller","changing","water","sink","private"],
      notes:"모임에서 이용하기 좋았다는 의견이 있었어요. 층에 따라 내부 시설이 다를 수 있어요.",
      photos:["https://thesmartlocal.com/wp-content/uploads/2026/10/nursing-room-ion-orchard-nursing-room-sink-and-water-dispenser.png"],photoCredit:"수유실 방문 사진 · TheSmartLocal",photoPage:"https://thesmartlocal.com/read/nursing-rooms-singapore-malls/"}],
];
const FAMILY_PHOTO_SOURCES=[
  [[201, 202], "https://www.mandai.com/content/dam/mandai/singapore-zoo/wild-africa-giraffes-1200x630.jpg", "싱가포르 동물원 · Mandai 공식 사진", "https://www.mandai.com/en/singapore-zoo.html"],
  [[203, 204], "https://s7ap1.scene7.com/is/image/rwsentosa/open_ocean_friends_20250908?wid=900&fmt=jpeg", "Open Ocean · Singapore Oceanarium 공식 사진", "https://www.singaporeoceanarium.com/en/visit/daily-schedule.html/.html"],
  [[205, 206], "https://www.nationalgallery.sg/content/dam/architecture-history/our-story-masthead-d.webp", "갤러리 외관 · National Gallery Singapore 공식 사진", "https://www.nationalgallery.sg/sg/en/architecture-and-history.html"],
  [[207, 208], "https://www.gardensbythebay.com.sg/content/dam/gbb-2021/image/things-to-do/attractions/flower-dome/main/flower-dome-main.jpg", "Flower Dome · Gardens by the Bay 공식 사진", "https://www.gardensbythebay.com.sg/en/things-to-do/attractions/flower-dome.html"],
  [[209], "https://www.marinabaysands.com/content/dam/mbs-asm/common/generic_museum_desktop.jpg", "미술관 외관 · Marina Bay Sands 공식 사진", "https://www.marinabaysands.com/museum.html"],
  [[105], "https://paragon.com.sg/wp-content/uploads/2024/11/nursing-room.png", "Family & Nursing Rooms · Paragon 공식 사진", "https://paragon.com.sg/paragon-junior/"],
];
function directoryListing(row){
  const listing_extra=JSON.parse(row.listing_extra||"{}");
  const listing_age=JSON.parse(row.listing_age||"[]");
  if(row.guide_seed){
    const suffix=Number(row.id.slice(-4));
    const source=FAMILY_PHOTO_SOURCES.find(([ids])=>ids.includes(suffix));
    if(source){
      const [,photo,photoCredit,photoPage]=source;
      Object.assign(listing_extra,{photos:[photo],photoCredit,photoPage});
      if(suffix===105){row.url=photoPage;listing_extra.notes="이용자 메모: 이용하기 좋았어요. 세부 시설 정보는 2019년 방문 가이드 기준이에요.";}
    }
    if(suffix===103)row.url="https://www.velocitynovena.com/about-us/";
    if(row.category==="passes"||row.category==="nursery"){
      listing_extra.checked="2026-11-30";
      listing_extra.checkedLabel=row.category==="passes"?"공식 가격 확인일":"공식 위치 확인일";
    }
  }
  return {...row,listing_age,listing_extra,member_experience:MEMBER_LISTING_IDS.has(row.id)};
}
async function seedFamilyDirectories(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS family_guide_imports (version TEXT PRIMARY KEY)").run();
  await importFamilyDirectory(db,"2026-11-30",FAMILY_SEEDS);
  await importFamilyDirectory(db,"2026-11-30-extra-malls",NEW_NURSERY_SEEDS);
}
async function importFamilyDirectory(db,version,seeds){
  if(await db.prepare("SELECT version FROM family_guide_imports WHERE version=?").bind(version).first())return;
  const inserts=seeds.map(([suffix,category,title,region,sub,url,reason,extra])=>db.prepare(`
    INSERT OR IGNORE INTO recommendations
      (id,category,title,url,reason,created_at,approved,nickname,listing_subcategory,listing_region,link_photo_checked,listing_extra,guide_seed)
    SELECT ?,?,?,?,?,?,1,'육아백과',?,?,1,?,1 WHERE NOT EXISTS (SELECT 1 FROM family_guide_imports WHERE version=?)
  `).bind("610b5a6f-fad0-4f1f-a617-20261130"+suffix.padStart(4,"0"),category,title,url,reason,"2026-11-30T00:00:00Z",sub,region,JSON.stringify(extra),version));
  await db.batch([...inserts,db.prepare("INSERT OR IGNORE INTO family_guide_imports (version) VALUES (?)").bind(version)]);
}

async function prepare(db){
  await db.prepare("CREATE TABLE IF NOT EXISTS recommendations (id TEXT PRIMARY KEY, category TEXT NOT NULL, title TEXT NOT NULL, url TEXT, reason TEXT NOT NULL, created_at TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 1, nickname TEXT NOT NULL DEFAULT '익명')").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS product_reviews (id TEXT PRIMARY KEY, category TEXT NOT NULL, product_title TEXT NOT NULL, nickname TEXT NOT NULL DEFAULT '익명', body TEXT NOT NULL, sentiment TEXT NOT NULL DEFAULT 'good', created_at TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 1)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS playdates (id TEXT PRIMARY KEY, nickname TEXT NOT NULL, place TEXT NOT NULL, starts_at TEXT NOT NULL, min_month INTEGER NOT NULL, max_month INTEGER NOT NULL, capacity INTEGER NOT NULL, details TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '', region TEXT NOT NULL DEFAULT 'Central', created_at TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 1)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS playdate_participants (playdate_id TEXT NOT NULL, nickname TEXT NOT NULL, joined_at TEXT NOT NULL, PRIMARY KEY(playdate_id,nickname))").run();
  const photoColumns=await db.prepare("PRAGMA table_info(product_reviews)").all();
  if(!(photoColumns.results||[]).some(c=>c.name==="photo_data")){
    try{await db.prepare("ALTER TABLE product_reviews ADD COLUMN photo_data TEXT").run()}
    catch(err){if(!/duplicate column/i.test(String(err)))throw err}
  }
  await ensureColumn(db,"product_reviews","author_hash","TEXT",photoColumns.results||[]);
  const info=await db.prepare("PRAGMA table_info(recommendations)").all();
  await ensureColumn(db,"recommendations","nickname","TEXT NOT NULL DEFAULT '익명'",info.results||[]);
  await ensureColumn(db,"recommendations","listing_subcategory","TEXT",info.results||[]);
  await ensureColumn(db,"recommendations","listing_region","TEXT",info.results||[]);
  await ensureColumn(db,"recommendations","author_hash","TEXT",info.results||[]);
  await ensureColumn(db,"recommendations","photo_data","TEXT",info.results||[]);
  await ensureColumn(db,"recommendations","listing_age","TEXT",info.results||[]);
  await ensureColumn(db,"recommendations","listing_min_month","INTEGER",info.results||[]);
  await ensureColumn(db,"recommendations","link_photo_url","TEXT",info.results||[]);
  await ensureColumn(db,"recommendations","link_photo_checked","INTEGER",info.results||[]);
  await ensureColumn(db,"recommendations","listing_extra","TEXT",info.results||[]);
  await ensureColumn(db,"recommendations","guide_seed","INTEGER NOT NULL DEFAULT 0",info.results||[]);
}
const PUBLIC_SITE="https://sg-baby-guide.pages.dev";
const DIRECTORY_ROUTES={
  playdate:["플레이데이트","싱가포르에서 아이 또래 친구를 만나고, 가까운 동네 모임을 열어보세요."],
  grocery:["로컬 장보기","싱가포르에서 구하기 쉬운 분유, 이유식 재료와 어린이 간식 정보를 찾아보세요."],
  clinic:["병원·소아과","싱가포르 지역별 소아과 위치와 보호자 방문 후기를 찾아보세요."],
  medicine:["약·상비약","싱가포르와 한국에서 구입하는 육아 상비약과 제품 정보를 모았어요."],
  gear:["육아용품","기저귀, 유모차와 아기용품의 실사용 정보를 살펴보세요."],
  compare:["제품 비교","기저귀와 분유의 제품 설명과 사용 후기를 나란히 비교해 보세요."],
  outing:["키즈카페·나들이","싱가포르에서 아이와 가기 좋은 장소를 월령과 지역으로 찾아보세요."],
  preschool:["어린이집·교육","싱가포르 영유아 보육과 유치원 정보를 찾아보세요."],
  fruit:["월령별 과일","아기 월령에 맞춘 과일 손질과 제공 방법을 살펴보세요."],
  nursery:["쇼핑몰 수유실","싱가포르 쇼핑몰 수유실의 위치와 기저귀 교환대, 정수기 등 편의시설을 찾아보세요."],
  passes:["연간회원권·시즌패스","아이와 자주 가는 동물원, 전시관과 가족 시설의 회원권을 살펴보세요."],
  prep:["외출·여행 체크리스트","아기와 외출하거나 여행할 때 챙길 준비물을 확인해 보세요."],
  benefit:["부모급여 계산기","한국 출입국 일정에 따른 부모급여 예상액을 확인해 보세요."],
  living:["싱가포르 생활","비자, 예방접종, 육아 행정과 일상 정보를 모았어요."],
  recommendations:["우리들의 추천","싱가포르에 사는 부모가 공유한 제품과 장소를 찾아보세요."]
};
const PUBLIC_REGIONS={west:"WEST",north:"NORTH",central:"CENTRAL",east:"EAST",south:"SOUTH"};
const REGION_TOPICS=["nursery","outing","clinic","passes","preschool","playdate"];
const GROUP_ROUTE_ALIASES={goingout:"outing",shopping:"grocery",babygear:"gear",health:"clinic",livinggroup:"living"};
const escapePage=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);

function directoryRoute(path){
  const category=path.match(/^\/category\/([a-z]+)\/?$/)?.[1];
  if(category&&(Object.hasOwn(DIRECTORY_ROUTES,category)||Object.hasOwn(GROUP_ROUTE_ALIASES,category))){
    const actual=GROUP_ROUTE_ALIASES[category]||category;
    const [title,description]=DIRECTORY_ROUTES[actual];
    return {title,description,category:actual,canonical:"/category/"+actual};
  }
  const region=path.match(/^\/region(?:\/([a-z]+)(?:\/([a-z]+))?)?\/?$/);
  if(!region)return null;
  const [,zone,topic]=region;
  if((zone&&zone!=="all"&&!Object.hasOwn(PUBLIC_REGIONS,zone))||(topic&&!REGION_TOPICS.includes(topic)))return null;
  const place=PUBLIC_REGIONS[zone]?"싱가포르 "+PUBLIC_REGIONS[zone]:"싱가포르 지역별";
  const topicTitle=topic?DIRECTORY_ROUTES[topic][0]:"육아 정보";
  const description=place+"의 "+(topic?topicTitle+" 정보를":"수유실, 나들이, 병원과 모임 정보를")+" 한곳에서 찾아보세요.";
  return {title:place+" "+topicTitle,description,region:zone,topic,
    canonical:"/region"+(zone&&zone!=="all"||topic?"/"+zone:"")+(topic?"/"+topic:"")};
}

async function serveDirectoryPage(req,env,route){
  const asset=await env.ASSETS.fetch(new Request(new URL("/",req.url),{method:"GET"}));
  if(!asset.ok)return asset;
  const input=await asset.text();
  const dataLine=input.split("\n").find(line=>line.startsWith("const DATA="));
  const recordsText=dataLine?.slice("const DATA=".length).trimEnd().replace(/;$/,"");
  let records=[];
  if(recordsText){
    try{records=JSON.parse(recordsText).records||[];}catch{}
  }
  const zone=route.region&&route.region!=="all"?route.region:null;
  const topic=route.category||route.topic;
  const matches=records.filter(item=>(!topic||item.category===topic)&&(!zone||item.region?.toLowerCase()===zone)&&(!route.canonical.startsWith("/region")||REGION_TOPICS.includes(item.category)));
  const seeds=[...FAMILY_SEEDS,...NEW_NURSERY_SEEDS].flatMap(([,category,title,region,,,desc])=>
    (!topic||category===topic)&&(!zone||region.toLowerCase()===zone)?[{title,desc}]:[]);
  const preview=[...matches,...seeds].slice(0,4).map(item=>
    "<li><strong>"+escapePage(item.title)+"</strong>"+(item.desc?"<p>"+escapePage(item.desc)+"</p>":"")+"</li>").join("");
  const links=(route.region!==undefined||route.canonical==="/region"?
    Object.entries(PUBLIC_REGIONS).map(([key,label])=>["/region/"+key,label]):
    ["outing","clinic","nursery","playdate"].map(key=>["/category/"+key,DIRECTORY_ROUTES[key][0]]))
    .map(([href,label])=>'<a class="ui-button" href="'+href+'">'+escapePage(label)+'</a>').join(" ");
  const title=escapePage(route.title+" | 싱가포르 육아백과"),desc=escapePage(route.description),canonical=PUBLIC_SITE+route.canonical;
  const html=input.replace(/<title>[^<]*<\/title>/,()=>"<title>"+title+"</title>")
    .replace(/(<meta (?:name="twitter:title"|property="og:title") content=")[^"]+/g,(_,prefix)=>prefix+title)
    .replace(/(<meta (?:name="description"|name="twitter:description"|property="og:description") content=")[^"]+/g,(_,prefix)=>prefix+desc)
    .replace(/(<meta property="og:url" content="|<link rel="canonical" href=")[^"]+/g,(_,prefix)=>prefix+canonical)
    .replace('id="homeLanding" class="homeLanding"','id="homeLanding" class="homeLanding hide"')
    .replace("<!-- ROUTE_PREVIEW -->",()=>'<section id="routePreview" class="route-preview"><h1>'+escapePage(route.title)+'</h1><p>'+desc+'</p>'+
      (preview?"<ul>"+preview+"</ul>":"")+'<nav aria-label="관련 육아 정보">'+links+'</nav></section>');
  return new Response(req.method==="HEAD"?null:html,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"public, max-age=300"}});
}

function directorySitemap(){
  const paths=["/","/region",...Object.keys(DIRECTORY_ROUTES).map(key=>"/category/"+key),
    ...Object.keys(PUBLIC_REGIONS).flatMap(zone=>["/region/"+zone,...REGION_TOPICS.map(topic=>"/region/"+zone+"/"+topic)])];
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
    paths.map(path=>"<url><loc>"+PUBLIC_SITE+path+"</loc></url>").join("")+"</urlset>";
}

export default {async fetch(req,env){
  const url=new URL(req.url);
  if(req.method==="GET"||req.method==="HEAD"){
    if(url.pathname==="/sitemap.xml")return new Response(req.method==="HEAD"?null:directorySitemap(),{headers:{"content-type":"application/xml; charset=utf-8"}});
    if(url.pathname==="/robots.txt")return new Response(req.method==="HEAD"?null:"User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: "+PUBLIC_SITE+"/sitemap.xml\n",{headers:{"content-type":"text/plain; charset=utf-8"}});
    const route=directoryRoute(url.pathname);
    if(route)return serveDirectoryPage(req,env,route);
    if(/^\/(category|region)(?:\/|$)/.test(url.pathname))return new Response("페이지를 찾을 수 없어요.",{status:404,headers:{"content-type":"text/plain; charset=utf-8"}});
  }
  const isHealth=url.pathname==="/api/status";
  const deleteMatch=url.pathname.match(/^\/api\/recommendations\/([0-9a-fA-F-]{36})$/);
  const productDelete=url.pathname.match(/^\/api\/product-reviews\/([0-9a-fA-F-]{36})$/);
  const productEdit=productDelete&&req.method==="PATCH";
  const productPath=url.pathname==="/api/product-reviews";
  const visitorPath=url.pathname==="/api/visitors/today";
  const playdatePath=url.pathname==="/api/playdates";
  const playdateDelete=url.pathname.match(/^\/api\/playdates\/([0-9a-fA-F-]{36})$/);
  const playdateJoin=url.pathname.match(/^\/api\/playdates\/([0-9a-fA-F-]{36})\/join$/);
  const summaryPath=url.pathname==="/api/review-summary";
  const greetingsPath=url.pathname==="/api/daily-greetings";
  const recentPath=url.pathname==="/api/recent-reviews";
  const listingRatingsPath=url.pathname==="/api/listing-ratings";
  const listingHelpful=url.pathname.match(/^\/api\/recommendations\/([0-9a-fA-F-]{36})\/helpful$/);
  const helpfulPath=url.pathname.match(/^\/api\/product-reviews\/([0-9a-fA-F-]{36})\/helpful$/);
  const searchPath=url.pathname==="/api/search";
  const photoGet=url.pathname.match(/^\/api\/review-photos\/([0-9a-fA-F-]{36})$/);
  const listingPhoto=url.pathname.match(/^\/api\/listing-photos\/([0-9a-fA-F-]{36})$/);
  const playdateEdit=playdateDelete&&req.method==="PATCH";
  const recommendationEdit=deleteMatch&&req.method==="PATCH";
  if(!deleteMatch&&!productDelete&&!productPath&&!visitorPath&&!playdatePath&&!playdateDelete&&!playdateJoin&&!summaryPath&&!greetingsPath&&!recentPath&&!listingRatingsPath&&!helpfulPath&&!listingHelpful&&!searchPath&&!photoGet&&!listingPhoto&&url.pathname!=="/api/recommendations"&&!isHealth)return env.ASSETS.fetch(req);
  if((deleteMatch||productDelete||playdateDelete)&&req.method!=="DELETE"&&!playdateEdit&&!recommendationEdit&&!productEdit)
    return reply({error:"허용되지 않은 요청입니다."},405);
  const adminAction=(playdateDelete&&!playdateEdit)||
    ((productDelete||deleteMatch&&!recommendationEdit||playdateEdit)&&req.headers.has("x-admin-secret"));
  if(adminAction){
    if(!env.ADMIN_DELETE_SECRET||env.ADMIN_DELETE_SECRET.length<8)return reply({error:"관리자 비밀번호가 설정되지 않았습니다."},503);
    if(!await adminAuthorized(req,env))return reply({error:"관리자 비밀번호가 올바르지 않습니다."},403);
  }
  if((deleteMatch||productDelete||productPath||playdateEdit||playdatePath)&&req.method!=="GET"&&req.headers.get("origin")&&req.headers.get("origin")!==url.origin)
    return reply({error:"허용되지 않은 출처입니다."},403);
  if(!env.DB)return reply(isHealth?{database:"not_connected",admin_delete_password:(env.ADMIN_DELETE_SECRET&&env.ADMIN_DELETE_SECRET.length>=8)?"configured":"not_configured",note:"Cloudflare Pages에서 DB 바인딩을 저장한 뒤 새 배포를 시작하세요."}:{error:"현재 배포에 DB 연결이 적용되지 않았습니다. Cloudflare Settings → Bindings에서 DB를 저장하고 Deployments에서 새로 배포해 주세요."},503);
  try{

    if(greetingsPath){
      if(req.method!=="GET"&&req.method!=="POST")return reply({error:"허용되지 않은 요청입니다."},405);
      const now=new Date();
      const day=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Singapore",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);
      const author=await authorHash(req);
      if(req.method==="POST"){
        if(req.headers.get("origin")&&req.headers.get("origin")!==url.origin)return reply({error:"허용되지 않은 출처입니다."},403);
        if(!author)return reply({error:"페이지를 새로고침한 뒤 다시 남겨 주세요."},403);
        if(!(req.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"입력 형식을 확인해 주세요."},415);
      }
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS daily_greetings (
        day TEXT NOT NULL, author_hash TEXT NOT NULL, nickname TEXT NOT NULL,
        message TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY(day,author_hash)
      )`).run();
      if(req.method==="POST"){
        const raw=await req.text();
        if(raw.length>1500)return reply({error:"짧은 한마디를 남겨 주세요."},413);
        let input;try{input=JSON.parse(raw)}catch{return reply({error:"입력 형식을 확인해 주세요."},400)}
        const nickname=norm(input?.nickname,25),message=norm(input?.message,121);
        if(!nickname||nickname.length>24||message.length<2||message.length>120)
          return reply({error:"닉네임과 한마디(2~120자)를 확인해 주세요."},400);
        await env.DB.prepare(`INSERT INTO daily_greetings(day,author_hash,nickname,message,updated_at)
          VALUES(?,?,?,?,?) ON CONFLICT(day,author_hash) DO UPDATE SET
          nickname=excluded.nickname,message=excluded.message,updated_at=excluded.updated_at
        `).bind(day,author,nickname,message,now.toISOString()).run();
      }
      const [latest,mine]=await Promise.all([
        env.DB.prepare("SELECT nickname,message FROM daily_greetings WHERE day=? ORDER BY updated_at DESC LIMIT 3").bind(day).all(),
        author?env.DB.prepare("SELECT nickname,message FROM daily_greetings WHERE day=? AND author_hash=?").bind(day,author).first():null
      ]);
      return reply({items:latest.results||[],mine});
    }
    if(visitorPath){
      if(req.method!=="POST")return reply({error:"허용되지 않은 요청입니다."},405);
      if(req.headers.get("origin")&&req.headers.get("origin")!==url.origin)return reply({error:"허용되지 않은 사이트입니다."},403);
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS daily_visitors (day TEXT NOT NULL, visitor_hash TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(day,visitor_hash))").run();
      const fmt=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Singapore",year:"numeric",month:"2-digit",day:"2-digit"});
      const parts=Object.fromEntries(fmt.formatToParts(new Date()).map(x=>[x.type,x.value]));
      const day=parts.year+"-"+parts.month+"-"+parts.day;
      const cookie=(req.headers.get("cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith("sgbg_vid="));
      const token=cookie?cookie.slice("sgbg_vid=".length):"";
      const valid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(token);
      const id=valid?token:crypto.randomUUID();
      const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(id));
      const hash=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,"0")).join("");
      await env.DB.prepare("INSERT OR IGNORE INTO daily_visitors(day,visitor_hash,created_at) VALUES(?,?,?)").bind(day,hash,new Date().toISOString()).run();
      const count=await env.DB.prepare("SELECT COUNT(*) AS total FROM daily_visitors WHERE day=?").bind(day).first();
      const headers=new Headers(H);
      if(!valid)headers.append("set-cookie","sgbg_vid="+id+"; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=Lax");
      return new Response(JSON.stringify({day,timezone:"Asia/Singapore",visitors:Number(count?.total||0)}),{status:200,headers});
    }
    await prepare(env.DB);
    if((playdatePath&&req.method==="GET")||playdateJoin){
      const columns=await env.DB.prepare("PRAGMA table_info(playdate_participants)").all();
      await ensureColumn(env.DB,"playdate_participants","child_month","INTEGER",columns.results||[]);
      await ensureColumn(env.DB,"playdate_participants","cancel_token_hash","TEXT",columns.results||[]);
      await ensureColumn(env.DB,"playdate_participants","note","TEXT",columns.results||[]);
    }
    const author=await authorHash(req);
    if(playdatePath||playdateEdit){
      const columns=await env.DB.prepare("PRAGMA table_info(playdates)").all();
      await ensureColumn(env.DB,"playdates","author_hash","TEXT",columns.results||[]);
    }
    if(deleteMatch&&!recommendationEdit){
      const itemId=deleteMatch[1];
      if(!adminAction&&!author)return reply({error:"작성자만 삭제할 수 있습니다."},403);
      const result=await env.DB.prepare("DELETE FROM recommendations WHERE id=? AND (?=1 OR author_hash=?)").bind(itemId,adminAction?1:0,author).run();
      if((result.meta?.changes||0)===0)return reply({error:"삭제할 글을 찾을 수 없습니다."},404);
      return reply({ok:true,deleted:itemId});
    }


    if(playdateJoin){
      if(req.method!=="POST"&&req.method!=="DELETE")return reply({error:"허용되지 않은 요청입니다."},405);
      if(req.headers.get("origin")&&req.headers.get("origin")!==url.origin)return reply({error:"허용되지 않은 출처입니다."},403);
      if(!(req.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"닉네임을 입력해 주세요."},415);
      const raw=await req.text();if(raw.length>1500)return reply({error:"입력이 너무 깁니다."},413);
      let data;try{data=JSON.parse(raw)}catch{return reply({error:"형식이 올바르지 않습니다."},400)}
      const token=data?.cancel_token;
      if((req.method==="DELETE"||token!==undefined)&&!helpfulTokenPattern.test(token)){
        return reply({error:"신청을 확인할 수 없습니다."},400);
      }
      const cancelHash=token?await helpfulBrowserHash(token):null;
      if(req.method==="DELETE"){
        const removed=await env.DB.prepare("DELETE FROM playdate_participants WHERE playdate_id=? AND cancel_token_hash=?").bind(playdateJoin[1],cancelHash).run();
        if(!removed.meta?.changes)return reply({error:"이 브라우저에서 신청한 내역을 찾을 수 없습니다."},404);
        return reply({ok:true});
      }
      const nickname=norm(data?.nickname,24).replace(/\s+/g," ");
      if(nickname.length<2||/[<>\u0000-\u001f]/.test(nickname))return reply({error:"닉네임을 2~24자로 입력해 주세요."},400);
      const value=data?.note??"";
      if(typeof value!=="string"||value.trim().length>120||/[\u0000-\u0008\u000b-\u001f\u007f]/.test(value)){
        return reply({error:"비고를 120자 이내로 입력해 주세요."},400);
      }
      const note=value.trim().replace(/\s+/g," ")||null;
      const childMonth=data?.child_month??null;
      if(childMonth!==null&&(!Number.isInteger(childMonth)||childMonth<0||childMonth>120)){
        return reply({error:"아기 월령을 0~120개월 사이의 정수로 입력해 주세요."},400);
      }
      const id=playdateJoin[1],localNow=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Singapore",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()).replace(" ","T");
      const insert=await env.DB.prepare("INSERT OR IGNORE INTO playdate_participants(playdate_id,nickname,joined_at,child_month,cancel_token_hash,note) SELECT p.id,?,?,?,?,? FROM playdates p WHERE p.id=? AND p.approved=1 AND p.starts_at>? AND LOWER(p.nickname)<>LOWER(?) AND (SELECT COUNT(*) FROM playdate_participants pp WHERE pp.playdate_id=p.id) < p.capacity-1 AND NOT EXISTS(SELECT 1 FROM playdate_participants pp WHERE pp.playdate_id=p.id AND LOWER(pp.nickname)=LOWER(?))").bind(nickname,new Date().toISOString(),childMonth,cancelHash,note,id,localNow,nickname,nickname).run();
      if((insert.meta?.changes||0)===0){
        const meeting=await env.DB.prepare("SELECT nickname,capacity,starts_at FROM playdates WHERE id=? AND approved=1").bind(id).first();
        if(!meeting)return reply({error:"모집글을 찾을 수 없습니다."},404);
        if(meeting.starts_at<=localNow)return reply({error:"이미 시작했거나 지난 모임입니다."},409);
        if(meeting.nickname.toLowerCase()===nickname.toLowerCase())return reply({error:"모임 작성자는 이미 참여 인원에 포함됩니다."},409);
        const match=await env.DB.prepare("SELECT nickname,cancel_token_hash,note FROM playdate_participants WHERE playdate_id=? AND LOWER(nickname)=LOWER(?)").bind(id,nickname).first();
        if(match&&cancelHash&&match.cancel_token_hash===cancelHash)return reply({ok:true,nickname:match.nickname,note:match.note},200);
        if(match)return reply({error:"이미 신청한 닉네임입니다."},409);
        return reply({error:"모집이 마감되었습니다."},409);
      }
      return reply({ok:true,message:"참여 신청이 등록되었습니다.",nickname,note},201);
    }
    if(playdateDelete&&!playdateEdit){
      const id=playdateDelete[1];
      const [,result]=await env.DB.batch([
        env.DB.prepare("DELETE FROM playdate_participants WHERE playdate_id=?").bind(id),
        env.DB.prepare("DELETE FROM playdates WHERE id=?").bind(id)
      ]);
      return (result.meta?.changes||0)>0?reply({ok:true}):reply({error:"삭제할 모임이 없습니다."},404);
    }
    if(playdatePath||playdateEdit){
      if(req.method!=="GET"&&req.method!=="POST"&&!playdateEdit)return reply({error:"허용되지 않은 요청입니다."},405);
      if(req.method==="GET"){
        const localNow=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Singapore",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()).replace(" ","T");
        const rows=await env.DB.prepare(`
          WITH editions AS (
            SELECT id,ROW_NUMBER() OVER (ORDER BY created_at,id) AS edition
            FROM playdates WHERE approved=1 AND place<>?
          ), visible AS (
            SELECT p.id,p.nickname,p.place,p.starts_at,p.min_month,p.max_month,p.capacity,
              p.details,p.notes,p.region,p.created_at,n.edition,
              COALESCE(p.author_hash=?,0) AS owned,
              CASE WHEN p.starts_at>? THEN 0 ELSE 1 END AS past
            FROM playdates p LEFT JOIN editions n ON n.id=p.id
            WHERE p.approved=1 AND (p.place<>? OR p.author_hash=?)
          ), ranked AS (
            SELECT *,ROW_NUMBER() OVER (
              PARTITION BY past ORDER BY CASE WHEN past=0 THEN starts_at END ASC,starts_at DESC,id
            ) AS position
            FROM visible
          )
          SELECT id,nickname,place,starts_at,min_month,max_month,capacity,details,notes,region,created_at,edition,owned
          FROM ranked WHERE position<=120 ORDER BY past,position
        `).bind(TEST_PLAYDATE_PLACE,author,localNow,TEST_PLAYDATE_PLACE,author).all();
        const participants=await env.DB.prepare(`
          SELECT pp.playdate_id,pp.nickname,pp.child_month,
            CASE WHEN p.author_hash=? THEN pp.note END AS note
          FROM playdate_participants pp JOIN playdates p ON p.id=pp.playdate_id
          ORDER BY pp.joined_at ASC LIMIT 3000
        `).bind(author).all();
        const byId=new Map();
        for(const p of participants.results||[]){
          if(!byId.has(p.playdate_id))byId.set(p.playdate_id,[]);
          byId.get(p.playdate_id).push({nickname:p.nickname,child_month:p.child_month,...(p.note?{note:p.note}:{})});
        }
        return reply({items:(rows.results||[]).map(p=>{
          const all=byId.get(p.id)||[];
          const participant_details=all.slice(0,Math.max(0,p.capacity-1));
          return {...p,participants:participant_details.map(person=>person.nickname),participant_details,joined_count:1+all.length};
        })});
      }
      if(!(req.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"입력 형식을 확인해 주세요."},415);
      const raw=await req.text();if(raw.length>4500)return reply({error:"내용이 너무 깁니다."},413);
      let d;try{d=JSON.parse(raw)}catch{return reply({error:"입력 형식이 올바르지 않습니다."},400)}
      if(!d||typeof d!=="object")return reply({error:"입력 형식을 확인해 주세요."},400);
      if(d.website)return reply({ok:true});
      const nickname=norm(d.nickname,24),place=norm(d.place,110),starts_at=norm(d.starts_at,40),region=norm(d.region,24),
      details=norm(d.details,500),notes=norm(d.notes,450),capacity=Number(d.capacity),min=Number(d.min_month),max=Number(d.max_month);
      if((!playdateEdit&&nickname.length<2)||place.length<2||details.length<4||!["Central","East","West","North","South","Unknown"].includes(region)
         ||!Number.isInteger(capacity)||capacity<2||capacity>50||!Number.isInteger(min)||!Number.isInteger(max)||min<0||max>120||min>max)
        return reply({error:"장소·월령·정원·내용을 확인해 주세요."},400);
      if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(starts_at)||!Number.isFinite(Date.parse(starts_at)))
        return reply({error:"날짜와 시간을 선택해 주세요."},400);
      const meetingAt=Date.parse(starts_at+"+08:00");
      if(!Number.isFinite(meetingAt)||meetingAt<Date.now()-3600000||meetingAt>Date.now()+365*86400000)
        return reply({error:"모임은 앞으로 1년 이내 날짜로 등록해 주세요."},400);
      if(playdateEdit){
        if(!adminAction&&!author)return reply({error:"작성자만 수정할 수 있습니다."},403);
        const id=playdateDelete[1];
        const result=await env.DB.prepare(`
          UPDATE playdates SET place=?,starts_at=?,min_month=?,max_month=?,capacity=?,details=?,notes=?,region=?
          WHERE id=? AND approved=1 AND (?=1 OR author_hash=?)
            AND ?>=(SELECT COUNT(*)+1 FROM playdate_participants WHERE playdate_id=playdates.id)
        `).bind(place,starts_at,min,max,capacity,details,notes,region,id,adminAction?1:0,author,capacity).run();
        if(!result.meta?.changes){
          const permitted=await env.DB.prepare("SELECT id FROM playdates WHERE id=? AND approved=1 AND (?=1 OR author_hash=?)").bind(id,adminAction?1:0,author).first();
          return permitted?reply({error:"정원은 이미 신청한 인원보다 작게 변경할 수 없습니다."},409):reply({error:"이 모임을 수정할 권한이 없습니다."},403);
        }
        return reply({ok:true,id});
      }
      const id=crypto.randomUUID(),now=new Date().toISOString();
      await env.DB.prepare("INSERT INTO playdates(id,nickname,place,starts_at,min_month,max_month,capacity,details,notes,region,created_at,approved,author_hash) VALUES(?,?,?,?,?,?,?,?,?,?,?,1,?)")
        .bind(id,nickname,place,starts_at,min,max,capacity,details,notes,region,now,author).run();
      return reply({ok:true,id},201);
    }

    if(searchPath){
      if(req.method!=="GET")return reply({error:"허용되지 않은 요청입니다."},405);
      const q=norm(url.searchParams.get("q"),65);
      if(q.length<2)return reply({items:[]});
      const pattern="%"+q.replace(/[\\%_]/g, v=>"\\"+v)+"%";
      const categories={"nursery":["수유실","쇼핑몰 수유실","기저귀갈이대","nursing room"],"passes":["연간회원권","연간 회원권","시즌패스","시즌 패스","annual pass"],"clinic":["병원","소아과","병원 소아과","의료기관","clinic","hospital"],"grocery":["장보기","로컬 장보기","먹거리"],"gear":["육아용품","육아 용품"],"medicine":["약","상비약","약 상비약"],"outing":["나들이","키즈카페","가볼만한 곳","가볼 만한 곳","아이와 외출"],"preschool":["어린이집","교육","어린이집 교육"],"living":["생활 정보","싱가포르 생활"]};
      const category=Object.keys(categories).find(key=>categories[key].includes(q.toLowerCase()))||null;
      const rec=await env.DB.prepare("SELECT CASE WHEN listing_subcategory IS NULL THEN 'recommendation' ELSE 'listing' END AS kind,category,title,listing_subcategory AS snippet,id FROM recommendations WHERE approved=1 AND ((? IS NOT NULL AND category=?) OR (? IS NULL AND (title LIKE ? ESCAPE '\\' OR listing_subcategory LIKE ? ESCAPE '\\'))) ORDER BY created_at DESC LIMIT 6").bind(category,category,category,pattern,pattern).all();
      const plays=category?null:await env.DB.prepare("SELECT 'playdate' AS kind,'playdate' AS category,place AS title,NULL AS snippet,id FROM playdates WHERE approved=1 AND place<>? AND place LIKE ? ESCAPE '\\' ORDER BY starts_at DESC LIMIT 5").bind(TEST_PLAYDATE_PLACE,pattern).all();
      return reply({items:[...(rec.results||[]),...(plays?.results||[])]});
    }
    if(summaryPath){
      if(req.method!=="GET")return reply({error:"허용되지 않은 요청입니다."},405);
      const markers=[...MEMBER_REVIEW_IDS].map(()=>"?").join(",");
      const rows=await env.DB.prepare(`
        WITH ranked AS (
          SELECT *,ROW_NUMBER() OVER (PARTITION BY category,product_title ORDER BY created_at DESC,id DESC) AS recency
          FROM product_reviews WHERE approved=1
        )
        SELECT category,product_title,COUNT(*) AS total,
          SUM(CASE WHEN sentiment='good' THEN 1 ELSE 0 END) AS good,
          SUM(CASE WHEN sentiment='neutral' THEN 1 ELSE 0 END) AS neutral,
          SUM(CASE WHEN sentiment='bad' THEN 1 ELSE 0 END) AS bad,
          MAX(CASE WHEN id IN (${markers}) THEN 1 ELSE 0 END) AS member_experience,
          MAX(CASE WHEN recency=1 THEN substr(body,1,136) END) AS latest_excerpt,
          MAX(created_at) AS latest_at
        FROM ranked GROUP BY category,product_title
      `).bind(...MEMBER_REVIEW_IDS).all();
      return reply({items:rows.results||[]});
    }
    if(recentPath){
      if(req.method!=="GET")return reply({error:"허용되지 않은 요청입니다."},405);
      const existingToken=helpfulBrowserToken(req);
      const token=existingToken||crypto.randomUUID();
      const hash=await helpfulBrowserHash(token);
      await prepareHelpful(env.DB);
      const includeListings=url.searchParams.get("include")==="listings";
      const existingListingToken=includeListings?helpfulBrowserToken(req,listingHelpfulCookie):null;
      const listingToken=includeListings?(existingListingToken||crypto.randomUUID()):null;
      if(includeListings)await prepareListingHelpful(env.DB);
      const listingFeed=includeListings?`
        UNION ALL
        SELECT r.id,r.nickname,r.reason AS body,NULL AS sentiment,r.created_at,r.category,r.title AS product_title,
          r.photo_data IS NOT NULL AS has_photo,
          (SELECT COUNT(*) FROM listing_helpful_votes v WHERE v.listing_id=r.id) AS helpful_count,
          EXISTS(SELECT 1 FROM listing_helpful_votes v WHERE v.listing_id=r.id AND v.browser_hash=?) AS helped,
          'listing' AS kind,r.link_photo_url,r.url,r.link_photo_checked,r.id AS listing_id
        FROM recommendations r WHERE r.approved=1 AND r.listing_subcategory IS NOT NULL AND r.guide_seed=0
      `:"";
      const rows=await env.DB.prepare(`
        SELECT r.id,r.nickname,r.body,r.sentiment,r.created_at,r.category,COALESCE(place.title,r.product_title) AS product_title,
          r.photo_data IS NOT NULL AS has_photo,
          (SELECT COUNT(*) FROM review_helpful_votes v WHERE v.review_id=r.id) AS helpful_count,
          EXISTS(SELECT 1 FROM review_helpful_votes v WHERE v.review_id=r.id AND v.browser_hash=?) AS helped,
          'review' AS kind,NULL AS link_photo_url,NULL AS url,NULL AS link_photo_checked,place.id AS listing_id
        FROM product_reviews r
        LEFT JOIN recommendations place ON r.product_title='listing:'||place.id AND place.category=r.category AND place.approved=1
        WHERE r.approved=1 AND (r.product_title NOT LIKE 'listing:%' OR place.id IS NOT NULL)
        ${listingFeed}
        ORDER BY created_at DESC,id DESC LIMIT 6
      `).bind(hash,...(listingToken?[await helpfulBrowserHash(listingToken)]:[])).all();
      const items=rows.results||[];
      if(listingFeed)await fillLinkPhotos(env.DB,items);
      const headers=helpfulCookieHeaders(!existingToken&&items.some(item=>item.kind==="review")?token:null);
      if(!existingListingToken&&listingToken&&items.some(item=>item.kind==="listing"))
        headers.append("set-cookie",helpfulCookieHeaders(listingToken,listingHelpfulCookie).get("set-cookie"));
      return new Response(JSON.stringify({items:items.map(item=>({...item,member_experience:(item.kind==="review"?MEMBER_REVIEW_IDS:MEMBER_LISTING_IDS).has(item.id)}))}),{headers});
    }
    if(listingRatingsPath){
      if(req.method!=="GET"&&req.method!=="POST")return reply({error:"허용되지 않은 요청입니다."},405);
      const ratingCookie="sgbg_rating";
      const existingToken=helpfulBrowserToken(req,ratingCookie);
      if(req.method==="GET"){
        const token=existingToken||crypto.randomUUID();
        const hash=await helpfulBrowserHash(token);
        await prepareListingRatings(env.DB);
        const rows=await env.DB.prepare(`
          SELECT place_key,COUNT(*) AS total,AVG(stars) AS average,
            MAX(CASE WHEN browser_hash=? THEN stars ELSE 0 END) AS my_rating
          FROM listing_ratings
          WHERE place_key LIKE 'curated:%' OR EXISTS (
            SELECT 1 FROM recommendations r
            WHERE r.id=substr(place_key,11) AND r.approved=1 AND r.category IN (${LISTING_CATEGORY_SQL}) AND r.listing_subcategory IS NOT NULL
          )
          GROUP BY place_key
        `).bind(hash).all();
        return new Response(JSON.stringify({items:rows.results||[]}),{headers:helpfulCookieHeaders(existingToken?null:token,ratingCookie)});
      }
      if(req.headers.get("origin")&&req.headers.get("origin")!==url.origin)return reply({error:"허용되지 않은 사이트입니다."},403);
      if(!existingToken)return reply({error:"페이지를 새로고침한 뒤 별점을 다시 눌러 주세요."},409);
      const raw=await req.text();
      if(raw.length>1000)return reply({error:"입력이 너무 깁니다."},413);
      let data;try{data=JSON.parse(raw)}catch{return reply({error:"입력 형식을 확인해 주세요."},400)}
      const placeKey=norm(data?.place_key,150),stars=data?.stars;
      if(!Number.isInteger(stars)||stars<0||stars>5)return reply({error:"1점부터 5점까지 선택해 주세요."},400);
      const hash=await helpfulBrowserHash(existingToken);
      await prepareListingRatings(env.DB);
      const curated=placeKey.startsWith("curated:")&&CURATED_LISTINGS.has(placeKey.slice(8));
      const community=/^community:[0-9a-f-]{36}$/.test(placeKey);
      if(stars===0&&(curated||community)){
        await env.DB.prepare("DELETE FROM listing_ratings WHERE place_key=? AND browser_hash=?").bind(placeKey,hash).run();
      }else if(curated){
        await env.DB.prepare("INSERT INTO listing_ratings(place_key,browser_hash,stars) VALUES(?,?,?) ON CONFLICT(place_key,browser_hash) DO UPDATE SET stars=excluded.stars").bind(placeKey,hash,stars).run();
      }else if(community){
        const saved=await env.DB.prepare(`
          INSERT INTO listing_ratings(place_key,browser_hash,stars)
          SELECT ?,?,? FROM recommendations
          WHERE id=? AND approved=1 AND category IN (${LISTING_CATEGORY_SQL}) AND listing_subcategory IS NOT NULL
          ON CONFLICT(place_key,browser_hash) DO UPDATE SET stars=excluded.stars
        `).bind(placeKey,hash,stars,placeKey.slice(10)).run();
        if(!saved.meta?.changes)return reply({error:"항목을 찾을 수 없습니다."},404);
      }else{return reply({error:"항목을 찾을 수 없습니다."},404)}
      const rating=await env.DB.prepare("SELECT COUNT(*) AS total,AVG(stars) AS average FROM listing_ratings WHERE place_key=?").bind(placeKey).first();
      return reply({...rating,place_key:placeKey,my_rating:stars});
    }
    if(helpfulPath||listingHelpful){
      if(req.method!=="POST"&&req.method!=="DELETE")return reply({error:"허용되지 않은 요청입니다."},405);
      if(req.headers.get("origin")&&req.headers.get("origin")!==url.origin)return reply({error:"허용되지 않은 사이트입니다."},403);
      const token=helpfulBrowserToken(req,listingHelpful?listingHelpfulCookie:helpfulCookieName);
      if(!token)return reply({error:"페이지를 새로고침한 뒤 다시 눌러 주세요."},409);
      const id=(listingHelpful||helpfulPath)[1];
      const hash=await helpfulBrowserHash(token);
      const source=listingHelpful?"recommendations":"product_reviews";
      const votes=listingHelpful?"listing_helpful_votes":"review_helpful_votes";
      const key=listingHelpful?"listing_id":"review_id";
      await (listingHelpful?prepareListingHelpful(env.DB):prepareHelpful(env.DB));
      const undo=req.method==="DELETE";
      if(undo){
        await env.DB.prepare(`DELETE FROM ${votes} WHERE ${key}=? AND browser_hash=?`).bind(id,hash).run();
      }else await env.DB.prepare(`
        INSERT OR IGNORE INTO ${votes} (${key},browser_hash)
        SELECT id,? FROM ${source} WHERE id=? AND approved=1
      `).bind(hash,id).run();
      const review=await env.DB.prepare(`
        SELECT (SELECT COUNT(*) FROM ${votes} v WHERE v.${key}=r.id) AS helpful_count
        FROM ${source} r WHERE r.id=? AND r.approved=1
      `).bind(id).first();
      if(!review)return reply({error:"후기를 찾을 수 없습니다."},404);
      return reply({helpful_count:review.helpful_count,helped:!undo});
    }
    if(listingPhoto){
      if(req.method!=="GET")return reply({error:"허용되지 않은 요청입니다."},405);
      const data=await env.DB.prepare("SELECT photo_data FROM recommendations WHERE id=? AND approved=1").bind(listingPhoto[1]).first();
      const payload=data?.photo_data;
      if(!payload)return reply({error:"등록된 사진이 없습니다."},404);
      const bytes=Uint8Array.from(atob(payload.slice("data:image/jpeg;base64,".length)),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{"content-type":"image/jpeg","cache-control":"no-store","x-content-type-options":"nosniff"}});
    }
    if(photoGet){
      if(req.method!=="GET")return reply({error:"허용되지 않은 요청입니다."},405);
      const data=await env.DB.prepare("SELECT photo_data FROM product_reviews WHERE id=? AND approved=1").bind(photoGet[1]).first();
      const payload=data?.photo_data;
      if(!payload||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(payload))return reply({error:"등록된 사진이 없습니다."},404);
      const binary=atob(payload.slice("data:image/jpeg;base64,".length));
      const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{"content-type":"image/jpeg","cache-control":"no-store","x-content-type-options":"nosniff","content-security-policy":"default-src 'none'"}});
    }
    if(productDelete&&!productEdit){
      const id=productDelete[1];
      if(!adminAction&&!author)return reply({error:"작성자만 후기를 삭제할 수 있습니다."},403);
      const result=await env.DB.prepare("DELETE FROM product_reviews WHERE id=? AND (?=1 OR author_hash=?)").bind(id,adminAction?1:0,author).run();
      return (result.meta?.changes||0)>0?reply({ok:true}):reply({error:"삭제할 후기를 찾지 못했습니다."},404);
    }
    if(productPath||productEdit){
      if(req.method==="GET"){
        const category=norm(url.searchParams.get("category"),30);
        const title=norm(url.searchParams.get("title"),130);
        if(!CATEGORIES.has(category)||!title)return reply({error:"상품 정보를 확인해 주세요."},400);
        const listing=title.startsWith("listing:")?await findReviewListing(env.DB,category,title):null;
        if(title.startsWith("listing:")&&!listing)return reply({error:"등록된 제품 또는 장소를 찾을 수 없어요."},404);
        const legacy=legacyReviewTitle(category,listing);
        const existingToken=helpfulBrowserToken(req);
        const token=existingToken||crypto.randomUUID();
        const hash=await helpfulBrowserHash(token);
        await prepareHelpful(env.DB);
        const rows=await env.DB.prepare(`
          SELECT r.id,r.nickname,r.body,r.sentiment,r.created_at,r.photo_data IS NOT NULL AS has_photo,
            COALESCE(r.author_hash=?,0) AS owned,
            (SELECT COUNT(*) FROM review_helpful_votes v WHERE v.review_id=r.id) AS helpful_count,
            EXISTS(SELECT 1 FROM review_helpful_votes v WHERE v.review_id=r.id AND v.browser_hash=?) AS helped
          FROM product_reviews r WHERE r.approved=1 AND r.category=? AND r.product_title IN (?,?)
          ORDER BY r.created_at DESC,r.id DESC LIMIT 80
        `).bind(author,hash,category,title,legacy).all();
        return new Response(JSON.stringify({items:(rows.results||[]).map(item=>({...item,member_experience:MEMBER_REVIEW_IDS.has(item.id)}))}),
          {headers:helpfulCookieHeaders(existingToken?null:token)});
      }
      if(req.method!=="POST"&&!productEdit)return reply({error:"허용되지 않은 요청입니다."},405);
      if(!(req.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"JSON 형식으로 입력해 주세요."},415);
      const raw=await req.text();if(raw.length>243000)return reply({error:"내용 또는 사진이 너무 큽니다."},413);
      let d;try{d=JSON.parse(raw)}catch{return reply({error:"입력 형식이 올바르지 않습니다."},400)}
      if(!d||typeof d!=="object")return reply({error:"후기 정보를 확인해 주세요."},400);
      if(d.website)return reply({ok:true});
      const category=norm(d.category,30),title=norm(d.title,130),nickname=norm(d.nickname,24)||"익명",body=norm(d.body,600),sentiment=norm(d.sentiment,12)||"good";
      let photo=null;
      if(d.photo){
        if(d.photo_consent!==true)return reply({error:"사진 공개 및 개인정보 확인에 동의해 주세요."},400);
        if(typeof d.photo!=="string"||d.photo.length>240000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.photo))
          return reply({error:"사진은 170KB 이하의 JPEG로 올려주세요."},413);
        try{const rawImage=atob(d.photo.slice("data:image/jpeg;base64,".length));if(rawImage.length>170000||rawImage.charCodeAt(0)!==255||rawImage.charCodeAt(1)!==216||rawImage.charCodeAt(2)!==255)throw Error();}catch{return reply({error:"지원하지 않는 이미지입니다."},415)}
        photo=d.photo;
      }
      if(body.length<8||!["good","neutral","bad"].includes(sentiment))return reply({error:"후기(8자 이상)와 평가를 확인해 주세요."},400);
      if(productEdit){
        if(!author)return reply({error:"작성자만 후기를 수정할 수 있습니다."},403);
        const id=productDelete[1];
        const updated=await env.DB.prepare(`
          UPDATE product_reviews SET nickname=?,body=?,sentiment=?,photo_data=COALESCE(?,photo_data)
          WHERE id=? AND approved=1 AND author_hash=?
        `).bind(nickname,body,sentiment,photo,id,author).run();
        if(!updated.meta?.changes)return reply({error:"수정할 수 있는 후기가 없습니다."},404);
        return reply({ok:true,id});
      }
      if(!Object.hasOwn(LISTING_SUBCATEGORIES,category)||title.length<2)
        return reply({error:"후기를 남길 제품 또는 장소를 확인해 주세요."},400);
      const listed=title.startsWith("listing:")?await findReviewListing(env.DB,category,title):CURATED_LISTINGS.has(category+":"+title);
      if(!listed)return reply({error:"등록된 제품 또는 장소를 찾을 수 없어요."},400);
      const id=crypto.randomUUID(),createdAt=new Date().toISOString();
      await env.DB.prepare("INSERT INTO product_reviews (id,category,product_title,nickname,body,sentiment,created_at,approved,photo_data,author_hash) VALUES (?,?,?,?,?,?,?,1,?,?)").bind(id,category,title,nickname,body,sentiment,createdAt,photo,author).run();
      return reply({ok:true,id},201);
    }
    if(isHealth)return reply({database:"connected",table:"ready",admin_delete_password:(env.ADMIN_DELETE_SECRET&&env.ADMIN_DELETE_SECRET.length>=8)?"configured":"not_configured"});
    if(req.method==="GET"&&!deleteMatch){
      if(url.searchParams.get("view")==="home"){
        const recent=await env.DB.prepare(`
          SELECT id,title,reason,category,created_at FROM recommendations
          WHERE approved=1 AND guide_seed=0
          ORDER BY created_at DESC,id DESC LIMIT 2
        `).all();
        return reply({items:recent.results||[]});
      }
      const listings=url.searchParams.get("listings")==="1";
      if(listings)await seedFamilyDirectories(env.DB);
      const existingToken=helpfulBrowserToken(req,listingHelpfulCookie);
      const token=existingToken||crypto.randomUUID();
      const hash=await helpfulBrowserHash(token);
      await prepareListingHelpful(env.DB);
      const columns=`r.id,r.category,r.title,r.url,r.reason,r.nickname,r.created_at,r.listing_subcategory,r.listing_region,
        r.listing_age,r.listing_min_month,r.listing_extra,r.guide_seed,r.photo_data IS NOT NULL AS has_photo,r.link_photo_url,r.link_photo_checked,
        COALESCE(r.author_hash=?,0) AS owned,
        (SELECT COUNT(*) FROM listing_helpful_votes v WHERE v.listing_id=r.id) AS helpful_count,
        EXISTS(SELECT 1 FROM listing_helpful_votes v WHERE v.listing_id=r.id AND v.browser_hash=?) AS helped`;
      const rows=await env.DB.prepare(listings
        ?"SELECT "+columns+" FROM recommendations r WHERE r.approved=1 AND r.listing_subcategory IS NOT NULL ORDER BY r.created_at DESC"
        :"SELECT "+columns+" FROM recommendations r WHERE r.approved=1 AND r.guide_seed=0 ORDER BY r.created_at DESC LIMIT 150").bind(author,hash).all();
      const items=rows.results||[];
      await fillLinkPhotos(env.DB,items);
      const headers=helpfulCookieHeaders(existingToken?null:token,listingHelpfulCookie);
      return new Response(JSON.stringify({items:items.map(directoryListing)}),{headers});
    }
    if(req.method!=="POST"&&!recommendationEdit)return reply({error:"허용되지 않은 요청입니다."},405);
    if(recommendationEdit&&!author)return reply({error:"작성자만 수정할 수 있습니다."},403);
    if(req.headers.get("origin")&&req.headers.get("origin")!==url.origin)return reply({error:"허용되지 않은 출처입니다."},403);
    if(!(req.headers.get("content-type")||"").startsWith("application/json"))return reply({error:"JSON 형식으로 입력해 주세요."},415);
    const body=await req.text();
    if(body.length>235000)return reply({error:"내용 또는 사진이 너무 큽니다."},413);
    let d;try{d=JSON.parse(body)}catch{return reply({error:"입력 형식을 확인해 주세요."},400)}
    if(!d||typeof d!=="object")return reply({error:"입력 형식을 확인해 주세요."},400);
    if(d.website)return reply({ok:true});
    if(d.photo!==undefined&&d.photo!==null){
      const error=listingPhotoError(d.photo,d.photo_consent);
      if(error)return error;
    }
    const category=norm(d.category,30),title=norm(d.title,90),reason=norm(d.reason,400);
    const nickname=norm(d.nickname,24)||"익명",link=norm(d.url,600);
    const listingSubcategory=norm(d.listing_subcategory,40),listingRegion=norm(d.listing_region,24);
    if(listingSubcategory&&(!Object.hasOwn(LISTING_SUBCATEGORIES,category)||!LISTING_SUBCATEGORIES[category].includes(listingSubcategory))){
      return reply({error:"등록할 세부 분류를 선택해 주세요."},400);
    }
    if(isFamilyDirectory(category)&&!listingSubcategory)return reply({error:"등록할 세부 분류를 선택해 주세요."},400);
    if(listingSubcategory&&(isFamilyDirectory(category)||category==="outing"||["clinic","preschool"].includes(category)&&listingRegion)&&!LISTING_REGIONS.has(listingRegion)){
      return reply({error:"장소가 있는 지역을 선택해 주세요."},400);
    }
    if(!CATEGORIES.has(category)||title.length<2||reason.length<8||nickname.length<2)return reply({error:"카테고리·닉네임·제목·추천 이유를 확인해 주세요."},400);
    if(link){try{const u=new URL(link);if(!["https:","http:"].includes(u.protocol)||u.username||u.password)throw Error("URL")}catch{return reply({error:"정확한 웹사이트 링크를 입력해 주세요."},400)}}
    const ages=d.listing_age,month=d.listing_min_month;
    if(ages!==undefined&&(!Array.isArray(ages)||ages.length>LISTING_AGE_BANDS.size||ages.some(age=>!LISTING_AGE_BANDS.has(age))))
      return reply({error:"추천 월령대를 다시 선택해 주세요."},400);
    if(month!=null&&(!Number.isInteger(month)||month<0||month>48))
      return reply({error:"추천 시작 월령은 0~48개월 사이에서 선택해 주세요."},400);
    const savedAges=ages?.length?JSON.stringify([...new Set(ages)]):null;
    let extra=null;
    const data=d.listing_extra||{};
    const visited=LOCAL_LISTING_CATEGORIES.has(category)?norm(data.visited,16):"";
    const date=Date.parse(visited+"T00:00:00Z");
    if(visited&&(!/^\d{4}-\d{2}-\d{2}$/.test(visited)||!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==visited)){
      return reply({error:"방문일 또는 가격 확인일을 확인해 주세요."},400);
    }
    const features=Array.isArray(data.features)?[...new Set(data.features.filter(id=>NURSERY_FEATURES.has(id)))]:[];
    if(isFamilyDirectory(category)){
      const notes=norm(data.notes,350);
      if(category==="nursery"){
        extra=JSON.stringify({floor:norm(data.floor,45),directions:norm(data.directions,180),visited,features,notes});
      }else{
        const price=data.price??null;
        if(price!==null&&(!Number.isFinite(price)||price<0||price>100000))return reply({error:"가격을 싱가포르 달러로 확인해 주세요."},400);
        const basis=norm(data.basis,75);
        if(price!==null&&!basis)return reply({error:"가격 기준을 적어 주세요. 예: 성인 1인, 가족권, 시작가."},400);
        extra=JSON.stringify({price,basis,duration:norm(data.duration,45),visited,notes});
      }
    }else if(LOCAL_LISTING_CATEGORIES.has(category)&&(visited||features.length)){
      extra=JSON.stringify({visited,features});
    }
    if(category==="medicine"&&data.market!=null){
      if(!["SG","KR"].includes(data.market))return reply({error:"구매 국가를 확인해 주세요."},400);
      extra=JSON.stringify({market:data.market});
    }
    const sub=listingSubcategory||null,region=sub&&LOCAL_LISTING_CATEGORIES.has(category)?listingRegion||"Unknown":null;
    if(recommendationEdit){
      const id=deleteMatch[1];
      const previous=await env.DB.prepare("SELECT category,listing_subcategory,url,photo_data IS NOT NULL AS has_photo,link_photo_url,link_photo_checked FROM recommendations WHERE id=? AND approved=1 AND author_hash=?").bind(id,author).first();
      if(!previous)return reply({error:"이 추천 글을 수정할 권한이 없습니다."},403);
      if(previous.listing_subcategory&&(previous.category!==category||!sub))
        return reply({error:"등록한 항목의 큰 카테고리는 변경할 수 없어요."},400);
      const hasPhoto=d.photo===undefined?Boolean(previous.has_photo):Boolean(d.photo);
      const sameLink=previous.url===link;
      const linkPhoto=hasPhoto?(sameLink?previous.link_photo_url:null):await findLinkPhoto(link);
      const linkChecked=hasPhoto?(sameLink?previous.link_photo_checked:null):1;
      const listed=sub?await findReviewListing(env.DB,category,"listing:"+id):null;
      const legacy=legacyReviewTitle(category,listed);
      const update=env.DB.prepare(`
        UPDATE recommendations SET category=?,title=?,url=?,reason=?,nickname=?,listing_subcategory=?,listing_region=?,listing_extra=?,
          photo_data=CASE WHEN ? THEN ? ELSE photo_data END,
          listing_age=CASE WHEN ? THEN ? ELSE listing_age END,
          listing_min_month=CASE WHEN ? THEN ? ELSE listing_min_month END,
          link_photo_url=?,link_photo_checked=?
        WHERE id=? AND approved=1 AND author_hash=?
      `).bind(category,title,link,reason,nickname,sub,region,extra,d.photo!==undefined?1:0,d.photo??null,
        ages!==undefined?1:0,savedAges,month!==undefined?1:0,month??null,linkPhoto,linkChecked,id,author);
      const updated=legacy&&legacy!==title?(await env.DB.batch([
        env.DB.prepare(`UPDATE product_reviews SET product_title=? WHERE category=? AND product_title=?
          AND EXISTS(SELECT 1 FROM recommendations WHERE id=? AND author_hash=? AND title=? AND approved=1)
          AND (SELECT COUNT(*) FROM recommendations WHERE category=? AND title=? AND approved=1 AND listing_subcategory IS NOT NULL)=1
        `).bind("listing:"+id,category,legacy,id,author,legacy,category,legacy),
        update
      ]))[1]:await update.run();
      if(!updated.meta?.changes)return reply({error:"이 추천 글을 수정할 권한이 없습니다."},403);
      const item=await env.DB.prepare("SELECT photo_data IS NOT NULL AS has_photo,link_photo_url,created_at FROM recommendations WHERE id=?").bind(id).first();
      return reply({ok:true,id,...item});
    }
    const id=crypto.randomUUID(),created_at=new Date().toISOString();
    const photo=d.photo?null:await findLinkPhoto(link);
    await env.DB.prepare("INSERT INTO recommendations (id,category,title,url,reason,created_at,approved,nickname,listing_subcategory,listing_region,photo_data,author_hash,listing_age,listing_min_month,link_photo_url,link_photo_checked,listing_extra) VALUES (?,?,?,?,?,?,1,?,?,?,?,?,?,?,?,?,?)")
      .bind(id,category,title,link,reason,created_at,nickname,sub,region,d.photo??null,author,savedAges,month??null,photo,d.photo?null:1,extra).run();
    return reply({ok:true,id,created_at,has_photo:d.photo?1:0,link_photo_url:photo},201);
  }catch(err){return reply({error:"데이터베이스 처리 중 오류가 발생했습니다. 배포 및 D1 설정을 확인해 주세요."},500)}
}};
