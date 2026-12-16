/* Ilustrações originais da cartilha, desenhadas em código (SVG).
   Para usar outra imagem, troque pelo Painel do autor. */
window.ILUS = (() => {
  const C = { lousa:'#0B4A40', lousa2:'#0F6353', tinta:'#08302B', cobre:'#F2A51A', cobre2:'#FFC95C', papel:'#FFFFFF',
    coral:'#EE5A3A', azul:'#2B63DB', ceu:'#BFE3F5', rosa:'#C5327E', menta:'#BDEBD7', gelo:'#E9F5F1', cinza:'#C9D8D4', chumbo:'#24413C' };
  const PELE = ['#8D5534','#C98A5E','#5F3621','#E6B48C','#A86B43'];
  const r = (x,y,w,h,f,rx=0,e='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${rx}" ${e}/>`;
  const c = (x,y,q,f,e='') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${e}/>`;
  const p = (d,f,e='') => `<path d="${d}" fill="${f}" ${e}/>`;
  const l = (d,s,w,e='') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const g = (x,y,s,t,rot=0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${t}</g>`;
  const via = (x,y,q=9) => c(x,y,q,C.cobre)+c(x,y,q*.42,C.lousa);
  const trilha = (d,w=9) => l(d,C.cobre,w);

  function cabelo(t,k){
    if(t==='crespo'){let s='';for(let a=175;a<=365;a+=19){const q=a*Math.PI/180;s+=c(Math.cos(q)*27,Math.sin(q)*27+2,14,k)}return [s+c(0,-14,26,k),'']}
    if(t==='longo')return [p('M-36,4 Q-38,-36 0,-36 Q38,-36 36,4 L40,62 Q22,72 0,70 Q-22,72 -40,62Z',k),p('M-27,0 Q-30,-31 0,-31 Q30,-31 27,0 Q18,-14 -4,-16 Q-18,-14 -27,0Z',k)];
    if(t==='coque')return [c(0,-42,15,k),p('M-28,2 Q-31,-32 0,-32 Q31,-32 28,2 Q22,-14 0,-15 Q-22,-14 -28,2Z',k)];
    if(t==='trancas')return [l('M-27,0 Q-40,34 -34,64',k,11)+l('M27,0 Q40,34 34,64',k,11)+c(-34,68,6,C.cobre)+c(34,68,6,C.cobre),p('M-28,4 Q-31,-32 0,-32 Q31,-32 28,4 Q20,-15 0,-19 Q-20,-15 -28,4Z',k)];
    if(t==='barba')return ['',p('M-27,-4 Q-28,-31 0,-31 Q28,-31 27,-4 Q20,-18 0,-18 Q-20,-18 -27,-4Z',k)+p('M-26,6 Q-26,36 0,37 Q26,36 26,6 Q20,16 10,15 L-10,15 Q-20,16 -26,6Z',k)+l('M-7,21 Q0,26 7,21','#fff',3)];
    return ['',p('M-28,2 Q-31,-33 4,-33 Q32,-31 28,2 Q24,-12 12,-15 Q-14,-12 -20,-15 Q-25,-8 -28,2Z',k)];
  }
  /* pessoa: o = {pele, cab, tom, roupa, calca, pe, gesto, oculos} */
  function gente(x,y,s,o={}){
    const pl=PELE[o.pele||0], k=o.tom||'#23150F', rp=o.roupa||C.coral, [tras,frente]=cabelo(o.cab,k);
    let t=tras;
    if(o.pe){const cl=o.calca||C.chumbo;t+=l('M-15,124 L-17,202',cl,25)+l('M15,124 L17,202',cl,25)+p('M-34,214 q0,-14 16,-14 h10 v14z',C.tinta)+p('M34,214 q0,-14 -16,-14 h-10 v14z',C.tinta)}
    if(o.mochila)t+=r(-46,56,92,70,o.mochila,18);
    t+=p('M-42,132 L-44,84 Q-44,50 -14,47 L14,47 Q44,50 44,84 L42,132Z',rp);
    if(o.mochila)t+=l('M-24,50 L-24,100',o.mochila,9)+l('M24,50 L24,100',o.mochila,9);
    t+=p('M-11,24 h22 v22 q-11,13 -22,0z',pl)+p('M-11,30 q11,12 22,0 v7 q-11,10 -22,0z','#000','opacity=".16"');
    if(o.cracha)t+=l('M-13,48 L0,86 L13,48','#fff',3)+r(-10,84,20,25,'#fff',3)+c(0,92,5,C.azul)+r(-6,100,12,3,C.cinza);
    const br=(d,h)=>l(d,rp,21)+c(h[0],h[1],11,pl);
    if(o.gesto==='acena')t+=br('M-36,68 L-52,118',[-53,126])+br('M36,68 L66,46 L70,16',[71,4]);
    else if(o.gesto==='aponta')t+=br('M-36,68 L-50,118',[-51,127])+br('M36,68 L84,52',[96,48]);
    else if(o.gesto==='apontaE')t+=br('M36,68 L50,118',[51,127])+br('M-36,68 L-84,52',[-96,48]);
    else if(o.gesto==='pensa')t+=br('M-36,68 L-30,112 L10,110',[16,108])+br('M36,70 L52,104 L22,62',[19,45]);
    else if(o.gesto==='segura')t+=br('M-36,68 L-44,106 L-14,114',[-8,114])+br('M36,68 L44,106 L14,114',[8,114]);
    else if(o.gesto!=='nada')t+=br('M-36,68 L-48,120',[-49,128])+br('M36,68 L48,120',[49,128]);
    t+=c(-26,4,6,pl)+c(26,4,6,pl)+r(-26,-30,52,62,pl,25);
    t+=c(-10,3,3.4,C.tinta)+c(10,3,3.4,C.tinta);
    if(o.cab!=='barba')t+=o.triste?l('M-7,21 Q0,15 7,21',C.tinta,3):l('M-8,17 Q0,25 8,17',C.tinta,3);
    t+=frente;
    if(o.oculos)t+=`<g fill="none" stroke="${C.tinta}" stroke-width="2.6"><circle cx="-11" cy="3" r="8.5"/><circle cx="11" cy="3" r="8.5"/><path d="M-2.5,3h5"/></g>`;
    return g(x,y,s,t);
  }
  const tela = {
    planilha:(w,h)=>{let s=r(0,0,w,h,'#fff')+r(0,0,w,h*.16,'#1E8E5A');for(let i=1;i<5;i++)s+=r(0,h*(.16+i*.168),w,2,C.cinza);for(let i=1;i<4;i++)s+=r(w*i/4,h*.16,2,h,C.cinza);return s+r(w/4+2,h*.328+2,w/4-2,h*.168-2,C.menta)+r(w*.56,h*.62,w*.09,h*.3,C.coral)+r(w*.69,h*.48,w*.09,h*.44,C.cobre)+r(w*.82,h*.34,w*.09,h*.58,C.azul)},
    codigo:(w,h)=>{let s=r(0,0,w,h,C.tinta);[[.08,.3,C.cobre],[.16,.5,C.menta],[.16,.36,'#FF9C84'],[.24,.44,'#fff'],[.16,.28,C.menta],[.08,.2,C.cobre]].forEach((q,i)=>s+=r(w*q[0],h*(.14+i*.13),w*q[1],h*.06,q[2],h*.03));return s},
    texto:(w,h)=>{let s=r(0,0,w,h,C.ceu)+r(w*.18,h*.12,w*.64,h,'#fff')+r(w*.26,h*.22,w*.34,h*.08,C.azul,2);for(let i=0;i<5;i++)s+=r(w*.26,h*(.38+i*.1),w*(i===4?.28:.48),h*.035,C.cinza,2);return s},
    pastas:(w,h)=>{let s=r(0,0,w,h,C.ceu);for(let i=0;i<6;i++){const x=w*(.1+(i%3)*.29),y=h*(.16+(i>2?.42:0));s+=r(x,y,w*.1,h*.08,'#D98D0C',2)+r(x,y+h*.04,w*.2,h*.22,C.cobre,3)}return s},
    ok:(w,h)=>r(0,0,w,h,'#17705E')+c(w/2,h/2,h*.32,C.menta)+l(`M${w*.43},${h*.5} l${w*.05},${h*.11} l${w*.11},${-h*.22}`,C.lousa,h*.07),
    blocos:(w,h)=>r(0,0,w,h,'#F4F7FF')+r(w*.08,h*.14,w*.42,h*.14,C.cobre,4)+r(w*.08,h*.29,w*.34,h*.14,C.azul,4)+r(w*.08,h*.44,w*.46,h*.14,C.rosa,4)+r(w*.14,h*.59,w*.3,h*.14,C.azul,4)+r(w*.62,h*.14,w*.3,h*.6,C.menta,4)+c(w*.77,h*.44,h*.12,C.coral)
  };
  let n=0;
  function monitor(x,y,w,qual,s=1){const h=w*.62,id='t'+(++n);
    return g(x,y,s,p(`M${w*.4},${h+10} h${w*.2} l${w*.04},${w*.15} h${-w*.28}z`,'#8FA8A2')+r(w*.26,h+w*.15+6,w*.48,9,'#6E8983',4)+r(-9,-9,w+18,h+20,C.tinta,11)+`<clipPath id="${id}"><rect width="${w}" height="${h}" rx="4"/></clipPath><g clip-path="url(#${id})">${tela[qual](w,h)}</g>`)}
  const teclado=(x,y,s)=>{let t=r(0,0,150,44,'#E8EFED',8)+r(0,38,150,8,C.cinza,4);for(let i=0;i<3;i++)for(let j=0;j<10;j++)t+=r(8+j*13.6,6+i*10,10.5,7.5,j===9&&i===1?C.cobre:'#A9BDB8',2);return g(x,y,s,t)};
  const mouse=(x,y,s)=>g(x,y,s,l('M15,0 q0,-16 12,-22','#8FA8A2',3)+r(0,0,30,44,'#E8EFED',15)+r(13.5,7,3,12,C.coral,1.5));
  const torre=(x,y,s)=>g(x,y,s,r(0,0,62,130,C.tinta,7)+r(9,12,44,9,'#45645E',3)+r(9,26,44,9,'#45645E',3)+c(31,96,17,'#45645E')+c(31,96,9,C.cobre)+c(47,52,4,C.menta)+r(9,50,22,4,'#45645E',2));
  const celular=(x,y,s,rot=0)=>g(x,y,s,r(0,0,74,138,C.tinta,13)+r(6,9,62,116,'#fff',5)+r(6,9,62,46,C.rosa,5)+p('M30,22 l18,10 l-18,10z','#fff')+c(18,68,7,C.azul)+r(30,63,30,4,C.cinza,2)+r(30,71,20,4,C.cinza,2)+c(18,92,7,C.coral)+r(30,87,30,4,C.cinza,2)+r(30,95,24,4,C.cinza,2)+p('M46,112 c-5,-8 -14,0 0,9 c14,-9 5,-17 0,-9',C.coral),rot);
  const roteador=(x,y,s)=>g(x,y,s,l('M18,40 L12,-12',C.tinta,7)+l('M92,40 L98,-12',C.tinta,7)+l('M40,4 q15,-14 30,0',C.cobre,5)+l('M30,-9 q25,-23 50,0',C.cobre,5)+r(0,36,110,38,'#fff',9)+r(0,64,110,10,C.cinza,5)+c(20,52,5,C.menta)+c(37,52,5,C.cobre)+c(54,52,5,C.azul)+r(72,47,26,10,C.chumbo,2));
  const chave=(x,y,s,rot=0)=>g(x,y,s,p('M-9,0 L-9,74 a9,9 0 0 0 18,0 L9,0 a24,24 0 0 0 12,-34 l-12,12 h-14 l-6,-12 l9,-13 a24,24 0 0 0 -7,47z','#DCE7E4'),rot);
  const pasta=(x,y,s,k=C.cobre)=>g(x,y,s,p('M0,10 q0,-10 10,-10 h26 l10,12 h48 q8,0 8,8 v50 h-102z','#D07F08')+r(0,22,102,58,k,8));
  const escola=(x,y,s)=>g(x,y,s,r(0,60,200,110,'#fff')+r(0,60,200,12,C.menta)+p('M62,60 L100,18 L138,60Z',C.coral)+r(70,60,60,110,'#FFF3DC')+c(100,48,9,'#fff')+l('M100,48 v-5 M100,48 h4',C.tinta,2)+r(84,122,32,48,C.lousa2,4)+[12,40,142,170].map(a=>r(a,88,18,26,C.ceu,3)+r(a,130,18,26,C.ceu,3)).join('')+l('M100,18 v-26','#6E8983',4)+p('M102,-8 h30 l-8,9 l8,9 h-30z',C.cobre));
  const predio=(x,y,s)=>g(x,y,s,r(0,0,150,170,C.azul,6)+r(0,0,150,26,'#1F4BB0',6)+[0,1,2].map(i=>[0,1,2].map(j=>r(16+j*43,42+i*34,32,22,C.ceu,3)).join('')).join('')+r(54,140,42,30,C.tinta,3));
  const nuvem=(x,y,s,f='#fff')=>g(x,y,s,c(20,20,20,f)+c(48,12,26,f)+c(78,20,20,f)+r(16,18,66,22,f,11));
  const planta=(x,y,s)=>g(x,y,s,p('M0,0 q-30,-20 -24,-54 q26,12 24,54','#2C9A6B')+p('M0,0 q30,-24 22,-64 q-26,16 -22,64','#3DB980')+p('M-18,0 h36 l-5,34 h-26z',C.coral));
  const chip=(x,y,w,f=C.tinta)=>{let s='';for(let i=0;i<4;i++){const q=w*(.16+i*.2);s+=r(x+q,y-9,7,9,C.cobre)+r(x+q,y+w,7,9,C.cobre)+r(x-9,y+q,9,7,C.cobre)+r(x+w,y+q,9,7,C.cobre)}return s+r(x,y,w,w,f,8)};
  const mesa=(x,y,w,f='#D98A4B')=>r(x,y,w,13,f,4)+r(x+14,y+13,10,74,'#A9622B')+r(x+w-24,y+13,10,74,'#A9622B');
  const svg=(w,h,t,alt)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" preserveAspectRatio="xMidYMax meet">${t}</svg>`;
  const fundoPlaca=(w,h,cor='#0F5A4D')=>{let s='';for(let i=0;i<9;i++){const x=i*w/8;s+=l(`M${x},${h} V${h*.72-(i%3)*22} l26,-26 V${h*.25+(i%4)*18}`,cor,5)+c(x+26,h*.25+(i%4)*18,7,cor)}return s};

  const D = {
    capa:()=>{let s='';
      s+=l('M-10,120 H90 l40,40 V250',"#0F5A4D",6)+l('M730,330 H640 l-36,-36 V230',"#0F5A4D",6)+l('M730,290 H672 l-30,-30 V190',"#0F5A4D",6)+c(130,256,9,'#0F5A4D')+c(604,224,9,'#0F5A4D')+c(642,184,9,'#0F5A4D');
      // trilha principal de cobre
      s+=trilha('M-20,640 H150 L230,560 H370',22)+l('M-20,640 H150 L230,560 H370',C.cobre2,5);
      s+=trilha('M450,540 H520 L596,464 H740',16)+trilha('M450,566 H740',16)+trilha('M450,592 H520 L580,652 H740',16);
      s+=via(150,640,17)+via(230,560,17);
      // estação celular
      s+=celular(14,448,1.12,-8);
      // estação central
      s+=chip(296,438,212,'#0A3A33')+monitor(326,456,152,'planilha')+teclado(338,598,.82)+mouse(470,598,.72);
      // destinos
      s+=chip(584,400,96,'#0A3A33')+roteador(594,426,.7);
      s+=chip(600,520,84,'#0A3A33')+torre(616,528,.52)+chave(662,570,.48,24);
      s+=chip(584,622,92,'#0A3A33')+monitor(597,638,66,'codigo');
      // estudantes
      s+=gente(236,402,.86,{pele:0,cab:'crespo',roupa:C.coral,calca:'#2B63DB',pe:1,gesto:'aponta',mochila:C.cobre});
      s+=gente(158,510,.8,{pele:3,cab:'longo',tom:'#5B2E14',roupa:'#fff',calca:C.tinta,pe:1,mochila:C.rosa});
      s+=gente(540,560,.78,{pele:1,cab:'curto',roupa:C.menta,calca:C.tinta,pe:1,gesto:'acena'});
      return `<svg viewBox="0 0 720 740" role="img" aria-label="Estudantes caminham por uma trilha de circuito que sai do celular, passa pelo computador e se divide em redes, manutenção e programação">${s}</svg>`},
    celular:()=>svg(640,330,r(0,0,640,330,C.gelo,0)+p('M0,290 H640 V330 H0z',C.menta)+gente(150,64,1.08,{pele:0,cab:'trancas',roupa:C.rosa,calca:C.tinta,pe:1,gesto:'segura'})+celular(124,152,.6,0)+mesa(330,232,290)+monitor(400,92,150,'pastas')+teclado(390,214,.9)+mouse(536,206,.62)+torre(566,102,1)+g(300,60,1,r(-32,-28,64,56,'#fff',14)+p('M-10,26 l-16,18 l26,-18z','#fff')+`<text x="0" y="14" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="800" font-size="40" fill="${C.coral}">?</text>`),'Estudante com o celular na mão diante de um computador que não sabe usar'),
    modulo1:()=>svg(720,400,fundoPlaca(720,400,'rgba(0,0,0,.10)')+r(0,352,720,48,'rgba(0,0,0,.18)')+mesa(250,268,330)+monitor(320,96,190,'ok')+teclado(330,246,1)+mouse(508,240,.7)+gente(150,120,1.15,{pele:4,cab:'coque',roupa:'#fff',calca:C.tinta,pe:1,gesto:'aponta',oculos:1,cracha:1})+gente(630,122,1.12,{pele:0,cab:'curto',roupa:C.cobre,calca:C.tinta,pe:1,gesto:'pensa'})+g(14,60,1,r(0,0,74,96,'#fff',7)+r(20,-8,34,16,C.tinta,5)+[22,44,66].map((y,i)=>l(`M12,${y} l5,6 l9,-11`,C.lousa2,4)+r(32,y-3,32,5,C.cinza,2)).join('')),'Professora aplica o diagnóstico com um estudante no computador'),
    modulo2:()=>svg(720,400,fundoPlaca(720,400,'rgba(0,0,0,.10)')+nuvem(330,20,1,'rgba(255,255,255,.55)')+r(0,340,720,60,'rgba(0,0,0,.18)')+escola(24,172,1)+predio(548,172,1)+gente(232,158,.95,{pele:1,cab:'barba',roupa:C.lousa,calca:C.tinta,pe:1,gesto:'aponta',cracha:1})+gente(516,158,.95,{pele:2,cab:'crespo',roupa:C.coral,calca:C.tinta,pe:1,gesto:'apontaE',cracha:1})+l('M224,290 H300',C.tinta,13)+l('M548,290 H424',C.tinta,13)+r(296,262,56,56,'#fff',10)+r(352,274,24,9,'#8FA8A2',3)+r(352,297,24,9,'#8FA8A2',3)+r(382,258,50,64,C.tinta,10)+r(380,273,12,11,C.cobre)+r(380,296,12,11,C.cobre)+l('M366,236 v-22 M338,242 l-12,-18 M394,242 l12,-18','#fff',6),'Escola e instituição parceira conectadas como tomada e plugue'),
    modulo3:()=>{let s=fundoPlaca(720,400,'rgba(0,0,0,.12)')+r(0,352,720,48,'rgba(0,0,0,.18)')+r(196,40,330,270,'#fff',12)+r(196,40,330,44,C.tinta,12)+r(196,70,330,14,C.tinta);
      for(let i=0;i<5;i++)s+=r(210+i*62,52,48,18,'rgba(255,255,255,.25)',4);
      const m=[[1,0,2,0,1],[0,2,0,1,0],[1,0,0,2,1],[0,1,2,0,0]];const k=[C.gelo,C.ceu,C.cobre];
      m.forEach((q,i)=>q.forEach((v,j)=>{if(!(i===2&&j===2))s+=r(210+j*62,96+i*52,54,44,k[v],6)}));
      s+=r(334,200,54,44,'none',6,`stroke="${C.coral}" stroke-width="4" stroke-dasharray="7 6"`)+g(560,170,1,r(-27,-22,54,44,C.coral,6)+l('M-8,0 H10 M1,-9 V9','#fff',6),-10)+l('M526,190 Q470,232 400,226','#fff',5,'stroke-dasharray="2 12"');
      return svg(720,400,s+gente(626,140,1.05,{pele:2,cab:'longo',roupa:C.cobre,calca:C.tinta,pe:1,gesto:'apontaE',cracha:1})+gente(100,140,1.05,{pele:3,cab:'curto',tom:'#6B3A17',roupa:'#fff',calca:C.tinta,pe:1,gesto:'aponta'}),'Equipe pedagógica encaixa a trilha no horário escolar')},
    modulo4:()=>{const al=(x,o,t)=>gente(x,176,.9,{...o,gesto:'nada'})+monitor(x-52,232,104,t);
      return svg(720,400,r(150,16,420,170,C.lousa,10)+r(150,178,420,12,'#D98A4B',4)+l('M190,64 h60 l22,22 h70 l22,-22 h80',C.cobre,6)+via(190,64,10)+via(444,64,10)+l('M192,122 h110 M192,146 h70','rgba(255,255,255,.75)',5)+g(480,96,.9,r(0,0,60,24,C.cobre,4)+r(0,26,48,24,C.azul,4)+r(10,52,52,24,C.rosa,4))+gente(640,84,1.08,{pele:0,cab:'barba',roupa:C.cobre,calca:C.tinta,pe:1,gesto:'apontaE',oculos:1})+al(100,{pele:1,cab:'longo',roupa:C.coral},'texto')+al(268,{pele:0,cab:'crespo',roupa:'#fff'},'blocos')+al(436,{pele:3,cab:'trancas',tom:'#7A4418',roupa:C.menta},'codigo')+r(20,330,530,16,'#D98A4B',4)+r(0,346,720,54,'rgba(0,0,0,.18)'),'Professor de computação com a turma em atividade plugada')},
    movel:()=>svg(640,250,r(0,0,640,250,C.ceu)+nuvem(60,26,.8)+nuvem(500,16,.7)+p('M0,190 Q160,130 330,180 T640,160 V250 H0z','#8FD0B4')+r(0,206,640,44,C.chumbo)+[20,140,260,380,500].map(x=>r(x,226,64,5,C.cobre)).join('')+r(150,62,300,128,'#fff',8)+r(150,158,300,32,C.azul)+[176,256,336].map((x,i)=>monitor(x,84,58,['planilha','codigo','texto'][i])).join('')+p('M456,96 h58 q10,0 14,10 l20,42 q4,6 4,14 v28 h-96z',C.azul)+p('M474,108 h36 l18,38 h-54z',C.ceu)+[206,262,498].map(x=>c(x,194,24,C.tinta)+c(x,194,10,C.cinza)).join('')+gente(86,70,.66,{pele:0,cab:'crespo',roupa:C.coral,calca:C.tinta,pe:1,gesto:'acena'})+gente(42,78,.62,{pele:3,cab:'coque',tom:'#5B2E14',roupa:C.rosa,calca:C.tinta,pe:1}),'Laboratório móvel de informática chega à comunidade escolar'),
    escolha:()=>svg(640,230,r(0,0,640,230,C.gelo)+r(0,196,640,34,C.menta)+gente(96,44,.78,{pele:1,cab:'curto',roupa:C.azul,calca:C.tinta,pe:1,gesto:'pensa',cracha:1,triste:1})+[[216,C.coral,()=>roteador(246,94,.62)],[352,C.cobre,()=>monitor(380,92,70,'codigo')],[488,C.rosa,()=>torre(526,84,.6)]].map(q=>r(q[0],36,122,164,C.tinta,8)+r(q[0]+8,44,106,156,'#fff',4)+q[2]()+r(q[0]+8,168,106,32,q[1])).join(''),'Gestor em dúvida diante de três opções de curso'),
    contracapa:()=>`<svg viewBox="0 0 720 420" role="img" aria-label="Estudantes celebram ao fim da trilha">${trilha('M-20,380 H740',20)+l('M-20,380 H740',C.cobre2,5)+via(90,380,16)+via(630,380,16)+gente(180,180,.92,{pele:0,cab:'crespo',roupa:C.coral,calca:C.azul,pe:1,gesto:'acena',mochila:C.cobre})+gente(290,180,.92,{pele:3,cab:'longo',tom:'#5B2E14',roupa:'#fff',calca:C.tinta,pe:1,gesto:'segura'})+g(290,284,1,r(-24,-14,48,32,C.tinta,4)+r(-20,-10,40,24,C.menta,2))+gente(400,180,.92,{pele:1,cab:'curto',roupa:C.menta,calca:C.tinta,pe:1,mochila:C.rosa})+gente(516,162,1,{pele:2,cab:'coque',roupa:C.cobre,calca:C.tinta,pe:1,gesto:'acena',cracha:1,oculos:1})}</svg>`
  };
  // pequenas ilustrações das atividades
  const mini=t=>`<svg viewBox="0 0 150 120" aria-hidden="true">${t}</svg>`;
  Object.assign(D,{
    a_digitar:()=>mini(teclado(0,52,1)+r(34,6,82,34,'#fff',7)+p('M66,38 l8,14 l8,-14z','#fff')+`<text x="75" y="31" text-anchor="middle" font-family="Lexend,sans-serif" font-weight="700" font-size="22" fill="${C.lousa}">ção</text>`),
    a_pastas:()=>mini(pasta(4,8,.8)+pasta(30,36,.95,C.cobre2)+r(56,30,40,24,'#fff',3)),
    a_raiox:()=>mini(torre(10,2,.86)+c(96,56,33,C.ceu)+`<circle cx="96" cy="56" r="33" fill="none" stroke="${C.tinta}" stroke-width="8"/>`+l('M120,80 L140,102',C.tinta,11)+chip(84,44,24,C.lousa)),
    a_pesquisa:()=>mini(monitor(18,14,114,'texto')+c(104,66,20,C.menta)+l('M95,66 l7,8 l12,-15',C.lousa,5)),
    a_planilha:()=>mini(monitor(14,12,122,'planilha')),
    a_slides:()=>mini(r(10,8,130,82,C.tinta,6)+r(16,14,118,70,'#fff',3)+r(26,24,52,9,C.coral,3)+r(26,42,40,5,C.cinza,2)+r(26,52,34,5,C.cinza,2)+c(104,50,21,C.cobre)+p('M104,50 V29 A21,21 0 0 1 125,50z',C.azul)+l('M75,90 L60,114 M75,90 L90,114',C.tinta,5)),
    a_senha:()=>mini(l('M50,52 V36 a25,25 0 0 1 50,0 V52',C.chumbo,10)+r(32,50,86,62,C.cobre,10)+c(75,76,9,C.tinta)+r(71.5,78,7,18,C.tinta,3)),
    a_scratch:()=>mini(monitor(14,12,122,'blocos')),
    a_python:()=>mini(monitor(14,12,122,'codigo')),
    a_redes:()=>mini(roteador(20,34,1)),
    a_suporte:()=>mini(torre(16,4,.84)+chave(106,46,.9,28)),
    a_ia:()=>mini(chip(40,24,70,C.lousa)+c(62,54,7,C.cobre)+c(88,54,7,C.cobre)+l('M62,74 q13,10 26,0','#fff',4)),
  });
  return { desenhar:n=>(D[n]||(()=>''))(), nomes:Object.keys(D), cores:C };
})();
