// Bewegungslehre: Zustand -> Lage jedes Teils. Wird von Seite, Video und Kollisionspruefung benutzt
const D2R=Math.PI/180,L=70,ZP=80,ARM=53,RHO=15.68,SH=6/8,SE=.7,GY=1.75,DOG=76;
const POS=[[10,8],[0,0],[5,8],[5,-8],[0,8],[0,-8],[-5,8],[-5,-8]],NAME=['R','N','1','2','3','4','5','6'];
const sm=(f,a,b)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)};
const fl=(f,a,b,c=.22)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t<c?t*t/(2*c*(1-c)):t>1-c?1-(1-t)*(1-t)/(2*c*(1-c)):(t-c/2)/(1-c)};
function sel(u){const i=Math.floor(u),f=u-i,e=((i%2)+2)%2===0;
 return e?[6*(1-2*fl(f,.03,.80,.17)),GY*(-1+2*sm(f,.76,.95))]:[6*(-1+fl(f,.03,.44)+fl(f,.56,.97)),GY*(1-2*sm(f,.32,.68))]}
const puls=f=>sm(f,.18,.45)-sm(f,.62,.88);
const tb=(t,x,per)=>{if(per)x=((x%45)+45)%45;x=Math.max(0,x)*(t.length-1)/(per?45:50);const i=Math.min(t.length-1,Math.floor(x)),j=Math.min(t.length-1,i+1);return t[i]+(t[j]-t[i])*(x-i)};
// 4x4 spaltenweise
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>{const r=[];for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r.push(s)}return r};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const rz=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]};
const ry=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]};
const rx=a=>{const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]};
const plate=(x,y)=>mul(T(x,y,0),rz(Math.atan2(y,x+L)));
const ap=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
function phi(x,y){ // Winkel der Klinkenwippe aus der Hebelplatte
 const t=Math.atan2(y,x+L);let a=0;for(let i=0;i<30;i++){const f=Math.cos(t)*(RHO*Math.sin(a)-x)+Math.sin(t)*(-RHO*Math.cos(a)-y),g=Math.cos(t)*RHO*Math.cos(a)+Math.sin(t)*RHO*Math.sin(a);a-=f/g}return a/D2R}
const xmax=RHO*Math.sin(46.1*D2R);
// s: hx,hy Hebelende; cx,cy Seilplatte; u Scheibe (Gang 0..7); bolt 0..8; sw -1..1; knopf 0..1; griff Grad; abzug 0..1
function lage(s,tab){
 const o={},id=I(),psi=s.u*45,F=sel(s.u),ph=s.kup>.99?Math.asin(s.mx/RHO)/D2R:phi(s.hx,s.hy);
 o.scheibe=rz(psi*D2R);o.folger=o.folgerstifte=plate(F[0],F[1]);
 const C=plate(s.cx,s.cy);const dv=(((s.cy-F[1])/3.5+.5)%1+1)%1,weg=Math.min(dv,1-dv)*2*3.5*105/70/2;o.klickzunge=mul(o.folger,T(0,0,Math.min(1.5,Math.max(0,weg*.97-.15))));o.seilplatte=o.seilstift=C;
 o.hebelplatte=plate(s.hx,s.hy);
 const lok=(P,q)=>{const t=Math.atan2(P[1],P[0]+L),x=q[0]-P[0],y=q[1]-P[1];return [x*Math.cos(t)+y*Math.sin(t),-x*Math.sin(t)+y*Math.cos(t)]};
 // Endanschlag
 for(const [n,p,g,frei] of [['6',[43,-18.5],[-6,-3.5],s.hx<=.42],['1',[36,-27],[6,3.5],s.hx>=-.42]]){const N=lok(g,p),q=ap(C,[N[0],N[1],0]),di=Math.hypot(q[0]-p[0],q[1]-p[1]),d=3*Math.max(0,Math.min(1,1.0-(di-2.2)/3.0)),f=frei?d:0,a=(7.7-d+f)/7.7;
  o['anschlag_'+n]=T(0,0,-f);o['puffer_'+n]=[1,0,0,0,0,1,0,0,0,0,a,0,0,0,35.4*(1-a)-f,1];o['_a'+n]=d}o.anschlagfeder=id;
 o.auto_platte=T(s.mx,0,0);o.auto_motor=o.auto_servo=id;o.auto_kurbel=mul(T(-118,-21,0),rz(-Math.asin(Math.max(-1,Math.min(1,s.mx/11.3)))));
 o.auto_druecker=mul(T(-90,-50,38),ry(Math.asin(5.3*s.kup/90)));
 // Bolzen sitzt in der Seilplatte
 o.bolzen=o.bolzenkern=mul(C,T(-38,0,24.5+s.bolt));
 const kw=Math.asin((s.bolt-4)/40);o.umschalter=mul(T(-78,13,36),ry(-kw));
 // Sequenziell haelt der Haken am Umschalter die Druckwippe 4 mm unten, der Knopf bleibt so weit eingedrueckt
 const kk=Math.max(s.knopf,.625*s.bolt/8);const dr=Math.asin(6.4*kk/40),kn=6.4*kk*(40+s.hx*1.11)/40;o.druckwippe=mul(T(-40,13,17),ry(dr));
 const fu=ap(o.druckwippe,[-38,0,4]),hoch=fu[2]-21,seit=(s.seite||0)*4.5*Math.min(1,s.knopf*1.6);
 const ende=Math.min(fu[2]+5.5,36-4.35-Math.abs(4.5-Math.abs(seit))*.27-(s.seite||0)*seit*Math.sin(kw)*1.0-.35);
 const ly=ende-fu[2],sz=Math.hypot(ly,seit)/5.5;o.stoessel=mul(mul(T(fu[0],13,fu[2]),ry(Math.atan2(seit,ly))),[1,0,0,0,0,1,0,0,0,0,sz,0,0,0,0,1]);
 o.wippe=o.mitnehmerfeder=rz(ph*D2R);o.mitnehmer=mul(o.wippe,T(0,0,-4.9*s.kup));const hu=2.5*Math.min(1,Math.max(0,(s.bolt-1.5)/6));o.haken=mul(o.wippe,T(0,0,hu));{const q=(5.3-hu)/5.3;o.hakenfeder=mul(o.wippe,[1,0,0,0,0,1,0,0,0,0,q,0,0,0,58.55*(1-q),1])};
 const kl=tb(tab.kl,ph-psi,1),kf=Math.max(kl,tb(tab.cam,-ph)),kb=Math.max(tb(tab.kl,psi-ph,1),tb(tab.cam,ph));
 const a0=95.2*D2R,p=[63*Math.cos(a0),63*Math.sin(a0)],W=o.wippe;
 const kr=(q,a)=>mul(mul(T(q[0],q[1],0),rz(a*D2R)),T(-q[0],-q[1],0));
 o.klinke_f=mul(W,kr(p,-kf));o.klinke_b=mul(rz(Math.PI),mul(W,kr([-p[0],p[1]],kb)));
 //mul(rz(Math.PI),mul(W,kr(p,-kf)));o.klinke_b2=mul(rz(Math.PI),mul(W,kr([-p[0],p[1]],kb)));
 // Zentrierwippe: Kegelstift in der Mulde der Hebelplatte, Knopf nimmt sie nach unten
 const m1=lok([s.hx,s.hy],[31,0]),ab1=Math.max(Math.min(7.1,Math.hypot(m1[0]-31,m1[1])*.56),Math.max(0,9.6*kk-6.1)*33/44);
 o.zentrierwippe=mul(T(64,0,13),ry(-Math.asin(ab1/33)));o._ab=ab1;
 const w2=ap(C,[4,26,0]),m2=lok([s.hx,s.hy],w2),auf=Math.min(5.3,Math.hypot(m2[0]-4,m2[1]-26)*.56);
 o.fangstift=mul(C,T(0,0,auf));o._auf=auf;o.fangfeder=mul(C,[1,0,0,0,0,1,0,0,0,0,1-auf/10.4,0,0,0,43.4*auf/10.4,1]);
 o.zentrierfeder=[1,0,0,0,0,1,0,0,0,0,1-ab1*18/33/10.4,0,0,0,3.1*ab1*18/33/10.4,1];
 // Hebel kippt um den Drehpunkt, Ende bei (hx,hy)
 const hz=Math.sqrt(ARM*ARM-s.hx**2-s.hy**2),d=[-s.hx/ARM,-s.hy/ARM,hz/ARM];
 const an=Math.acos(d[2]),ax=Math.atan2(d[1],d[0]);
 const K=mul(mul(T(0,0,ZP),mul(rz(ax),mul(ry(an),rz(-ax)))),rz(Math.atan2(s.hy,s.hx+L)));
 o.hebel=K;
 const G=mul(K,rz(s.griff*D2R));o.griff=G;o.knopf=o.haltering=mul(K,T(0,0,-kn));o.kern=mul(K,T(0,0,-kn));
 const ab=35*s.abzug;o.abzug=o.abzugachse=mul(G,mul(T(-24,0,170-68),ry(ab*D2R)));
 o.huelse=mul(G,T(0,0,-6.2*s.abzug));
 const tip=ap(C,[70,14,0]);o.sperre=o.sperrachse=mul(T(31,0,94),ry(-15.8*Math.max(Math.min(1,s.abzug),Math.min(1,Math.max(0,(tip[1]-23.4)/1.2)))*D2R));
 // Hebel zu den Seilen
 // Stift des Schubhebels sitzt im Querschlitz x=70 der Seilplatte
 const t=Math.atan2(s.cy,s.cx+L);let a1=0;for(let i=0;i<20;i++){const X=70-36*Math.sin(a1),Y=-36+36*Math.cos(a1);
  const f=Math.cos(t)*(X-s.cx)+Math.sin(t)*(Y-s.cy)-70,g=-36*Math.cos(t)*Math.cos(a1)-36*Math.sin(t)*Math.sin(a1);a1-=f/g}
 o.schubhebel=o.schubstift=mul(mul(T(70,-36,0),rz(a1)),T(-70,36,0));
 const q=ap(C,[60,0,0]),a2=Math.atan2(-q[1],85-q[0]);o.winkelhebel=o.winkelschraube=mul(mul(T(85,0,0),rz(a2)),T(-85,0,0));
 o.lager=o.lagerhuelse=o.rastachse=T(tb(tab.ra,psi,1),0,0);
 const fp=[63*Math.cos(84.8*D2R),63*Math.sin(84.8*D2R)];
 o.feder_f=mul(W,kr(fp,-kf*.33));o.feder_b=mul(rz(Math.PI),mul(W,kr([-fp[0],fp[1]],kb*.33)));
 for(const n of ['oberteil','kragen','sicherungsstift','wand_l','wand_r','wand_h','grund','schrauben','distanz','rastarm','sperrfeder'])o[n]=id;
 o._seil=[ap(o.schubhebel,[70,12,54.5]),ap(o.winkelhebel,[85,-19.5,35.7])];o._phi=ph;
 o._rast=tb(tab.ra,psi,1);
 return o}
// ---- Ablaufplan: Folge von Abschnitten vom aktuellen Zustand zum Ziel
const ruhe=()=>({hx:0,hy:0,cx:0,cy:0,u:1.5,bolt:0,mx:0,kup:0,seite:0,knopf:0,griff:0,abzug:0,modus:'H',gang:1});
const hp=g=>[POS[g][1]*SH,POS[g][0]*SE];
function plan(st,modus,ziel){ // liefert [{t,text,f(s,k)}] ; f setzt s fuer k 0..1
 const A=[],s=structuredClone(st);const e=k=>k*k*(3-2*k);
 const add=(t,text,f,ende,klick)=>{A.push({t,text,f,ende,klick});};
 const fahr=(x,y,t,text,ende)=>{const X=s.hx,Y=s.hy,ub=Math.round(s.u-Math.asin(X/RHO)/D2R/45-.5)+.5;s.hx=x;s.hy=y;s.u=ub+Math.asin(x/RHO)/D2R/45;add(t,text,(o,k)=>{k=e(k);o.hx=o.cx=X+(x-X)*k;o.hy=o.cy=Y+(y-Y)*k;const id=Math.asin(o.hx/RHO)/D2R,er=phi(o.hx,o.hy)-id;o.u=ub+(id+Math.sign(er)*Math.max(0,Math.abs(er)-2.8))/45},ende)};
 const hgang=g=>{if(g===s.gang&&s.modus==='H')return;const n='H'+NAME[g],a=hp(s.gang),b=hp(g),r=g===0,t0='Kupplung treten, '+n+' einlegen';
  if(r)add(.35,'Kleinen Hebel am Griff ziehen: Rückwärtsgang frei',(o,k)=>{o.abzug=e(k)});
  if(a[0])fahr(0,a[1],.35,t0);if(a[1]!==b[1])fahr(0,b[1],.3,t0);if(b[0])fahr(b[0],b[1],.35,t0,{gang:g});
  if(r)add(.3,n+' ist drin, kleinen Hebel loslassen',(o,k)=>{o.abzug=1-e(k)},{gang:g});
  A[A.length-1].ende={gang:g,modus:'H'};s.gang=g};
 const an=seite=>add(.35,'Knopf drücken und halten',(o,k)=>{o.seite=seite;o.knopf=e(k)});
 const los=(seite,nach)=>{const P=s.hx,Q=s.hy;add(.35,'Knopf loslassen'+(nach?', Hebel federt in die Mitte':''),(o,k)=>{o.knopf=1-e(k);if(nach){o.hx=P*(1-e(k));o.hy=Q*(1-e(k))}})};
 const zuS=()=>{const g=s.gang;an(1);
  add(.2,'Klick: Der Bolzen springt um, Gang '+NAME[g]+' bleibt drin',(o,k)=>{o.bolt=8*e(k);o.u=Math.round(o.u)},{modus:'S'},1);
  los(1,1);s.hx=s.hy=0;s.modus='S';s.bolt=8};
 const schritt=d=>{const V=s.modus==='M'?'mx':'hx',mo=V==='mx';const g=s.gang,z=g+d,n=(s.modus==='M'?'A':'S')+NAME[z],U=Math.round(s.u),lo=Math.min(g,z),m=(POS[g][0]+POS[z][0])/2*SE,fest=POS[g][0]===POS[z][0];
  const c=o=>{const q=sel(o.u);o.cx=q[0];o.cy=fest?m:m+q[1]};
  add(mo?.6:.5,mo?'Motor schaltet '+(d>0?'hoch':'runter')+' in '+n:'Kupplung treten, '+(d>0?'Hebel ziehen: hoch':'Hebel drücken: runter')+' in '+n,(o,k)=>{const p=46.1*e(k);o[V]=d*RHO*Math.sin(p*D2R);o.u=U+d*Math.max(0,p-1.1)/45;c(o)},{gang:z},1);
  add(.32,n+(mo?' ist drin, Motor fährt zurück':' ist drin, Hebel federt zurück'),(o,k)=>{const p=46.1*(1-e(k));o[V]=d*RHO*Math.sin(p*D2R);o.u=U+d;c(o)},{gang:z});s.gang=z;s.u=U+d};
 const zuH=()=>{const g=s.gang,b=hp(g);an(-1);
  add(.5,'Feder schiebt den Hebel in die Stellung H'+NAME[g],(o,k)=>{k=e(k);o.hy=b[1]*Math.min(1,k*2);o.hx=b[0]*Math.max(0,k*2-1)});
  add(.2,'Klick: Der Bolzen springt um, Gang '+NAME[g]+' bleibt drin',(o,k)=>{o.bolt=8*(1-e(k))},{modus:'H'},1);
  s.hx=b[0];s.hy=b[1];s.modus='H';s.bolt=0;los(-1,0)};
 // Automatik nur aus dem sequenziellen Modus: Griff drehen, Servo senkt den Druecker, Hebel steht fest
 const zuM=()=>{const G=s.griff;add(.5,'Griff 90 Grad drehen: Automatik ein',(o,k)=>{o.griff=G+90*e(k)});
  add(.4,'Stift koppelt vom Hebel auf den Motor um, der Hebel ist gesperrt',(o,k)=>{o.kup=e(k)},{modus:'M',kup:1},1);s.griff=G+90;s.modus='M'};
 const vonM=()=>{const G=s.griff;add(.5,'Griff zurückdrehen: Automatik aus',(o,k)=>{o.griff=G-90*e(k)});
  add(.4,'Stift koppelt zurück auf den Hebel',(o,k)=>{o.kup=1-e(k)},{modus:'S',kup:0},1);s.griff=G-90;s.modus='S'};
 if(modus!=='H'&&ziel<2)return A;
 if(s.modus==='M'&&modus!=='M')vonM();
 if(modus==='H'){if(s.modus==='S')zuH();hgang(ziel)}
 else{if(s.modus==='H'){if(s.gang<2)hgang(ziel);zuS()}if(modus==='M'&&s.modus!=='M')zuM();while(s.gang!==ziel)schritt(Math.sign(ziel-s.gang))}
 return A}
if(typeof module!=='undefined')module.exports={lage,plan,ruhe,sel,NAME,phi,ap,xmax};
