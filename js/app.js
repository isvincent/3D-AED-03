/* AED 立體拆解教室 — 主程式（ES Module） */
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=s=>document.querySelector(s),stage=$('#stage'),V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- 基本環境 ---------- */
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.75));
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;
stage.prepend(R.domElement);const cv=R.domElement;
const S=new T.Scene();S.background=new T.Color('#bfe1f0');S.fog=new T.Fog('#bfe1f0',38,80);
const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(R),.04).texture;
const cam=new T.PerspectiveCamera(40,1,.1,120);cam.position.set(9,9,17);
const pick=[];let tap=null;
/* ---------- 工具 ---------- */
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,envMapIntensity:.55,...o});
function add(p,g,m,x=0,y=0,z=0,o={}){const k=new T.Mesh(g,m.isMaterial?m:M(m));k.position.set(x,y,z);k.castShadow=o.cast!==false;k.receiveShadow=true;if(o.r)k.rotation.set(...o.r);if(o.s)k.scale.set(...o.s);p.add(k);return k}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),rb=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,3,r),cyl=(a,b,h,n=28)=>new T.CylinderGeometry(a,b,h,n),sph=(r,n=24)=>new T.SphereGeometry(r,n,n),cap=(r,l)=>new T.CapsuleGeometry(r,l,6,16);
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
function rr(w,d,r){const s=new T.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+d-r);s.absarc(x+w-r,y+d-r,r,0,PI/2);s.lineTo(x+r,y+d);s.absarc(x+r,y+d-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s}
function ext(s,h,b=.02){const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:!!b,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:12});g.rotateX(-PI/2);return g}
function ring(w,d,r,h,t){const s=rr(w,d,r);s.holes.push(rr(w-2*t,d-2*t,Math.max(.02,r-t)));return ext(s,h)}
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.redraw=f=>{f(x,w,h);t.needsUpdate=true};return t}
const FN='"Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
const txt=(x,s,px,py,size,col,al='center',wt=900)=>{x.fillStyle=col;x.font=`${wt} ${size}px ${FN}`;x.textAlign=al;x.textBaseline='middle';x.fillText(s,px,py)};
const decal=(p,t,w,h,x,y,z,r)=>add(p,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.6,envMapIntensity:.4}),x,y,z,{r,cast:false});
const screen=(p,t,w,h,x,y,z,r)=>add(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}),x,y,z,{r,cast:false});
function tube(p,pts,r,c){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),40,r,8),M(c))}
const signDraw=(x,w,h)=>{x.fillStyle='#00814f';x.fillRect(0,0,w,h);x.fillStyle='#fff';const s=w/100;x.beginPath();x.moveTo(50*s,62*s);x.bezierCurveTo(5*s,38*s,20*s,8*s,50*s,24*s);x.bezierCurveTo(80*s,8*s,95*s,38*s,50*s,62*s);x.fill();x.fillStyle='#00814f';x.beginPath();x.moveTo(54*s,24*s);x.lineTo(40*s,42*s);x.lineTo(49*s,42*s);x.lineTo(45*s,57*s);x.lineTo(61*s,37*s);x.lineTo(52*s,37*s);x.fill();txt(x,'AED',w/2,82*s,24*s,'#fff')};
const aedSign=tex(256,256,signDraw);
/* ---------- 光 ---------- */
S.add(new T.HemisphereLight('#eaf6ff','#b7a98c',.55));
const sun=new T.DirectionalLight('#fff3da',2.1);sun.position.set(7,14,11);sun.target.position.set(2,0,0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-9,far:40});S.add(sun,sun.target);
/* ---------- 教室與校園 ---------- */
const floorT=tex(512,512,(x,w,h)=>{x.fillStyle='#d9d2c2';x.fillRect(0,0,w,h);let s=7;const rn=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<2600;i++){x.fillStyle=['#b9ae98','#efe9dc','#8f8a7d','#c79f80'][i%4];x.beginPath();x.arc(rn()*w,rn()*h,rn()*3+.6,0,7);x.fill()}x.strokeStyle='#a89d86';x.lineWidth=3;x.strokeRect(0,0,w,h)});
floorT.wrapS=floorT.wrapT=T.RepeatWrapping;floorT.repeat.set(9,6);
add(S,box(16.4,.2,11),M('#fff',{map:floorT,roughness:.35}),2.2,-.1,1.2);
add(S,box(140,.1,120),M('#8fae6c',{roughness:1}),0,-.3,-20,{cast:false});
const wall=grp(S,2.2,0,-4.2);
add(wall,box(16.4,1.25,.2),'#7fb59b',0,.62,0);add(wall,box(16.4,.5,.2),'#f1efe6',0,4.75,0);
for(const x of[-8,-4.6,-1.2,2.9,4.9,8])add(wall,box(x==2.9?.3:.5,3.4,.2),'#f1efe6',x,2.85,0);
add(wall,box(2,3.4,.18),'#f1efe6',3.9,2.85,0);
for(const[a,b]of[[-8,-4.6],[-4.6,-1.2],[-1.2,2.9],[4.9,8]]){const w=b-a-.5,c=(a+b)/2;add(wall,box(w,3.3,.02),M('#dff2fa',{transparent:true,opacity:.16,roughness:.05}),c,2.9,0,{cast:false});for(const q of[-w/2,0,w/2])add(wall,box(.06,3.3,.1),'#8b979b',c+q,2.9,0);for(const q of[1.28,3.4,4.5])add(wall,box(w,.06,.1),'#8b979b',c,q,0)}
add(S,box(.2,5,11),'#f1efe6',-6,2.5,1.2);add(S,box(.22,1.25,11),'#7fb59b',-5.99,.62,1.2);
decal(S,tex(768,512,(x,w,h)=>{x.fillStyle='#f5f9f6';x.fillRect(0,0,w,h);x.fillStyle='#006b45';x.fillRect(0,0,w,96);txt(x,'救命口訣 叫叫CABD',w/2,50,54,'#fff');['叫　確認反應','叫　打119、拿AED','C　胸外按壓','A　暢通呼吸道','B　人工呼吸','D　AED 去顫'].forEach((s,i)=>txt(x,s,60,145+i*60,42,'#12261d','left',700))}),3.2,2.1,-5.88,2.5,1.5,[0,PI/2,0]);
// 校舍、樹
const sch=grp(S,3,0,-19);add(sch,box(30,11,4),'#e8d7b8',0,5.4,0);add(sch,box(31,.5,4.6),'#a3543b',0,11.1,0);
const wi=new T.InstancedMesh(box(1.5,1.4,.1),M('#4f7d92',{roughness:.1}),52),o3=new T.Object3D();for(let i=0;i<52;i++){o3.position.set(-13.5+(i%13)*2.25,1.8+Math.floor(i/13)*2.6,2.03);o3.updateMatrix();wi.setMatrixAt(i,o3.matrix)}sch.add(wi);for(let i=0;i<4;i++)add(sch,box(30,.3,.9),'#f3ead8',0,.75+i*2.6,2.3);
for(let i=0;i<9;i++){const t=grp(S,-13+i*3.9,0,-9.5-(i%3)*1.8);add(t,cyl(.15,.22,2.4,8),'#75573b',0,1,0);for(const[a,b,c,r]of[[0,3,0,1.1],[.6,2.5,.3,.8],[-.6,2.6,-.2,.85]])add(t,new T.IcosahedronGeometry(r,2),i%2?'#4f8a4a':'#6a9d4c',a,b,c)}
// 天花板吊扇
const fans=[];for(const x of[-3.4,7.6]){const f=grp(S,x,4.55,-1.6);add(f,cyl(.03,.03,.7),'#ddd',0,.4,0);add(f,cyl(.16,.2,.16),'#eceae2');for(let i=0;i<3;i++){const a=grp(f);a.rotation.y=i*PI*2/3;add(a,box(1.1,.02,.18),'#cfd6d2',.65,0,0,{r:[.15,0,0]})}fans.push(f)}
// 時鐘
const clk=grp(S,4.9,4.1,-4.05);add(clk,cyl(.42,.42,.08,40),'#333',0,0,0,{r:[PI/2,0,0]});decal(clk,tex(256,256,(x)=>{x.fillStyle='#fff';x.beginPath();x.arc(128,128,124,0,7);x.fill();for(let i=1;i<13;i++)txt(x,i,128+96*Math.sin(i*PI/6),128-96*Math.cos(i*PI/6),34,'#222')}),.78,.78,0,0,.045);
const hand=(l,w,c)=>{const g=grp(clk,0,0,.06);add(g,box(w,l,.01),c,0,l/2,0);return g};const hH=hand(.18,.03,'#222'),hM=hand(.28,.02,'#222'),hS=hand(.3,.01,'#d8360f');
// AED 壁箱
const cab=grp(S,6.1,1.55,-4);add(cab,box(.95,1.05,.06),'#f4f4f0',0,0,0);for(const[x,y,w,h]of[[-.45,0,.05,1.05],[.45,0,.05,1.05],[0,.5,.95,.05],[0,-.5,.95,.05]])add(cab,box(w,h,.4),'#f4f4f0',x,y,.18);
add(cab,box(.86,.04,.36),'#dcdcd4',0,-.28,.18);
const door=grp(cab,-.45,0,.4);add(door,box(.9,1.05,.03),M('#d4eef5',{transparent:true,opacity:.28,roughness:.05}),.45,0,0,{cast:false});add(door,box(.9,.16,.035),'#006b45',.45,.45,0);add(door,box(.04,.2,.06),'#d8360f',.84,0,.03);
decal(S,aedSign,.8,.8,6.1,2.75,-4.06);const beacon=add(cab,sph(.07),M('#ff3b1d',{emissive:'#ff2200',emissiveIntensity:.2}),0,.6,.15);
/* ---------- 顯示器 ---------- */
let rhythm='VF',shockable=r=>r=='VF'||r=='VT',volt=0,prompt2='請保持鎮定',cprRate=0,cprN=0;
const g1=(p,c,w,a)=>a*Math.exp(-((p-c)**2)/(2*w*w));
const ecg=(t,r=rhythm)=>{if(r=='SR'){const p=(t*1.2)%1;return g1(p,.2,.025,.15)+g1(p,.33,.01,-.12)+g1(p,.36,.012,1)+g1(p,.39,.012,-.25)+g1(p,.6,.045,.28)}if(r=='VT')return Math.sin(t*17)*.75+Math.sin(t*34+.6)*.18;if(r=='VF')return(Math.sin(t*29+2*Math.sin(t*3.1))*.4+Math.sin(t*41+1.5*Math.sin(t*5))*.26+Math.sin(t*19)*.2)*(.7+.35*Math.sin(t*1.7));return Math.sin(t*1.5)*.03};
const buf=new Array(300).fill(0);
const trace=(x,X,Y,W,H,col,n=300)=>{x.strokeStyle=col;x.lineWidth=Math.max(2.5,H/45);x.lineJoin='round';x.beginPath();for(let i=0;i<n;i++)x.lineTo(X+W*i/(n-1),Y+H*.55-buf[300-n+i]*H*.4);x.stroke()};
const grid=(x,X,Y,W,H)=>{x.strokeStyle='#0c4a35';x.lineWidth=1;for(let i=0;i<=W;i+=24){x.beginPath();x.moveTo(X+i,Y);x.lineTo(X+i,Y+H);x.stroke()}for(let i=0;i<=H;i+=24){x.beginPath();x.moveTo(X,Y+i);x.lineTo(X+W,Y+i);x.stroke()}};
const dial=(x,cx,cy,r,v,lo,hi,g0,g1_,lab,unit)=>{const A=q=>PI*.75+PI*1.5*Math.min(1,Math.max(0,(q-lo)/(hi-lo)));x.lineWidth=r*.18;x.strokeStyle='#24483b';x.beginPath();x.arc(cx,cy,r,A(lo),A(hi));x.stroke();x.strokeStyle='#37d67a';x.beginPath();x.arc(cx,cy,r,A(g0),A(g1_));x.stroke();const a=A(v);x.strokeStyle='#ffce3a';x.lineWidth=r*.07;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);x.stroke();txt(x,Math.round(v)+unit,cx,cy+r*.55,r*.34,'#fff');txt(x,lab,cx,cy+r*1.08,r*.26,'#bfe8d5')};
const RN={SR:'正常竇性心律',VF:'心室顫動 VF',VT:'無脈性 VT',AS:'心搏停止'};
const wallT=tex(1024,512,()=>{}),aedT=tex(384,240,()=>{}),cprT=tex(256,320,()=>{});
function drawScreens(){
 wallT.redraw((x,w,h)=>{x.fillStyle='#041d14';x.fillRect(0,0,w,h);grid(x,0,70,660,h-70);trace(x,0,80,660,h-110,'#4dff9d');txt(x,RN[rhythm],24,38,42,'#fff','left');txt(x,shockable(rhythm)?'可電擊心律':'不需電擊',w-24,38,38,shockable(rhythm)?'#ffce3a':'#8fd9b5','right');dial(x,845,240,120,volt,0,2000,1500,2000,'電容電壓','V')});
 aedT.redraw((x,w,h)=>{x.fillStyle='#072a1d';x.fillRect(0,0,w,h);trace(x,8,0,w-16,130,'#4dff9d',200);x.fillStyle='#f7b500';x.fillRect(0,140,w,100);txt(x,prompt2,w/2,192,prompt2.length>8?36:46,'#1c1500')});
 cprT.redraw((x,w,h)=>{x.fillStyle='#041d14';x.fillRect(0,0,w,h);dial(x,128,135,88,cprRate||60,60,160,100,120,'按壓速率 下/分','');txt(x,'次數 '+cprN,128,280,44,'#fff')});
}
const mon=grp(S,-3.1,0,-2.3);add(mon,cyl(.5,.6,.08),'#333');add(mon,cyl(.06,.06,1.5),'#555',0,.75,-.05);add(mon,rb(3.2,1.7,.14,.05),'#1d2422',0,2.3,0);screen(mon,wallT,3,1.5,0,2.3,.08);
/* ---------- 展台 + 可拆 AED ---------- */
add(S,cyl(1.95,2.05,.3,64),'#f4f2ea',0,.15,0);add(S,cyl(1.8,1.8,.02,64),'#006b45',0,.31,0);add(S,new T.TorusGeometry(1.9,.03,8,80),M('#f7b500',{emissive:'#f7b500',emissiveIntensity:.5}),0,.31,0,{r:[PI/2,0,0]});add(S,cyl(.5,.7,.45,40),'#2c3532',0,.5,0);
const aed=grp(S,0,.8,0),parts={},P=[];
function part(id,name,home,ex,info,build){const g=grp(aed,...home);build(g);Object.assign(g.userData,{kind:'part',id});const p={id,name,g,home:V(...home),ex:V(...ex),...info,mats:[]};g.traverse(o=>{if(o.material){o.material=o.material.clone();p.mats.push([o.material,o.material.opacity,o.material.transparent])}});parts[id]=p;P.push(p);pick.push(g)}
const YEL='#f5ae00',GRY='#333b38';
part('lid','上蓋',[0,.66,0],[0,3.65,0],{f:'保護面板與貼片，許多機型「開蓋即開機」。',d:'蓋面印有開啟方向。打開後會立刻聽到語音指示，所以第一個動作就是：開蓋或按電源鍵。'},g=>{add(g,ring(2.2,2.4,.35,.14,.07),M(YEL,{roughness:.4}));add(g,ext(rr(2.2,2.4,.35),.04),M(YEL,{roughness:.4}),0,.16,0);decal(g,aedSign,1.1,1.1,0,.235,.1,[-PI/2,0,0]);add(g,rb(.7,.08,.16,.04),GRY,0,.1,1.22)});
part('pads','電擊貼片',[0,.6,.05],[0,.35,2.55],{f:'量心電與阻抗，也是電流進出身體的通道。',d:'背面是導電水凝膠。一片貼右鎖骨下方，另一片貼左側腋下、乳頭外下側。貼片有使用期限，過期水凝膠乾掉會貼不牢。'},g=>{for(const s of[-1,1]){const q=grp(g,s*.5,0,0);add(q,ext(rr(.78,1.05,.25),.01,.005),'#f7f7f2');add(q,ext(rr(.6,.85,.2),.012,.003),M('#9fc6d8',{roughness:.2,metalness:.3}),0,-.02,0);decal(q,tex(192,256,(x,w,h)=>{x.fillStyle='#dfe8ea';x.beginPath();x.ellipse(96,60,32,38,0,0,7);x.fill();x.fillRect(40,100,112,150);x.fillStyle='#e8431f';x.beginPath();if(s<0)x.roundRect(52,118,36,50,10);else x.roundRect(112,176,36,54,10);x.fill()}),.5,.68,0,.02,.02,[-PI/2,0,0])}tube(g,[[-.5,.02,-.45],[-.4,.04,-.75],[-.05,.03,-.85],[0,.02,-.95]],.022,'#e8e8e8');tube(g,[[.5,.02,-.45],[.4,.04,-.75],[.05,.03,-.85],[0,.02,-.95]],.022,'#e8431f');add(g,rb(.28,.07,.2,.02),'#e8431f',0,.02,-1)});
part('btn','電擊按鈕',[.62,.6,.6],[1.15,2.85,.75],{f:'建議電擊時閃爍，由施救者按下放電。',d:'充飽電後才會亮。按之前要看一圈、喊「所有人離開」。全自動機型沒有這顆鍵，會倒數後自動電擊。'},g=>{add(g,cyl(.28,.3,.06,40),GRY);const k=add(g,cyl(.22,.22,.1,40),M('#e8431f',{emissive:'#ff3300',emissiveIntensity:.5}),0,.06,0);g.userData.lamp=k;decal(g,tex(128,128,x=>{x.fillStyle='#fff';x.beginPath();x.moveTo(74,14);x.lineTo(36,70);x.lineTo(60,70);x.lineTo(50,114);x.lineTo(94,52);x.lineTo(68,52);x.fill()}),.26,.26,0,.115,0,[-PI/2,0,0])});
part('disp','顯示螢幕',[-.2,.6,-.45],[-.95,2.95,-.45],{f:'顯示文字提示、心電圖與電擊次數。',d:'吵雜環境聽不清語音時特別重要。基礎機型可能只有圖示燈號，沒有螢幕。'},g=>{add(g,rb(1.15,.08,.75,.03),'#111816');screen(g,aedT,1.04,.64,0,.045,0,[-PI/2,0,0])});
part('shell','操作面板',[0,.5,0],[0,2.2,0],{f:'固定按鍵與螢幕，邊緣有狀態指示燈。',d:'AED 會定期自我檢測，狀態燈正常（多為綠色，依機型）代表隨時可用。巡檢時看三樣：狀態燈、貼片效期、電池。'},g=>{const s=rr(2.2,2.4,.35);const h=new T.Path();h.absarc(.62,-.6,.24,0,PI*2,true);s.holes.push(h);const sq=new T.Path();sq.moveTo(-.68,.15);sq.lineTo(-.68,.75);sq.lineTo(.28,.75);sq.lineTo(.28,.15);s.holes.push(sq);add(g,ext(s,.06),M('#f2c230',{roughness:.45}));const pw=add(g,cyl(.17,.17,.08,32),M('#00915a',{emissive:'#00915a',emissiveIntensity:.3}),-.55,.1,.6);decal(g,tex(128,128,x=>{x.strokeStyle='#fff';x.lineWidth=13;x.beginPath();x.arc(64,68,34,-1,PI+1);x.stroke();x.beginPath();x.moveTo(64,18);x.lineTo(64,62);x.stroke()}),.2,.2,-.55,.145,.6,[-PI/2,0,0]);g.userData.led=add(g,sph(.06),M('#2bff7e',{emissive:'#15ff6a',emissiveIntensity:1.2}),.85,.1,-.95);for(let i=0;i<5;i++)add(g,box(.34,.012,.025),'#5d4800',-.02,.085,.5+i*.07)});
part('spk','揚聲器',[-.6,.36,.62],[-1.75,1,1],{f:'播放語音指示與按壓節拍。',d:'會說「請貼上貼片」「分析中請勿碰觸」，許多機型還會打出每分鐘 100–120 下的節拍。'},g=>{add(g,cyl(.3,.22,.12,36),'#222');add(g,new T.ConeGeometry(.24,.1,36,1,true),M('#555',{side:2}),0,.06,0,{r:[PI,0,0]});add(g,cyl(.14,.14,.12),M('#b9bcc0',{metalness:.9,roughness:.3}),0,-.1,0);add(g,new T.TorusGeometry(.28,.025,8,40),'#b98b2d',0,.07,0,{r:[PI/2,0,0]})});
part('mcu','微處理器',[0,.21,.35],[0,1.5,.75],{f:'AED 的大腦：判斷心律是否該電擊。',d:'分析心電圖的振幅、頻率與波形。只有心室顫動與無脈性心室頻脈才允許充電，所以不會誤電心律正常的人。'},g=>{add(g,box(.42,.07,.42),M('#191d1f',{roughness:.3}));for(let i=0;i<9;i++)for(const[s,a]of[[1,0],[-1,0],[1,1],[-1,1]])add(g,box(a?.02:.06,.02,a?.06:.02),M('#d7dade',{metalness:1,roughness:.3}),a?-.16+i*.04:s*.23,-.03,a?s*.23:-.16+i*.04,{cast:false});decal(g,tex(128,128,x=>{txt(x,'CPU',64,58,40,'#cfd6d8');txt(x,'心律分析',64,94,24,'#cfd6d8')}),.36,.36,0,.037,0,[-PI/2,0,0])});
part('ecg','心電偵測電路',[.65,.22,.55],[1.75,.95,.95],{f:'放大微弱心電訊號、濾除雜訊、量測阻抗。',d:'體表心電只有約 1 毫伏，要先放大。它也會阻擋電擊時的高壓，並用阻抗判斷貼片有沒有貼好。'},g=>{add(g,box(.5,.03,.62),'#1b5fa8');add(g,rb(.34,.12,.3,.02),M('#cfd4d6',{metalness:.9,roughness:.25}),0,.07,.1);for(let i=0;i<4;i++)add(g,box(.06,.05,.1),'#2a2a2a',-.15+i*.1,.04,-.2)});
part('hb','H 橋放電開關',[.65,.28,-.45],[1.8,1.75,-.7],{f:'四個高壓電子開關，切換電流方向。',d:'成對導通：先 A→B，再反轉成 B→A，產生「雙相波」。和早期單相波相比，用較低能量就有好的去顫效果。'},g=>{add(g,box(.62,.1,.6),M('#aeb5b8',{metalness:.8,roughness:.35}));for(let i=0;i<7;i++)add(g,box(.02,.16,.6),M('#c6cccf',{metalness:.8,roughness:.35}),-.27+i*.09,-.1,0);for(const x of[-.16,.16])for(const z of[-.15,.15]){add(g,box(.2,.1,.18),'#1a1a1a',x,.1,z);add(g,cyl(.03,.03,.02),'#ddd',x,.155,z)}});
part('cap','高壓電容',[-.6,.33,-.35],[-1.75,1.6,-.3],{f:'暫存電擊能量，數毫秒內放出。',d:'電池放電太慢，所以先把能量存進電容：E = ½CV²。約 100 µF 充到 1700 V 左右，就有約 145 焦耳。關機後仍可能殘留高壓，真機絕不可自行拆開。'},g=>{add(g,cyl(.27,.27,1,40),M('#2b4ea0',{roughness:.3,metalness:.3}),0,0,0,{r:[PI/2,0,0]});for(const z of[-.51,.51])add(g,cyl(.25,.27,.03,40),M('#d5d9db',{metalness:.9,roughness:.3}),0,0,z,{r:[PI/2,0,0]});for(const x of[-.1,.1])add(g,cyl(.03,.03,.1),M('#c98f2a',{metalness:1,roughness:.3}),x,0,.56,{r:[PI/2,0,0]});decal(g,tex(256,96,(x)=>{x.fillStyle='#f7d21a';x.fillRect(0,0,256,96);txt(x,'⚡ 高壓危險',128,50,42,'#111')}),.62,.22,0,.272,0,[-PI/2,0,PI/2])});
part('tr','升壓電路',[.08,.28,-.4],[.05,1.55,-1.2],{f:'把電池十幾伏特升到上千伏特。',d:'反覆快速切換電流，透過變壓器升壓，約 10 秒內把電容充飽。原理就是高中物理的電磁感應。'},g=>{const cu=M('#c4712f',{metalness:.85,roughness:.35});add(g,new T.TorusGeometry(.22,.09,14,40),'#3a3f3d',0,.06,0,{r:[PI/2,0,0]});for(let i=0;i<22;i++){const a=i/22*PI*2,t=add(g,new T.TorusGeometry(.105,.014,6,16),cu,Math.cos(a)*.22,.06,Math.sin(a)*.22,{cast:false});t.rotation.y=-a}add(g,box(.56,.03,.56),'#1b6e43',0,-.06,0)});
part('pcb','主機板',[0,.13,.05],[0,.8,.1],{f:'連接所有元件，並記錄事件資料。',d:'記憶體會保存心電圖、電擊時間等資料，救護人員與醫院可以讀取，作為後續治療參考。'},g=>{add(g,ext(rr(1.9,1.95,.12),.03,0),M('#0f6a45',{roughness:.45}),0,-.02,0);let s=5;const rn=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<34;i++){const x=-.85+rn()*1.7,z=-.85+rn()*1.7;add(g,i%3?box(.06+rn()*.08,.04,.05):cyl(.035,.035,.1,12),['#222','#c9a13a','#b9bfc2','#7a4a20'][i%4],x,.035,z,{cast:false})}decal(g,tex(512,512,(x)=>{x.strokeStyle='#4fc48c';x.lineWidth=3;for(let i=0;i<30;i++){x.beginPath();let a=rn()*512,b=rn()*512;x.moveTo(a,b);x.lineTo(a+60,b);x.lineTo(a+100,b+40);x.lineTo(a+100,b+120);x.stroke()}}),1.85,1.9,0,.012,0,[-PI/2,0,0])});
part('base','底殼',[0,0,0],[0,-.05,0],{f:'防摔、防塵、防潑水的外殼與支架。',d:'四角有橡膠緩衝。內部隔開高壓區與低壓電路，避免漏電傷到施救者。'},g=>{add(g,ext(rr(2.2,2.4,.35),.05),M(GRY));add(g,ring(2.2,2.4,.35,.42,.08),M(YEL,{roughness:.4}),0,.06,0);for(const x of[-1,1])for(const z of[-1.1,1.1])add(g,rb(.34,.5,.34,.12),GRY,x,.27,z)});
part('bat','電池',[0,.24,-.92],[0,.35,-2.6],{f:'長效鋰電池，待機可達數年。',d:'多為不可充電的鋰錳電池，待機約 2–5 年（依機型）。平時也要供電給自我檢測，所以要定期檢查、到期更換。'},g=>{add(g,rb(1.3,.36,.4,.05),'#26302d');add(g,box(1.31,.14,.41),'#f5ae00',0,-.04,0);for(const x of[-.12,.12])add(g,box(.12,.06,.03),M('#e2b94a',{metalness:1,roughness:.3}),x,.08,.21);decal(g,tex(256,64,x=>txt(x,'鋰電池 12V',128,34,40,'#fff')),.8,.2,0,.185,0,[-PI/2,0,0])});
let exT=0;const exp={v:0};
function setEx(v,d=1.2){gsap.to(exp,{v,duration:calm?.01:d,ease:'power2.inOut',overwrite:true,onUpdate:()=>{P.forEach((p,i)=>{const k=T.MathUtils.smoothstep(exp.v,0,.75+.25*(i%4)/4+.0001);p.g.position.lerpVectors(p.home,p.ex,k);p.g.rotation.set(0,0,0)});const s=$('#ex');if(s&&document.activeElement!==s)s.value=exp.v*100}})}
let sel=null,solo=false;
function paint(){P.forEach(p=>{const dim=solo&&sel&&p.id!=sel;p.mats.forEach(([m,o,t])=>{m.transparent=dim||t;m.opacity=dim?.07:o;m.depthWrite=!dim;m.needsUpdate=true;if(m.emissive&&!(p.id=='btn'&&m.emissiveIntensity==.5)){m.userData.e??=m.emissive.getHex();m.emissive.setHex(p.id==sel?0x664400:m.userData.e)}})})}
/* ---------- 心臟模型 ---------- */
const HP=grp(S,-3.1,0,.4);add(HP,cyl(.75,.85,.5,48),'#f4f2ea',0,.25,0);add(HP,cyl(.05,.05,.7),'#777',0,.8,0);
const heart=grp(HP,0,1.85,0);heart.rotation.z=.25;
const hg=new T.IcosahedronGeometry(.75,24),hp=hg.attributes.position;
for(let i=0;i<hp.count;i++){let x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i);const k=y<0?1-(-y/.75)**1.6*.45:1+.06*Math.sin(x*6);x*=k*1.02;z*=k*.82;y*=y<0?1.2:.85;const gv=Math.exp(-((x-.12-y*.12)**2)/.006)*(z>0?.05:0);const L=Math.hypot(x,y,z);x*=1-gv/L;z*=1-gv/L;if(y>.35){x+=Math.sign(x)*.1*Math.min(1,(y-.35)*5)}hp.setXYZ(i,x,y,z)}
hg.computeVertexNormals();hg.setAttribute('color',new T.BufferAttribute(new Float32Array(hp.count*3),3));
const hm=add(heart,hg,new T.MeshStandardMaterial({vertexColors:true,roughness:.38,envMapIntensity:.7}));
tube(heart,[[.1,.4,0],[.08,.85,0],[.25,1.1,-.05],[.5,1,-.2],[.52,.5,-.45]],.16,'#c03030');for(const x of[.12,.26,.4])tube(heart,[[x,1.05,-.05],[x+.03,1.35,-.05]],.05,'#c03030');
tube(heart,[[-.15,.35,.25],[-.02,.75,.22],[.15,.85,.1],[.6,.82,.02]],.14,'#3d5fb0');tube(heart,[[-.5,.3,-.1],[-.5,.75,-.1],[-.45,1.15,-.1]],.13,'#3d5fb0');tube(heart,[[-.48,0,-.2],[-.5,-.5,-.35],[-.48,-.8,-.4]],.12,'#3d5fb0');
tube(heart,[[.1,.5,.45],[.14,.2,.62],[.18,-.2,.62],[.15,-.6,.42]],.025,'#e0b040');tube(heart,[[.15,.1,.63],[.4,-.1,.52],[.5,-.4,.3]],.018,'#e0b040');
heart.traverse(o=>o.userData.root=heart);heart.userData={kind:'heart'};pick.push(heart);
let shockGlow=0;
function heartTick(t){const c=hg.attributes.color,a=c.array,ph=(t*1.2)%1;for(let i=0;i<hp.count;i++){const x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i);let e=0;if(rhythm=='SR'){const d=Math.hypot(x+.45,y-.5,z)/2.1;e=Math.max(0,1-Math.abs(ph*1.7-.25-d)*6)}else if(rhythm=='VF'){e=Math.max(0,Math.sin(x*9+t*9+Math.sin(y*7+t*5))*Math.sin(y*8-t*11+z*6))}else if(rhythm=='VT'){const d=Math.hypot(x-.3,y+.6,z-.2)/1.8;e=Math.max(0,1-Math.abs((t*2.7)%1*1.4-d)*5)}e=Math.max(e,shockGlow);const b=rhythm=='AS'?.35:1;a[i*3]=(.42*b+e*.55);a[i*3+1]=(.055*b+e*.65);a[i*3+2]=(.06*b+e*.08)}c.needsUpdate=true;
 let s=1;if(rhythm=='SR')s=1-.075*Math.max(0,Math.sin(Math.min(1,Math.max(0,(ph-.36)/.35))*PI));else if(rhythm=='VT')s=1-.03*Math.abs(Math.sin(t*8.5));else if(rhythm=='VF')s=1+.012*Math.sin(t*38)+.01*Math.sin(t*53);heart.scale.setScalar(s)}
/* ---------- 能量流 ---------- */
const FL=new T.InstancedMesh(sph(.055,10),new T.MeshBasicMaterial({color:'#fff0a0',toneMapped:false}),36);FL.frustumCulled=false;FL.visible=false;S.add(FL);let flow=null;
const wp=(id)=>id=='heart'?heart.getWorldPosition(V()):parts[id].g.getWorldPosition(V());
function flowTick(t){FL.visible=!!flow;if(!flow)return;const pts=flow.ids.map(wp),q=[];pts.forEach((p,i)=>{q.push(p);if(pts[i+1]){const m=p.clone().lerp(pts[i+1],.5);m.y+=.18;q.push(m)}});const c=new T.CatmullRomCurve3(q);for(let i=0;i<36;i++){let u=(i/36+t*flow.sp)%1;if(flow.rev&&t%2>1)u=1-u;o3.position.copy(c.getPoint(u));o3.scale.setScalar(.7+.5*Math.sin(u*PI));o3.updateMatrix();FL.setMatrixAt(i,o3.matrix)}FL.material.color.set(flow.c);FL.instanceMatrix.needsUpdate=true}
/* ---------- 人物 ---------- */
const people=[];
function person(o){const r=grp(S,...o.pos);r.rotation.y=o.ry||0;const sk=M(o.skin||'#e2b08c'),sh=M(o.shirt),pt=M(o.pants),hr=M(o.hair||'#1d1714',{roughness:.8});
 const hips=grp(r,0,.92,0);add(hips,cap(.13,.08),pt,0,0,0,{r:[0,0,PI/2],s:[1,1,.85]});
 const tor=grp(hips,0,.04,0),ch=add(tor,cap(.155,.28),sh,0,.27,0,{s:[1.18,1,.74]});add(tor,cap(.075,.2),sh,0,.46,0,{r:[0,0,PI/2]});
 if(o.badge)add(tor,box(.08,.03,.01),'#fff',.09,.36,.12);
 add(tor,cyl(.045,.05,.12),sk,0,.56,0);const hd=grp(tor,0,.7,0);add(hd,sph(.112),sk,0,0,0,{s:[.9,1.15,.98]});add(hd,new T.SphereGeometry(.119,24,16,0,PI*2,0,PI*.5),hr,0,.018,-.012,{r:[-.25,0,0],s:[.95,1.12,1]});if(o.long){add(hd,cap(.095,.12),hr,0,-.06,-.06,{s:[1.05,1,.55]})}
 for(const s of[-1,1]){add(hd,sph(.013,10),'#fff',s*.038,.01,.1);add(hd,sph(.0085,8),'#1a1210',s*.038,.01,.109);add(hd,box(.035,.006,.006),hr,s*.038,.042,.104);add(hd,sph(.022,10),sk,s*.102,-.005,0)}
 add(hd,new T.ConeGeometry(.014,.035,8),sk,0,-.015,.112,{r:[-.2,0,0]});const mo=add(hd,box(.04,.008,.006),'#9c4a41',0,-.062,.098);
 const arm=s=>{const a=grp(tor,s*.21,.46,0);add(a,cap(.05,.2),sh,0,-.12,0);const e=grp(a,0,-.28,0);add(e,cap(.036,.2),o.sleeve?sh:sk,0,-.12,0);add(e,sph(.045,14),sk,0,-.28,0,{s:[.85,1.2,.55]});return{a,e}};
 const leg=s=>{const a=grp(hips,s*.1,-.02,0);add(a,cap(.075,.3),pt,0,-.22,0);const e=grp(a,0,-.44,0);add(e,cap(.055,.3),pt,0,-.2,0);add(e,rb(.1,.08,.24,.03),'#26292b',0,-.42,.05);return{a,e}};
 const p={r,hips,tor,ch,hd,mo,sh,sk,aR:arm(-1),aL:arm(1),lR:leg(-1),lL:leg(1),walk:0,...o};r.userData={kind:'person',p};pick.push(r);people.push(p);return p}
const rot=(g,x=0,y=0,z=0,d=.5)=>gsap.to(g.rotation,{x,y,z,duration:calm?.01:d,overwrite:true});
function stand(p){gsap.to(p.hips.position,{y:.92,duration:.5});rot(p.tor);for(const s of['R','L']){const k=s=='R'?-1:1;rot(p['a'+s].a,0,0,k*.08);rot(p['a'+s].e,-.15);rot(p['l'+s].a);rot(p['l'+s].e)}}
function kneel(p,cpr){gsap.to(p.hips.position,{y:.53,duration:.5});rot(p.tor,cpr?.85:.25);for(const s of['R','L']){const k=s=='R'?-1:1;rot(p['l'+s].a,0);rot(p['l'+s].e,PI/2);if(cpr){rot(p['a'+s].a,-.85,0,-k*.36);rot(p['a'+s].e,0)}else{rot(p['a'+s].a,-.6,0,k*.05);rot(p['a'+s].e,-.5)}}}
const PF=V(7.4,.06,.5),CX=PF.x-1.25;
add(S,rb(2.5,.06,1.1,.03),'#3c79b5',6.5,.03,.5);
const A=person({name:'施救者 小安',pos:[CX,0,PF.z-.95],shirt:'#f3f3ee',pants:'#26405e',badge:1,say:'按壓位置是胸口中央，手打直、用體重往下壓！'}),
B=person({name:'同學 小貝',pos:[8.4,0,-1.2],ry:-.5,shirt:'#e8912c',pants:'#3a3a44',long:1,skin:'#edc19d',say:'AED 通常在校門、健康中心、體育館，平常就要先記住位置！'}),
C=person({name:'教師 陳老師',pos:[4.3,0,-1.7],ry:.5,shirt:'#4a7a68',pants:'#2f2f33',sleeve:1,say:'打119要開擴音，聽派遣員指導，不要掛斷電話。'}),
D=person({name:'導覽員 小綠',pos:[-2.6,0,2.2],ry:.5,shirt:'#00814f',pants:'#e2ddcf',badge:1,long:1,say:'嗨！點零件看它的功能，或拖曳零件自己組裝。'}),
E=person({name:'觀察學生 阿哲',pos:[2.7,0,1.2],ry:-1.1,shirt:'#f3f3ee',pants:'#26405e',say:'原來 AED 是讓亂跳的心臟先停一下，重新開始！'}),
X=person({name:'模擬患者',pos:[PF.x,PF.y,PF.z],shirt:'#6d8fbf',pants:'#44484c',skin:'#d3a58a',say:'（沒有反應，也沒有正常呼吸）'});
[A,B,C,D,E].forEach(stand);
X.r.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,0,-1),V(-1,0,0),V(0,1,0)));X.r.position.y=.2;X.aR.a.rotation.z=-.22;X.aL.a.rotation.z=.22;X.lR.a.rotation.z=-.08;X.lL.a.rotation.z=.08;
// 手機
const phone=add(C.aR.e,rb(.07,.14,.015,.007),'#111',0,-.32,.04);phone.visible=false;
// 現場 AED
const unit=grp(S,6.1,1.3,-3.8);add(unit,rb(.38,.1,.42,.04),'#f5ae00',0,.05,0);add(unit,rb(.34,.02,.38,.01),'#333b38',0,.105,0);screen(unit,aedT,.2,.13,-.03,.118,-.08,[-PI/2,0,0]);const uShock=add(unit,cyl(.04,.04,.03),M('#e8431f',{emissive:'#ff3300',emissiveIntensity:0}),.09,.12,.1),uPow=add(unit,cyl(.03,.03,.03),M('#00915a',{emissive:'#00ff88',emissiveIntensity:.2}),-.09,.12,.1);const uLid=grp(unit,0,.11,-.2);add(uLid,rb(.38,.03,.42,.015),'#f5ae00',0,.015,.2);decal(uLid,aedSign,.22,.22,0,.032,.2,[-PI/2,0,0]);unit.userData={kind:'unit'};pick.push(unit);
// 貼片與候選位置
const SP={A:[-.1,.43,.1],B:[.1,.43,.1],C:[.17,.2,.075],D:[0,.03,.11]},spots={},padM={};
for(const k in SP){const g=grp(X.tor,...SP[k]);add(g,new T.TorusGeometry(.05,.009,8,30),new T.MeshBasicMaterial({color:'#ffd21a'}),0,0,.03,{cast:false});add(g,new T.CircleGeometry(.055,24),new T.MeshBasicMaterial({color:'#fff6c0',transparent:true,opacity:.35}),0,0,.028,{cast:false});g.visible=false;g.userData={kind:'spot',k};spots[k]=g;pick.push(g);
 if(k=='A'||k=='C'){const q=grp(X.tor,...SP[k]);add(q,rb(.095,.13,.014,.006),'#fafaf5',0,0,.022,{r:k=='C'?[0,.75,0]:[-.25,-.2,0]});add(q,cyl(.015,.015,.02),'#e8431f',0,.03,.035,{r:[PI/2,0,0]});q.visible=false;padM[k]=q}}
let wires=null;
// CPR 節奏儀表
const con=grp(S,7.95,0,-.35);add(con,cyl(.2,.24,.05),'#333');add(con,cyl(.03,.03,.9),'#666',0,.45,0);add(con,rb(.62,.76,.08,.03),'#1d2422',0,1.1,0);screen(con,cprT,.54,.68,0,1.1,.045);con.rotation.y=-.35;
/* ---------- 可移動物品 ---------- */
const prop=(g)=>{g.userData.kind='prop';pick.push(g);return g};
for(const[x,z,r]of[[9.2,2,-.6],[9.4,3.3,-1.2],[-4.9,3.2,1.2]]){const c=prop(grp(S,x,0,z));c.rotation.y=r;add(c,rb(.46,.05,.44,.02),'#c98d4e',0,.46,0);add(c,rb(.46,.3,.04,.02),'#c98d4e',0,.82,-.2);for(const a of[-.19,.19])for(const b of[-.19,.19])add(c,cyl(.018,.018,b<0?.9:.46,10),'#4a5357',a,b<0?.45:.23,b)}
const cart=prop(grp(S,3.4,0,-2.9));add(cart,rb(1,.04,.55,.02),'#e8ecea',0,.85,0);add(cart,rb(1,.04,.55,.02),'#e8ecea',0,.35,0);for(const a of[-.45,.45])for(const b of[-.23,.23]){add(cart,cyl(.018,.018,.8,8),'#8b979b',a,.48,b);add(cart,sph(.05,12),'#222',a,.05,b)}add(cart,rb(.45,.28,.3,.04),'#f4f4f0',-.2,1.01,0);add(cart,box(.16,.05,.01),'#d8360f',-.2,1.02,.155);add(cart,box(.05,.16,.01),'#d8360f',-.2,1.02,.155);add(cart,cyl(.06,.06,.2),'#7fc3dd',.25,.97,0);
const ball=prop(grp(S,8.9,.16,.9));add(ball,sph(.16),'#d2691e');for(const r of[[0,0,0],[PI/2,0,0],[0,PI/2,0]])add(ball,new T.TorusGeometry(.16,.006,6,40),'#222',0,0,0,{r});ball.userData.ball=1;
/* ---------- 鏡頭 ---------- */
const ctl=new OrbitControls(cam,cv);let fly=null;
function view(t,r,dir,d=1.3){const v=T.MathUtils.degToRad(cam.fov)/2,h=Math.atan(Math.tan(v)*cam.aspect),D=r/Math.tan(Math.min(v,h));const pos=V(...dir).normalize().multiplyScalar(D).add(V(...t));last=[t,r,dir];fly?.kill();fly=gsap.timeline();const du=calm?.01:d;fly.to(cam.position,{x:pos.x,y:pos.y,z:pos.z,duration:du,ease:'power2.inOut'},0).to(ctl.target,{x:t[0],y:t[1],z:t[2],duration:du,ease:'power2.inOut'},0)}
let last=null;const VW={all:[[2.1,1.75,0],6,[.1,.36,1]],parts:[[0,2.35,0],2.9,[.5,.42,1]],why:[[-.75,2,0],3.45,[.12,.25,1]],help:[[6.2,.75,-.3],1.95,[.12,.62,1]]};
Object.assign(ctl,{enableDamping:true,dampingFactor:.09,minDistance:.8,maxDistance:30,maxPolarAngle:PI*.495,enablePan:true});
ctl.addEventListener('start',()=>fly?.kill());
const zoom=k=>{fly?.kill();gsap.to(cam.position,{...cam.position.clone().sub(ctl.target).multiplyScalar(k).add(ctl.target),duration:.35})};
$('#zin').onclick=()=>zoom(.75);$('#zout').onclick=()=>zoom(1.33);$('#home').onclick=()=>view(...VW.all);
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(()=>{size();if(last)view(...last,.3)}).observe(stage);size();
/* ---------- 聲音 ---------- */
let snd=true,tn=null;
function au(){if(!snd||!window.Tone)return null;try{Tone.start();if(!tn)tn={s:new Tone.PolySynth(Tone.Synth,{oscillator:{type:'triangle'},envelope:{attack:.005,decay:.12,sustain:.1,release:.15}}).toDestination(),m:new Tone.MembraneSynth({volume:-4}).toDestination(),w:new Tone.Synth({oscillator:{type:'sawtooth'},volume:-20}).toDestination(),n:new Tone.NoiseSynth({volume:-12,envelope:{attack:.001,decay:.25,sustain:0}}).toDestination()};return tn}catch(e){return null}}
const fx={click:()=>au()?.s.triggerAttackRelease('C6',.04),ok:()=>au()?.s.triggerAttackRelease(['C5','E5','G5'],.15),no:()=>au()?.s.triggerAttackRelease(['E3','F3'],.2),beat:()=>au()?.m.triggerAttackRelease('C2',.08),beep:()=>au()?.s.triggerAttackRelease('A5',.08),move:()=>au()?.s.triggerAttackRelease('G4',.05),
charge:()=>{const a=au();if(!a)return;try{a.w.triggerAttack('C3');a.w.frequency.rampTo('C6',2.4);a.w.triggerRelease(Tone.now()+2.5)}catch(e){}},shock:()=>{const a=au();if(!a)return;a.m.triggerAttackRelease('G1',.3);a.n.triggerAttackRelease(.25)}};
const FX=k=>{try{fx[k]()}catch(e){}};
function speak(s){prompt2=s;if(!snd||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='zh-TW';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
$('#snd').onclick=e=>{snd=!snd;e.target.textContent='聲音：'+(snd?'開':'關');e.target.setAttribute('aria-pressed',snd);if(!snd)try{speechSynthesis.cancel()}catch(e){}};
/* ---------- 對話泡泡、標籤 ---------- */
let bubs=[],pins=[];
function bub(p,s,ms=4200){bubs.filter(b=>b.p==p).forEach(b=>b.el.remove());bubs=bubs.filter(b=>b.p!=p);const el=document.createElement('div');el.className='bub';el.textContent=s;$('#bubs').append(el);bubs.push({p,el,end:performance.now()+ms})}
function setPins(a){pins=a.map(o=>{const el=document.createElement('button');el.className='lb '+(o.cls||'');el.textContent=o.t;el.onclick=o.f;return{...o,el}});$('#labels').replaceChildren(...pins.map(p=>p.el));$('#lead').innerHTML=''}
const tv=V();function scr(v){const p=tv.copy(v).project(cam);return{x:(p.x*.5+.5)*stage.clientWidth,y:(-p.y*.5+.5)*stage.clientHeight,off:p.z>1}}
function layout(){const W=stage.clientWidth,H=stage.clientHeight;let svg='';
 const side=pins.filter(p=>p.side),C0=[[],[]];side.forEach(p=>{p.s=scr(p.at());p.bw=p.el.offsetWidth;p.bh=p.el.offsetHeight});
 [...side].sort((a,b)=>a.s.x-b.s.x).forEach((p,i)=>C0[i<side.length/2?0:1].push(p));
 C0.forEach((c,k)=>{c.sort((a,b)=>a.s.y-b.s.y);const hi=k?H-64:H-8,g=c[0]?Math.min(c[0].bh+7,(hi-6)/c.length):0;let y=6;c.forEach((p,i)=>{p.ly=Math.max(y,p.s.y-p.bh/2);y=p.ly+g});let m=hi;for(let i=c.length-1;i>=0;i--){c[i].ly=Math.max(2,Math.min(c[i].ly,m-c[i].bh));m=c[i].ly-(g-c[i].bh)}
  c.forEach(p=>{const x=k?W-p.bw-8:8;p.el.style.transform=`translate(${x}px,${p.ly}px)`;p.el.classList.toggle('on',p.id==sel);svg+=`<path d="M${k?x:x+p.bw} ${p.ly+p.bh/2}L${p.s.x} ${p.s.y}" stroke="${p.id==sel?'#d8360f':'#00452d'}" stroke-width="${p.id==sel?3:1.3}"/><circle cx="${p.s.x}" cy="${p.s.y}" r="4" fill="#fff" stroke="#00452d" stroke-width="1.5"/>`})});
 pins.filter(p=>!p.side).forEach(p=>{const s=scr(p.at()),w=p.el.offsetWidth;p.el.style.transform=`translate(${Math.max(4,Math.min(W-w-4,s.x-w/2))}px,${Math.max(4,Math.min(H-40,s.y-(p.mid?18:42)))}px)`;p.el.style.visibility=s.off?'hidden':''});
 if($('#lead').dataset.s!=svg.length+svg.slice(0,60)+svg.slice(-99)){$('#lead').innerHTML=svg;$('#lead').dataset.s=svg.length+svg.slice(0,60)+svg.slice(-99)}
 const now=performance.now();bubs=bubs.filter(b=>{if(now>b.end){b.el.remove();return false}const v=b.p.hd.getWorldPosition(V());v.y+=.22;const s=scr(v),w=b.el.offsetWidth,h=b.el.offsetHeight;b.el.style.transform=`translate(${Math.max(4,Math.min(W-w-4,s.x-w/2))}px,${Math.max(4,Math.min(H-h-4,s.y-h))}px)`;b.el.style.visibility=s.off?'hidden':'';return true})}
const headAt=p=>()=>{const v=p.hd.getWorldPosition(V());v.y+=.15;return v};
/* ---------- 滑鼠 / 觸控 ---------- */
const ray=new T.Raycaster(),mp=new T.Vector2(),plane=new T.Plane(),hit=V(),off=V();let drag=null,down=null,dragOn=false,fingers=0;
function cast(e){const r=cv.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,cam);for(const h of ray.intersectObjects(pick,true)){let o=h.object,vis=true,f=null;while(o){if(!o.visible)vis=false;if(!f&&o.userData.kind)f=o;o=o.parent}if(vis&&f&&!(solo&&sel&&f.userData.kind=='part'&&f.userData.id!=sel))return{o:f,h}}return null}
cv.addEventListener('pointerdown',e=>{fingers++;down=fingers==1?{x:e.clientX,y:e.clientY}:null;if(fingers>1){endDrag();return}const k=cast(e);if(k&&(k.o.userData.kind=='prop'||dragOn&&k.o.userData.kind=='part')){ctl.enabled=false;fly?.kill();const pr=k.o.userData.kind=='prop';plane.setFromNormalAndCoplanarPoint(pr?V(0,1,0):cam.getWorldDirection(V()).negate(),k.h.point);k.o.getWorldPosition(off).sub(k.h.point);drag={g:k.o,pr,par:k.o.parent};gsap.killTweensOf(exp);gsap.killTweensOf(k.o.position);FX('move')}},{capture:true});
addEventListener('pointermove',e=>{if(!drag)return;const r=cv.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,cam);if(!ray.ray.intersectPlane(plane,hit))return;const w=hit.add(off);drag.par.worldToLocal(w);if(drag.pr){const x=T.MathUtils.clamp(w.x,-5.6,10.1),z=T.MathUtils.clamp(w.z,-3.8,6.2);if(drag.g.userData.ball){drag.g.rotation.x+=(z-drag.g.position.z)/.16;drag.g.rotation.z-=(x-drag.g.position.x)/.16}drag.g.position.set(x,drag.g.position.y,z)}else drag.g.position.copy(w)});
function endDrag(){if(!drag)return;const d=drag;drag=null;ctl.enabled=true;if(!d.pr)dropPart(d.g.userData.id)}
const up=e=>{fingers=Math.max(0,fingers-1);const m=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<9;const t=e.type=='pointerup'&&m&&e.target==cv;endDrag();down=null;if(t){const k=cast(e);if(k)onTap(k.o)}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
function onTap(o){const u=o.userData;if(tap&&tap(o))return;if(u.kind=='part'){if(mode!='parts')go('parts');choose(u.id)}else if(u.kind=='person'){const p=u.p;bub(p,p.name+'：'+p.say);FX('click');if(p!=X&&!(mode=='help'&&step>0&&p!=D&&p!=E)){gsap.timeline().to(p.aR.a.rotation,{x:0,z:-2.6,duration:.3}).to(p.aR.e.rotation,{z:.5,duration:.18,yoyo:true,repeat:5}).to(p.aR.e.rotation,{z:0,duration:.1}).to(p.aR.a.rotation,{z:-.08,duration:.3})}}else if(u.kind=='heart'&&mode!='why')go('why');else if(u.kind=='unit'&&mode!='help')go('help')}
/* ---------- 單元 ---------- */
let mode='all',step=0,body=$('#body');const TABS=[['all','認識'],['parts','拆解'],['why','原理'],['help','演練'],['quiz','測驗']];
$('#tabs').innerHTML=TABS.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('');$('#tabs').onclick=e=>{const k=e.target.dataset.k;if(k){FX('click');go(k)}};
$('#fold').onclick=()=>{const b=$('#app').classList.toggle('big');$('#fold').textContent=b?'展開說明':'收合說明，放大 3D'};
function put(h){body.innerHTML=h;$('#panel').scrollTop=0}
function go(k){mode=k;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));tap=null;flow=null;solo=false;sel=null;dragOn=false;chal=null;paint();setPins([]);if(k!='help'){autoCpr=false}volt=0;if(VW[k])view(...VW[k]);
 if(k=='all')all();if(k=='parts'){setEx(1);partsUI()}if(k=='why'){setEx(.8);why(0)}if(k=='help'){setEx(0);resetHelp();help(0)}if(k=='quiz'){setEx(1);view(...VW.parts);quiz()}}
function all(){setEx(.35);rhythm='SR';prompt2='請保持鎮定';
 setPins([{t:'拆解 AED',at:()=>V(0,4.1,0),cls:'hot',f:()=>go('parts')},{t:'電擊原理',at:()=>V(-3.3,2.9,.4),cls:'hot',f:()=>go('why')},{t:'急救演練',at:()=>V(6.4,1.75,.4),cls:'hot',f:()=>go('help')}]);
 put(`<h2>會判讀、會說話的救命機器</h2><p><b>AED</b>（自動體外心臟電擊去顫器）能自動判讀心律，需要時電擊，讓亂跳的心臟有機會恢復正常節律。</p>
 <div class="note good"><p><b>什麼時候用？</b>叫不醒、<b>沒有呼吸或沒有正常呼吸</b>（像瀕死喘息）時，立刻打 119、壓胸並取得 AED。</p></div>
 <div class="row"><button class="b p" data-g="parts">開始拆解</button><button class="b" data-g="help">直接演練</button></div>
 <h3>為什麼要快？</h3><p>心跳停止後，大腦約 4–6 分鐘就開始因缺氧受損。等救護車來之前，身邊的人最關鍵。</p>
 <h3>操作方式</h3><ul><li>手機：單指旋轉、雙指縮放。</li><li>電腦：拖曳旋轉、滾輪縮放。</li><li>點人物會說話；椅子、推車、籃球可以拖著走。</li></ul>
 <h3>會不會被告？</h3><p>《緊急醫療救護法》第 14-2 條：一般人為救命使用急救設備或急救，適用民法、刑法緊急避難免責規定。</p>
 <p><small>本教材為教學模擬，不能取代正式 CPR＋AED 訓練。操作流程參考衛福部民眾版 CPR＋AED 與 2025 AHA 指引；實際急救請聽從 119 與機器指示。</small></p>`);body.onclick=e=>{const g=e.target.dataset.g;if(g)go(g)}}
/* 拆解 */
let chal=null;
function partPins(){setPins(P.map(p=>({t:p.name,id:p.id,side:1,at:()=>p.g.getWorldPosition(V()),f:()=>choose(p.id)})))}
function partsUI(){partPins();put(`<div id="info"><h2>把 AED 一層層拆開</h2><p>點模型或標籤，看 14 個零件各做什麼。</p></div>
 <label class="sl" for="ex">拆解程度</label><input id="ex" type="range" min="0" max="100" value="100">
 <div class="row"><button class="b" id="dr" aria-pressed="false">拖曳零件</button><button class="b" id="so" aria-pressed="false">只看選取</button><button class="b p" id="ch">組裝挑戰</button></div>
 <div class="note bad"><p><b>真的 AED 不能拆。</b>電容關機後仍可能有上千伏特，有致命危險。這裡是教學簡化模型，各廠牌配置不同。</p></div>
 <h3>零件清單</h3><div class="row">${P.map(p=>`<button class="b" data-p="${p.id}">${p.name}</button>`).join('')}</div>`);
 $('#ex').oninput=e=>{setEx(e.target.value/100,.15)};$('#dr').onclick=e=>{dragOn=!dragOn;e.target.setAttribute('aria-pressed',dragOn)};$('#so').onclick=e=>{solo=!solo;e.target.setAttribute('aria-pressed',solo);if(solo&&!sel)choose('cap');paint()};$('#ch').onclick=startChal;body.onclick=e=>{const p=e.target.dataset.p;if(p)choose(p)}}
function choose(id){sel=id;paint();FX('click');const p=parts[id],i=P.indexOf(p);const el=$('#info');if(el&&!chal){el.innerHTML=`<h2>${p.name}</h2><p><b>${p.f}</b></p><p>${p.d}</p><div class="row"><button class="b" data-p="${P[(i+13)%14].id}">上一個</button><button class="b" data-p="${P[(i+1)%14].id}">下一個</button></div>`;$('#panel').scrollTop=0}
 if(exp.v>.3||chal){gsap.fromTo(p.g.rotation,{y:0},{y:PI*2,duration:calm?.01:1.4,ease:'power1.inOut'})}}
function startChal(){chal={done:new Set(['base']),t:performance.now()};dragOn=true;sel=null;solo=false;paint();setEx(0,.01);partPins();setTimeout(()=>{gsap.killTweensOf(exp);exp.v=1;P.forEach((p,i)=>{if(p.id=='base'){p.g.position.copy(p.home);chal.done.add('base');return}const a=i/13*PI*2;gsap.to(p.g.position,{x:Math.cos(a)*2.1,y:.5+((i*5)%4)*.9,z:Math.sin(a)*1.5+.3,duration:.9})})},60);chalUI();view([0,2.1,0],2.9,[.2,.4,1])}
function chalUI(m=''){const n=chal.done.size;put(`<h2>組裝挑戰：${n} / 14</h2><p>把零件拖到底殼上方，靠近就會卡入定位。空白處拖曳可旋轉視角。</p><div class="note good"><p>${m||'提示：先放主機板、電容等內部零件。'}</p></div><button class="b w" id="qt">結束挑戰</button>`);$('#qt').onclick=()=>go('parts')}
function dropPart(id){const p=parts[id];if(!chal){return}const h=scr(aed.localToWorld(p.home.clone())),hx=h.x,hy=h.y,c=scr(p.g.getWorldPosition(V()));if(Math.hypot(hx-c.x,hy-c.y)<75){p.g.rotation.set(0,0,0);gsap.to(p.g.position,{...p.home,duration:.3,overwrite:true});chal.done.add(id);FX('ok');if(chal.done.size==14){const s=((performance.now()-chal.t)/1000).toFixed(0);let best=s;try{best=Math.min(s,+(localStorage.aedBest||9999));localStorage.aedBest=best}catch(e){}confetti();dragOn=false;exp.v=0;put(`<h2>組裝完成！</h2><p>用時 <b>${s} 秒</b>，最佳紀錄 ${best} 秒。</p><div class="row"><button class="b p" id="ag">再挑戰</button><button class="b" id="nx">看動作原理</button></div>`);$('#ag').onclick=startChal;$('#nx').onclick=()=>go('why');chal=null}else chalUI(`<b>${p.name}</b>：${p.f}`)}else{chal.done.delete(id);FX('no')}}
const CF=[];function confetti(){if(calm)return;for(let i=0;i<60;i++){const k=add(S,box(.1,.1,.01),['#f7b500','#e8431f','#00814f','#fff'][i%4],Math.random()*3-1.5,3.5+Math.random()*1.5,Math.random()*3-1.5,{cast:false});gsap.to(k.rotation,{x:9,y:12,duration:3});gsap.to(k.position,{y:.3,duration:2+Math.random()*1.5,ease:'power1.in',onComplete:()=>S.remove(k)})}}
/* 原理 */
let Rz=75,Ej=150,wst=0;
const WS=[['偵測心電','貼片接收心臟的微弱電訊號，心電電路放大並濾除雜訊，同時量測胸部阻抗。',['heart','pads','ecg'],'#7dffb8'],['分析判讀','微處理器判斷心律。分析時碰觸患者會產生干擾，所以會說「請勿碰觸」。',['ecg','mcu','disp'],'#7dffb8'],['升壓充電','電池供電，升壓電路把十幾伏特提高到上千伏特，存進高壓電容。',['bat','tr','cap'],'#ffd21a'],['按下電擊','充飽後電擊鍵閃爍。確認沒有人碰觸，再按下去，由處理器觸發 H 橋。',['btn','mcu','hb'],'#ff7a3d'],['雙相放電','電容在數毫秒內放電。H 橋先讓電流正向通過心臟，再反轉方向。',['cap','hb','pads','heart'],'#fff6b0'],['節律重整','電擊讓大部分心肌同時去極化，混亂電流瞬間停下，竇房結才有機會重新帶頭。',null]];
function why(i){wst=i;const[n,d,f,c]=WS[i];flow=f?{ids:f,c,sp:i==4?.55:.28,rev:i==4}:null;if(i<2&&rhythm=='SR'&&i==0&&!whyTouched)rhythm='VF';if(i>=2&&i<5&&!shockable(rhythm))rhythm='VF';
 const Vt=Math.sqrt(2*Ej/1e-4);gsap.killTweensOf(vt);if(i<2){volt=0}if(i==2){vt.v=0;FX('charge');prompt2='充電中';gsap.to(vt,{v:Vt,duration:2.6,onUpdate:()=>{volt=vt.v;const e=$('#nv');if(e)e.textContent=Math.round(vt.v)+' V'}})}if(i==3){volt=Vt;prompt2='請按電擊鍵';FX('beep')}if(i==4){volt=Vt;discharge(Vt)}if(i==5){rhythm='SR';volt=0;prompt2='請繼續CPR'}if(i<2)prompt2=i?'分析中':'偵測心電';
 const id=['ecg','mcu','cap','btn','hb'][i];sel=id||null;paint();setPins((f||['heart']).map(k=>({t:k=='heart'?'心臟':parts[k].name,at:()=>{const v=wp(k);v.y+=k=='heart'?1.2:.25;return v},f:()=>k!='heart'&&(go('parts'),choose(k))})));
 put(`<div class="prog">${WS.map((_,k)=>`<i class="${k<i?'d':k==i?'c':''}"></i>`).join('')}</div><h2>${n}</h2><p>${d}</p><div class="row"><button class="b" id="pv" ${i?'':'disabled'}>上一步</button><button class="b ${i==3?'s':'p'}" id="nx">${i==3?'按下電擊':i==5?'從頭再看':'下一步'}</button></div><div id="wx"></div>${i==5?`<div class="note bad"><p><b>常見誤解：</b>AED 不是「啟動」停掉的心臟。心電圖一直線（心搏停止）時電擊無效，要持續壓胸。</p></div>`:''}`);
 $('#pv').onclick=()=>why(i-1);$('#nx').onclick=()=>{FX('click');if(i==5){rhythm='VF';why(0)}else why(i+1)};
 const wx=$('#wx');if(i<2){wx.innerHTML=`<canvas class="chart" id="ce"></canvas><div class="row">${Object.entries(RN).map(([k,v])=>`<button class="b" data-r="${k}" aria-pressed="${k==rhythm}">${v}</button>`).join('')}</div><div id="vd"></div>`;const vd=()=>{const s=shockable(rhythm);$('#vd').innerHTML=`<div class="note ${s?'bad':'good'}"><p><b>AED 判定：${s?'建議電擊':'不建議電擊'}</b><br>${{VF:'心室亂顫，無法有效打血，是最典型的電擊對象。',VT:'心室跳太快、摸不到脈搏，需要電擊。',AS:'沒有電活動可重整，電擊無效，立即壓胸。',SR:'電訊號規則，不會放電。若仍無正常呼吸，繼續壓胸。'}[rhythm]}</p></div>`;const nx=$('#nx');if(i==1){nx.disabled=!s;nx.textContent=s?'下一步':'不電擊，無法充電'}};vd();wx.onclick=e=>{const r=e.target.dataset.r;if(!r)return;whyTouched=true;rhythm=r;wx.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r==r));vd()}}
 else if(i<5){wx.innerHTML=`<div class="nums"><div>電容電壓<b id="nv"></b></div><div>峰值電流<b id="ni"></b></div><div>送出能量<b id="ne"></b></div></div><canvas class="chart" id="cw"></canvas><label class="sl" for="rz">胸部阻抗 <span id="rv"></span></label><input id="rz" type="range" min="25" max="175" step="5" value="${Rz}"><label class="sl" for="ej">儲存能量 <span id="ev"></span></label><input id="ej" type="range" min="120" max="200" step="10" value="${Ej}"><p><small>簡化模型：C=100 µF、E=½CV²、I=V/R。阻抗越高，電流越小，機器會延長放電時間補償。實際能量由機型決定，使用者不必設定。</small></p>`;$('#rz').oninput=e=>{Rz=+e.target.value;wave()};$('#ej').oninput=e=>{Ej=+e.target.value;wave()};wave(i==2)}}
let whyTouched=false;const vt={v:0};
function wave(keep){const c=$('#cw');if(!c)return;const V0=Math.sqrt(2*Ej/1e-4),C=1e-4,t1=Math.min(.012,Math.max(.004,.9*Rz*C)),t2=t1*.67,f=t=>t<t1?V0/Rz*Math.exp(-t/Rz/C):t<t1+t2?-V0/Rz*Math.exp(-t/Rz/C):0,Ve=V0*Math.exp(-(t1+t2)/Rz/C);
 if(!keep){$('#nv').textContent=Math.round(V0)+' V';volt=V0}$('#ni').textContent=Math.round(V0/Rz)+' A';$('#ne').textContent=Math.round(.5*C*(V0*V0-Ve*Ve))+' J';$('#rv').textContent=Rz+' Ω';$('#ev').textContent=Ej+' J';
 const d=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;c.width=W*d;c.height=H*d;const x=c.getContext('2d');x.scale(d,d);const mx=Math.max(24,V0/Rz*1.12),Y=v=>H*.6-v/mx*H*.54;x.strokeStyle='#3f8468';x.beginPath();x.moveTo(0,Y(0));x.lineTo(W,Y(0));x.stroke();x.strokeStyle='#ffd21a';x.lineWidth=3;x.beginPath();for(let i=0;i<=W;i++){const t=(i/W)*.026-.002;x.lineTo(i,t<0?Y(0):Y(f(t)))}x.stroke();txt(x,'第一相',W*.2+26,18,14,'#fff','left',700);txt(x,'第二相（反向）',W*((t1+t2+.002)/.026)+10,H-22,14,'#fff','left',700);txt(x,(t1+t2)*1e3<10?((t1+t2)*1e3).toFixed(1)+' 毫秒':Math.round((t1+t2)*1e3)+' 毫秒',W-10,Y(0)-14,14,'#bfe8d5','right',700)}
function flashFx(){gsap.fromTo('#flash',{opacity:calm?.2:.75},{opacity:0,duration:.5})}
function discharge(){FX('shock');flashFx();shockGlow=1;const k={g:1};gsap.to(k,{g:0,duration:1.8,onUpdate:()=>shockGlow=k.g});prompt2='已電擊';gsap.delayedCall(.1,()=>{rhythm='AS';volt=0})}
/* 演練 */
let autoCpr=false,cprV=0,taps=[],clear=false,got={},unitHold=false,hTok=0,t0=0,lastBeat=0,miss=0;
function resetHelp(){hTok++;autoCpr=false;taps=[];cprN=0;cprRate=0;got={};clear=false;miss=0;unitHold=false;rhythm='VF';volt=0;prompt2='待機中';bubs.forEach(b=>b.el.remove());bubs=[];[A,B,C].forEach(p=>{gsap.killTweensOf(p.r.position);p.walk=0;stand(p)});A.r.position.set(CX,0,PF.z-.95);B.r.position.set(8.4,0,-1.2);B.r.rotation.y=-.5;phone.visible=false;unit.position.set(6.1,1.3,-3.8);unit.rotation.set(0,0,0);uLid.rotation.x=0;door.rotation.y=0;X.ch.material=X.sh;rot(X.hd);rot(X.aR.e);for(const k in spots)spots[k].visible=false;for(const k in padM)padM[k].visible=false;if(wires){S.remove(wires);wires=null}uShock.material.emissiveIntensity=0}
const HS=[
['叫：確認反應','先確認現場安全，再拍肩大聲呼喊。','拍肩呼喊',()=>X,'沒反應，再看胸口有沒有起伏，10 秒內判斷。像打嗝或喘氣的「瀕死喘息」不算正常呼吸。'],
['叫：求救、打 119、拿 AED','指定某個人做事，不要只喊「誰來幫忙」。','請老師打119、小貝拿AED',()=>C,'只有一個人時，也要先用手機打 119 並開擴音，再開始壓胸。'],
['C：胸外按壓','跟著節拍壓。每分鐘 100–120 下，深度 5–6 公分，每下都要完全回彈。','',()=>A,'掌根放在胸口中央（胸骨下半段）。受過訓練且願意者，每壓 30 下做 A 暢通呼吸道、B 人工呼吸 2 次；否則持續壓胸即可。'],
['D：打開 AED 電源','AED 到了！一到就先開機，旁邊的人繼續壓胸。','打開電源',()=>unit,'開蓋或按電源鍵，接下來聽語音做。'],
['D：貼上貼片','露出胸口並擦乾。兩片要讓電流穿過心臟，選出兩個正確位置。','',null,'內衣不一定要脫，可移開調整，讓貼片緊貼皮膚。貼的時候壓胸不要停。'],
['D：分析心律，離開患者','AED 要分析心律，任何人都不能碰到患者。','大喊：都離開！',()=>A,'碰觸或搖動會干擾判讀。'],
['D：按下電擊','建議電擊！再看一圈確認沒有人碰到患者。','',null,'全自動機型會倒數後自動電擊，一樣要離開。'],
['立刻繼續壓胸','電擊後不要等、不要摸脈搏、不要關機、不要撕貼片。','繼續壓胸',()=>A,'每 2 分鐘 AED 會自動再分析，同時換人壓。直到患者會動、有正常呼吸，或救護人員接手。']];
function help(i){step=i;const[n,d,b,tg,tip]=HS[i];const doIt=()=>{if(step==i&&!busy)act(i)};
 tap=o=>{const t=tg&&tg(),r=t&&(t.r||t);if(r&&o==r){if(i==2)compress();else doIt();return true}if(o.userData.kind=='spot'){padPick(o.userData.k);return true}if(i==6&&o==unit){shock();return true}return false};
 const ps=[];if(tg){const t=tg();ps.push({t:i==2?'點我壓胸':b.length>8?'點這裡':b,cls:'hot',at:t.r?headAt(t):()=>{const v=unit.position.clone();v.y+=.3;return v},f:i==2?compress:doIt})}if(i==4)for(const k in SP){spots[k].visible=true;ps.push({t:k,cls:'hot',mid:1,at:()=>spots[k].getWorldPosition(V()),f:()=>padPick(k)})}if(i==6)ps.push({t:'電擊',cls:'hot',at:()=>{const v=unit.position.clone();v.y+=.3;return v},f:shock});setPins(ps);
 if(i==4)view([CX+.02,.35,PF.z],.75,[0,1.1,.75]);else if(i==5)view(...VW.help);
 put(`<div class="prog">${HS.map((_,k)=>`<i class="${k<i?'d':k==i?'c':''}"></i>`).join('')}</div><h2>${n}</h2><p>${d}</p><div id="fb"></div><div id="act"></div><div class="note"><p>${tip}</p></div><button class="b" id="rs">重新開始</button>${special}`);
 $('#rs').onclick=()=>go('help');const a=$('#act');
 if(i==2){a.innerHTML=`<div class="nums"><div>按壓次數<b id="cn">0</b></div><div>速率 下/分<b id="cr">–</b></div><div>評語<b id="cg" style="font-size:18px">開始</b></div></div><button class="b s w big" id="cp">壓胸</button><div class="row"><button class="b" id="mt" aria-pressed="false">節拍器 110</button><button class="b p" id="nx" disabled>壓滿 15 下再繼續</button></div>`;$('#cp').onpointerdown=e=>{e.preventDefault();compress()};$('#cp').onkeydown=e=>{if((e.key==' '||e.key=='Enter')&&!e.repeat)compress()};$('#mt').onclick=e=>{met=!met;e.target.setAttribute('aria-pressed',met)};$('#nx').onclick=()=>{met=false;autoCpr=true;bringAED()}}
 else if(i==4){a.innerHTML=`<div class="row">${Object.entries({A:'A 右鎖骨下',B:'B 左鎖骨下',C:'C 左腋下側',D:'D 肚臍附近'}).map(([k,v])=>`<button class="b" data-s="${k}">${v}</button>`).join('')}</div><p><small>左右是以患者為準。</small></p>`;a.onclick=e=>e.target.dataset.s&&padPick(e.target.dataset.s)}
 else if(i==6){a.innerHTML=`<div class="row"><button class="b" id="cl">看一圈：確認都離開</button><button class="b s" id="sk">按下電擊</button></div>`;$('#cl').onclick=()=>{clear=true;FX('ok');bub(A,'我離開、你離開、大家都離開！');fb('已確認所有人離開，可以電擊。',1)};$('#sk').onclick=shock}
 else{a.innerHTML=`<div class="row"><button class="b p w" id="go">${b}</button></div>`;$('#go').onclick=doIt}}
const special=`<h3>遇到這些狀況</h3><ul><li><b>胸口濕：</b>先移離積水並擦乾再貼。</li><li><b>胸毛多貼不牢：</b>剃除或用備用貼片黏除。</li><li><b>藥膏貼布：</b>戴手套撕下、擦乾淨。</li><li><b>心律調節器（皮下凸起）：</b>貼片避開，不要貼在正上方。</li><li><b>1–8 歲兒童：</b>優先用兒童貼片或模式；沒有就用成人的，兩片不可重疊，可改貼前胸後背。</li><li><b>孕婦：</b>可以使用，救媽媽就是救寶寶。</li></ul>`;
let busy=false,met=false;const fb=(s,ok)=>{const e=$('#fb');if(e)e.innerHTML=`<div class="note ${ok?'good':'bad'}"><p>${s}</p></div>`;FX(ok?'ok':'no')};
const wait=s=>new Promise(r=>gsap.delayedCall(s,r));
async function walk(p,x,z){const o=p.r.position,d=Math.hypot(x-o.x,z-o.z);if(d<.05)return;p.r.rotation.y=Math.atan2(x-o.x,z-o.z);p.walk=1;await new Promise(r=>gsap.to(o,{x,z,duration:d/3.2,ease:'none',onComplete:r}));p.walk=0}
async function act(i){const k=hTok,ok=()=>k==hTok&&mode=='help';busy=true;$('#act')?.querySelectorAll('button').forEach(b=>b.disabled=true);FX('click');try{
 if(i==0){t0=performance.now();gsap.to(A.r.position,{z:PF.z-.36,duration:.5});kneel(A);await wait(.6);if(!ok())return;rot(A.aR.a,-1.1,0,0,.2);bub(A,'同學！同學！你還好嗎？');speak('同學，你還好嗎');await wait(2.2);if(!ok())return;bub(A,'沒有反應，也沒有正常呼吸！',3500);await wait(1.4)}
 if(i==1){bub(A,'老師請打119！小貝去拿AED！',3500);speak('請打119，拿AED來');await wait(1.6);if(!ok())return;phone.visible=true;rot(C.aR.a,-.9,0,-.45);rot(C.aR.e,-2.2);bub(C,'119嗎？有人沒呼吸，我開擴音！',5000);bub(B,'我去拿AED！',2500);await wait(1.4);fetchAED(k)}
 if(i==3){gsap.to(uLid.rotation,{x:-1.9,duration:.6});uPow.material.emissiveIntensity=2;FX('beep');speak('請露出胸口，貼上貼片');X.ch.material=X.sk;await wait(1.8)}
 if(i==5){autoCpr=false;bub(A,'都離開！不要碰到患者！',3000);speak('分析心律中，請勿碰觸患者');gsap.to(A.r.position,{z:PF.z-.8,duration:.5});kneel(A);gsap.to(B.r.position,{x:CX-1.25,duration:.5});for(let j=0;j<4;j++){await wait(.8);if(!ok())return;FX('beep')}speak('建議電擊，充電中');volt=0;FX('charge');const q={v:0};gsap.to(q,{v:1732,duration:2.4,onUpdate:()=>{if(ok())volt=q.v}});await wait(2.6);if(!ok())return;prompt2='請按電擊鍵'}
 if(i==7){gsap.to(A.r.position,{z:PF.z-.36,duration:.4});kneel(A,1);await wait(.5);if(!ok())return;autoCpr=true;speak('請繼續心肺復甦術');bub(A,'30下，繼續！');const c={t:120};fb('<b id="cd">距下次分析 120 秒（加速播放）</b>',1);await new Promise(r=>gsap.to(c,{t:0,duration:8,ease:'none',onUpdate:()=>{const e=$('#cd');if(e)e.textContent=`距下次分析 ${Math.ceil(c.t)} 秒（加速播放）`},onComplete:r}));if(!ok())return;rhythm='SR';bub(X,'……（開始有動作與呼吸）',5000);rot(X.hd,0,.4,0,1);rot(X.aR.e,-.7,0,0,1);autoCpr=false;kneel(A);speak('偵測到心律恢復');finish();return}
 if(ok())help(i+1)}finally{busy=false}}
async function fetchAED(k){const ok=()=>k==hTok;await walk(B,6.1,-3.1);if(!ok())return;B.r.rotation.y=PI;gsap.to(door.rotation,{y:-2,duration:.5});FX('beep');await wait(.7);if(!ok())return;unitHold=true;rot(B.aR.a,-1.2,0,0,.2);rot(B.aL.a,-1.2,0,0,.2);await walk(B,CX-.85,-1.2);if(ok())B.r.rotation.y=.4}
async function bringAED(){const k=hTok;busy=true;$('#nx').disabled=true;try{for(let n=0;n<60&&!(unitHold&&!B.walk);n++){await wait(.2);if(k!=hTok)return}bub(B,'AED 來了！');await walk(B,CX-.95,PF.z+.3);if(k!=hTok)return;B.r.rotation.y=PI/2;unitHold=false;gsap.to(unit.position,{x:CX-.42,y:.02,z:PF.z+.55,duration:.6});gsap.to(unit.rotation,{x:0,y:.2,z:0,duration:.4});kneel(B);await wait(.8);if(k==hTok&&mode=='help')help(3)}finally{busy=false}}
function compress(){if(mode!='help'||step!=2||autoCpr)return;if(!cprN)kneel(A,1);const n=performance.now();taps.push(n);taps=taps.slice(-8);cprN++;cprV=1;FX('beat');if(taps.length>2)cprRate=60000*(taps.length-1)/(n-taps[0]);const r=cprRate;$('#cn').textContent=cprN;if(r){$('#cr').textContent=Math.round(r);$('#cg').textContent=r<100?'太慢':r>120?'太快':'很好！'}if(cprN>=15){const b=$('#nx');b.disabled=busy;b.textContent='AED 到了'}}
function padPick(k){if(step!=4||mode!='help'||got[k]||busy)return;if(k=='A'||k=='C'){got[k]=1;spots[k].visible=false;padM[k].visible=true;fb(k=='A'?'正確！右鎖骨下方。':'正確！左側腋下、乳頭外下側。',1);if(got.A&&got.C){busy=true;for(const j in spots)spots[j].visible=false;setPins([]);wires=grp(S);for(const j of['A','C']){const a=padM[j].getWorldPosition(V());a.y+=.03;const b=unit.position.clone().add(V(.15,.1,0));tube(wires,[a.toArray(),[(a.x+b.x)/2,.36,(a.z+b.z)/2],b.toArray()],.007,'#f0f0f0')}const t=hTok;gsap.delayedCall(1.4,()=>{busy=false;if(t==hTok&&mode=='help')help(5)})}}else{miss++;fb(k=='B'?'再想想：兩片要一上一下、斜跨心臟，通常上面那片貼患者右邊。':'太低了，電流不會通過心臟。',0)}}
async function shock(){if(step!=6||busy)return;if(!clear){miss++;fb('停！還沒確認大家都離開，施救者可能被電到。',0);return}busy=true;const k=hTok;FX('shock');flashFx();volt=0;uShock.material.emissiveIntensity=0;gsap.fromTo(X.tor.rotation,{x:0},{x:.14,duration:.08,yoyo:true,repeat:1});rhythm='AS';await wait(.8);busy=false;if(k!=hTok||mode!='help')return;speak('已電擊，請立刻繼續心肺復甦術');help(7)}
function finish(){confetti();setPins([]);put(`<h2>演練完成，你救了他！</h2><p>${miss?`過程有 ${miss} 次失誤，再練一次會更穩。`:'全程零失誤！'}</p><div class="note good"><p><b>接下來：</b>有正常呼吸就讓他側躺成復甦姿勢，貼片留著、AED 不關機，持續觀察到救護人員接手。</p></div><div class="note"><p><b>真實情況：</b>不是每次電擊後都會馬上恢復。「不建議電擊」也不代表沒事，只要沒有正常呼吸就繼續壓胸。</p></div><div class="row"><button class="b p" id="a1">挑戰測驗</button><button class="b" id="a2">再演練一次</button></div>`);$('#a1').onclick=()=>go('quiz');$('#a2').onclick=()=>go('help')}
/* 測驗 */
const Q=[['AED 的電擊主要作用是什麼？',['啟動完全停止的心臟','讓混亂的心肌同時去極化，重新來過','把血液推到大腦'],1,'電擊讓亂顫停下，竇房結才有機會重新主導。','hb'],['哪一個心律 AED 會建議電擊？',['心搏停止','正常竇性心律','心室顫動'],2,'可電擊的是心室顫動與無脈性心室頻脈。','mcu'],['哪個零件負責瞬間釋放大量能量？',['高壓電容','電池','揚聲器'],0,'電池放電太慢，要先把能量存進電容。','cap'],['兩片貼片該貼在哪裡？',['左右鎖骨下方','右鎖骨下方、左側腋下乳頭外下側','胸口與肚臍'],1,'要讓電流斜穿過心臟。','pads'],['AED 說「不建議電擊」，患者仍沒有正常呼吸，你要？',['關機等救護車','再按一次電擊鍵','立刻繼續壓胸'],2,'不建議電擊不代表沒事，繼續 CPR。','spk'],['電擊完成後第一件事？',['摸脈搏確認','立刻繼續壓胸','撕下貼片'],1,'立刻壓胸，2 分鐘後 AED 會再分析。','btn'],['電容 100 µF 充到 1700 V，約儲存多少能量？',['約 14.5 焦耳','約 145 焦耳','約 1450 焦耳'],1,'E = ½CV² = ½ × 10⁻⁴ × 1700² ≈ 145 J。','cap'],['成人壓胸的正確速率與深度？',['60–80 下/分，3 公分','100–120 下/分，5–6 公分','140 下/分，越深越好'],1,'節奏約一秒兩下，每下完全回彈。','spk']];
function quiz(n=0,sc=0){if(n>=Q.length){let b=sc;try{b=Math.max(sc,+(localStorage.aedQuiz||0));localStorage.aedQuiz=b}catch(e){}if(sc==Q.length)confetti();put(`<h2>答對 ${sc} / ${Q.length} 題</h2><p>最佳成績 ${b} 題。${sc>=7?'你已經準備好幫助別人了。':'回到演練再走一次流程，會記得更牢。'}</p><div class="row"><button class="b p" id="a1">再測一次</button><button class="b" id="a2">回到演練</button></div>`);$('#a1').onclick=()=>quiz();$('#a2').onclick=()=>go('help');return}
 const q=Q[n];sel=null;paint();put(`<div class="prog">${Q.map((_,k)=>`<i class="${k<n?'d':k==n?'c':''}"></i>`).join('')}</div><h2>${q[0]}</h2><div id="op">${q[1].map((o,i)=>`<button class="b q" data-i="${i}">${o}</button>`).join('')}</div><div id="an"></div>`);
 $('#op').onclick=e=>{const i=e.target.dataset.i;if(i==null)return;const good=+i==q[2];$('#op').querySelectorAll('button').forEach((b,k)=>{b.disabled=true;b.style.opacity=1;if(k==q[2])b.classList.add('ok');else if(k==i)b.classList.add('no')});FX(good?'ok':'no');sel=q[4];paint();gsap.fromTo(parts[sel].g.rotation,{y:0},{y:PI*2,duration:1.2});$('#an').innerHTML=`<div class="note ${good?'good':'bad'}"><p><b>${good?'答對了！':'答錯了。'}</b>${q[3]}</p></div><button class="b p w" id="nq">${n==Q.length-1?'看成績':'下一題'}</button>`;$('#nq').onclick=()=>quiz(n+1,sc+good);$('#nq').scrollIntoView({block:'nearest'})}}
/* ---------- 主迴圈 ---------- */
const clock=new T.Clock();let fr=0,tt=0;
function loop(){requestAnimationFrame(loop);if(document.hidden)return;const dt=Math.min(clock.getDelta(),.05);tt+=dt;fr++;
 ctl.update();fans.forEach(f=>f.rotation.y+=calm?0:dt*5);
 const d=new Date(),s=d.getSeconds(),m=d.getMinutes()+s/60;hS.rotation.z=-s*PI/30;hM.rotation.z=-m*PI/30;hH.rotation.z=-(d.getHours()%12+m/60)*PI/6;
 buf.push(ecg(tt));buf.shift();buf.push(ecg(tt+dt/2));buf.shift();if(fr%3==0){drawScreens();const c=$('#ce');if(c){const q=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;if(c.width!=Math.round(W*q)){c.width=Math.round(W*q);c.height=Math.round(H*q)}const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,W,H);grid(x,0,0,W,H);trace(x,0,4,W,H-8,'#4dff9d')}}
 if(mode!='help'||fr%4==0)heartTick(tt);flowTick(tt);
 const bl=.5+.5*Math.sin(tt*7);parts.btn.g.userData.lamp.material.emissiveIntensity=(mode=='why'&&wst==3)||mode=='help'&&step==6?bl*2.5:.25;if(mode=='help')uShock.material.emissiveIntensity=step==6?bl*3:0;beacon.material.emissiveIntensity=door.rotation.y<-.2?bl*3:.2;
 if((autoCpr||met)&&tt-lastBeat>60/110){lastBeat=tt;if(autoCpr){cprV=1;cprN++;cprRate=110;if(step!=3||fr%2)FX('beat')}else FX('beep')}
 cprV=Math.max(0,cprV-dt*4.2);const cs=Math.sin(cprV*PI);if(mode=='help'&&(step==2&&cprN||autoCpr)){A.hips.position.y=.53-cs*.045;X.ch.scale.z=.74-cs*.2}else X.ch.scale.z=.74;
 if(autoCpr&&step<5&&A.tor.rotation.x<.1)kneel(A,1);
 people.forEach((p,i)=>{if(p.walk){const w=Math.sin(tt*11);p.lR.a.rotation.x=w*.75;p.lL.a.rotation.x=-w*.75;p.lR.e.rotation.x=Math.max(0,-w)*.8;p.lL.e.rotation.x=Math.max(0,w)*.8;p.was=1;if(!(p==B&&unitHold)){p.aR.a.rotation.x=-w*.6;p.aL.a.rotation.x=w*.6}}else if(p.was){p.was=0;for(const l of[p.lR,p.lL]){l.a.rotation.x=0;l.e.rotation.x=0}}if(p!=X&&!calm)p.hd.rotation.y=Math.sin(tt*.6+i*2)*.18;p.mo.scale.y=bubs.some(b=>b.p==p)&&p!=X?1+2.5*Math.abs(Math.sin(tt*13)):1});
 if(unitHold){const v=B.r.localToWorld(V(0,1.05,.42));unit.position.copy(v);unit.rotation.y=B.r.rotation.y}
 R.render(S,cam);if(fr%2==0)layout()}
go('all');window.READY=1;$('#load').remove();loop();
