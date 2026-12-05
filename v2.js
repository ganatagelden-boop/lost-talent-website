
/* ================= v3: live shared data (db), proof, interview, company, admin ================= */
var EV={},IP={i:0,a:{},r:{}},CO={sel:'',sl:{},cmp:[],dt:'',draft:[]},PS={u:null};
var DBH=null,UID=null,UNAME='',ISADM=false,PROF={},JOBS={},APPS={},PROFS={},LASTP='',LASTS='',_t1=0,_t2=0,_rr=0,_fe=0;
var LTAuth=null,LTConfigError='',LTLoadError='',LTUnsubs=[],LTProfileReady=false,LTJobsUnsub=null;
function PV(){return PROF.visible!==false}
function dispName(){return (UNAME||x('عضو','Member')).slice(0,60)}
function stKey(){return 'lt_st_'+String(U&&U.email||'').toLowerCase()}
function stObj(){return{SV:SV,AP:AP,MS:MS,RM:RM,EV:EV,TT:TT,CO:CO,CVD:CVD,DS:DS,IP:IP}}
function applySt(s){if(!s)return;SV=s.SV||{};AP=s.AP||{};MS=s.MS||{};RM=s.RM||{};EV=s.EV||{};TT=s.TT||null;CO=Object.assign({sel:'',sl:{},cmp:[],dt:'',draft:[]},s.CO||{});CVD=s.CVD||null;DS=s.DS||newDS();IP=s.IP||{i:0,a:{},r:{}}}
function ldState(){return Promise.resolve()}
function resetState(){SV={};AP={};MS={};RM={};EV={};TT=null;IP={i:0,a:{},r:{}};CO={sel:'',sl:{},cmp:[],dt:'',draft:[]};CVD=null;DS=newDS();LASTS='';LASTP=''}
function skillsMap(){var o={};allSk().forEach(function(s){if(lv(s)>0)o[s]=lv(s)});return o}
function evMap(){var o={};Object.keys(EV).forEach(function(s){if(evOf(s)&&lv(s)>0)o[s]={t:EV[s].t||'project',v:EV[s].v}});return o}
function profPayload(){var vis=PV(),sk=skillsMap();return{role:0,name:vis?dispName():'',createdAt:PROF.createdAt||Date.now(),visible:vis,hasSkills:Object.keys(sk).length>0,skills:vis?sk:{},ev:vis?evMap():{},field:tt()}}
function pushProfile(){if(!DBH||!U||!LTProfileReady||U.role!=0)return;var p=profPayload(),j=JSON.stringify(p);if(j==LASTP)return;LASTP=j;p.updatedAt=Date.now();PROF=Object.assign({},PROF,p);DBH.doc('profiles/'+UID).set(p).catch(function(e){LASTP='';dberr(e)})}
function dberr(e){var code=e&&e.code?': '+e.code:'';setFirebaseNotice(x('تعذّر الوصول إلى البيانات المشتركة. تحقق من إعدادات Firebase وقواعد Firestore'+code,'Could not access shared data. Check Firebase setup and Firestore rules'+code),true)}
function svState(){if(!U||!LTProfileReady)return;
 if(DBH){var j=JSON.stringify(stObj());if(j!=LASTS){clearTimeout(_t1);_t1=setTimeout(function(){LASTS=j;DBH.collection('data/users/'+UID).doc('state').set(stObj()).catch(function(){LASTS='';dberr()})},800)}
  clearTimeout(_t2);_t2=setTimeout(pushProfile,1000)}}
function setPV(v){PROF.visible=!!v;pushProfile();go()}
function rr(){clearTimeout(_rr);_rr=setTimeout(function(){var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;if(['comp','admin','jobs','cand'].indexOf(R)>-1)go()},350)}
function toMap(s){var o={};s.docs.forEach(function(d){o[d.id]=d.data()});return o}
function subs(){LTUnsubs.forEach(function(u){u()});LTUnsubs=[];
 var er=function(e){dberr(e)};
 var ac=DBH.collection('applications');
 LTUnsubs.push((U.role==2?ac:U.role==1?ac.where('companyId','==',UID):ac.where('uid','==',UID)).onSnapshot(function(s){APPS=toMap(s);rr()},er));
 if(U.role==1)LTUnsubs.push(DBH.collection('profiles').where('role','==',0).where('visible','==',true).onSnapshot(function(s){PROFS=toMap(s);rr()},er));
 if(U.role==2)LTUnsubs.push(DBH.collection('profiles').onSnapshot(function(s){PROFS=toMap(s);rr()},er))}
function enter(){var r=PROF.role;U={email:LTAuth.email,uid:UID,role:r,db:1};UNAME=PROF.name||LTAuth.displayName||LTAuth.email.split('@')[0];ISADM=r==2;PS.u=UID;LTProfileReady=true;subs();return loadLatest().then(function(){go()},function(e){dberr(e);go()})}
function joinAs(r){var nm='';
 if(!LTAuth||!DBH||[0,1].indexOf(r)<0)return toast(x('تعذّر إنشاء الملف الشخصي ✗','Could not create the profile ✗'));
 if(r==1){nm=(document.getElementById('cn').value||'').trim();if(nm.length<2)return toast(x('اكتب اسم الشركة (حرفان على الأقل) ✗','Enter a company name (2+ characters) ✗'))}
 var vis=r==0?document.getElementById('pv').checked:true;
 var p={role:r,name:r==1?nm:(vis?dispName():''),createdAt:Date.now(),visible:vis,hasSkills:false,skills:{},ev:{}};
 DBH.doc('profiles/'+LTAuth.uid).set(p).then(function(){PROF=p;UID=LTAuth.uid;resetState();LASTS='';enter()}).catch(function(e){dberr(e);toast(x('تعذّر إنشاء الملف الشخصي. تحقق من قواعد Firestore ✗','Could not create profile. Check Firestore rules ✗'))})}
function onboard(){
 var card=function(i,h,p,body){return `<div class='card'><h3>${i} ${h}</h3><p class='mute'>${p}</p>${body}</div>`};
 return ph(x('أهلًا '+dispName(),'Welcome '+dispName()),x('اختر نوع حسابك لتبدأ. بياناتك محفوظة وتظهر لمستخدمي المنصة حسب نوع الحساب.','Pick your account type to start. Your data is saved and shared with other users as described below.'))+
 `<div class='grid'>`+
 card('🎯',x('باحث عن عمل','Job seeker'),x('ارفع سيرتك، قيّم مهاراتك، وقدّم على وظائف الشركات.','Upload your CV, rate your skills and apply to company roles.'),`<label class='ck'><input type='checkbox' id='pv' checked> <span>${x('أظهر اسمي ومهاراتي وأدلتي للشركات','Show my name, skills and proof to companies')}</span></label><p class='mute'><small>${x('تقدر تغيّر ده في أي وقت من صفحة الإثباتات.','You can change this any time on the Proof page.')}</small></p><button class='btn' onclick='joinAs(0)'>${x('ابدأ كباحث عن عمل','Start as a job seeker')}</button>`)+
 card('🏢',x('شركة','Company'),x('انشر وظائف، وشوف المرشحين مرتبين حسب توافق المهارات.','Post roles and see candidates ranked by skill match.'),`<label>${x('اسم الشركة','Company name')}<input id='cn' maxlength='60'></label><button class='btn' onclick='joinAs(1)'>${x('ابدأ كشركة','Start as a company')}</button>`)+
 (ISADM?card('🛠️',x('إدارة','Admin'),x('أنت تملك صلاحية تحرير هذه الصفحة. شاهد إحصاءات المنصة وأدر الوظائف.','You can edit this page. See platform stats and manage roles.'),`<button class='btn' onclick='joinAs(2)'>${x('ادخل كإدارة','Enter as admin')}</button>`):'')+`</div>`}
var _L=V.login;V.login=function(){
 if(!firebaseReady())return ph(x('المنصة بانتظار إعداد Firebase','Firebase setup required'),x('هذه نسخة عامة آمنة، لكن المشاركة وتسجيل الدخول لن يعملا قبل إعداد مشروع Firebase.','This public site is safe to view, but sign-in and shared data need a Firebase project configuration.'))+firebaseSetupCard();
 if(LTLoadError)return ph(t('login'),'')+`<div class='card empty'>${esc(LTLoadError)}<button class='btn sm' onclick='retryFirebase()'>${x('إعادة المحاولة','Retry')}</button></div>`;
 if(U&&!LTProfileReady)return onboard();
 if(U)return ph(x('أنت مسجّل الدخول','You are signed in'),x('انتقل إلى مساحة حسابك.','Continue to your account.'))+`<a class='btn' href='#${U.role==1?'comp':U.role==2?'admin':'choose'}'>${x('متابعة','Continue')}</a>`;
 return _L()};
V.home=function(){return `<div class='hero'><div><h1>${t('tag')}</h1><p class='mute'>${t('sub')}</p><a class='btn' href='#jobs'>${t('jobs')}</a> <a class='btn alt' href='#login'>${t('start')}</a></div><div class='journey'>${t('steps').map(function(s){return '<div>'+s+'</div>'}).join('')}</div></div><p class='mute'>${t('note')}</p>`};
function needDb(){return `<div class='card empty'>${x('البيانات المشتركة غير متاحة حتى يكتمل إعداد Firebase.','Shared data is unavailable until Firebase is configured.')}</div>`}

/* ---- real jobs and applications ---- */
function openJobs(){return Object.keys(JOBS).filter(function(k){return JOBS[k].status=='open'}).sort(function(a,b){return (JOBS[b].createdAt||0)-(JOBS[a].createdAt||0)})}
function myApps(){return Object.keys(APPS).filter(function(k){return APPS[k].uid==UID}).sort(function(a,b){return (APPS[b].createdAt||0)-(APPS[a].createdAt||0)})}
function fdate(ts){try{return new Date(ts).toLocaleDateString(L=='ar'?'ar-EG':'en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
function applyReal(id){var j=JOBS[id];if(!DBH||!U||U.role!=0||!j||j.status!='open')return;var k=id+'_'+UID;if(APPS[k])return toast(x('قدّمت على الوظيفة دي قبل كده','You already applied'));
 DBH.collection('applications').doc(k).set({jobId:id,uid:UID,companyId:j.ownerId,name:PV()?dispName():'',skills:skillsMap(),ev:evMap(),stage:0,createdAt:Date.now()}).then(function(){toast(t('saved'))}).catch(function(e){dberr(e);toast(x('تعذّر التقديم. تحقق من صلاحية الوصول ثم جرّب مرة ثانية ✗','Could not apply. Check your access and try again ✗'))})}
function realJobsSection(){initMS();var ids=openJobs(),pc=['s-info','s-warn','s-ok','s-err'];
 return `<h3 class='sec'>${x('وظائف منشورة من الشركات','Roles posted by companies')}</h3>`+(ids.length?`<div class='grid' style='margin-bottom:10px'>${ids.map(function(id){var j=JOBS[id],a=APPS[id+'_'+UID],m=mt(j.skills);
  return `<div class='card'><h3><bdi>${esc(j.title)}</bdi></h3><p class='mute' style='margin:0'><bdi>${esc(j.company||'')}</bdi> · <small>${fdate(j.createdAt)}</small></p>${bar(t('match'),m,'t')}<div class='chips'>${j.skills.map(function(s){return `<span class='chip ${lv(s)?'on':'gap'}'>${esc(s)}</span>`}).join('')}</div><div class='acts'>${!U?`<a class='btn sm' href='#login'>${t('login')}</a>`:a?`<span class='pill ${pc[a.stage||0]}'>${t('st')[a.stage||0]}</span>`:`<button class='btn sm' onclick="applyReal('${id}')">${t('apply')}</button>`}</div></div>`}).join('')}</div>`:`<div class='card empty'>${x('لا توجد وظائف منشورة من الشركات بعد.','No roles have been posted by companies yet.')}</div>`)+
 `<h3 class='sec'>${x('دليل الأدوار الشائعة','Guide to common roles')}</h3><p class='mute' style='margin-top:-6px'><small>${x('أوصاف عامة لتعرف المتطلبات. ليست وظائف منشورة.','General descriptions to learn requirements. These are not posted roles.')}</small></p>`}
V.jobs=(function(b){return function(){var h=b();return h+(DBH?realJobsSection():'')}})(V.jobs);
function myAppsCard(){var ks=myApps(),pc=['s-info','s-warn','s-ok','s-err'];
 return `<div class='card' style='margin-bottom:16px'><h3>${x('طلباتي على وظائف الشركات','My applications to company roles')}</h3>${ks.length?ks.map(function(k){var a=APPS[k],j=JOBS[a.jobId];return `<div class='ln' style='margin:8px 0'><span><bdi><b>${esc(j?j.title:'—')}</b></bdi><br><small class='mute'><bdi>${esc(j?j.company||'':'')}</bdi> · ${fdate(a.createdAt)}</small></span><span class='pill ${pc[a.stage||0]}'>${t('st')[a.stage||0]}</span></div>`}).join(''):`<p class='mute'>${x('لم تقدّم على وظائف الشركات بعد.','You have not applied to company roles yet.')}</p><a class='btn sm' href='#jobs'>${t('jobs')}</a>`}</div>`}
/* ---- skill proof ---- */
function evOf(s){var e=EV[s];return e&&e.v&&e.v.trim()?e:null}
function cvEv(s){if(!CVD||!CVD.skills)return '';var k=CVD.skills.filter(function(a){return String(a.name||'').toLowerCase()==s.toLowerCase()})[0];return k&&k.evidence?String(k.evidence):''}
function setEv(s,v){EV[s]=EV[s]||{t:'project'};EV[s].v=String(v).slice(0,300);go()}
function setEvT(s,v){EV[s]=EV[s]||{v:''};EV[s].t=v;go()}
V.proof=function(){initMS();
 var sk=allSk().filter(function(s){return lv(s)>0}),n=sk.filter(function(s){return evOf(s)||cvEv(s)}).length,pc=sk.length?Math.round(n/sk.length*100):0;
 var T=[['project',x('مشروع','Project')],['link',x('رابط','Link')],['cert',x('شهادة','Certificate')],['work',x('خبرة عمل','Work experience')]];
 var head=ph(x('إثبات المهارات','Skill proof'),x('المهارة اللي معاها دليل تثبّت ثقة الشركات فيك أكتر. أضف مشروعًا أو رابطًا أو شهادة لكل مهارة.','A skill with proof earns far more trust. Add a project, link or certificate to each skill.'))
 if(DBH)head+=`<label class='ck card' style='margin-bottom:16px'><input type='checkbox' ${PV()?'checked':''} onchange='setPV(this.checked)'> <span>${x('أظهر اسمي ومهاراتي وأدلتي للشركات. عند الإلغاء تُحذف من ملفي العام.','Show my name, skills and proof to companies. Turning this off removes them from my public profile.')}</span></label>`;
 if(!sk.length)return head+`<div class='card empty'>${x('حدد مستوى مهاراتك الأول عشان تضيف لها أدلة.','Rate your skills first, then attach proof to them.')}<br><a class='btn sm' href='#skills'>${x('تحليل المهارات','Skills analysis')}</a></div>`;
 return head+`<div class='kpis'><div class='kpi'><b dir='ltr'>${pc}%</b><small>${x('مهارات مدعومة بدليل','Skills with proof')}</small></div><div class='kpi'><b>${n}/${sk.length}</b><small>${x('مهارة لها دليل','Skills proven')}</small></div></div>
 <div class='grid'>${sk.map(function(s){var e=evOf(s),c=cvEv(s),ok=e||c,isL=e&&e.t=='link'&&/^https?:\/\//i.test(e.v.trim());
 return `<div class='card'><div class='ln'><h3>${esc(s)}</h3><span class='pill ${ok?'s-ok':'s-warn'}'>${ok?x('مدعومة','Proven'):x('بدون دليل','No proof')}</span></div><p class='mute' style='margin:2px 0 8px'><small>${x(LVN[lv(s)][0],LVN[lv(s)][1])}</small></p>
 ${c?`<p class='cvq'><small>${x('من سيرتك','From your CV')}:</small> ${esc(c)}</p>`:''}
 <label><small class='mute'>${x('نوع الدليل','Proof type')}</small><select aria-label='type' onchange="setEvT('${s}',this.value)">${T.map(function(o){return `<option value='${o[0]}' ${(e&&e.t||'project')==o[0]?'selected':''}>${o[1]}</option>`}).join('')}</select></label>
 <label><small class='mute'>${x('التفاصيل أو الرابط','Details or link')}</small><textarea rows='2' maxlength='300' aria-label='proof' placeholder='${x('مثال: بنيت API لإدارة الطلبات واستخدمه 200 مستخدم','e.g. Built an orders API used by 200 people')}' onchange="setEv('${s}',this.value)">${esc(e?e.v:'')}</textarea></label>
 ${isL?`<a class='btn sm alt' target='_blank' rel='noopener' href='${esc(e.v.trim())}'>${x('افتح الرابط','Open link')}</a>`:''}</div>`}).join('')}</div>`};

/* ---- interview practice ---- */
function ivScore(a){var w=a.trim().split(/\s+/).filter(Boolean).length;
 var R=[[x('الموقف','Situation'),/(كان|وقتها|مرة|مشروع|when|project|situation|once|during)/i],[x('المهمة','Task'),/(مهمتي|المطلوب|لازم|هدف|مسؤول|task|goal|responsible|needed|had to)/i],[x('الفعل','Action'),/(عملت|نفذت|قررت|بنيت|حللت|نظمت|قدت|كتبت|built|led|decided|created|wrote|implemented|organi[sz]ed|designed)/i],[x('النتيجة','Result'),/(\d|نتيجة|حسّنت|حسنت|زادت|قللت|وفرت|result|improved|increased|reduced|saved|achieved)/i]];
 var hit=R.map(function(r){return [r[0],r[1].test(a)]});
 return{w:w,hit:hit,sc:hit.filter(function(h){return h[1]}).length*20+(w>=50&&w<=160?20:w>=25?10:0)}}
function ivRun(){var el=document.getElementById('ia');IP.a[IP.i]=el.value;if(el.value.trim().split(/\s+/).filter(Boolean).length<8)return toast(x('اكتب إجابة أطول شوية عشان نقيّمها ✗','Write a slightly longer answer to get feedback ✗'));IP.r[IP.i]=1;go()}
function ivGo(d){IP.a[IP.i]=(document.getElementById('ia')||{}).value||IP.a[IP.i]||'';IP.i=(IP.i+d+IVQ.length)%IVQ.length;go()}
V.interview=function(){var q=IVQ[IP.i],a=IP.a[IP.i]||'',r=IP.r[IP.i]?ivScore(a):null,tips=[];
 if(r){if(!r.hit[3][1])tips.push(x('أضف نتيجة أو رقمًا يوضح أثر شغلك.','Add a result or number that shows your impact.'));if(!r.hit[2][1])tips.push(x('وضّح إنت شخصيًا عملت إيه.','Say what you personally did.'));if(r.w<50)tips.push(x('الإجابة قصيرة. الأفضل بين 50 و160 كلمة.','Short answer. Aim for 50 to 160 words.'));if(r.w>160)tips.push(x('الإجابة طويلة. اختصر لأقل من 160 كلمة.','Long answer. Trim it under 160 words.'));if(!tips.length)tips.push(x('إجابة متوازنة. جرّب تقولها بصوت عالٍ.','Well balanced. Try saying it out loud.'))}
 return ph(x('تدريب المقابلة','Interview practice'),x('جاوب بطريقة STAR: موقف، مهمة، فعل، نتيجة. التقييم تقريبي ويعتمد على قواعد بسيطة.','Answer with STAR: situation, task, action, result. Feedback is a rough rule-based check.'))+
 `<div class='card'><div class='ln'><span class='pill s-info'>${x('سؤال','Question')} ${IP.i+1} / ${IVQ.length}</span><span class='mute'><small>${x('الإجابات الجاهزة','Answered')}: ${Object.keys(IP.r).length}</small></span></div><h3 style='margin:10px 0'>${x(q[0],q[1])}</h3>
 <textarea id='ia' rows='6' aria-label='answer' placeholder='${x('اكتب إجابتك هنا…','Write your answer here…')}'>${esc(a)}</textarea>
 <div class='acts'><button class='btn' onclick='ivRun()'>${x('قيّم إجابتي','Check my answer')}</button><button class='btn alt' onclick='ivGo(-1)'>${x('السابق','Previous')}</button><button class='btn alt' onclick='ivGo(1)'>${x('التالي','Next')}</button></div></div>`+
 (r?`<div class='two' style='margin-top:16px'><div class='card'><h3>${x('هيكل STAR','STAR structure')}</h3>${r.hit.map(function(h){return `<p class='ck' style='cursor:default'><span class='pill ${h[1]?'s-ok':'s-warn'}'>${h[1]?'✓':'○'}</span> ${h[0]}</p>`}).join('')}${bar(x('الدرجة','Score'),r.sc,'t')}<p class='mute'><small>${r.w} ${x('كلمة','words')}</small></p></div><div class='card'><h3>${x('نصائح','Tips')}</h3><ul>${tips.map(function(s){return '<li>'+s+'</li>'}).join('')}</ul></div></div>`:'');
};

/* ---- candidate dashboard: profile strength + next step ---- */
function strengthHTML(){var own=allSk().filter(function(s){return lv(s)>0}),pr=own.filter(function(s){return evOf(s)||cvEv(s)}).length;
 var it=[[!!CVD,x('ارفع سيرتك الذاتية','Upload your CV'),'choose'],[own.length>=3,x('قيّم 3 مهارات على الأقل','Rate at least 3 skills'),'skills'],[own.length>0&&pr>=Math.ceil(own.length/2),x('أضف دليلًا لنصف مهاراتك','Add proof to half your skills'),'proof'],[!!(DS.res||DS.fin),x('جرّب اكتشاف المواهب','Try Talent Discovery'),'discover'],[(Object.keys(AP).length>0||(DBH&&myApps().length>0)),x('قدّم على وظيفة','Apply to a job'),'jobs'],[Object.keys(IP.r).length>0,x('تدرّب على سؤال مقابلة','Practice an interview question'),'interview'],[Object.keys(RM).some(function(k){return RM[k]}),x('ابدأ خطتك المهنية','Start your roadmap'),'road']];
 var done=it.filter(function(i){return i[0]}).length,p=Math.round(done/it.length*100),nx=it.filter(function(i){return!i[0]})[0];
 return `<div class='card strength' style='margin-bottom:16px'><div class='ring' style='--p:${p}' role='img' aria-label='${p}%'><b dir='ltr'>${p}%</b></div><div><h3>${x('قوة ملفك','Profile strength')}</h3><p class='mute' style='margin:2px 0 8px'>${done} / ${it.length} ${x('خطوات مكتملة','steps done')}</p>${nx?`<a class='btn sm' href='#${nx[2]}'>${x('الخطوة التالية','Next step')}: ${nx[1]}</a>`:`<span class='pill s-ok'>${x('ملفك مكتمل','Profile complete')}</span>`}</div><div class='ckl'>${it.map(function(i){return `<span class='${i[0]?'dn':''}'>${i[0]?'✓':'○'} ${i[1]}</span>`}).join('')}</div></div>`}
V.cand=(function(b){return function(){var h=b().replace("<div class='kpis'>",strengthHTML()+"<div class='kpis'>");return DBH?h.replace(/(<div class='kpi'><b>)(\d+)(<\/b>)/,function(a,p,n,q){return p+(+n+myApps().length)+q}).replace("<div class='two'>",myAppsCard()+"<div class='two'>"):h}})(V.cand);
V.choose=(function(b){return function(){var tl=[['proof','✅',x('إثبات المهارات','Skill proof'),x('اربط كل مهارة بمشروع أو رابط.','Tie each skill to a project or link.')],['interview','🎤',x('تدريب المقابلة','Interview practice'),x('جاوب بطريقة STAR واحصل على ملاحظات.','Answer with STAR and get feedback.')]];
 return b().replace("<div class='hub'>","<div class='hub'>"+tl.map(function(a){return `<a class='tile' href='#${a[0]}'><i>${a[1]}</i><b>${a[2]}</b><span>${a[3]}</span></a>`}).join(''))}})(V.choose);


/* ---- company workspace (live data) ---- */
function myJobs(){return Object.keys(JOBS).filter(function(k){return JOBS[k].ownerId==UID}).sort(function(a,b){return (JOBS[b].createdAt||0)-(JOBS[a].createdAt||0)})}
function cScore(sk,req){return req.length?Math.round(req.reduce(function(a,s){return a+Math.min(3,sk[s]||0)},0)/(3*req.length)*100):0}
function candList(jid){var req=JOBS[jid].skills,out={};
 Object.keys(APPS).forEach(function(k){var a=APPS[k];if(a.jobId!=jid)return;var p=PROFS[a.uid],pv=p&&p.visible!==false;out[a.uid]={uid:a.uid,name:(pv&&p.name)||a.name||'',sk:(pv?p.skills:null)||a.skills||{},ev:(pv?p.ev:null)||a.ev||{},ak:k,stage:a.stage||0}});
 Object.keys(PROFS).forEach(function(u){var p=PROFS[u];if(p.role!=0||p.visible===false||out[u]||!p.hasSkills)return;out[u]={uid:u,name:p.name||'',sk:p.skills||{},ev:p.ev||{}}});
 return Object.keys(out).map(function(u){var c=out[u];c.m=cScore(c.sk,req);return c}).filter(function(c){return c.m>0||c.ak}).sort(function(a,b){return b.m-a.m})}
function coSel(v){CO.sel=v;CO.cmp=[];go()}
function coSl(k){if(CO.sl[k])delete CO.sl[k];else CO.sl[k]=1;go()}
function coSt(k,v){DBH.collection('applications').doc(k).update({stage:+v}).catch(function(){dberr()})}
function coCmp(u){var p=CO.cmp.indexOf(u);if(p>-1)CO.cmp.splice(p,1);else{CO.cmp.push(u);if(CO.cmp.length>2)CO.cmp.shift()}go()}
function coDraft(s){var p=CO.draft.indexOf(s);if(p>-1)CO.draft.splice(p,1);else if(CO.draft.length<8)CO.draft.push(s);go()}
function coToggle(id){var j=JOBS[id];if(!j)return;DBH.collection('jobs').doc(id).update({status:j.status=='open'?'closed':'open'}).catch(function(){dberr()})}
function postJob(){var ti=(CO.dt||'').trim();
 if(ti.length<3)return toast(x('اكتب مسمى الوظيفة (3 أحرف على الأقل) ✗','Enter a job title (3+ characters) ✗'));
 if(CO.draft.length<2)return toast(x('اختر مهارتين على الأقل ✗','Pick at least 2 skills ✗'));
 var id='j'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 DBH.collection('jobs').doc(id).set({title:ti.slice(0,60),skills:CO.draft.slice(),company:PROF.name||'',ownerId:UID,status:'open',createdAt:Date.now()}).then(function(){CO.sel=id;CO.dt='';CO.draft=[];CO.cmp=[];toast(x('تم نشر الوظيفة ✓','Role posted ✓'));go()}).catch(function(){dberr()})}
function postForm(){return `<h3 class='sec'>${x('انشر وظيفة جديدة','Post a new role')}</h3><div class='card'><label>${x('المسمى الوظيفي','Job title')}<input id='pjt' maxlength='60' value="${esc(CO.dt||'')}" oninput='CO.dt=this.value' placeholder='${x('مثال: مطور Backend مبتدئ','e.g. Junior backend developer')}'></label><small class='mute'>${x('المهارات المطلوبة (اختر 2 إلى 8)','Required skills (pick 2 to 8)')}</small><div class='chips'>${allSk().map(function(s){return `<button class='chip ${CO.draft.indexOf(s)>-1?'on':''}' onclick="coDraft('${s}')">${esc(s)}</button>`}).join('')}</div><div class='acts'><button class='btn' onclick='postJob()'>${x('انشر الوظيفة','Post role')}</button></div></div>`}
V.comp=function(){if(!DBH)return ph(t('comp'),'')+needDb();if(!U||U.role!=1)return ph(t('comp'),'')+`<div class='card empty'>${x('لوحة الشركة متاحة لحسابات الشركات فقط.','The company workspace is only available to company accounts.')} <a href='#login'>${t('login')}</a></div>`;
 var mj=myJobs(),head=ph(t('comp'),x('رتّب المرشحين حسب توافق المهارات المطلوبة، وشوف الدليل وراء كل مهارة.','Rank candidates by the skills a role needs and see the proof behind each.'));
 if(!mj.length)return head+`<div class='card empty'>${x('لم تنشر وظائف بعد. انشر أول وظيفة لتظهر لك المرشحين.','You have not posted a role yet. Post your first role to see candidates.')}</div>`+postForm()+`<p class='mute'>${t('note')}</p>`;
 var id=mj.indexOf(CO.sel)>-1?CO.sel:mj[0],j=JOBS[id],req=j.skills,SN=t('st'),pc=['s-info','s-warn','s-ok','s-err'];
 var rows=candList(id),sl=rows.filter(function(r){return CO.sl[id+'-'+r.uid]}).length,ap=rows.filter(function(r){return r.ak}),cnt=[0,1,2,3].map(function(n){return ap.filter(function(r){return r.stage==n}).length});
 var nm=function(r,n){return blind?`<span class='mute'>${x('مرشح','Candidate')} #${n+1}</span>`:`<bdi>${esc(r.name||'—')}</bdi>`};
 var cp=CO.cmp.map(function(u){return rows.filter(function(r){return r.uid==u})[0]}).filter(Boolean);
 return head+
 `<div class='kpis'><div class='kpi'><b>${mj.filter(function(k){return JOBS[k].status=='open'}).length}</b><small>${x('وظائفي المفتوحة','My open roles')}</small></div><div class='kpi'><b>${ap.length}</b><small>${x('تقدّموا للوظيفة','Applicants')}</small></div><div class='kpi'><b>${rows.length}</b><small>${x('مرشحون مناسبون','Matching candidates')}</small></div><div class='kpi'><b>${sl}</b><small>${x('القائمة المختصرة','Shortlisted')}</small></div><div class='kpi'><b>${cnt[1]}</b><small>${SN[1]}</small></div></div>
 <div class='two' style='margin-bottom:16px'><div><label>${x('الوظيفة','Role')}<select aria-label='role' onchange='coSel(this.value)'>${mj.map(function(k){return `<option value='${k}' ${k==id?'selected':''}>${esc(JOBS[k].title)}${JOBS[k].status=='open'?'':' ('+x('مغلقة','closed')+')'}</option>`}).join('')}</select></label><button class='btn sm alt' onclick="coToggle('${id}')">${j.status=='open'?x('أغلق الوظيفة','Close role'):x('أعد فتح الوظيفة','Reopen role')}</button></div><div><small class='mute'>${x('المهارات المطلوبة','Required skills')}</small><div class='chips'>${req.map(function(s){return `<span class='chip on'>${esc(s)}</span>`}).join('')}</div><label class='ck'><input type='checkbox' ${blind?'checked':''} onchange='blind=this.checked;go()'> <span>${t('blind')}</span></label></div></div>`+
 (rows.length?`<div class='two'><div style='display:grid;gap:12px;min-width:0'>${rows.map(function(r,n){var k=id+'-'+r.uid,on=CO.sl[k],cm=CO.cmp.indexOf(r.uid)>-1,evs=req.filter(function(s){return r.ev[s]&&r.ev[s].v});
  return `<div class='card'><div class='ln'><h3>#${n+1} ${nm(r,n)} ${r.ak?`<span class='pill s-info'>${x('تقدّم','Applied')}</span>`:''}</h3><b dir='ltr' class='mt'>${r.m}%</b></div>${bar(t('match'),r.m,r.m>=70?'t':'')}
  <div class='chips'>${req.map(function(s){var l=Math.min(3,r.sk[s]||0);return `<span class='chip ${l?'l'+l:'gap'}'>${esc(s)}${l?' · '+x(LVN[l][0],LVN[l][1]):' · '+t('miss')}</span>`}).join('')}</div>
  ${evs.map(function(s){return `<p class='cvq'><small><b>${esc(s)}</b>: ${esc(r.ev[s].v)}</small></p>`}).join('')||`<p class='mute'><small>${x('لا توجد أدلة مرفقة','No proof attached')}</small></p>`}
  <div class='acts'><button class='btn sm ${on?'':'alt'}' onclick="coSl('${k}')">${on?'★ ':'☆ '}${x('قائمة مختصرة','Shortlist')}</button><button class='btn sm alt' onclick="coCmp('${r.uid}')">${cm?'✓ ':''}${x('قارن','Compare')}</button>${r.ak?`<select class='sl' style='width:auto;padding:2px 8px' aria-label='stage' onchange="coSt('${r.ak}',this.value)">${SN.map(function(s,q){return `<option value='${q}' ${q==r.stage?'selected':''}>${s}</option>`}).join('')}</select>`:''}</div></div>`}).join('')}</div>
  <div style='display:grid;gap:12px;align-content:start;min-width:0'><div class='card'><h3>${x('مراحل المتقدمين','Applicant pipeline')}</h3>${ap.length?SN.map(function(s,q){return bar(s,Math.round(cnt[q]/ap.length*100),q==3?'':'t')}).join(''):`<p class='mute'>${x('لم يتقدّم أحد بعد.','No one has applied yet.')}</p>`}</div>
  ${cp.length==2?`<div class='card sc'><h3>${x('مقارنة','Comparison')}</h3><table class='cmp'><tr><th></th><th>${nm(cp[0],rows.indexOf(cp[0]))}</th><th>${nm(cp[1],rows.indexOf(cp[1]))}</th></tr>${req.map(function(s){return `<tr><td>${esc(s)}</td>`+cp.map(function(r){var l=Math.min(3,r.sk[s]||0);return `<td>${l?x(LVN[l][0],LVN[l][1]):'—'}${r.ev[s]&&r.ev[s].v?' ✓':''}</td>`}).join('')+'</tr>'}).join('')}<tr><td>${t('match')}</td><td dir='ltr'><b>${cp[0].m}%</b></td><td dir='ltr'><b>${cp[1].m}%</b></td></tr></table><p class='mute'><small>✓ ${x('يوجد دليل','has proof')}</small></p></div>`:`<div class='card empty'>${x('اختر مرشحين اثنين بزر "قارن" لعرضهم جنبًا إلى جنب.','Pick two candidates with Compare to see them side by side.')}</div>`}</div></div>`:`<div class='card empty'>${x('لا يوجد مرشحون بهذه المهارات بعد. سيظهرون هنا عندما يضيف الباحثون مهاراتهم أو يتقدّمون.','No candidates have these skills yet. They appear here when seekers add skills or apply.')}</div>`)+postForm()+`<p class='mute'>${t('note')}</p>`};

/* ---- admin (live data) ---- */
function admJob(id){coToggle(id)}
V.admin=function(){var head=ph(t('admin'),x('نظرة عامة على المنصة من البيانات الفعلية.','Platform overview from live data.'));
 if(!DBH)return head+needDb();if(!ISADM)return head+`<div class='card empty'>${x('هذه الصفحة لمن يملك صلاحية تحرير الصفحة.','This page is for people who can edit the page.')}</div>`;
 var P=Object.keys(PROFS).map(function(k){return Object.assign({id:k},PROFS[k])}),S=P.filter(function(p){return p.role==0}),Cm=P.filter(function(p){return p.role==1}),JB2=Object.keys(JOBS),AP2=Object.keys(APPS).map(function(k){return APPS[k]});
 var uniq=function(f){var o={};AP2.forEach(function(a){if(f(a))o[a.uid]=1});return Object.keys(o).length};
 var KP=[[t('users'),S.length],[t('cos'),Cm.length],[t('jb'),JB2.filter(function(k){return JOBS[k].status=='open'}).length],[t('apps'),AP2.length],[t('hires'),AP2.filter(function(a){return a.stage==2}).length]];
 var DAY=864e5,now=Date.now(),W=[];for(var i=7;i>=0;i--)W.push(0);
 S.concat(Cm).forEach(function(p){var w=7-Math.floor((now-(p.createdAt||0))/(7*DAY));if(w>=0&&w<=7)W[w]++});
 var mxv=Math.max.apply(null,W),mx=Math.max(4,Math.ceil(mxv/2)*2),w=320,h=150,pl=30,pb=22,pt=14,bw=(w-pl-8)/W.length,sy=function(v){return pt+(h-pt-pb)*(1-v/mx)};
 var svg=`<svg viewBox='0 0 ${w} ${h}' role='img' aria-label='${x('تسجيلات جديدة آخر 8 أسابيع','New sign-ups, last 8 weeks')}' style='width:100%;height:auto;display:block;direction:ltr'>`+[0,mx/2,mx].map(function(v){return `<line x1='${pl}' x2='${w-4}' y1='${sy(v)}' y2='${sy(v)}' style='stroke:var(--line)' stroke-width='1'/><text x='${pl-5}' y='${sy(v)+3}' text-anchor='end' font-size='9' style='fill:var(--mute)'>${v}</text>`}).join('')+
 W.map(function(v,i){var bx=pl+i*bw+bw*.18,last=i==W.length-1;return `<rect x='${bx}' y='${sy(v)}' width='${bw*.64}' height='${Math.max(0,h-pb-sy(v))}' rx='2' style='fill:${last?'var(--tq)':'var(--acc)'}'/><text x='${bx+bw*.32}' y='${h-8}' text-anchor='middle' font-size='9' style='fill:var(--mute)'>W${i+1}</text>`+(v?`<text x='${bx+bw*.32}' y='${sy(v)-4}' text-anchor='middle' font-size='10' font-weight='700' style='fill:var(--ink)'>${v}</text>`:'')}).join('')+`</svg>`;
 var F=[[x('مسجّلون','Registered'),S.length],[x('أضافوا مهارات','Added skills'),S.filter(function(p){return p.hasSkills}).length],[x('قدّموا','Applied'),uniq(function(){return 1})],[SN1(),uniq(function(a){return a.stage==1||a.stage==2})],[t('st')[2],uniq(function(a){return a.stage==2})]];
 var users=P.slice().sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)}).slice(0,8);
 return head+`<div class='kpis'>${KP.map(function(k){return `<div class='kpi'><b dir='ltr'>${k[1]}</b><small>${k[0]}</small></div>`}).join('')}</div>`+
 `<div class='two'><div class='card'><h3>${x('تسجيلات جديدة أسبوعيًا','New sign-ups per week')}</h3>${P.length?svg:`<p class='mute'>${x('لا توجد تسجيلات بعد.','No sign-ups yet.')}</p>`}</div><div class='card'><h3>${x('رحلة المرشح','Candidate funnel')}</h3>${S.length?F.map(function(f){return bar(f[0],Math.round(f[1]/S.length*100),'t')}).join('')+`<p class='mute'><small>${x('نسبة من الباحثين المسجّلين','Share of registered seekers')}</small></p>`:`<p class='mute'>${x('لا يوجد باحثون مسجّلون بعد.','No registered seekers yet.')}</p>`}</div></div>
 <div class='two' style='margin-top:16px'><div class='card'><h3>${x('الوظائف المنشورة','Published roles')}</h3>${JB2.length?JB2.sort(function(a,b){return (JOBS[b].createdAt||0)-(JOBS[a].createdAt||0)}).slice(0,10).map(function(k){var j=JOBS[k];return `<div class='ln' style='margin:10px 0'><span><bdi><b>${esc(j.title)}</b></bdi><br><small class='mute'><bdi>${esc(j.company||'')}</bdi> · ${fdate(j.createdAt)}</small></span><span class='acts' style='margin:0'><span class='pill ${j.status=='open'?'s-ok':'s-err'}'>${j.status=='open'?x('مفتوحة','Open'):x('مغلقة','Closed')}</span><button class='btn sm alt' onclick="admJob('${k}')">${j.status=='open'?x('إغلاق','Close'):x('إعادة فتح','Reopen')}</button></span></div>`}).join(''):`<p class='mute'>${x('لم تُنشر وظائف بعد.','No roles posted yet.')}</p>`}</div>
 <div class='card sc'><h3>${x('آخر المسجّلين','Latest sign-ups')}</h3>${users.length?`<table><tr><th>${t('name')}</th><th>${t('role')}</th><th></th></tr>${users.map(function(p){return `<tr><td><bdi>${esc(p.name||'—')}</bdi></td><td>${p.role==1?t('r2'):p.role==2?t('r3'):t('r1')}</td><td>${fdate(p.createdAt)}</td></tr>`}).join('')}</table>`:`<p class='mute'>${x('لا يوجد مستخدمون بعد.','No users yet.')}</p>`}</div></div>`};
function SN1(){return t('st')[1]}


/* ---- CV analysis (from the uploaded CV only) ---- */
V.ai=function(){var head=ph(t('ai'),x('المهارات والأدلة التي وجدناها في سيرتك الذاتية.','Skills and proof found in your CV.'));
 if(!CVD||!CVD.skills||!CVD.skills.length)return head+`<div class='card empty'>${x('لم تُحلَّل سيرة ذاتية بعد. ارفع سيرتك لنستخرج مهاراتك.','No CV has been analysed yet. Upload your CV to extract your skills.')}<br><a class='btn sm' href='#choose'>${x('ارفع سيرتك','Upload your CV')}</a></div>`;
 var m=cvJobs().slice(0,3);
 return head+`<p class='mute'><small>${esc(CVD.filename||'')}</small></p><div class='grid'>${CVD.skills.map(function(s){return `<div class='card'><h3>${esc(s.name)}</h3>${s.evidence?`<p class='cvq'><small>${esc(s.evidence)}</small></p>`:`<p class='mute'><small>${x('بدون دليل في السيرة','No proof in the CV')}</small></p>`}</div>`}).join('')}</div>`+
 (m.length?`<div class='card' style='margin-top:16px'><h3>${x('أنسب الوظائف لسيرتك','Best jobs for your CV')}</h3>${m.map(function(r){return bar(JB[r.id].t,r.pct,'t')}).join('')}<a class='btn sm' href='#jobs'>${x('اعرض كل الوظائف المطابقة','See all matched jobs')}</a></div>`:'')};

/* ---- go wrapper: load/save state, extra nav ---- */
var _go2=go;go=function(){_go2();
 if(U&&U.role==0){var a=document.querySelector('#nav a[href="#skills"]');if(a)a.insertAdjacentHTML('afterend','<a href="#proof" class="'+(R=='proof'?'on':'')+'">'+x('الإثباتات','Proof')+'</a><a href="#interview" class="'+(R=='interview'?'on':'')+'">'+x('المقابلة','Interview')+'</a>')}
 if(DBH){['logout'].concat(U&&U.role==1?['jobs']:[]).forEach(function(h){var e=document.querySelector('#nav a[href="#'+h+'"]');if(e)e.remove()})}
 svState()};

/* ---- Firebase public configuration and authentication ---- */
function firebaseReady(){return !!(DBH&&window.firebase&&firebase.apps&&firebase.apps.length)}
function setFirebaseNotice(message,isError){var e=document.getElementById('firebaseNotice');if(!e)return;e.innerHTML=message?`<div class='card' style='border-color:${isError?'var(--err)':'var(--warn)'}'>${esc(message)}</div>`:''}
function firebaseSetupCard(){return `<div class='card' style='max-width:620px;margin:16px auto'><h3>${x('ما المطلوب؟','What is needed?')}</h3><p>${x('أنشئ مشروع Firebase، فعّل Email/Password في Authentication، وأنشئ Firestore. ثم انسخ إعدادات تطبيق الويب العامة إلى firebase-config.js وانشر قواعد firestore.rules.','Create a Firebase project, enable Email/Password in Authentication and create Firestore. Add the public web-app config to firebase-config.js and publish firestore.rules.')}</p><p class='mute'>${x('راجع README.md لخطوات الإعداد. لا تضع كلمات مرور أو مفاتيح خدمة في ملفات الموقع.','See README.md for setup steps. Never put passwords or service-account keys in website files.')}</p></div>`}
function authPanel(){return `<p class='mute' style='text-align:center'>${t('tag')}</p><div class='card' style='max-width:420px;margin:auto'><h2>${reg?x('إنشاء حساب','Create account'):t('login')}</h2><label>${t('email')}<input id='le' type='email' autocomplete='email' autocapitalize='none'></label><label>${t('pass')}<input id='lp' type='password' autocomplete='${reg?'new-password':'current-password'}'></label>${reg?`<p class='mute'><small>${x('بعد إنشاء الحساب اختر باحثًا عن عمل أو شركة.','After signup, choose job seeker or company.')}</small></p>`:''}<button class='btn' onclick='doLogin()'>${reg?x('سجّل','Sign up'):t('login')}</button> <button class='btn alt' onclick='reg=!reg;go()'>${reg?t('login'):x('حساب جديد','New account')}</button></div>`}
function authError(e){var code=e&&e.code||'';var m={
 'auth/email-already-in-use':['البريد مستخدم بالفعل. سجّل الدخول بدلًا من ذلك.','Email is already registered. Sign in instead.'],
 'auth/invalid-email':['صيغة البريد الإلكتروني غير صحيحة.','Enter a valid email address.'],
 'auth/invalid-credential':['البريد أو كلمة المرور غير صحيحة.','Email or password is incorrect.'],
 'auth/user-not-found':['الحساب غير موجود. أنشئ حسابًا جديدًا.','Account not found. Create an account first.'],
 'auth/wrong-password':['كلمة المرور غير صحيحة.','Incorrect password.'],
 'auth/weak-password':['استخدم كلمة مرور من 6 أحرف على الأقل.','Use a password with at least 6 characters.'],
 'auth/too-many-requests':['محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.','Too many attempts. Wait a bit and try again.'],
 'auth/network-request-failed':['تعذّر الاتصال بـ Firebase. تحقق من الإنترنت وإعدادات المشروع.','Could not reach Firebase. Check your connection and project configuration.'],
 'auth/operation-not-allowed':['فعّل تسجيل الدخول بالبريد وكلمة المرور في Firebase Authentication.','Enable Email/Password sign-in in Firebase Authentication.'],
 'auth/unauthorized-domain':['أضف نطاق الموقع إلى Authorized domains في Firebase Authentication.','Add this site domain to Firebase Authentication Authorized domains.'],
 'permission-denied':['قواعد Firestore رفضت الطلب. انشر القواعد الموجودة في firestore.rules.','Firestore denied the request. Publish the rules in firestore.rules.']
 };return (m[code]?x(m[code][0],m[code][1]):x('تعذّر إكمال الطلب.','The request could not be completed.'))+(code?' ('+code+')':'')}
V.login=function(){if(!firebaseReady())return ph(x('المنصة بانتظار إعداد Firebase','Firebase setup required'),x('هذه نسخة عامة آمنة، لكن المشاركة وتسجيل الدخول لن يعملا قبل إعداد مشروع Firebase.','This public site is safe to view, but sign-in and shared data need a Firebase project configuration.'))+firebaseSetupCard();
 if(LTLoadError)return ph(t('login'),'')+`<div class='card empty'>${esc(LTLoadError)}<button class='btn sm' onclick='retryFirebase()'>${x('إعادة المحاولة','Retry')}</button></div>`;
 if(U&&!LTProfileReady)return onboard();
 if(U)return ph(x('أنت مسجّل الدخول','You are signed in'),x('انتقل إلى مساحة حسابك.','Continue to your account.'))+`<a class='btn' href='#${U.role==1?'comp':U.role==2?'admin':'choose'}'>${x('متابعة','Continue')}</a>`;
 return authPanel()};
function doLogin(){var wasReg=reg,e=(document.getElementById('le').value||'').trim(),p=document.getElementById('lp').value;
 if(!firebaseReady())return toast(x('أكمل إعداد Firebase أولًا.','Configure Firebase before signing in.'));
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return toast(x('أدخل بريدًا إلكترونيًا صحيحًا.','Enter a valid email address.'));
 if(p.length<6)return toast(x('كلمة المرور يجب أن تكون 6 أحرف على الأقل.','Password must be at least 6 characters.'));
 var op=reg?firebase.auth().createUserWithEmailAndPassword(e,p):firebase.auth().signInWithEmailAndPassword(e,p);
 op.then(function(c){reg=0;return loadFirebaseUser(c.user)}).then(function(){toast(wasReg?x('تم إنشاء الحساب ✓','Account created ✓'):x('تم تسجيل الدخول ✓','Signed in ✓'));location.hash=U&&LTProfileReady?(U.role==1?'comp':U.role==2?'admin':'choose'):'login';go()}).catch(function(err){toast(authError(err));setFirebaseNotice(authError(err),true)})}
function firebaseSignOut(){if(firebaseReady())firebase.auth().signOut().catch(function(e){setFirebaseNotice(authError(e),true)})}
window.LTSignOut=firebaseSignOut;
function retryFirebase(){LTLoadError='';if(LTAuth)return loadFirebaseUser(LTAuth).catch(function(e){LTLoadError=authError(e);go()});if(firebaseReady())return firebase.auth().currentUser?loadFirebaseUser(firebase.auth().currentUser):go();bootFirebase()}
function loadFirebaseUser(user){LTAuth=user;DBH=firebase.firestore();UID=user.uid;UNAME=user.displayName||user.email.split('@')[0];LTLoadError='';resetState();PROF={};ISADM=false;LTProfileReady=false;
 return DBH.doc('profiles/'+UID).get().then(function(s){if(!s.exists){U={email:user.email,uid:UID,role:0,db:1};PS.u=UID;go();return}
  PROF=s.data();if([0,1,2].indexOf(PROF.role)<0)throw new Error('Invalid profile role');
  return DBH.collection('data/users/'+UID).doc('state').get().then(function(st){if(st.exists){applySt(st.data());LASTS=JSON.stringify(stObj())}else LASTS='';LASTP=JSON.stringify(profPayload());return enter()})})}
function startPublicJobs(){if(!DBH||LTJobsUnsub)return;LTJobsUnsub=DBH.collection('jobs').onSnapshot(function(s){JOBS=toMap(s);rr()},function(e){dberr(e)})}
function bootFirebase(){var c=window.LOST_TALENT_FIREBASE_CONFIG;
 if(!c||!c.apiKey||!c.authDomain||!c.projectId||!c.appId){LTConfigError='missing';setFirebaseNotice(x('الموقع منشور، لكن Firebase لم يُضبط بعد؛ تسجيل الدخول والبيانات المشتركة معطّلان حتى إضافة الإعدادات.','Site is published, but Firebase is not configured. Sign-in and shared data remain disabled until setup.'),true);go();return}
 try{if(!window.firebase||!firebase.initializeApp)throw new Error('Firebase SDK could not be loaded');if(!firebase.apps.length)firebase.initializeApp(c);DBH=firebase.firestore();LTConfigError='';startPublicJobs();
  firebase.auth().onAuthStateChanged(function(user){if(!user){LTUnsubs.forEach(function(u){u()});LTUnsubs=[];LTAuth=null;U=null;UID=null;UNAME='';PROF={};APPS={};PROFS={};ISADM=false;LTProfileReady=false;LTLoadError='';resetState();PS.u=null;go();return}
   loadFirebaseUser(user).then(function(){setFirebaseNotice('',false)}).catch(function(e){LTLoadError=authError(e);U=null;LTProfileReady=false;setFirebaseNotice(LTLoadError,true);go()})},function(e){LTLoadError=authError(e);setFirebaseNotice(LTLoadError,true);go()});
 }catch(e){LTConfigError='init';DBH=null;setFirebaseNotice(x('تعذّر تهيئة Firebase. تحقق من firebase-config.js ومكتبات Firebase.','Firebase could not initialize. Check firebase-config.js and the Firebase SDK scripts.'),true);go()}}
function startFirebase(){bootFirebase()}
startFirebase();
