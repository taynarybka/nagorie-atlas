// Original miniature herbarium. The silhouette and colour identify each ingredient.
function ingredientArt(n){
 const inks=['fff1d9','ed8c39','edbd4f','e9574b','d13a62','faf2de','8fd555','ffb62d','ff5448','70c289','f5bc40','72e1d0','ffad37','7d72ac','639563','d0dbe7','ffce98','77b950','c3895e','ffd552','de3756','eb5342','75abf7','c83f56','ff8832','ffd554','ff9c2a','d84974','c3f1fc','be89ff','d1e4c4','e7c7ab','6be5de','528fa4','c28150','c7a263','91b8ff','ff7338','68ce96','b29ddd','ea4947','ffd071','a7c257','cbd6e1'];
 const idx=matNames.indexOf(n),c='#'+(inks[idx]||'edd398'),p=(d,f=c,stroke='#071925',w=1.5)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+f+'"/>',o=(x,y,r,f=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="#0a1823" stroke-width="1.2"/>',gl=d=>p(d,'none','#fff9da',1.8);
 const leaves=p('M23 18Q9 17 10 5Q21 5 23 14Q23 3 35 3Q35 15 23 18Z','#80b961');
 let a;
 switch(idx){
 case 0:case 26:case 40:case 42:a=p('M3 36 11 25 15 26 22 14 29 18 32 25 38 26 45 37 26 41 13 40Z')+p('M3 36 18 31 24 33 32 25 38 26 45 37 26 41 13 40Z','#071b3430','none')+o(30,8,2)+o(15,13,2)+gl('M16 28l5-8m3 8 3-2m6 7 3-1');break;
 case 1:case 19:a=p('M27 16 26 4l5 8 6-10 1 9 8-1-12 11Z','#85c762')+p('M4 44 17 15Q22 9 30 16T32 29Z')+gl('M13 30l7-13m4 10 3 3m-11 0-2-2');break;
 case 2:a=p('M8 44 35 9','none',c,3)+[0,1,2].map(i=>'<g transform="translate('+i*7+' -'+9*i+')">'+p('M14 37Q3 34 8 22Q16 25 14 37ZM14 37Q26 39 28 30Q18 29 14 37Z')+'</g>').join('')+p('M32 13Q31 3 42 2Q43 10 32 13Z');break;
 case 3:case 27:case 35:a=leaves+p(idx===3?'M24 17C3 7 6 45 20 42L24 40C42 51 49 6 24 17Z':'M24 14C8 12 4 24 18 34L22 44 25 35 32 42 30 32C46 18 31 12 24 14Z')+gl('M13 26q0-6 6-6');break;
 case 4:case 12:case 23:a=leaves+o(16,24,9)+o(31,23,10)+o(24,34,9)+gl('M12 22l3-2m12 1 3-3m-11 15 4-3');break;
 case 5:case 30:a=p('M10 36Q4 14 25 11L23 16 33 6 44 3 40 21 32 22 37 25Q27 40 10 36Z')+p('M3 45 35 12','none','#897a60',2);break;
 case 6:case 24:case 28:a=p(idx===28?'M24 3Q18 14 11 25A14 14 0 1 0 37 25Z':'M6 23Q7 7 24 7T42 23Q45 40 24 41T6 23Z')+gl('M14 27q1-6 6-9')+(idx===24?p('M13 36 23 23 24 32 36 18 34 34 25 39Z','#e44329'):o(28,32,2,'#fff6'));break;
 case 7:a=[[15,15],[32,15],[23.5,29]].map(([x,y])=>'<g transform="translate('+x+' '+y+')">'+p('M0-10 8-5 8 5 0 10-8 5-8-5Z')+o(0,0,4,'#a9641a')+'</g>').join('');break;
 case 8:case 22:case 37:case 41:a=p('M23 43V26M23 40Q11 39 9 32Q21 30 23 40M24 36Q30 24 39 31Z','#58ab67','#58ab67',2)+[0,72,144,216,288].map(d=>'<g transform="rotate('+d+' 23 18)">'+o(23,9,7)+'</g>').join('')+o(23,18,5,'#ffde72');break;
 case 9:case 14:case 38:a=[-34,0,34].map(d=>'<g transform="rotate('+d+' 24 39)">'+p('M24 43Q9 23 24 5Q39 23 24 43Z')+gl('M24 35V19')+'</g>').join('');break;
 case 10:a=p('M32 21 45 12 43 33 32 28Z')+p('M7 16 6 9 15 12 20 5 24 12 36 8 35 18 41 25 34 30 35 39 24 36 16 43 12 35 4 32 6 23 2 19Z')+o(15,21,5,'white')+o(14,21,2,'#1b2432')+gl('M10 28q8 6 17 2');break;
 case 11:case 29:case 33:a=p('M10 33 6 13 17 19 24 3 32 12 30 22 43 14 38 35 23 44Z')+p('M10 33 17 19 23 44 30 22 38 35 23 44Z','#00144366','none')+gl('M19 19l5-11 2 8m5 10 7-5');break;
 case 13:case 32:a=p('M15 31C-5 7 36-9 38 19L33 32 42 39 28 36 21 46 21 36 10 39Z')+gl('M14 21q-1-8 7-10M25 35l-1 5');break;
 case 15:case 25:case 43:a=p('M4 25 21 11 39 14 44 27 26 39 5 35Z')+p('M4 25 24 28 39 14 44 27 26 39 5 35Z','#0a173240','none')+gl('M9 24l14 2 12-10');break;
 case 16:a=p('M25 42C-4 42 0 5 24 5S48 38 27 34Q13 33 16 22Q19 11 29 17Q35 22 27 25L34 42Z')+gl('M10 21Q14 5 30 11');break;
 case 17:a=p('M25 25 39 10A20 17 0 1 0 43 29Z')+gl('M9 25Q8 16 20 12');break;
 case 18:case 21:case 39:a=p('M19 19H29L32 41Q26 45 16 42Z','#ecd5ac')+p('M3 26C4-1 40-3 45 26Q25 32 3 26Z')+o(15,18,4,'#ffebc5')+o(26,11,3,'#ffebc5')+o(33,22,3,'#ffebc5');break;
 case 20:a=p('M2 25Q23-6 46 25Q23 51 2 25Z','#ffcfaf')+o(24,24,12)+o(24,24,6,'#281327')+o(20,19,3,'white');break;
 case 31:a=p('M17 7C15-1 33 1 30 11L27 25C47 34 36 42 29 39Q23 47 17 41C3 44 4 28 16 25Z')+o(21,32,6,'#ac705b')+gl('M20 9v9');break;
 case 34:a=p('M4 9 15 4Q22 15 33 5L44 10 36 21 41 36 33 44Q23 35 13 43L5 35 12 23Z')+gl('M11 10l5 5m15 17 3 4');break;
 case 36:a=p('M32 4A20 20 0 1 0 44 32Q13 34 32 4Z')+p('M36 8 38 15 45 17 38 19 36 26 34 19 27 17 34 15Z','#feebac');break;
 default:a=o(24,24,17)
 }
 return '<i class="mat"><svg viewBox="0 0 48 48" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+a+'</svg></i>'
}
const matNames=[...new Set(manual.concat(autoMix).flatMap(e=>e.ing))];
