/* Old Kraft · logros de tonelaje con animales (etapa 5)
   Archivo independiente: calcula el tonelaje con el mismo criterio que ya usa la app y dibuja la página de logros del PDF.
   Las ilustraciones son vectoriales originales (mismo estilo plano, sin emojis ni fotos), nítidas a cualquier tamaño. */
(function(){
 if(window.__okLogros)return;window.__okLogros=1;
 /* ======= ESCALA DE ANIMALES · se puede editar aquí =======
    [tonelaje histórico mínimo en kg, nombre]. Mantén los valores en orden ascendente. */
 var ANIMALES=[[100,'Gato'],[250,'Zorro'],[500,'Perro'],[750,'Lobo'],[1000,'León'],[1500,'Tigre'],[2000,'Gorila'],[3000,'Jaguar'],[5000,'Cocodrilo'],[7500,'Tiburón blanco'],[10000,'Oso grizzly'],[15000,'Caballo'],[20000,'Bisonte'],[30000,'Rinoceronte'],[40000,'Hipopótamo'],[50000,'Elefante africano'],[75000,'Orca'],[100000,'Tiranosaurio Rex']];
 window.OK_ANIMALES=ANIMALES;
 /* ======= Ilustraciones (caja de 100 × 100) ======= */
 function E(cx,cy,rx,ry,rot){rot=rot||0;var k=.5523,c=Math.cos(rot*Math.PI/180),s=Math.sin(rot*Math.PI/180);function p(x,y){return (cx+x*c-y*s).toFixed(1)+' '+(cy+x*s+y*c).toFixed(1)}
  return 'M'+p(rx,0)+'C'+p(rx,k*ry)+' '+p(k*rx,ry)+' '+p(0,ry)+'C'+p(-k*rx,ry)+' '+p(-rx,k*ry)+' '+p(-rx,0)+'C'+p(-rx,-k*ry)+' '+p(-k*rx,-ry)+' '+p(0,-ry)+'C'+p(k*rx,-ry)+' '+p(rx,-k*ry)+' '+p(rx,0)+'Z'}
 function T(a){return 'M'+a.map(function(q){return q[0]+' '+q[1]}).join('L')+'Z'}
 function tri(x,y,w,h){return T([[x-w/2,y],[x+w/2,y],[x,y+h]])}
 var W='#fbf6ec',K='#17120d';
 function eye(x,y,r,c){return [['f',c||K,E(x,y,r,r*1.08),1],['f',W,E(x+r*.35,y-r*.38,r*.38,r*.38),1]]}
 var ART=[];
 /* 0 Gato */
 ART[0]=[['f','#8f98a3',T([[21,42],[22,9],[47,27]]),1],['f','#e8a3b0',T([[27,37],[28,19],[41,29]]),1],['f','#9aa3ae',E(50,57,31,27)],
  ['s','#6a7480',2.4,'M50 31L50 41M42 32L43 40M58 32L57 40'],['f','#dde2e7',E(50,68,13,9)],['f','#dde2e7',E(39,67,10,8),1],
  ['f','#a8d46f',E(36.5,54,6.4,5.4),1],['f',K,E(36.5,54,1.9,4.8),1],['f',W,E(38.4,52,1.3,1.3),1],['f','#e58aa0',T([[46,63],[54,63],[50,68]])],
  ['s','#5b636d',1.5,'M50 68L50 71C47 74 44 73 43 71',1],['s','#f4f6f8',1,'M29 66L9 61M29 69L9 70M29 72L11 79',1]];
 /* 1 Zorro */
 ART[1]=[['f','#e0661c',T([[17,46],[21,5],[47,29]]),1],['f','#2a1b14',T([[20,26],[21,5],[34,17]]),1],['f','#f6dcc0',T([[26,39],[27,19],[39,30]]),1],
  ['f','#e8671f','M17 52C17 33 35 27 50 27C65 27 83 33 83 52C83 63 67 78 50 95C33 78 17 63 17 52Z'],
  ['f','#fbf1e4','M50 95C39 83 22 67 19 57C29 60 40 57 50 62C60 57 71 60 81 57C78 67 61 83 50 95Z'],
  ['f',K,E(50,92,4.4,3.2)],['f',K,E(36,49,4.4,3.2,-16),1],['f',W,E(37.4,48,1.2,1.1),1],['s','#2a1b14',1.8,'M26 41C32 38 38 39 43 42',1]];
 /* 2 Perro */
 ART[2]=[['f','#6e4223','M25 28C9 31 7 58 13 73C22 77 31 62 33 40Z',1],['f','#c68a4e',E(50,52,27,26)],['f','#e4b279','M50 28C44 38 45 48 50 53C55 48 56 38 50 28Z'],
  ['f','#f1dcc0',E(50,67,16,13)],['f','#8b5a2b',E(37,47,7,6.5),1],['f',K,E(37.5,47.5,3.8,4.2),1],['f',W,E(38.8,46.2,1.3,1.3),1],
  ['f','#e5758b',E(50,77,5.2,5)],['f',K,E(50,62,6.4,4.4)],['f',W,E(48.4,60.6,1.5,1),0],['s',K,1.6,'M50 66L50 72C46 76 41 75 38 72',1]];
 /* 3 Lobo */
 ART[3]=[['f','#5a6470',T([[21,43],[23,5],[45,26]]),1],['f','#1f252c',T([[27,37],[28,16],[39,27]]),1],
  ['f','#7d8893','M20 50C20 32 36 26 50 26C64 26 80 32 80 50C80 64 68 78 56 90L44 90C32 78 20 64 20 50Z'],
  ['f','#7d8893',T([[20,56],[8,66],[24,70]]),1],['f','#5a6470',T([[44,26],[56,26],[50,52]])],
  ['f','#dde3e9','M50 54C42 54 36 62 38 74C40 84 46 91 50 91C54 91 60 84 62 74C64 62 58 54 50 54Z'],
  ['f','#f2c230',E(36,48,4.8,3.2,12),1],['f',K,E(36.4,48,1.4,2.7),1],['f',K,E(50,88,5.6,3.8)],['s',K,1.4,'M50 91L50 94',0]];
 /* 4 León */
 (function(){var l=[];for(var a=0;a<360;a+=24){var r=a*Math.PI/180;l.push(['f','#8a4a17',E(50+37*Math.cos(r),52+37*Math.sin(r),12.5,12.5)])}
  ART[4]=l.concat([['f','#a2601f',E(50,52,38,38)],['f','#d99a3b',E(27,28,8.5,8.5),1],['f','#8a4a17',E(27,29,4.2,4.2),1],['f','#e8b04f',E(50,55,25,28)],
  ['f','#f6dfae',E(50,67,15,12)],['f','#5b2f1c','M43 58C43 56 46 55 50 55C54 55 57 56 57 58C57 61 53 66 50 66C47 66 43 61 43 58Z'],
  ['f',K,E(40,47,3.6,3.8),1],['f',W,E(41,45.8,1.2,1.2),1],['s','#5b2f1c',1.6,'M50 66L50 69C46 73 42 72 41 69',1],['s','#7a4217',2.2,'M33 40C37 37 41 38 44 41',1]])})();
 /* 5 Tigre */
 ART[5]=[['f','#e9791f',E(24,28,9.5,9.5),1],['f','#f8e6cc',E(24,29,4.6,4.6),1],['f','#ee7d1f','M17 50C17 30 33 22 50 22C67 22 83 30 83 50C83 70 67 89 50 89C33 89 17 70 17 50Z'],
  ['f','#fff3e0',E(32,67,12,10),1],['f','#fff3e0',E(50,69,13,11)],['f','#fff3e0',E(38,46,7,4),1],
  ['f',K,T([[43,22],[47,37],[50,27],[53,37],[57,22]])],['f',K,T([[17,45],[31,48],[18,54]]),1],['f',K,T([[18,58],[31,59],[22,67]]),1],['f',K,T([[25,33],[34,40],[23,42]]),1],
  ['f','#e8c13b',E(38,50,4.4,3.8),1],['f',K,E(38,50,1.6,3.4),1],['f','#e8798c',T([[45,61],[55,61],[50,67]])],['s',K,1.7,'M50 67L50 72C46 76 42 75 41 72',1]];
 /* 6 Gorila */
 ART[6]=[['f','#1e2228',E(21,50,5.5,7.5),1],['f','#2b2f36','M26 38C26 14 40 8 50 8C60 8 74 14 74 38C74 46 70 52 66 56L34 56C30 52 26 46 26 38Z'],
  ['f','#3a3f47',E(50,60,24,29)],['f','#1b1e23','M27 46C36 39 64 39 73 46L73 52C64 47 36 47 27 52Z'],['f','#5a5f68',E(50,72,18,15)],
  ['f','#14161a',E(44.5,66,2.4,1.7),1],['s','#14161a',2,'M40 79C46 83 54 83 60 79'],['f','#8a5a2b',E(39,54,3.4,3.2),1],['f',K,E(39,54,2,2),1],['f',W,E(39.8,53,1,1),1],
  ['s','#4b5059',1.6,'M36 24C44 20 56 20 64 24']];
 /* 7 Jaguar */
 (function(){var l=[['f','#e6b03a',E(24,28,9,9),1],['f','#5a3a14',E(24,29,4.4,4.4),1],['f','#e9b43d','M17 50C17 30 33 22 50 22C67 22 83 30 83 50C83 70 67 89 50 89C33 89 17 70 17 50Z'],
   ['f','#f7e6bb',E(50,69,14,11)],['f','#f7e6bb',E(33,66,9,8),1]];
  [[36,33],[50,29],[26,45],[31,60]].forEach(function(p){l.push(['s','#2b1d17',2.4,E(p[0],p[1],4.2,3.4),1]);l.push(['f','#2b1d17',E(p[0],p[1],1,1),1])});
  l.push(['f','#a7d65e',E(38,50,4.4,3.8),1],['f',K,E(38,50,1.6,3.4),1],['f','#3a2417',T([[45,61],[55,61],[50,67]])],['s','#2b1d17',1.7,'M50 67L50 72C46 76 42 75 41 72',1]);ART[7]=l})();
 /* 8 Cocodrilo (perfil) */
 (function(){var l=[['f','#3b1418','M5 50L22 54L52 58L86 60L86 63L52 63L20 59L5 56Z'],
   ['f','#4a8530','M6 57L20 59L52 63L88 63C93 63 97 69 95 75C91 83 78 87 66 85L40 79L14 69C8 65 6 61 6 57Z'],
   ['f','#5a9a3c','M4 44C4 40 10 38 20 38L52 36C58 28 68 24 78 26C90 28 96 38 96 48C96 54 92 58 86 58L52 56L20 52C10 51 4 49 4 44Z'],
   ['s','#8cc468',2.2,'M9 41L50 38'],['f','#4a8530',E(72,32,9,7)],['f','#f2c230',E(72,31,4.6,3.6)],['f',K,E(72.6,31,1.1,3.1)],['f','#4a8530',E(10,41,3.2,2.4)],['f','#1c2a14',E(10,41,1.4,1)]];
  for(var x=12;x<=48;x+=6)l.push(['f',W,tri(x,52+(x-12)*.09,3.4,4.6)]);for(var x2=18;x2<=52;x2+=7)l.push(['f',W,T([[x2-1.8,60+(x2-18)*.05],[x2+1.8,60+(x2-18)*.05],[x2,55.5+(x2-18)*.05]])]);
  l.push(['s','#3a6b24',2.2,'M60 40L66 36M70 52L78 48M82 44L88 46']);ART[8]=l})();
 /* 9 Tiburón blanco (perfil) */
 (function(){var l=[['f','#5d7084','M54 35C58 19 66 10 72 7C70 18 72 28 76 37Z'],['f','#6f8296','M4 56C16 42 38 34 62 34C80 34 94 46 96 56C80 54 50 56 4 56Z'],
   ['f','#eef3f7','M4 56C26 61 70 61 96 56C90 68 76 77 58 77C34 77 14 69 4 56Z'],['f','#5d7084','M40 62C36 73 30 81 22 86C36 84 50 75 55 66Z'],
   ['s','#2b3945',2,'M6 58C20 66 34 68 46 66'],['s','#586b7e',1.6,'M45 45L43 56M50 44L48 56M55 44L53 56'],['f','#0f141a',E(19,52,3,3)],['f',W,E(20,51,1,1)]];
  [[10,60.5],[16,63.5],[22,65.6],[28,66.8],[34,67.2],[40,66.8],[45,66.2]].forEach(function(p){l.push(['f',W,T([[p[0]-1.7,p[1]],[p[0]+1.7,p[1]],[p[0],p[1]+4]])])});ART[9]=l})();
 /* 10 Oso grizzly */
 ART[10]=[['f','#6b4426',E(24,28,9.5,9.5),1],['f','#a07a52',E(24,29,4.8,4.8),1],['f','#7a4e2d',E(50,54,31,29)],['f','#a97a4a',E(50,38,12,6)],['f','#c9a679',E(50,67,15,12)],
  ['f',K,E(50,60,6.4,4.4)],['f',W,E(48.4,58.7,1.5,1)],['s',K,1.6,'M50 64L50 70C46 74 42 73 40 70',1],['f',K,E(36,48,3.5,3.7),1],['f',W,E(37,46.8,1.2,1.2),1],
  ['s','#5a3519',3,'M29 41C33 39 38 39 41 41',1],['s','#a77b52',1.6,'M24 58L19 61M26 65L21 69M28 71L24 76',1]];
 /* 11 Caballo (perfil) */
 ART[11]=[['f','#33200f','M56 4C80 6 94 30 92 64L92 100L58 100C66 70 58 40 44 24Z'],['f','#a8683a','M17 73C13 62 22 48 36 36C44 28 52 22 60 14L72 22C70 40 66 56 70 76C70 87 64 91 54 93L30 91C22 89 20 81 17 73Z'],
  ['f','#a8683a',T([[58,17],[63,0],[70,19]])],['f','#33200f',T([[61,15],[64,5],[67,17]])],['f','#f3e8d8','M44 30C40 42 32 56 26 66L32 71C40 61 48 47 51 33Z'],
  ['f','#c9925f',E(26,77,9.5,10.5,-20)],['f','#2a1a10',E(22,79,2.3,3.2,-20)],['f','#1a1008',E(50,40,3.6,3.6)],['f',W,E(51,38.8,1.1,1.1)],['s','#33200f',2.6,'M50 19C44 27 42 36 44 45'],['s','#6e4222',1.8,'M18 86C26 90 34 90 42 88']];
 /* 12 Bisonte (frente) */
 (function(){var l=[['f','#e8dcc0','M24 46C11 42 6 29 12 17C14 30 22 35 31 38Z',1],['f','#4a2c17',E(50,46,40,36)]];
  for(var a=200;a<=340;a+=18){var r=a*Math.PI/180;l.push(['f','#4a2c17',tri(50+39*Math.cos(r),46+35*Math.sin(r),9,0.1)])}
  l.push(['f','#6b4423','M31 36C31 28 40 25 50 25C60 25 69 28 69 36L67 70C65 85 58 91 50 91C42 91 35 85 33 70Z'],['f','#3a2412',E(50,78,13.5,11)],['f','#14100a',E(44.5,78,2.3,2),1],
   ['f','#4a2c17','M39 88C41 99 46 101 50 101C54 101 59 99 61 88Z'],['f','#14100a',E(38,48,3.2,3.2),1],['f',W,E(38.9,47.2,1,1),1],['s','#2f1b0d',2.6,'M31 42C35 40 39 41 42 43',1],['s','#3a2412',2,'M43 30C46 34 46 40 44 46M57 30C54 34 54 40 56 46']);ART[12]=l})();
 /* 13 Rinoceronte (perfil) */
 ART[13]=[['f','#8a909a','M12 66C10 56 18 50 30 48L44 44C52 36 64 30 78 32C90 36 94 50 92 64C90 76 82 82 70 82L40 82C26 82 14 76 12 66Z'],
  ['f','#e0d8c8','M16 57C13 41 18 28 27 17C28 30 31 42 37 53Z'],['f','#cfc6b4','M33 51C32 43 36 36 41 33C41 40 41 46 43 51Z'],['f','#6f7580','M70 35C70 23 76 17 83 14C83 23 83 31 81 37Z'],
  ['f',K,E(58,53,3.1,3.1)],['f',W,E(59,52,1,1)],['f','#4a4f58',E(18,67,2.8,2)],['s','#6f7580',1.7,'M66 46C72 54 72 66 66 74M76 50C82 58 82 68 76 74'],['s','#4a4f58',1.8,'M14 73C24 77 34 77 44 75']];
 /* 14 Hipopótamo (frente) */
 ART[14]=[['f','#6f6a78',E(26,28,6.5,7.5),1],['f','#7d7888','M14 56C14 36 30 30 50 30C70 30 86 36 86 56C86 66 80 70 80 70L80 82C80 90 70 93 50 93C30 93 20 90 20 82L20 70C20 70 14 66 14 56Z'],
  ['f','#7d7888',E(34,34,8,7),1],['f',K,E(34,34,3.4,3.4),1],['f',W,E(35,33,1.1,1.1),1],['f','#a39cb0',E(50,72,28,20)],['f','#3a3544',E(40,66,3.4,2.6),1],
  ['s','#3a3544',2,'M26 79C38 85 62 85 74 79'],['f',W,T([[39,82],[44,82],[41.5,89]]),1],['f','#f3ecd8',T([[33,81],[37,81],[35,87]]),1]];
 /* 15 Elefante africano (frente) */
 ART[15]=[['f','#8f9aa8',E(17,48,17,23),1],['f','#c9a5a8',E(19.5,50,10.5,16),1],['f','#a3adb9',E(50,46,25,28)],['f','#a3adb9','M41 54L59 54C61 70 59 88 53 96C49 101 42 97 46 90C48 82 46 70 41 54Z'],
  ['s','#8d97a4',1.5,'M43 66L57 66M44 74L57 74M45 82L56 82'],['f','#f4efe2','M37 64C30 75 30 85 38 91C36 81 38 73 43 66Z',1],['f',K,E(40,44,2.9,3.1),1],['f',W,E(41,43,.9,.9),1],
  ['s','#8d97a4',1.6,'M38 33C45 30 55 30 62 33M44 38C48 36 52 36 56 38']];
 /* 16 Orca (perfil) */
 ART[16]=[['f','#1b222c','M52 38C56 20 62 8 66 2C68 16 70 28 74 40Z'],['f','#1b222c','M4 58C14 46 34 38 58 38C78 38 92 46 98 58C86 66 70 72 56 74C34 76 14 70 4 58Z'],
  ['f','#f6f8fa','M10 62C28 68 50 70 70 66C62 72 54 74 40 74C28 74 16 70 10 62Z'],['f','#f6f8fa',E(33,48,8.5,3.6,-12)],['f','#9aa3ad',E(62,41.5,9,3.2,-8)],
  ['f','#1b222c','M34 66C30 78 24 86 16 91C30 89 44 81 50 70Z'],['f','#f6f8fa',E(24,54,2.7,2.7)],['f',K,E(24.4,54,1.3,1.3)],['s','#9aa3ad',1.5,'M6 58C14 62 24 64 34 64']];
 /* 17 Tiranosaurio Rex (perfil) */
 (function(){var l=[['f','#4a1620','M7 47L24 49L58 55L92 55L92 59L10 59L7 52Z'],['f','#8f5a2e','M10 58L58 58L92 58C86 72 72 82 56 80L26 72C16 68 10 64 10 58Z'],
   ['f','#b0703a','M6 38C6 28 16 24 28 24L52 20C62 12 78 12 88 22C96 30 98 44 92 54L58 54L24 48C12 46 6 44 6 38Z'],
   ['s','#d9a066',2.2,'M22 71L56 77'],['s','#5a3418',2.4,'M60 36L70 44M66 31L77 40M72 28L82 35'],['f','#3a2210',E(12,35,2.5,1.8)],['f','#f2b21d',E(66,29,4.8,4.2)],['f',K,E(67,29,1.4,3.7)],['s','#5a3418',3,'M58 23C64 21 74 23 79 29']];
  for(var x=12;x<=56;x+=7)l.push(['f',W,tri(x,46.5+(x-10)*.17,4.2,5)]);for(var y=16;y<=56;y+=8)l.push(['f',W,T([[y-2,58],[y+2,58],[y,53.8]])]);ART[17]=l})();
 /* ======= Dibujo ======= */
 function parse(d){var o=[],re=/([MLCZ])([^MLCZ]*)/g,m;while((m=re.exec(d))){var t=m[2].trim();o.push([m[1]].concat(t?t.split(/[\s,]+/).map(Number):[]))}return o}
 function mir(sg){return sg.map(function(s){var r=[s[0]];for(var i=1;i<s.length;i+=2){r.push(100-s[i]);r.push(s[i+1])}return r})}
 var CACHE={};
 function layers(i){if(CACHE[i])return CACHE[i];var o=[];ART[i].forEach(function(L){var s=L[0]==='f',col=L[1],w=s?0:L[2],d=s?L[2]:L[3],mf=s?L[3]:L[4],sg=parse(d);
   o.push({f:s,c:col,w:w,s:sg});if(mf)o.push({f:s,c:col,w:w,s:mir(sg)})});return CACHE[i]=o}
 var LOCK='#2b323d',BGS={6:'#33433a',9:'#2b4d68',16:'#27506e'};function bgc(i,locked){return locked?'#161b22':(BGS[i]||'#232a34')}
 function svgPath(sg){return sg.map(function(s){return s[0]+s.slice(1).join(' ')}).join('')}
 window.okAnimalSvg=function(i,locked,uid){var cl='ok'+(uid||i),h='<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+cl+'"><circle cx="50" cy="50" r="47"/></clipPath></defs><circle cx="50" cy="50" r="49" fill="'+(locked?'#343c48':'#ff8a1f')+'"/><circle cx="50" cy="50" r="47" fill="'+bgc(i,locked)+'"/><g clip-path="url(#'+cl+')">';
  layers(i).forEach(function(L){var c=locked?LOCK:L.c;h+=L.f?'<path d="'+svgPath(L.s)+'" fill="'+c+'"/>':'<path d="'+svgPath(L.s)+'" fill="none" stroke="'+c+'" stroke-width="'+L.w+'" stroke-linecap="round" stroke-linejoin="round"/>'});
  return h+'</g></svg>'};
 /* PDF: se usa la primitiva P.raw (una línea añadida al motor PDF) */
 function hx(h,st){var n=parseInt(h.slice(1),16);return (((n>>16)&255)/255).toFixed(3)+' '+(((n>>8)&255)/255).toFixed(3)+' '+((n&255)/255).toFixed(3)+(st?' RG':' rg')}
 function fx(n){return String(Math.round(n*100)/100)}
 window.okAnimalPdf=function(P,i,cx,cy,r,locked){var H=P.H,sc=r*2/100,X0=cx-r,Y0=cy-r;
  function X(x){return fx(X0+x*sc)}function Y(y){return fx(H-(Y0+y*sc))}
  function cpath(ccx,ccy,rr){var k=.5523*rr,a=ccx,b=H-ccy;return fx(a+rr)+' '+fx(b)+' m '+fx(a+rr)+' '+fx(b+k)+' '+fx(a+k)+' '+fx(b+rr)+' '+fx(a)+' '+fx(b+rr)+' c '+fx(a-k)+' '+fx(b+rr)+' '+fx(a-rr)+' '+fx(b+k)+' '+fx(a-rr)+' '+fx(b)+' c '+fx(a-rr)+' '+fx(b-k)+' '+fx(a-k)+' '+fx(b-rr)+' '+fx(a)+' '+fx(b-rr)+' c '+fx(a+k)+' '+fx(b-rr)+' '+fx(a+rr)+' '+fx(b-k)+' '+fx(a+rr)+' '+fx(b)+' c h'}
  function circ(ccx,ccy,rr,col){return hx(col,0)+' '+cpath(ccx,ccy,rr)}
  function pth(sg){return sg.map(function(s){var q=s[0],n=s.slice(1),o='';if(q==='Z')return 'h';for(var j=0;j<n.length;j+=2)o+=X(n[j])+' '+Y(n[j+1])+' ';return o+(q==='M'?'m':q==='L'?'l':'c')}).join(' ')}
  P.raw('q '+circ(cx,cy,r,locked?'#343c48':'#ff8a1f')+' f');P.raw(circ(cx,cy,r*.94,bgc(i,locked))+' f');P.raw(cpath(cx,cy,r*.94)+' W n');
  layers(i).forEach(function(L){var c=locked?LOCK:L.c;if(L.f)P.raw(hx(c,0)+' '+pth(L.s)+' f');else P.raw(hx(c,1)+' '+fx(L.w*sc)+' w 1 J 1 j [] 0 d '+pth(L.s)+' S')});
  P.raw('Q')};
 /* ======= Tonelaje (criterio de la app: kg × repeticiones en ejercicios con peso o lastre registrado) ======= */
 function ton(l){if(!l||(l.type!=='peso'&&l.type!=='lastre'))return 0;var t=0;serOf(l).forEach(function(a){var k=+a[0],r=+a[1];if(k>0&&r>0)t+=k*r});return t}
 window.okTonelaje=function(s,e){var seen={},hist=0,mes=0;(S.logs||[]).forEach(function(l){if(!l||!l.d||!l.ex||l.d>e)return;var key=l.d+'|'+l.ex+'|'+(l.mod||'');seen[key]=l});
  Object.keys(seen).forEach(function(k){var l=seen[k],t=ton(l);hist+=t;if(l.d>=s&&l.d<=e)mes+=t});return{hist:Math.round(hist),mes:Math.round(mes)}};
 window.okNivel=function(t){var u=-1,i;for(i=0;i<ANIMALES.length;i++)if(t>=ANIMALES[i][0])u=i;
  var nx=u+1<ANIMALES.length?u+1:-1,base=u>=0?ANIMALES[u][0]:0;return{u:u,nx:nx,base:base,meta:nx>=0?ANIMALES[nx][0]:null,falta:nx>=0?ANIMALES[nx][0]-t:0,pct:nx>=0?Math.max(0,Math.min(1,(t-base)/(ANIMALES[nx][0]-base))):1}};

 /* ======= Página de logros dentro del PDF del alumno ======= */
 function mil(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
 var CIERRE=['¡Tu esfuerzo está dando resultados!','¡Cada sesión te acerca al siguiente nivel!','¡Tu constancia se nota en cada kilo!','¡Sigue así, tu progreso es real!'];
 window.okLogrosPdf=function(P,m){
  var W=P.W,H=P.H,mx=36,cw=W-2*mx,ORG='#ff8a1f',INK='#f2f4ef',MU='#9aa1ad',LN='#2a2f38',BG='#141820',BGP='#0b0d10',HD='#1a1f27';
  var dep=(typeof esDep==='function')?esDep():true,T=window.okTonelaje(m.s,m.e),nv=window.okNivel(T.hist),A=window.OK_ANIMALES;
  function tr(t){return dep?String(t):fr(String(t))}
  function tw(t,z,b){return PDFX.tw(tr(t),z,b)}
  function wrapT(t,w,z,b){var out=[],cur='';String(t).split(/\s+/).forEach(function(wd){var q=cur?cur+' '+wd:wd;if(tw(q,z,b)<=w||!cur)cur=q;else{out.push(cur);cur=wd}});if(cur)out.push(cur);return out}
  var unl=nv.u>=0,nombre=unl?A[nv.u][1]:'Sin animal todavía',sig=nv.nx>=0?A[nv.nx][1]:null;
  P.page();P.rect(0,0,W,H,BGP);P.rect(mx,22,cw,2,ORG);
  var y=36;P.rect(mx,y,4,32,ORG);P.text(mx+12,y+17,'OLD KRAFT',20,{b:1});P.text(mx+12,y+29,'STRENGTH IS BUILT',6.5,{b:1,c:ORG});
  P.text(W-mx,y+14,'Logros de tonelaje',12,{b:1,al:'r'});P.text(W-mx,y+28,(m.name||'Alumno')+' · '+fmt(m.s)+' – '+fmt(m.e),8,{c:MU,al:'r'});
  /* Tarjeta principal */
  y=96;var ch=252;P.rect(mx,y,cw,ch,BG,LN);P.rect(mx,y,4,ch,ORG);
  var bx=mx+118,by=y+ch/2,br=88;
  if(unl)window.okAnimalPdf(P,nv.u,bx,by,br,false);else window.okAnimalPdf(P,0,bx,by,br,true);
  var rx=mx+232,rw=cw-232-18;
  P.text(rx,y+38,unl?'ANIMAL DESBLOQUEADO':'PRIMER LOGRO POR DESBLOQUEAR',8.5,{b:1,c:ORG});
  var nm=unl?nombre.toUpperCase():'GATO',fz=28;while(fz>14&&tw(nm,fz,1)>rw)fz-=1;
  P.text(rx,y+38+8+fz*.82,nm,fz,{b:1});
  var msg=unl?'Has movilizado un total de '+mil(T.hist)+' kg. '+CIERRE[nv.u%CIERRE.length]:'Has movilizado '+mil(T.hist)+' kg hasta ahora. Con 100 kg desbloqueas tu primer animal: el Gato.';
  var ty=y+38+8+fz*.82+22;wrapT(msg,rw,10.5,0).slice(0,4).forEach(function(ln,i){P.text(rx,ty+i*14,ln,10.5,{c:INK})});
  var py=y+ch-82;
  if(sig){P.text(rx,py,'Siguiente objetivo: '+sig,10.5,{b:1});
   P.rect(rx,py+10,rw,10,'#232a34',LN);if(nv.pct>0)P.rect(rx,py+10,Math.max(3,rw*nv.pct),10,ORG);
   P.text(rx,py+36,'Progreso hacia el siguiente nivel: '+mil(T.hist-nv.base)+' / '+mil(nv.meta-nv.base)+' kg',8.5,{c:INK});
   P.text(rx+rw,py+36,Math.round(nv.pct*100)+'%',8.5,{b:1,c:ORG,al:'r'});
   P.text(rx,py+50,'Te faltan '+mil(nv.falta)+' kg para desbloquear: '+sig,8.5,{c:MU})}
  else{P.text(rx,py,'¡Nivel máximo alcanzado!',10.5,{b:1,c:ORG});P.text(rx,py+16,'Has desbloqueado todos los animales de la colección.',8.5,{c:MU})}
  /* Tonelaje mensual e histórico */
  y=y+ch+14;var tw2=(cw-12)/2;
  [['Tonelaje histórico',T.hist,'Acumulado desde que empezaste en Old Kraft. Con este valor se desbloquean los animales.'],['Tonelaje del mes',T.mes,'Del '+fmt(m.s)+' al '+fmt(m.e)+'. Cambiar de mes no reinicia tus logros.']].forEach(function(q,i){
   var x=mx+i*(tw2+12);P.rect(x,y,tw2,78,HD,LN);P.text(x+12,y+17,q[0],9,{b:1,c:MU});
   P.text(x+12,y+46,mil(q[1]),24,{b:1,c:i?INK:ORG});P.text(x+12+tw(mil(q[1]),24,1)+6,y+46,'kg',10,{b:1,c:MU});
   wrapT(q[2],tw2-24,7.5,0).slice(0,2).forEach(function(ln,k){P.text(x+12,y+60+k*9,ln,7.5,{c:MU})})});
  /* Colección */
  y+=78+16;P.rect(mx,y,3,13,ORG);P.text(mx+10,y+11,'Colección de logros',12,{b:1});y+=19;P.line(mx,y,W-mx,y,LN,.6);y+=14;
  var cols=6,cell=cw/cols,pitch=88,r=26;
  A.forEach(function(a,i){var c=i%cols,rw2=Math.floor(i/cols),cx=mx+cell*c+cell/2,cy=y+r+rw2*pitch,on=i<=nv.u;
   window.okAnimalPdf(P,i,cx,cy,r,!on);
   P.text(cx,cy+r+11,a[1],7.5,{b:1,c:on?INK:'#6b7380',al:'c'});
   P.text(cx,cy+r+21,mil(a[0])+' kg',7,{c:i===nv.u?ORG:MU,al:'c'});
   if(i===nv.u)P.text(cx,cy+r+30,'ACTUAL',6.5,{b:1,c:ORG,al:'c'})});
  var ny=y+3*pitch+4;
  wrapT('La comparación con animales es simbólica y motivacional, no una equivalencia científica exacta. El tonelaje suma kg × repeticiones de los ejercicios con peso o lastre registrados; los ejercicios sin carga registrada no suman.',cw,7.5,0).forEach(function(ln,k){P.text(mx,ny+k*10,ln,7.5,{c:MU})})};
})();
