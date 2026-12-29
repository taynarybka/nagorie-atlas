const icons={
road:'M7 3L2 21M17 3L22 21M12 3V6M12 10V13M12 17V21',
giant:'M3 9L1 3L7 6H17L23 3L21 9L19 10V17L12 22L5 17V10ZM8 10H10M14 10H16M8 15L12 13L16 15M12 16V19',
castle:'M2 21V10H7V14H9V7H15V14H17V10H22V21ZM2 10L4.5 5L7 10M9 7L12 1L15 7M17 10L19.5 5L22 10M10 21V18a2 2 0 0 1 4 0v3M12 9v2M5 14v2M19 14v2',
town:'M2 11L7 6L12 11M4 10V21H20V8M7 21V16H10V21M13 21V7L17 2L22 8H13M16 11V13M16 16V17',
house:'M2 12L12 3L22 12M5 10V21H19V10M10 21V14H14V21M16 6V3H19V9',
place:'M12 2C4 2 2 9 6 15L12 22L18 15C22 9 20 2 12 2ZM12 6L13 9L16 10L13 11L12 14L11 11L8 10L11 9Z',
nature:'M9 21V18H2L6 13H3L7 8H5L10 2L15 8H13L17 13H14L18 18H11V21M18 5L22 11H20L23 16H19',
tree:'M12 2L5 10H8L3 15H7L2 20H22L17 15H21L16 10H19ZM12 20V23',
fire:'M13 2C15 9 7 9 10 14C7 14 6 10 6 10C-2 23 19 27 20 15C20 11 18 7 13 2ZM12 22C7 19 14 17 13 13C17 17 17 20 12 22Z',
train:'M5 16V6Q5 3 8 3H16Q19 3 19 6V16Q19 18 16 18H8Q5 18 5 16ZM5 11H19M5 6H19M12 6V11M8 15H9M15 15H16M8 18L4 22M16 18L20 22M7 20H17',
bank:'M2 9L12 3L22 9ZM3 20H21M2 22H22M5 12V17M10 12V17M14 12V17M19 12V17',
quest:'M6 17V6A3 3 0 0 1 9 3H20A3 3 0 0 0 17 6V18A3 3 0 0 1 14 21H5C3 21 2 19 2 17H12C12 19 13 21 15 21M20 3Q22 3 22 7H17M9 8H14M9 12H13',
dragon:'M3 20L5 15L10 12L7 9L4 10L6 4L12 7L19 3L17 8L22 14L19 17L13 15L15 19L13 22L9 18L6 21ZM14 10L15 11M9 12L12 12M6 4L3 2',
egg:'M12 2C5 2-1 22 12 22S19 2 12 2ZM5 14L9 11L13 15L18 10',
boat:'M2 15H22L18 20H6ZM12 14V2L20 12H12M9 5V12H3Z',
city:'M2 21H22M4 21V10H8V21M8 10V6H15V21M11 6V2M15 10H20V21M11 10H12M11 14H12M11 18H12',
tower:'M6 21L8 10H16L18 21M5 10L12 2L19 10ZM12 13V16M12 2H17',
book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
star:'M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10ZM20 2V6M18 4H22',
cup:'M6 3H18V9C18 17 6 17 6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17',
time:'M5 3H19M5 21H19M7 3C7 12 17 12 17 21M17 3C17 12 7 12 7 21M8 7H16M9 18H15',
pin:'M12 22S4 15 4 10A8 8 0 1 1 20 10C20 15 12 22 12 22ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
search:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
bookmark:'M5 21V4Q5 2 7 2H17Q19 2 19 4V21L12 16Z',
menu:'M3 5H21M3 12H21M3 19H21',down:'M6 9L12 15L18 9',next:'M9 6L15 12L9 18',back:'M15 5L8 12L15 19',
layers:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
map:'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22',collapse:'M3 4H21V20H3ZM9 4V20M16 9L13 12L16 15',
plus:'M4 12H20M12 4V20',minus:'M4 12H20',close:'M5 5L19 19M5 19L19 5',focus:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 1V6M12 18V23M1 12H6M18 12H23M13 12A1 1 0 1 0 11 12A1 1 0 1 0 13 12',
link:'M9 15L15 9M12 6L14 4A4.3 4.3 0 1 1 20 10L16 14Q13 17 10 14M12 18L10 20A4.3 4.3 0 1 1 4 14L8 10Q11 7 14 10',
help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 14 11Q12 12 12 14M12 17H12.1',
copy:'M9 8H19Q21 8 21 10V20Q21 22 19 22H9Q7 22 7 20V10Q7 8 9 8ZM16 5V4Q16 2 14 2H5Q3 2 3 4V16H4',
check:'M4 12L9 17L20 6',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',off:'M3 3L21 21M6 7Q4 8 2 12Q9 22 17 17M10 5Q17 4 22 12L20 15M10 10A3 3 0 0 0 14 14',
grid:'M4 4H20V20H4ZM12 4V20M4 12H20',route:'M7 17H16A3 3 0 0 0 16 11H7A3 3 0 0 1 7 5H16M7 17A2 2 0 1 0 3 17A2 2 0 1 0 7 17ZM20 5A2 2 0 1 0 16 5A2 2 0 1 0 20 5',
};
const svg=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[id]||icons.pin)+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=svg(e.dataset.icon));
let seed=616,rnd=()=>((seed=seed*16807%2147483647)/2147483647),sky='<svg xmlns="http://www.w3.org/2000/svg" width="360" height="158" viewBox="0 0 360 158" preserveAspectRatio="xMaxYMid slice"><defs><linearGradient id="night" x2="0" y2="1"><stop stop-color="#172336"/><stop offset=".58" stop-color="#466071"/><stop offset="1" stop-color="#f8be80"/></linearGradient><radialGradient id="aura"><stop stop-color="#ffce88" stop-opacity=".8"/><stop offset="1" stop-color="#ffd59e" stop-opacity="0"/></radialGradient></defs><rect width="360" height="158" fill="url(#night)"/><circle cx="266" cy="68" r="72" fill="url(#aura)"/><circle cx="266" cy="68" r="31" fill="#ffdf9e"/>';
for(let j=0;j<90;j++)sky+='<circle fill="#ffe2a8" cx="'+rnd()*360+'" cy="'+rnd()*90+'" r="'+(.3+rnd()*.7)+'"/>';
for(let j=0;j<3;j++){sky+='<path d="M0 158';for(let i=0;i<380;i+=13)sky+=' L'+i+' '+(85+j*18+17*Math.sin(i/30+j)+rnd()*16);sky+=' V158Z" fill="'+['#646971','#384855','#1b2b3b'][j]+'"/>'}
for(let [x,y,w,h] of [[207,90,9,21],[224,66,8,21],[240,81,12,25],[255,52,10,35],[278,72,8,25],[289,87,12,19],[304,78,8,24],[263,87,14,24],[232,96,10,16],[200,106,7,12],[318,97,8,19]]){
sky+='<g transform="translate('+x+' '+y+')"><path fill="#132134" d="M-'+w+' 70V0h-2L0 -'+h+'L'+(w+2)+' 0h-2V70Z"/><path fill="#29344a" d="M0 0V70H'+w+'V0Z"/><path d="M0 -'+h+'l'+(w+2)+' '+h+'H0Z" fill="#364152"/><path stroke="#e1a468" stroke-width=".7" d="M-'+w+' 0L0 -'+h+'"/>';
for(let j=0;j<4;j++)for(let i of [-4,0,4])if(rnd()>.32)sky+='<rect x="'+(i-.8)+'" y="'+(5+j*8)+'" width="1.5" height="4" fill="'+(rnd()<.7?'#ffc475':'#796958')+'"/>';sky+='</g>'}
for(let i=140;i<371;i+=5){let y=106+11*Math.sin(i/20)+rnd()*32;sky+='<path d="M'+i+' '+y+'l-6 15h3l-6 11h4l-10 18h13v23h4v-23h13l-10 -18h4l-6 -11h3Z" fill="#101c29"/>'}
document.getElementById('sky').innerHTML=sky+'</svg>';
