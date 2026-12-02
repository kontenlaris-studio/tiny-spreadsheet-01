import f from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:D='/output'}=process.env;
const dv={e:'#DIV/0!'},ve={e:'#VALUE!'},rf={e:'#REF!'},nm={e:'#NAME?'},na={e:'#N/A'},nu={e:'#NUM!'},ci={e:'#CIRC!'},X=v=>v&&v.e,at=s=>[s.charCodeAt(0)-64,+s.slice(1)],s=(a,b)=>a<b?[a,b]:[b,a];
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src){
  const ts=[];let m,i=0;TOK.lastIndex=0;for(;TOK.lastIndex<src.length&&(m=TOK.exec(src));)ts.push(m);
  const op=v=>ts[i]?.[5]===v,bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=[3,ts[i++][5],a,n()];return a;};
  const prim=()=>{const t=ts[i++];if(t[1])return[0,+t[1]];if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at),[a,b]=s(p[0],q[0]),[c,d]=s(p[1],q[1]);return[1,[a,c,b,d],p===q];}if(t[4]){const w=t[4].toUpperCase();if(!op('('))return w=='TRUE'||w=='FALSE'?[0,w=='TRUE']:[0,nm];const a=[];for(i++;!op(')'); )a.push(cmp()),op(',')&&i++;i++;return[2,w,a];}const e=cmp();i++;return e;};
  const un=()=>{let a=op('-')?(i++,[3,'-',[0,0],un()]):op('+')?(i++,un()):prim();for(;op('%');i++)a=[3,'/',a,[0,100]];return a;};
  const cmp=bin(bin(bin(bin(bin(un,'^'),'*/'),'+-'),'&'),'=<> < > <= >=');
  return cmp();
}
const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v=='number'?v:v==null?0:X(v)?v:typeof v=='boolean'?+v:(m=>m?m[2]?+m[1]/100:+m[1]:ve)(NR.exec(v));
const T=v=>typeof v=='string'?v:v==null?'':X(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const B=v=>typeof v=='boolean'?v:X(v)?v:v==null?false:typeof v=='number'?v!=0:(v=v.toUpperCase())=='TRUE'?true:v=='FALSE'?false:ve;
const F=x=>isFinite(x)?x:nu;
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2,Z=(a,b)=>a==null?[0,'',false][R(b)]:a;
function O(a,b){a=Z(a,b);b=Z(b,a);const x=R(a),y=R(b);if(x!=y)return x<y?-1:1;if(x==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;}
function wb(text){
  const cells={};for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,ref};if(s[0]=='=')x.a=parse(s.slice(1));else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;cells[r*32+c]=x;}
  const forms=Object.values(cells).filter(x=>x.a);
  const names=(n,o)=>{if(n[0]==1)o.push(n[1]);else if(n[0]==3)names(n[2],o),names(n[3],o);else if(n[0]==2)for(const a of n[2])names(a,o);};
  for(const f of forms){const rs=[];names(f.a,rs);const d=new Set();for(const q of rs)for(const g of forms)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])d.add(g);f.d=d;}
  for(const f of forms){const s=new Set([f]),q=[...f.d];let h=0;while(q.length){const w=q.pop();if(w==f){h=1;break;}if(s.has(w))continue;s.add(w);q.push(...w.d);}if(h)f.v=ci;}
  const get=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(!x.a)return x.v;if(x.v===undefined)x.v=ev(x.a)??0;return x.v;};
  const rect=n=>n[0]==1?n[1]:null;
  const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
  const nums=a=>{const o=[];for(const n of a){const q=rect(n);for(const v of q?all(q):[N(ev(n))]){if(X(v))return v;if(q?typeof v=='number':true)o.push(v);}}return o;};
  const look=(v,l,t)=>{let f=-1;const y=R(v);for(let k=0;k<l.length;k++){const x=l[k];if(x==null||X(x)||R(x)!=y)continue;const o=O(x,v);if(t==0){if(o==0)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
  const W=v=>X(v)?v:Math.trunc(v),G=x=>W(N(ev(x)));
  function side(a,l){const t=T(ev(a[0]));if(X(t))return t;const n=a.length>1?G(a[1]):1;if(X(n))return n;if(n<0)return ve;return l?t.slice(0,n):n?t.slice(-n):'';}
  function part(a,k){let n=N(ev(a[0]));if(X(n))return n;n|=0;if(n<61||n>2958465)return nu;const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];}
  const H=(a,f)=>(x=>X(x)?x:f(x))(nums(a));
  const Fns={
    SUM:a=>H(a,x=>F(x.reduce((s,y)=>s+y,0))),
    AVERAGE:a=>H(a,x=>x.length?F(x.reduce((s,y)=>s+y,0)/x.length):dv),
    MIN:a=>H(a,x=>x.length?Math.min(...x):0),
    MAX:a=>H(a,x=>x.length?Math.max(...x):0),
    COUNT:a=>{let n=0;for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){if(typeof v=='number')n++;else if(!q&&(typeof v=='boolean'||typeof v=='string'&&!X(N(v))))n++;}}return n;},
    IF:a=>(c=>X(c)?c:c?ev(a[1]):a.length>2?ev(a[2]):false)(B(ev(a[0]))),
    VLOOKUP:a=>{const v=ev(a[0]);if(X(v))return v;if(v==null)return na;const q=rect(a[1]);if(!q)return ve;const col=G(a[2]);if(X(col))return col;const ap=a.length>3?B(ev(a[3])):true;if(X(ap))return ap;if(col<1)return ve;if(col>q[2]-q[0]+1)return rf;const k=look(v,all([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)return na;return get(q[0]+col-1,q[1]+k);},
    INDEX:a=>{const q=rect(a[0]);if(!q)return ve;let row=G(a[1]);if(X(row))return row;let col=1;if(a.length>2){col=G(a[2]);if(X(col))return col;}else if(q[1]==q[3]){col=row;row=1;}if(row<1||col<1)return ve;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return rf;return get(q[0]+col-1,q[1]+row-1);},
    MATCH:a=>{const v=ev(a[0]);if(X(v))return v;if(v==null)return na;const q=rect(a[1]);if(!q)return ve;let t=a.length>2?G(a[2]):1;if(X(t))return t;t=Math.sign(t);if(q[1]!=q[3]&&q[0]!=q[2])return na;const k=look(v,all(q),t);return k<0?na:k+1;},
    CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){const t=T(v);if(X(t))return t;s+=t;}}return s;},
    LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
    LEN:a=>(t=>X(t)?t:t.length)(T(ev(a[0]))),
    DATE:a=>{const p=a.map(G);for(const v of p)if(X(v))return v;const y=p[0],m=p[1],d=p[2];if(y<1900||y>9999)return nu;const mo=y*12+m-1,yy=Math.floor(mo/12),s=Date.UTC(yy,mo-yy*12,d)/864e5+25569;if(s<61||s>2958465)return nu;return s;},
    YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)
  };
  function ev(n){const k=n[0];if(k==0)return n[1];if(k==1)return n[2]?get(n[1][0],n[1][1]):ve;if(k==2)return(Fns[n[1]]||(()=>nm))(n[2]);const op=n[1],a=ev(n[2]),b=ev(n[3]);if(op=='&'){const s=T(a);if(X(s))return s;const t=T(b);return X(t)?t:s+t;}if(op[0]=='='||op[0]=='<'||op[0]=='>'){if(X(a))return a;if(X(b))return b;const o=O(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0;}const x=N(a);if(X(x))return x;const y=N(b);if(X(y))return y;if(op!='/'&&op!='^')return F(op=='+'?x+y:op=='-'?x-y:x*y);if(op=='/')return y==0?dv:F(x/y);if(x==0)return y==0?nu:y<0?dv:0;const p=x**y;return isNaN(p)?nu:F(p);}
  const fmt=v=>X(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?v?'TRUE':'FALSE':v+'';
  return forms.map(f=>f.ref+'\t'+fmt(get(f.c,f.r))+'\n').join('');
}
for(const id of f.readdirSync(I)){
  try{f.mkdirSync(D+'/'+id)}catch{}
  f.writeFileSync(D+'/'+id+'/values.txt',wb(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
