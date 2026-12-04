"use strict";
const $ = id => document.getElementById(id);
const paths = {
 brush:'m4 15 11-11a2 2 0 0 1 3 3L7 18l-5 2zM13 6l3 3',dither:'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2',grid:'M4 4h16v16H4zM4 9h16M4 14h16M9 4v16M14 4v16',bg:'M4 4h16v16H4zM4 12h8v8H4zM12 4v8h8',mirrorX:'M12 3v18M9 7 3 12 9 17M15 7l6 5-6 5',mirrorY:'M3 12h18M7 9l5-6 5 6M7 15l5 6 5-6',undo:'M4 5v5h5M4 10a8 8 0 1 1 0 6',redo:'M20 5v5h-5M20 10a8 8 0 1 0 0 6',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',download:'M12 3v13m-5-5 5 5 5-5M4 16v4h16v-4',
 canvas:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M7 7h10v10H7z',
 compare:'M4 5h16v14H4zM12 3v18m3-13 2-2m-2 7 4-4m-4 9 4-4',
 expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
 picture:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h.01',type:'M4 7V4h16v3M12 4v16M8 20h8',
 minus:'M5 12h14',plus:'M5 12h14m-7-7v14',left:'m14 6-6 6 6 6',right:'m9 6 6 6-6 6',up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',
 palette:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 layers:'m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 sliders:'M3 7h6m5 0h7M3 17h11m5 0h2M9 4v6h5V4zM14 14v6h5v-6z',
 reset:'M4 5v5h5M4 10a8 8 0 1 1 0 6',reverse:'M3 8h17l-4-4m5 12H4l4 4',
 copy:'M8 8h12v13H8zM16 8V3H3v13h5',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0z',
 off:'m3 3 18 18M9 5.5a12 12 0 0 1 3-.5c6 0 10 7 10 7a21 21 0 0 1-3 3.8M6 7.5A23 23 0 0 0 2 12s4 7 10 7c1.6 0 3.1-.5 4.5-1.2',
 unlock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 7.5-2',lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3',monitor:'M2 3h20v14H2zM12 17v4m-5 0h10',
 check:'m5 12 4 4L19 6',x:'m5 5 14 14m0-14L5 19',play:'M7 4v16l13-8z',film:'M3 5h18v14H3zM3 9h18M3 15h18M7 5v14M17 5v14',focus:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5M9 9h6v6H9z',select:'M4 4h16v16H4z',cut:'M6 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 8l12 10M8 16l12-10',paste:'M9 3h6v3H9zM7 5H4v16h16V5h-3M8 12h8M8 16h5',fill:'m3 12 8-8 9 9-8 8zM7 2l8 8M4 13h14m3 2s-3 4-1 5c3 1 3-2 1-5z',
 mergeDown:'M12 3v12m-4-4 4 4 4-4M4 21h16',mergeVisible:'m4 8 8-4 8 4-8 4zM4 12l8 4 8-4M12 16v6m-3-3 3 3 3-3'
};
function icon(name){return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const families = {
 '红色系':['#c95150',[
  ['绯红天鹅绒', '1a0d17', '5b1835', 'a7334f', 'f2c4c8'],
  ['朱砂', '2a1210', '9c3021', 'e2623f', 'ffd27a'],
  ['石榴酒', '0e1020', '3b1d47', '8a3568', 'd5a9bf'],
  ['山茶红', '3e2a2e', '8a4a52', 'c98286', 'f5ded8'],
  ['枫叶余温', '211512', '6b3522', 'c46838', 'f8d48f'],
  ['红铜暮色', '1b100d', '6e3726', 'b7754e', 'd9b58c']
 ]],
 '橙色系':['#e58a4b',[
  ['日落余晖', '24102c', '74345e', 'e0615e', 'ffe39a'],
  ['蜜橘', '211208', '8a3d1a', 'e57a2b', 'ffe0a3'],
  ['霞光珊瑚', '0d2b33', '2d626c', 'e37762', 'ffe6d3'],
  ['南瓜绒', '1a100b', '7a3d1e', 'c98a3e', 'e5bf82'],
  ['青橙电影', '0b1f2d', '2f536a', 'c98645', 'f4e6d1'],
  ['杏子汽水', '5e4238', 'b66d56', 'e8a889', 'ffefe3']
 ]],
 '黄色系':['#d5ad40',[
  ['琥珀时光', '1a120b', '6e4a18', 'c99b46', 'fff2c9'],
  ['向日葵', '24240d', '5d5b1d', 'e0b62a', 'fff8b5'],
  ['蜂蜜柠檬', '132619', '4f621e', 'bccb45', 'fbf8b2'],
  ['银杏午后', '24241d', '626447', 'b3a960', 'f5edc9'],
  ['稻田金浪', '172117', '4b5b2c', 'c1b354', 'fff0b6'],
  ['沙丘日光', '4e3a2c', 'a17e52', 'd8ba82', 'fff4d8']
 ]],
 '绿色系':['#62996b',[
  ['森林薄雾', '0e1b18', '25473c', '7fa086', 'dae7d4'],
  ['苔石', '1a1b15', '4a5239', '939781', 'c8c4a3'],
  ['翡翠湖', '052928', '0d6651', '4bc18b', 'd5f5dc'],
  ['抹茶拿铁', '53573e', '6f8053', 'c6c89b', 'faf3de'],
  ['雨后蕨叶', '08221e', '22634a', '79c5a2', 'dff3d8'],
  ['青柠花园', '0f1d13', '1e5928', '95c844', 'e5f58d']
 ]],
 '青色系':['#48a9a2',[
  ['青瓷烟雨', '1a2a31', '476b76', '9cb5ab', 'f4efdd'],
  ['潮汐', '081e2a', '124b54', '3a8a84', 'd4efe7'],
  ['碧海盐晶', '08233a', '0e6c86', '3fc6c9', 'defaef'],
  ['薄荷冰', '3b665d', '4a9989', 'a6e4cb', 'f7fffa'],
  ['孔雀石', '091a15', '124d3c', '3a8c62', 'b5d0a8'],
  ['石青晨雨', '141e35', '3f5878', '8da7bd', 'e8eef2']
 ]],
 '蓝色系':['#5987c1',[
  ['深海蓝调', '060c1a', '112a48', '39798b', 'b7dad3'],
  ['冰川晨光', '465b6e', '7fa5be', 'd7e7eb', 'fffaf0'],
  ['蓝晒印相', '091521', '173a63', '4b80b5', 'dfe9f1'],
  ['钴蓝时刻', '101536', '294db7', '5b8de5', 'c9e2ff'],
  ['海岸信笺', '202a32', '4c647c', 'b6a58b', 'f5ead8'],
  ['极地长昼', '162a44', '577ba1', 'c2d7e1', 'f6fafa']
 ]],
 '紫色系':['#9672bd',[
  ['暮光紫霞', '211026', '5a2c72', 'b269a6', 'f6c7a7'],
  ['霓虹夜色', '100818', '561a98', 'cc3ca0', 'ffb1c7'],
  ['鸢尾花', '463d61', '5c4a87', 'a58ec2', 'f2edf8'],
  ['烟紫银雾', '2a2932', '635b72', 'a7a2ab', 'e7e3de'],
  ['星河', '0a0f22', '292b63', '7156b1', 'c9a2bc'],
  ['藤萝春光', '1a2922', '5b5978', 'a58ac2', 'f3e8d8']
 ]],
 '粉色系':['#d791a8',[
  ['玫瑰胶片', '2a0f18', '7c3145', 'c77a88', 'f7d9c5'],
  ['樱瓣', '5a444b', 'b06878', 'e7b6be', 'fff4f1'],
  ['芍药', '2b0a1b', '8e1f5a', 'd4528d', 'ffd9ea'],
  ['蜜桃乌龙', '2b1a15', '9a5b48', 'dda07f', 'ffe6d2'],
  ['蔷薇晨露', '2e2233', '7a5876', 'c590a4', 'f3dee4'],
  ['草莓奶霜', '290b12', 'a32b44', 'e56c8b', 'ffd1dc']
 ]],
 '棕色系':['#a17d5f',[
  ['胡桃木', '14100d', '3d291c', '895e3b', 'd8b88a'],
  ['咖啡暗房', '11100e', '382822', '7b6151', 'c2ad92'],
  ['焦糖布丁', '23140c', '874820', 'd6994e', 'fff0c6'],
  ['陶土', '28140e', '984a35', 'c8815e', 'efd3ad'],
  ['古铜', '17100b', '593821', 'b2743e', 'e8c689'],
  ['茶褐旧照', '4a4034', '594936', 'a38c6d', 'f4ebdd']
 ]],
 '中性色':['#93939c',[
  ['银盐黑白', '0d0d0f', '3b3b41', 'b8b8bc', 'ecece8'],
  ['炭笔', '101112', '383a3b', '828582', 'd6d3ca'],
  ['冷银', '0f151c', '43505d', 'a5b3bd', 'eff4f6'],
  ['暖灰纸', '191714', '61594e', 'a9a296', 'efe8dc'],
  ['石墨', '0f1012', '34373c', '84898f', 'c6cace'],
  ['雾白', '66686c', '6b6f74', 'b0b5b8', 'fafaf7']
 ]]
};
const palettes=Object.entries(families).flatMap(([family,[,rows]])=>rows.map(([name,...hex])=>({name,family,colors:hex.map(c=>'#'+c)})));
const byName=name=>palettes.find(p=>p.name===name);
const starterNames=['暮光紫霞','日落余晖','深海蓝调','森林薄雾','玫瑰胶片','银盐黑白'];
const allPresets=[...starterNames.map(byName),...palettes.filter(p=>!starterNames.includes(p.name))];
const presetStyleOrder=['暗调','粉彩','高饱和','互补','胶片','中性'];
const presetTags={"绯红天鹅绒": ["暗调", "胶片"], "朱砂": ["高饱和", "互补"], "石榴酒": ["暗调"], "山茶红": ["粉彩", "互补"], "枫叶余温": ["胶片", "互补"], "红铜暮色": ["暗调", "胶片"], "日落余晖": ["高饱和", "互补"], "蜜橘": ["高饱和"], "霞光珊瑚": ["互补"], "南瓜绒": ["暗调"], "青橙电影": ["互补", "暗调"], "杏子汽水": ["粉彩", "互补"], "琥珀时光": ["胶片", "暗调"], "向日葵": ["高饱和"], "蜂蜜柠檬": ["互补", "高饱和"], "银杏午后": ["粉彩", "胶片"], "稻田金浪": ["胶片"], "沙丘日光": ["粉彩", "胶片"], "森林薄雾": ["胶片"], "苔石": ["暗调", "胶片"], "翡翠湖": ["高饱和"], "抹茶拿铁": ["粉彩"], "雨后蕨叶": ["互补"], "青柠花园": ["高饱和", "互补"], "青瓷烟雨": ["胶片"], "潮汐": ["暗调"], "碧海盐晶": ["高饱和"], "薄荷冰": ["粉彩"], "孔雀石": ["暗调", "高饱和"], "石青晨雨": ["粉彩", "互补"], "深海蓝调": ["暗调"], "冰川晨光": ["粉彩"], "蓝晒印相": ["胶片"], "钴蓝时刻": ["高饱和"], "海岸信笺": ["互补", "胶片"], "极地长昼": ["粉彩"], "暮光紫霞": ["粉彩", "互补"], "霓虹夜色": ["高饱和"], "鸢尾花": ["粉彩"], "烟紫银雾": ["中性"], "星河": ["暗调"], "藤萝春光": ["互补"], "玫瑰胶片": ["胶片"], "樱瓣": ["粉彩"], "芍药": ["高饱和"], "蜜桃乌龙": ["胶片"], "蔷薇晨露": ["粉彩"], "草莓奶霜": ["高饱和"], "胡桃木": ["胶片", "暗调"], "咖啡暗房": ["暗调"], "焦糖布丁": ["高饱和"], "陶土": ["高饱和", "胶片"], "古铜": ["暗调", "胶片"], "茶褐旧照": ["胶片"], "银盐黑白": ["中性", "暗调", "胶片"], "炭笔": ["中性", "暗调"], "冷银": ["中性"], "暖灰纸": ["中性", "胶片"], "石墨": ["中性", "暗调"], "雾白": ["中性", "粉彩"]};
const presetStyleKey='chroma.preset.styleFilter.v1',presetViewKey='chroma.preset.view.v1',presetFavKey='chroma.preset.favorites.v1',presetRecentKey='chroma.preset.recent.v1';
let presetStyle='全部',presetView='all';
try{presetStyle=localStorage.getItem(presetStyleKey)||'全部';presetView=localStorage.getItem(presetViewKey)||'all'}catch{}
let presetFavorites=[];try{presetFavorites=JSON.parse(localStorage.getItem(presetFavKey)||'[]')||[]}catch{}
let presetRecent=[];try{presetRecent=JSON.parse(localStorage.getItem(presetRecentKey)||'[]')||[]}catch{}
function savePresetFilterState(){try{localStorage.setItem(presetStyleKey,presetStyle);localStorage.setItem(presetViewKey,presetView)}catch{}}
function savePresetFavorites(){try{localStorage.setItem(presetFavKey,JSON.stringify(presetFavorites.slice(0,60)))}catch{}}
function savePresetRecent(){try{localStorage.setItem(presetRecentKey,JSON.stringify(presetRecent.slice(0,12)))}catch{}}
function rememberPreset(name){if(!name)return;presetRecent=[name,...presetRecent.filter(n=>n!==name)].slice(0,12);savePresetRecent()}
function togglePresetFavorite(name){if(!name)return;const at=presetFavorites.indexOf(name);if(at>=0)presetFavorites.splice(at,1);else presetFavorites.unshift(name);savePresetFavorites();renderPresets()}
function syncPresetFavorite(){const btn=$('presetFav');if(!btn)return;const name=active()?.preset;const on=!!name&&presetFavorites.includes(name);btn.disabled=!name;btn.setAttribute('aria-pressed',String(on));btn.title=name?(on?'取消收藏 '+name:'收藏 '+name):'收藏当前预设';btn.setAttribute('aria-label',btn.title);const star=btn.querySelector('.star');if(star)star.textContent=on?'★':'☆'}

const modes={'source-over':'正常',lighter:'添加',multiply:'正片叠底',screen:'滤色',overlay:'叠加','soft-light':'柔光','hard-light':'强光',darken:'变暗',lighten:'变亮',difference:'差值',hue:'色相',saturation:'饱和度',color:'颜色',luminosity:'明度'};
Object.entries(modes).forEach(([key,name])=>$('blend').add(new Option(name,key)));
const pixelDemoURL='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAClUExURWh2lnV6l3qBm3uJpomWs4aKo5ebtYWEmpGSqZ6gtqekuKiYp7apt7isuZeKmcm1u8G0v9a7t09TbHNmdG5viIZ7jrCPktGkk9GxqlVhfI1sb8iZitvAtuS8qE1GWjM8VTRDWuq0kh4qQio0SmtXZfzDkRwlOmlRXb6Oe+OlfTpLZUNSbVVnhkdZdUxgfSQpMBshJhcdJlNoiT5RbC5AWRQYGv///8u7RdYAAAABYktHRDZHv4jRAAAACXBIWXMAAAsSAAALEgHS3X78AAAAB3RJTUUH6gsZBAsXRuRPkAAAAfJJREFUOMtdkg17mjAURoPbSm2n1BCrwEyiodolhA/B///X9t4gK/U8gPGeNzcEYIyIosVi8YP4+cio4X8FQu1pDlmaHpN+fv4un5bL5Tg9jmNYQMWXb7CI7N1DvzzCosm/Aqr8nrFarVjw6/X6NQSm8kSSUIf1egqQTMBb8kYkyWbDeBrPffIAAiJNt+t3Yrff76f6f1gWc56lOXyxo0So/gF03RwOTORSaTkm3vNivz8Exp/j8chOJhUZT9My3+alzPPiOOfjg53PBgEZcVmWF1lyXn5+Frvjrij+BhA4GWudVEYpySXnVvLLpUzTPMWZ5wz+RBhjkNEqIOXlTokO59OY0I47LsR2K3DB5gkhQkBrl1VC4J3jsW/ppI9AREKkkvm6qtj9s5oj4GVzblg1+a+EqNCv4qbtupYC12oG1ofjWZWZc9d1TehQVf4rkeHIfAacUoiw3nnnvXc9LpTMfI0RBVB0WjE1KGUdsHrQGMAi4bTVGk9GG6Y1no8ZbPCecONhHTrWFRvg6H8/NrFY0tfY+jVQeaZRcv4OjZCvR0tbv2KJgdZGi74PvXy4CxqMoVDHMoPCbQSstoE+pBi0Ve0NKFq+7+kWaeRq2m/NrG4a0m3bGkxvWm2GplOY0zSY1zHTQLUNQYP21rV3aFp3+wd+jmsLpvkvowAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyNi0xMS0yNVQwMzo0MDo1OSswMDowMLLmnkYAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjYtMTEtMjVUMDM6NDA6NTkrMDA6MDDDuyb6AAAAKHRFWHRkYXRlOnRpbWVzdGFtcAAyMDI2LTExLTI1VDA0OjExOjIzKzAwOjAw2f2QVgAAADh0RVh0aWNjOmNvcHlyaWdodABDb3B5cmlnaHQgKGMpIDE5OTggSGV3bGV0dC1QYWNrYXJkIENvbXBhbnn5V3k3AAAAIXRFWHRpY2M6ZGVzY3JpcHRpb24Ac1JHQiBJRUM2MTk2Ni0yLjFXrdpHAAAAJnRFWHRpY2M6bWFudWZhY3R1cmVyAElFQyBodHRwOi8vd3d3LmllYy5jaBx/AEwAAAA3dEVYdGljYzptb2RlbABJRUMgNjE5NjYtMi4xIERlZmF1bHQgUkdCIGNvbG91ciBzcGFjZSAtIHNSR0JEU0ipAAAAAElFTkSuQmCC';
const demoURL='./assets/demo.webp';
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const gradient=(colors,angle=90)=>'linear-gradient('+angle+'deg,'+colors.join(',')+')';
function makeLayer(name,preset='暮光紫霞',mode='source-over',opacity=100){
 const original={preset,mode,opacity,mapped:true,brightness:0,contrast:0,saturation:0};
 return {id:uid(),name,...original,colors:[...byName(preset).colors],original,visible:true,locked:false,isBase:false,asset:null};
}
function makeBase(){
 const layer=makeLayer('原始图像');
 layer.isBase=true;layer.locked=true;layer.mapped=false;layer.original.mapped=false;
 return layer;
}
const TONE_KEYS=['brightness','contrast','saturation'];
const toneInputId=key=>'layer'+key[0].toUpperCase()+key.slice(1);
const toneOutputId=key=>toneInputId(key)+'Out';
const transformSection=$('transformEditor'),propBody=$('propBody');if(transformSection&&propBody)propBody.insertBefore(transformSection,$('beamPanel')||null);
let board,boards=[],frame=0,db=null,importTarget=null,exportBoard=null,exportRatio=0;
function newBoard(number,demo=false){
 const base=makeBase(), layers=[base];
 if(demo)layers.push(makeLayer('渐变映射 01','银盐黑白','soft-light',30),makeLayer('渐变映射 02','暮光紫霞','source-over',85));
 return {id:uid(),number,name:'',layers,selected:layers.at(-1).id,serial:demo?2:0,width:32,height:32,zoom:100,comparing:false,maskPreviewId:null,family:'全部',page:0,status:'工作台就绪'};
}
const active=()=>board.layers.find(layer=>layer.id===board.selected);
const baseOf=b=>b.layers.find(layer=>layer.isBase);
const referenceOf=b=>baseOf(b)?.asset||b.layers.find(layer=>layer.asset)?.asset;
const titleOf=b=>b.name||('工作台 '+String(b.number).padStart(2,'0'));
const labelOf=l=>l?.name||'';
function availablePresets(){let list=board.family==='全部'?allPresets:palettes.filter(p=>p.family===board.family);if(presetStyle!=='全部')list=list.filter(p=>presetTags[p.name]?.includes(presetStyle));if(presetView==='favorites')list=list.filter(p=>presetFavorites.includes(p.name));else if(presetView==='recent')list=list.filter(p=>presetRecent.includes(p.name));return list}
function revealPreset(layer){
 const group=availablePresets(),idx=group.findIndex(p=>p.name===layer?.preset);
 if(idx>=0)board.page=Math.floor(idx/6);
}
function drawTabs(){
 const tabs=$('boardTabs');tabs.replaceChildren();
 for(const item of boards){
  const tab=document.createElement('div');tab.className='board-tab'+(item===board?' active':'');
  const select=document.createElement('button');select.className='tab-name';select.textContent=titleOf(item);
  select.setAttribute('aria-pressed',String(item===board));select.title='双击重命名工作台';select.ondblclick=e=>{e.preventDefault();const next=prompt('工作台名称',titleOf(item));if(next&&next.trim()){item.name=next.trim();refresh(false);saveLater(item)}};select.onclick=()=>{board=item;refresh(false);rememberActive()};
  tab.append(select);
  if(boards.length>1){
   const close=document.createElement('button');close.className='icon';close.title=close.ariaLabel='关闭'+titleOf(item);close.innerHTML=icon('x');
   close.onclick=()=>{if(!confirm('关闭并删除'+titleOf(item)+'及其图层？'))return;
    const idx=boards.indexOf(item);boards.splice(idx,1);
    if(board===item)board=boards[Math.max(0,idx-1)];removeSaved(item);rememberActive();refresh(false)};
   tab.append(close);
  }
  tabs.append(tab);
 }
}
function readSize(prefix){
 const fields=[$(prefix+'W'),$(prefix+'H')];
 for(const field of fields)if(!field.reportValidity())return null;
 return {width:fields[0].valueAsNumber,height:fields[1].valueAsNumber};
}
function syncCreateSizePresets(){
 const width=$('newW').valueAsNumber,height=$('newH').valueAsNumber;
 document.querySelectorAll('#createDialog .size-preset').forEach(button=>{
  const active=Number(button.dataset.size)===width&&Number(button.dataset.size)===height;
  button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));
 });
}
function setCreateSize(size){
 const width=$('newW'),height=$('newH');width.value=size;height.value=size;
 width.dispatchEvent(new Event('input',{bubbles:true}));height.dispatchEvent(new Event('input',{bubbles:true}));
}
function nudgeCreateSize(field,step){
 const current=Number(field.value),base=Number.isFinite(current)?current:32;
 const snapped=step>0?Math.ceil(base/16)*16:Math.floor(base/16)*16;
 field.value=Math.max(16,Math.min(4096,snapped+step));
 field.dispatchEvent(new Event('input',{bubbles:true}));
}
$('addBoard').onclick=()=>{
 $('newW').value=$('newH').value=32;$('createDialog').showModal();syncCreateSizePresets();$('newW').focus();
};
$('cancelCreate').onclick=()=>$('createDialog').close();
$('createDialog').querySelectorAll('.size-preset').forEach(button=>{
 button.addEventListener('click',()=>setCreateSize(Number(button.dataset.size)));
});
for(const id of ['newW','newH']){
 const field=$(id);
 field.addEventListener('input',syncCreateSizePresets);
 field.addEventListener('wheel',event=>{
  if(!$('createDialog').open||!event.deltaY)return;
  event.preventDefault();
  const step=(event.shiftKey?64:16)*(event.deltaY<0?1:-1);
  nudgeCreateSize(field,step);
 },{passive:false});
}
function openNewWorkspace(size,asset=null){
 const next=Object.assign(newBoard(Math.max(...boards.map(b=>b.number))+1),size);
 if(asset){
  const base=baseOf(next);
  base.asset=asset;
  next.name=asset.name.replace(/[.](png|jpg|jpeg|webp|gif|bmp)$/i,'')||'';
  addImportLayers(next,base);
  next.status=asset.name+' 已导入新工作台';
 }
 activateWorkspace(next);
 if(asset&&size.height>=2*size.width&&size.height%size.width===0&&size.width*size.height<=16777216&&size.height<=32767)splitVertical(size.width,true);
}
function activateWorkspace(next){
 boards.push(next);board=next;rememberActive();refresh();
 $('boardTabs').lastElementChild?.scrollIntoView?.({block:'nearest',inline:'nearest'});
}
$('createForm').onsubmit=e=>{
 e.preventDefault();const size=readSize('new');if(!size)return;
 $('createDialog').close();openNewWorkspace(size);
};
function renderLayers(){
 const holder=$('layerList');holder.replaceChildren();
 for(const layer of [...board.layers].reverse()){
  const mask=layer.kind==='effectMask',previewing=mask&&board.maskPreviewId===layer.id;
  const row=document.createElement('div');row.className='layer'+(layer===active()?' selected':'')+(layer.visible?'':' off')+(mask?' mask-layer':'')+(previewing?' previewing':'');
  row.setAttribute('role','button');row.tabIndex=0;row.setAttribute('aria-label','选择'+layer.name);row.setAttribute('aria-pressed',String(layer===active()));
  row.innerHTML='<span class="thumb"></span><div class="layer-text"><div class="layer-name"></div><div class="layer-desc"></div></div>'+(layer.isBase||mask?'<button class="icon lock-toggle"></button>':'')+(mask?'<button class="icon mask-preview"></button>':'')+'<button class="icon eye"></button>';
  row.querySelector('.layer-name').textContent=layer.name;
  const detail=mask?'Effect Mask · '+maskTypeName(layer.effectMask?.type)+' · '+(layer.effectMask?.use==='mask'?'透明度蒙版':'黑白纹理'):((layer.asset?layer.asset.name+' · ':'')+(layer.mode==='clip'?'剪辑蒙版':modes[layer.mode]));
  row.querySelector('.layer-desc').textContent=detail+(layer.selectionScope?' · 仅选区':'')+' · '+layer.opacity+'%';
  const thumb=row.querySelector('.thumb');
  thumb.style.backgroundImage=mask?'url("'+maskThumbURL(layer.effectMask?.type,layer.effectMask?.params,!!layer.effectMask?.invert)+'")':layer.kind==='beam'?'url('+beamThumb(layer.effect)+')':layer.kind==='stripe'?'url('+stripeThumb(layer.effect)+')':layer.asset?'url("'+layer.asset.thumb+'")':gradient(layer.kind==='spectrum'&&!layer.mapped?spectrumStops:layer.colors,layer.kind==='spectrum'?90+layer.angle:130);
  const lock=row.querySelector('.lock-toggle');
  if(lock){lock.innerHTML=icon(layer.locked?'lock':'unlock');lock.title=lock.ariaLabel=(layer.locked?'解锁':'锁定')+(layer.isBase?'原始图像图层':'蒙版');lock.onclick=e=>{e.stopPropagation();layer.locked=!layer.locked;board.selected=layer.id;refresh()}}
  if(mask){const preview=row.querySelector('.mask-preview');preview.innerHTML=icon('monitor');preview.title=preview.ariaLabel=(previewing?'关闭':'开启')+'独立预览';preview.setAttribute('aria-pressed',String(previewing));preview.onclick=e=>{e.stopPropagation();toggleMaskPreview(layer)}}
  const eye=row.querySelector('.eye');eye.innerHTML=icon(layer.visible?'eye':'off');eye.title=eye.ariaLabel=(layer.visible?'隐藏':'显示')+layer.name;
  eye.onclick=e=>{e.stopPropagation();layer.visible=!layer.visible;refresh()};
  const choose=()=>{board.selected=layer.id;revealPreset(layer);refresh()};
  row.onclick=choose;row.title='双击重命名图层';row.ondblclick=e=>{if(e.target.closest('button'))return;e.preventDefault();const next=prompt('图层名称',layer.name);if(next&&next.trim()){layer.name=next.trim();refresh()}};row.onkeydown=e=>{if(e.target===row&&['Enter',' '].includes(e.key)){e.preventDefault();choose()}};
  reorderHandle(row,layer);holder.append(row);
 }
 $('layerCount').textContent=board.layers.length;
 const current=active(),idx=board.layers.indexOf(current);
 for(const id of ['duplicate','remove'])$(id).disabled=!current||current.locked;
 $('up').disabled=!canMove(idx,1);$('down').disabled=!canMove(idx,-1);$('reset').disabled=!current||current.locked;
 $('mergeDown').disabled=!canMergeDown();$('mergeVisible').disabled=!canMergeVisible();
}
function canMove(index,delta){
 const layer=board.layers[index],neighbor=board.layers[index+delta];return layer&&!layer.locked&&neighbor&&!neighbor.locked;
}
function renderPresets(){
 const bar=$('families');bar.replaceChildren();
 for(const family of ['全部',...Object.keys(families)]){
  const button=document.createElement('button');button.className='family';button.setAttribute('aria-pressed',String(board.family===family));
  if(families[family]){const dot=document.createElement('i');dot.className='family-dot';dot.style.setProperty('--tone',families[family][0]);button.append(dot)}
  button.append(family);button.onclick=()=>{board.family=family;board.page=0;renderPresets();saveLater(board)};bar.append(button);
 }
 const styleBar=$('presetStyles');
 if(styleBar){
  styleBar.replaceChildren();
  const allStyle=document.createElement('button');allStyle.type='button';allStyle.className='preset-style';allStyle.textContent='全部风格';
  allStyle.setAttribute('aria-pressed',String(presetStyle==='全部'&&presetView==='all'));
  allStyle.onclick=()=>{presetStyle='全部';presetView='all';board.page=0;savePresetFilterState();renderPresets()};styleBar.append(allStyle);
  for(const style of presetStyleOrder){
   const button=document.createElement('button');button.type='button';button.className='preset-style';button.textContent=style;
   button.setAttribute('aria-pressed',String(presetStyle===style));
   button.onclick=()=>{presetStyle=style;presetView='all';board.page=0;savePresetFilterState();renderPresets()};styleBar.append(button);
  }
  const fav=document.createElement('button');fav.type='button';fav.className='preset-style is-favorite';fav.textContent='★ 收藏';
  fav.setAttribute('aria-pressed',String(presetView==='favorites'));
  fav.onclick=()=>{presetView=presetView==='favorites'?'all':'favorites';presetStyle='全部';board.page=0;savePresetFilterState();renderPresets()};styleBar.append(fav);
  const recent=document.createElement('button');recent.type='button';recent.className='preset-style';recent.textContent='最近使用';
  recent.setAttribute('aria-pressed',String(presetView==='recent'));
  recent.onclick=()=>{presetView=presetView==='recent'?'all':'recent';presetStyle='全部';board.page=0;savePresetFilterState();renderPresets()};styleBar.append(recent);
 }
 const choices=availablePresets(),holder=$('presets');holder.replaceChildren();$('presetCount').textContent=choices.length;
 if(!choices.length){
  const empty=document.createElement('p');empty.className='preset-empty';empty.textContent=presetView==='favorites'?'还没有收藏的预设：先应用一个，再点右上角星标。':presetView==='recent'?'还没有最近使用的预设。':'这个筛选下没有预设，换个风格试试。';holder.append(empty);
 } else {
  for(const preset of choices.slice(board.page*6,board.page*6+6)){
   const chosen=active()?.mapped&&preset.name===active()?.preset,card=document.createElement('button');
   card.type='button';card.className='preset'+(chosen?' selected':'');card.setAttribute('aria-pressed',String(!!chosen));card.title='应用'+preset.name;
   const favMark=presetFavorites.includes(preset.name)?'<span class="preset-fav-mark" aria-hidden="true">★</span>':'';
   card.innerHTML='<span class="preset-swatch">'+(chosen?'<span class="check">'+icon('check')+'</span>':'')+favMark+'</span><span class="preset-name"></span>';
   card.firstChild.style.backgroundImage=gradient(preset.colors,120);card.lastChild.textContent=preset.name;
   card.onclick=()=>{let layer=active();if(!layer||layer.locked||isEffect(layer)||isEffectMask(layer))layer=insertAdjustment(preset.name);
    claimLayerScope(layer);
    Object.assign(layer,{colors:[...preset.colors],preset:preset.name,mapped:true});
    if(!layer.isBase&&/^渐变映射(?: \d+)?$/.test(layer.name||''))layer.name='渐变映射 · '+preset.name;
    rememberPreset(preset.name);board.comparing=false;refresh();
   };holder.append(card);
  }
 }
 $('prev').disabled=board.page===0;$('next').disabled=(board.page+1)*6>=choices.length;
 syncPresetFavorite();
}
function renderProperties(){
 drawMaskFields();drawStripeFields();showBeamFields(active());
 const layer=active();
  const target=$('propTarget');
  if(target){
    target.hidden=!layer;
    if(layer){
      target.title=layer.name;
      target.querySelector('.pt-name').textContent=layer.name;
      const thumb=$('layerList').querySelector('.layer.selected .thumb');
      target.querySelector('.pt-thumb').style.backgroundImage=thumb?thumb.style.backgroundImage:'';
    }
  }
  const importToast=$('importToast');
  if(importToast&&!importToast.hidden&&importToast.dataset.layer&&importToast.dataset.layer!==layer?.id)importToast.hidden=true;
  $('propBody').hidden=!layer;$('baseNote').hidden=!!layer;if(!layer)return;
 const stripe=isEffect(layer),spectrum=layer.kind==='spectrum',mask=isEffectMask(layer);
 $('layerImport').hidden=stripe||mask;$('opacity').disabled=!!layer.locked;$('opacity').value=layer.opacity;
 $('blend').disabled=!!layer.locked||stripe;
 $('gradientEditor').hidden=stripe||mask||(spectrum&&!layer.mapped);$('spectrumEditor').hidden=!spectrum;
 const clipOption=$('blend').querySelector('option[value="clip"]');
 clipOption.hidden=clipOption.disabled=!['stripe','spectrum','flow','effectMask'].includes(layer.kind);$('blend').value=layer.mode;
  if(spectrum){$('angle').value=layer.angle;$('colorRange').value=layer.range||'hue';const sp=spectrumSpan(layer);const pct=Math.round(Math.max(0,Math.min(sp,Number(layer.phase)||0))/sp*100);$('phase').value=pct;$('phaseOut').value=pct+'%';$('animFrames').disabled=!!board.sprite||!!board.realMode;$('animSeq').disabled=!!board.sprite||!!board.realMode}
 const flow=layer.kind==='flow';$('flowAnimEditor').hidden=!flow;if(flow){const pct=Math.round(((Number(layer.motion)||0)/(Math.PI*2))*100);$('flowPhase').value=Math.max(0,Math.min(100,pct));$('flowPhaseOut').value=pct+'%';$('flowFrames').disabled=!!board.sprite||!!board.realMode;$('flowAnimSeq').disabled=!!board.sprite||!!board.realMode}
 $('sourceName').textContent=mask?'Effect Mask · '+maskTypeName(layer.effectMask?.type)+' · '+board.width+' × '+frameHeight()+' px':stripe?'按画布尺寸生成 · '+board.width+' × '+frameHeight()+' px':layer.asset?layer.asset.name+' · '+layer.asset.image.width+' × '+layer.asset.image.height:spectrum?'RGB 色谱填充':layer.kind==='pixels'?'透明像素图层':(layer.isBase?'尚未导入图片':'使用下方图层的合成结果');
 $('mappingBadge').hidden=!(layer.asset&&layer.mapped&&!stripe&&!mask);
 syncScopeBadge(layer);
  $('layerImport').lastElementChild.textContent=layer.asset?'更换图片':'导入图片';
 $('mapping').checked=layer.mapped;$('mapping').disabled=layer.locked;$('reverse').disabled=!layer.mapped||layer.locked;
 setOpacityDisplay();const ramp=$('ramp');ramp.replaceChildren();ramp.style.background=gradient(layer.colors);ramp.classList.toggle('inactive',!layer.mapped);
 layer.colors.forEach((color,i)=>{
  const stop=document.createElement('label');stop.className='stop';stop.title='编辑色标 '+(i+1);stop.style.left=(100*i/(layer.colors.length-1))+'%';stop.style.setProperty('--c',color);
  const picker=document.createElement('input');picker.type='color';picker.value=color;picker.ariaLabel=stop.title;picker.disabled=layer.locked||!layer.mapped;
  picker.oninput=()=>{claimLayerScope(layer);layer.colors[i]=picker.value;layer.preset=null;stop.style.setProperty('--c',picker.value);ramp.style.background=gradient(layer.colors);renderLayers();renderPresets();schedule();saveLater(board)};
  stop.append(picker);ramp.append(stop);
 });
 const canGradient=!!layer.colors?.length&&layer.mapped&&!['spectrum','flow','pixels'].includes(layer.kind)&&!mask;
 $('gradientCss').disabled=$('gradientSvg').disabled=!canGradient;
 const canTransform=!!layer;
 $('transformEditor').hidden=!canTransform;
 if(canTransform){const scalePct=Math.round((Number(layer.scale)||1)*100),rot=Math.round(Number(layer.rotation)||0);$('layerScale').value=scalePct;$('layerScaleOut').value=scalePct+'%';$('layerRotate').value=rot;$('layerRotateOut').value=rot+'°';$('layerX').value=Number(layer.offsetX)||0;$('layerY').value=Number(layer.offsetY)||0;const locked=!!layer.locked;$('layerScale').disabled=$('layerRotate').disabled=$('layerX').disabled=$('layerY').disabled=$('transformReset').disabled=locked;}
 for(const key of TONE_KEYS){const input=$(toneInputId(key)),value=Math.round(Number(layer[key])||0);input.value=value;input.disabled=!!layer.locked;$(toneOutputId(key)).textContent=(value>0?'+':'')+value+'%';}
 $('toneReset').disabled=!!layer.locked;
}
function gradientCssText(layer){
 const count=layer.colors.length;
 return 'linear-gradient(90deg, '+layer.colors.map((color,index)=>color+' '+(count===1?0:Math.round(index/(count-1)*1000)/10)+'%').join(', ')+')';
}
function copyGradientCss(){
 const layer=active();if(!layer)return;
 const text='background: '+gradientCssText(layer)+';';
 const done=()=>{board.status='CSS 已复制到剪贴板';updateView()};
 const fallback=()=>{
  const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';
  document.body.append(area);area.focus();area.select();
  try{document.execCommand('copy');done()}catch{board.status='复制失败，请手动选择渐变条';updateView()}
  area.remove();
 };
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(done,fallback);else fallback();
}
function saveGradientSvg(){
 const layer=active();if(!layer)return;
 const width=1200,height=675,count=layer.colors.length;
 const stops=layer.colors.map((color,index)=>'<stop offset="'+(count===1?0:Math.round(index/(count-1)*1000)/10)+'%" stop-color="'+color+'"/>').join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">'+stops+'</linearGradient></defs><rect width="'+width+'" height="'+height+'" fill="url(#g)"/></svg>';
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 link.href=url;link.download=(layer.name||'Chroma')+'-渐变.svg';
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 board.status='渐变 SVG 已导出';updateView();
}
$('gradientCss').onclick=copyGradientCss;
$('gradientSvg').onclick=saveGradientSvg;
$('layerScale').oninput=e=>{const layer=active();if(!layer)return;claimLayerScope(layer);const value=Math.max(25,Math.min(200,Number(e.target.value)));layer.scale=value/100;$('layerScaleOut').value=value+'%';schedule();saveLater(board)};
$('layerRotate').oninput=e=>{const layer=active();if(!layer)return;claimLayerScope(layer);const value=Math.max(-180,Math.min(180,Number(e.target.value)));layer.rotation=value;$('layerRotateOut').value=value+'°';schedule();saveLater(board)};
$('layerX').oninput=e=>{const layer=active();if(!layer)return;claimLayerScope(layer);layer.offsetX=Math.round(Number(e.target.value)||0);schedule();saveLater(board)};
$('layerY').oninput=e=>{const layer=active();if(!layer)return;claimLayerScope(layer);layer.offsetY=Math.round(Number(e.target.value)||0);schedule();saveLater(board)};
$('transformReset').onclick=()=>{const layer=active();if(!layer||layer.locked)return;claimLayerScope(layer);layer.scale=1;layer.rotation=0;layer.offsetX=0;layer.offsetY=0;refresh()};
$('scopeBadge').onclick=()=>{const layer=active();if(!layer?.selectionScope)return;layer.selectionScope=null;board.status='已将局部调整应用到整层';refresh()};
function setOpacityDisplay(){const value=active()?.opacity??100;$('opacityOut').value=value+'%';$('opacity').style.setProperty('--amount',value+'%')}
function insertAdjustment(preset){
 const layer=makeLayer('渐变映射 · '+preset,preset);
 board.layers.splice(board.layers.indexOf(active())+1,0,layer);board.selected=layer.id;return layer;
}
const spectrumStops=['#ff0000','#ffff00','#00ff00','#00ffff','#0000ff','#ff00ff','#ff0000'];
$('blend').add(new Option('剪辑蒙版','clip'));
['→','↘','↓','↙','←','↖','↑','↗'].forEach((arrow,i)=>$('angle').add(new Option(arrow+'  '+(45*i)+'°',45*i)));
  $('angle').onchange=e=>{const layer=active();if(!layer)return;claimLayerScope(layer);layer.angle=Number(e.target.value);refresh()};
  $('colorRange').onchange=e=>{const layer=active();if(!layer)return;claimLayerScope(layer);layer.range=e.target.value;refresh()};
  function makeSpectrumAnimation(){
   const layer=active(),b=board;
   if(!layer||layer.kind!=='spectrum'){b.status='请选择一个彩虹色谱图层';updateView();return}
   if(b.sprite){b.status='当前已是精灵序列，请新建工作台后再生成动画';updateView();return}
   const n=Number($('animFrames').value);
   if(!Number.isInteger(n)||n<2||n>48){b.status='动画帧数需在 2–48 之间';updateView();return}
   const h=b.height,w=b.width,next=h*n;
   if(next>32767||w*next>16777216){b.status='动画序列过大，请减少帧数';updateView();return}
   const idx=b.layers.indexOf(layer),span=spectrumSpan(layer,w,h);
   recordEdit(b);
   const frames=Array.from({length:n},(_,i)=>{
    const frame=copyFrame(b.layers),target=frame[idx];
    if(target?.kind==='spectrum')target.phase=Math.round(i/n*span);
    return frame;
   });
   b.layers=frames[0];frames[0]=null;
   b.sprite={active:0,frameHeight:h,frames};b.height=n*h;b.fps=12;
   b.selected=b.layers[Math.min(idx,b.layers.length-1)]?.id||b.layers.at(-1)?.id;
   b.focusFrame=false;b.status='已生成 '+n+' 帧流动动画 · 每帧 '+w+' × '+h+' px';
   refresh();
  }
  $('phase').oninput=e=>{
   const layer=active();if(!layer||layer.kind!=='spectrum')return;
   claimLayerScope(layer);
   const pct=Math.max(0,Math.min(100,Number(e.target.value))),sp=spectrumSpan(layer);
   layer.phase=Math.round(pct/100*sp);$('phaseOut').value=pct+'%';schedule();saveLater(board);
  };
  $('animSeq').onclick=makeSpectrumAnimation;
  function makeFlowAnimation(){
   const layer=active(),b=board;
   if(!layer||layer.kind!=='flow'){b.status='请选择一个 ColorFlow 渐变图层';updateView();return}
   if(b.sprite){b.status='当前已是精灵序列，请新建工作台后再生成动画';updateView();return}
   const n=Number($('flowFrames').value);
   if(!Number.isInteger(n)||n<2||n>48){b.status='动画帧数需在 2–48 之间';updateView();return}
   const h=b.height,w=b.width,next=h*n;
   if(next>32767||w*next>16777216){b.status='动画序列过大，请减少帧数';updateView();return}
   const idx=b.layers.indexOf(layer);
   recordEdit(b);
   const frames=Array.from({length:n},(_,i)=>{
    const frame=copyFrame(b.layers),target=frame[idx];
    if(target?.kind==='flow')target.motion=i/n*Math.PI*2;
    return frame;
   });
   b.layers=frames[0];frames[0]=null;
   b.sprite={active:0,frameHeight:h,frames};b.height=n*h;b.fps=12;
   b.selected=b.layers[Math.min(idx,b.layers.length-1)]?.id||b.layers.at(-1)?.id;
   b.focusFrame=false;b.status='已生成 '+n+' 帧 ColorFlow 流动动画 · 每帧 '+w+' × '+h+' px';
   refresh();
  }
  $('flowAnimSeq').onclick=makeFlowAnimation;
  $('flowPhase').oninput=e=>{
   const layer=active();if(!layer||layer.kind!=='flow')return;
   claimLayerScope(layer);
   const pct=Math.max(0,Math.min(100,Number(e.target.value)));layer.motion=pct/100*Math.PI*2;$('flowPhaseOut').value=pct+'%';schedule();saveLater(board);
  };
function makeRainbow(workspace){
 const layer=makeLayer('彩虹蒙版 '+String(++workspace.serial).padStart(2,'0'),'暮光紫霞','clip');
 Object.assign(layer,{kind:'spectrum',angle:0,range:'hue',phase:0,mapped:false});
 Object.assign(layer.original,{angle:0,range:'hue',phase:0,mapped:false});
 return layer;
}
function addImportLayers(workspace,imported){
 const rainbow=makeRainbow(workspace);
 if(imported.mode==='clip')rainbow.asset=imported.asset;
 workspace.layers.splice(workspace.layers.indexOf(imported)+1,0,rainbow);

 const base=baseOf(workspace);
 const source=base?.asset?base:imported;
 const copy=makeLayer(source.name+' 副本 · 明度','暮光紫霞','luminosity');
 copy.asset=source.asset;copy.offsetX=source.offsetX||0;copy.offsetY=source.offsetY||0;
 copy.mapped=false;
 copy.original.mapped=false;
 workspace.layers.push(copy);
 workspace.selected=copy.id;
}
$('add').onclick=()=>{
 const canvas=createCanvas(board.width,frameHeight());
 const layer=makeLayer('透明图层 '+String(++board.serial).padStart(2,'0'));
 layer.kind='pixels';layer.mapped=layer.original.mapped=false;
 layer.asset=canvasAsset(canvas,layer.name);
 board.layers.splice(board.layers.indexOf(active())+1,0,layer);
 board.selected=layer.id;board.comparing=false;refresh();
};
$('duplicate').onclick=()=>{
 const src=active();if(!src||src.locked)return;
 const layer={...src,id:uid(),name:src.name+' 副本',isBase:false,locked:false,colors:[...src.colors],original:{...src.original}};
 if(src.selectionScope)layer.selectionScope={...src.selectionScope,rects:src.selectionScope.rects.map(rect=>({...rect})),base:cloneScopeValue(src.selectionScope.base)};
 if(src.effectMask){layer.effectMask=cloneEffectMask(src.effectMask,false);layer.effectMaskDefault=cloneEffectMask(src.effectMaskDefault,false)}
 board.layers.splice(board.layers.indexOf(src)+1,0,layer);board.selected=layer.id;refresh();
};
$('remove').onclick=()=>{const layer=active();if(!layer||layer.locked)return;
 if(board.maskPreviewId===layer.id)board.maskPreviewId=null;
 if(layer.effectMask)layer.effectMask.preview=false;
 const index=board.layers.indexOf(layer);board.layers.splice(index,1);board.selected=board.layers[Math.min(index,board.layers.length-1)]?.id??null;
 if(!referenceOf(board))board.comparing=false;refresh()};
function move(delta){const idx=board.layers.indexOf(active());if(!canMove(idx,delta))return;const dest=idx+delta;
 [board.layers[idx],board.layers[dest]]=[board.layers[dest],board.layers[idx]];refresh()}
$('up').onclick=()=>move(1);$('down').onclick=()=>move(-1);
function imageLayerFrom(canvas,name){
 const layer=makeLayer(name,'银盐黑白','source-over',100);
 layer.kind='pixels';layer.mapped=layer.original.mapped=false;
 layer.asset=canvasAsset(canvas,name);
 return layer;
}
function mergeReady(){return !!board&&!board.sprite&&!board.comparing&&!board.maskPreviewId}
function canMergeDown(){
 if(!mergeReady())return false;
 const index=board.layers.indexOf(active()),upper=board.layers[index],lower=board.layers[index-1];
 if(index<1||!upper||!lower)return false;
 if(upper.locked||lower.locked||!upper.visible||!lower.visible)return false;
 if(upper.mode==='clip'&&lower.mode==='clip')return false;
 return !isEffectMask(upper)&&!isEffectMask(lower);
}
function canMergeVisible(){
 if(!mergeReady())return false;
 return board.layers.filter(layer=>layer.visible&&!layer.locked).length>1;
}
function opaqueRaster(layer){
 if(!layer.asset?.image||layer.mode!=='source-over'||layer.opacity!==100)return false;
 if((Number(layer.scale)||1)!==1||(Number(layer.rotation)||0)!==0||layer.offsetX||layer.offsetY)return false;
 const image=layer.asset.image;
 if(image.width<board.width||image.height<frameHeight())return false;
 const data=image.getContext('2d').getImageData(0,0,image.width,image.height).data;
 const step=Math.max(4,Math.floor(data.length/4096/4)*4);
 for(let i=3;i<data.length;i+=step)if(data[i]<250)return false;
 return true;
}
function mergeDown(){
 if(!canMergeDown())return;
 const index=board.layers.indexOf(active()),upper=board.layers[index],lower=board.layers[index-1];
 const canvas=createCanvas(board.width,frameHeight());
 // Mapping layers sample the backdrop, and translucent layers let it show through,
 // so a pair rendered on its own would lose what sits underneath. Bake the stack
 // they actually see whenever the lower layer cannot stand on its own.
 const sampled=lower.mapped||lower.mode!=='source-over'||Number(lower.opacity)!==100||!opaqueRaster(lower);
 if(sampled)composeFrame(canvas,{...board,layers:board.layers.slice(0,index+1),height:frameHeight()});
 else composeFrame(canvas,{...board,layers:[lower,upper],height:frameHeight()});
 const merged=imageLayerFrom(canvas,lower.name);
 if(!sampled){merged.mode=lower.mode;merged.opacity=lower.opacity}
 board.layers.splice(index-1,2,merged);board.selected=merged.id;
 board.status='已向下合并「'+upper.name+'」';
 refresh();
}
function mergeVisible(){
 if(!canMergeVisible())return;
 const layers=board.layers,merging=layers.map((layer,index)=>({layer,index})).filter(({layer})=>layer.visible&&!layer.locked);
 const top=Math.max(...merging.map(({index})=>index));
 const canvas=createCanvas(board.width,frameHeight());
 composeFrame(canvas,{...board,layers:layers.slice(0,top+1),height:frameHeight()});
 const merged=imageLayerFrom(canvas,layers[top].name+' 合并'),next=[];
 for(let i=0;i<layers.length;i++){
  if(i===top)next.push(merged);
  if(layers[i].visible&&!layers[i].locked)continue;
  next.push(layers[i]);
 }
 board.layers=next;board.selected=merged.id;
 const kept=layers.filter(layer=>layer.visible&&layer.locked).length;
 board.status='已合并 '+merging.length+' 个可见图层'+(kept?'（保留 '+kept+' 个锁定图层）':'');
 refresh();
}
$('mergeDown').onclick=mergeDown;$('mergeVisible').onclick=mergeVisible;
$('reset').onclick=()=>{const l=active();if(!l||l.locked)return;claimLayerScope(l);if(isEffectMask(l)){resetEffectMask();return}if(isEffect(l)){resetStripe();return}Object.assign(l,l.original,{brightness:0,contrast:0,saturation:0,colors:[...byName(l.original.preset).colors]});revealPreset(l);refresh()};
$('reverse').onclick=()=>{const l=active();if(!l)return;claimLayerScope(l);l.colors.reverse();l.preset=null;refresh()};
$('mapping').onchange=e=>{const l=active();if(!l)return;claimLayerScope(l);l.mapped=e.target.checked;refresh()};
$('blend').onchange=e=>{const l=active();if(!l)return;claimLayerScope(l);if(isEffectMask(l)){if(e.target.value==='clip'){l.effectMask.use='mask';l.mode='clip'}else{l.effectMask.use='texture';l.maskBlend=e.target.value;l.mode=e.target.value}}else l.mode=e.target.value;refresh()};
$('opacity').oninput=e=>{const l=active();if(!l)return;claimLayerScope(l);l.opacity=Number(e.target.value);setOpacityDisplay();renderLayers();schedule();saveLater(board)};
for(const key of TONE_KEYS){
 const input=$(toneInputId(key));
 input.oninput=()=>{const layer=active();if(!layer)return;claimLayerScope(layer);layer[key]=Math.max(-100,Math.min(100,Number(input.value)||0));const value=layer[key];$(toneOutputId(key)).textContent=(value>0?'+':'')+value+'%';schedule();saveLater(board)};
}
$('toneReset').onclick=()=>{const layer=active();if(!layer)return;claimLayerScope(layer);for(const key of TONE_KEYS)layer[key]=0;renderProperties();schedule();saveLater(board)};
$('prev').onclick=()=>{board.page--;renderPresets();saveLater(board)};$('next').onclick=()=>{board.page++;renderPresets();saveLater(board)};
const IS_IOS=/iP(hone|ad|od)/i.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function createCanvas(w,h){
 let cw=Math.max(1,Math.round(Number(w)||1)),ch=Math.max(1,Math.round(Number(h)||1));
 const maxPixels=IS_IOS?16777216:67108864;
 if(cw*ch>maxPixels){const sc=Math.sqrt(maxPixels/(cw*ch));cw=Math.max(1,Math.floor(cw*sc));ch=Math.max(1,Math.floor(ch*sc));}
 const c=document.createElement('canvas');c.width=cw;c.height=ch;return c;
}
const LUT_CACHE=new Map();
const LUT32_CACHE=new Map();
const IS_LITTLE_ENDIAN=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
function lookupKey(colors){return colors.join(',')}
function lookup(colors){
 const key=lookupKey(colors);
 const hit=LUT_CACHE.get(key);
 if(hit)return hit;
 const stops=colors.map(hex=>[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16)));
 const table=new Uint8ClampedArray(256*3);
 const u32=new Uint32Array(256);
 for(let i=0;i<256;i++){
  const position=i*(stops.length-1)/255, left=Math.min(stops.length-2,Math.floor(position)), amount=position-left;
  const r=Math.round(stops[left][0]*(1-amount)+stops[left+1][0]*amount);
  const g=Math.round(stops[left][1]*(1-amount)+stops[left+1][1]*amount);
  const b=Math.round(stops[left][2]*(1-amount)+stops[left+1][2]*amount);
  table[i*3]=r;table[i*3+1]=g;table[i*3+2]=b;
  u32[i]=IS_LITTLE_ENDIAN?(r|(g<<8)|(b<<16)):((r<<24)|(g<<16)|(b<<8));
 }
 if(LUT_CACHE.size>64){const first=LUT_CACHE.keys().next().value;LUT_CACHE.delete(first);LUT32_CACHE.delete(first);}
 LUT_CACHE.set(key,table);
 LUT32_CACHE.set(key,u32);
 return table;
}
function drawNative(ctx,image,w,h,dx=0,dy=0){
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(image,Math.floor((w-image.width)/2)+dx,Math.floor((h-image.height)/2)+dy);
}
function remap(pixels,colors,opaque=false){
 const map=lookup(colors), key=lookupKey(colors), u32=LUT32_CACHE.get(key);
 if(u32&&IS_LITTLE_ENDIAN&&(pixels.byteOffset&3)===0&&(pixels.byteLength&3)===0){
  const out32=new Uint32Array(pixels.buffer,pixels.byteOffset,pixels.byteLength>>>2);
  if(opaque){
   for(let p=0,n=out32.length;p<n;p++){
    const v=out32[p];
    const luma=((v&255)*13933+((v>>>8)&255)*46871+((v>>>16)&255)*4732+32768)>>>16;
    out32[p]=0xFF000000|u32[luma];
   }
  }else{
   for(let p=0,n=out32.length;p<n;p++){
    const v=out32[p];
    const luma=((v&255)*13933+((v>>>8)&255)*46871+((v>>>16)&255)*4732+32768)>>>16;
    out32[p]=(v&0xFF000000)|u32[luma];
   }
  }
  return;
 }
 for(let i=0;i<pixels.length;i+=4){
  const idx=3*(((pixels[i]*13933+pixels[i+1]*46871+pixels[i+2]*4732+32768)>>>16));
  pixels[i]=map[idx];pixels[i+1]=map[idx+1];pixels[i+2]=map[idx+2];if(opaque)pixels[i+3]=255;
 }
}
function remapCanvas(ctx,colors,w,h,opaque=false){
 const map=lookup(colors);
 if(window.ChromaGPU&&window.ChromaGPU.remapCanvas(ctx,map,lookupKey(colors),w,h,opaque))return;
 const data=ctx.getImageData(0,0,w,h);
 remap(data.data,colors,opaque);
 ctx.putImageData(data,0,0);
}
function blend(ctx,image,layer){
 ctx.save();ctx.globalCompositeOperation=layer.mode;ctx.globalAlpha=layer.opacity/100;
 ctx.drawImage(image,0,0);ctx.restore();
}
// Aligned copies over a clipped version of the same image share its pixel coverage.
function hasMaskedSource(layers,index,layer){
 if(!layer.asset||layer.mode==='source-over'||layer.kind==='flow'||layer.kind==='spectrum'||stroke?.layer===layer)return false;
 for(let i=0;i<index;i++){
  const source=layers[i];
  if(!source.visible||source.opacity!==100||source.mode==='clip'||source.kind==='spectrum'||source.kind==='flow'||
     source.asset!==layer.asset||stroke?.layer===source||
     layerShift(source,'offsetX')!==layerShift(layer,'offsetX')||layerShift(source,'offsetY')!==layerShift(layer,'offsetY')||(source.scale||1)!==(layer.scale||1)||(source.rotation||0)!==(layer.rotation||0))continue;
  for(let j=i+1;j<index&&layers[j].mode==='clip';j++){
   if(layers[j].visible&&layers[j].opacity>0)return true;
  }
 }
 return false;
}
function blendWithinCoverage(ctx,surface,layer){
 const w=surface.width,h=surface.height,paint=surface.getContext('2d');
 const source=paint.getImageData(0,0,w,h),s=source.data;
 // Opaque and binary-alpha sprites already have the correct native blend.
 let first=3;
 while(first<s.length&&(s[first]===0||s[first]===255))first+=4;
 if(first>=s.length){blend(ctx,surface,layer);return}
 const backdrop=ctx.getImageData(0,0,w,h),d=backdrop.data,coverage=new Uint8Array(w*h);
 let changed=false;
 for(let i=first,p=(first-3)/4;i<s.length;i+=4,p++){
  const a=d[i];
  if(!s[i]||!a||a===255||s[i]>a)continue;
  coverage[p]=a;changed=true;
  // Blend in straight RGB over the already-covered part of this pixel.
  // Reapply that coverage exactly once after the browser evaluates the blend mode.
  s[i]=Math.round(255*s[i]/a);d[i]=255;
 }
 if(changed){ctx.putImageData(backdrop,0,0);paint.putImageData(source,0,0)}
 blend(ctx,surface,layer);
 if(changed){
  const result=ctx.getImageData(0,0,w,h);
  for(let p=0;p<coverage.length;p++)if(coverage[p])result.data[4*p+3]=coverage[p];
  ctx.putImageData(result,0,0);
 }
}
const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
// Partition non-neutral colors into six disjoint hue sectors. Within each sector,
// chroma and the intermediate channel select a hue, then the minimum channel selects lightness.
let hueBands;
function rgbBands(){
 if(hueBands)return hueBands;
 const bands=[];
 for(let chroma=1;chroma<256;chroma++)for(let mid=0;mid<chroma;mid++)bands.push({chroma,mid});
 bands.sort((a,b)=>a.mid*b.chroma-b.mid*a.chroma||a.chroma-b.chroma);
 let end=0;for(const band of bands){band.start=end;end+=256-band.chroma}
 hueBands=bands;return bands;
}
function rgbAt(rank,bands){
 const count=2796160,sector=Math.floor(rank/count);
 if(sector===6)return (rank-6*count)*0x010101;
 const index=rank%count;
 let a=0,b=bands.length;
 while(a+1<b){const m=(a+b)>>>1;if(bands[m].start<=index)a=m;else b=m}
 const {start,chroma,mid}=bands[a],low=index-start,high=low+chroma;
 switch(sector){
  case 0:return high<<16|(low+mid)<<8|low;
  case 1:return (high-mid)<<16|high<<8|low;
  case 2:return low<<16|high<<8|low+mid;
  case 3:return low<<16|(high-mid)<<8|high;
  case 4:return (low+mid)<<16|low<<8|high;
  default:return high<<16|low<<8|high-mid;
 }
}
function spectrumSpan(layer,w=layer.fieldW||board.width,h=layer.fieldH||(board.sprite?.frameHeight||board.height)){
 if(layer.range==='rgb')return 4096;
 const [dx,dy]=directions[(layer.angle||0)/45];
 return Math.abs(dx)*(w-1)+Math.abs(dy)*(h-1)+1;
}
function paintSpectrum(ctx,layer,w,h){
 const [dx,dy]=directions[(layer.angle||0)/45];
 if(layer.range==='rgb'){
  const bands=rgbBands(),image=ctx.createImageData(w,h),pixels=image.data;
  // Each direction permutes the two 12-bit coordinates bijectively on a 4096-square atlas.
  const shift=(layer.phase||0)|0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=Math.floor((x+.5)*4096/w),v=Math.floor((y+.5)*4096/h);
   const phase=((dx<0?4095:0)+(dy<0?4095:0)+dx*u+dy*v+shift)&4095;
   const tone=dx?v:u,color=rgbAt(phase*4096+tone,bands),i=(y*w+x)*4;
   pixels[i]=color>>>16;pixels[i+1]=(color>>>8)&255;pixels[i+2]=color&255;pixels[i+3]=255;
  }
  ctx.putImageData(image,0,0);
 }else{
  const span=Math.abs(dx)*(w-1)+Math.abs(dy)*(h-1);
  const total=span+1;
  const shift=Math.round(layer.phase||0);
  const ramp=new Uint8Array((span+1)*3);
  const stops=spectrumStops.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
  for(let i=0;i<=span;i++){
   const position=i*6/Math.max(1,span),left=Math.min(5,Math.floor(position)),t=position-left;
   for(let c=0;c<3;c++)ramp[i*3+c]=Math.round(stops[left][c]*(1-t)+stops[left+1][c]*t);
  }
  const image=ctx.createImageData(w,h),pixels=image.data;
  const origin=(dx<0?w-1:0)+(dy<0?h-1:0);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let j=origin+x*dx+y*dy+shift;j=((j%total)+total)%total;
   const r=j*3,i=(y*w+x)*4;
   pixels[i]=ramp[r];pixels[i+1]=ramp[r+1];pixels[i+2]=ramp[r+2];pixels[i+3]=255;
  }
  ctx.putImageData(image,0,0);
 }
}
function paintFlowLayer(ctx,layer,w,h){
 const motion=typeof layer.motion==='number'&&layer.asset?.image;
 let mx=0,my=0,ms=1;
 if(motion){ms=1.24;mx=Math.floor((w-w*ms)/2)+Math.cos(layer.motion)*w*.06+layerShift(layer,'offsetX');my=Math.floor((h-h*ms)/2)+Math.sin(layer.motion)*h*.04+layerShift(layer,'offsetY');ctx.drawImage(layer.asset.image,mx,my,w*ms,h*ms);}
 else {const image=stroke?.layer===layer?stroke.surface:layer.asset?.image;if(image)drawNative(ctx,image,w,h,layerShift(layer,'offsetX'),layerShift(layer,'offsetY'));}
 if(layer.flowAlpha){
  const mask=createCanvas(w,h),mctx=mask.getContext('2d');
  if(motion)mctx.drawImage(layer.flowAlpha.image,mx,my,w*ms,h*ms);
  else drawNative(mctx,layer.flowAlpha.image,w,h,layerShift(layer,'offsetX'),layerShift(layer,'offsetY'));
  ctx.save();ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0);ctx.restore();
 }
 if(layer.mapped)remapCanvas(ctx,layer.colors,w,h)
}
function paintSpectrumLayer(ctx,layer,w,h){
 const fw=layer.fieldW||w,fh=layer.fieldH||h;
 const dx=Math.floor((w-fw)/2)+layerShift(layer,'offsetX'),dy=Math.floor((h-fh)/2)+layerShift(layer,'offsetY');
 if(dx||dy||fw!==w||fh!==h){
  const field=createCanvas(fw,fh);paintSpectrum(field.getContext('2d'),layer,fw,fh);ctx.drawImage(field,dx,dy);
 }else paintSpectrum(ctx,layer,w,h);
 if(layer.asset&&layer.asset.image){
  const mask=createCanvas(w,h);drawNative(mask.getContext('2d'),layer.asset.image,w,h,layerShift(layer,'offsetX'),layerShift(layer,'offsetY'));
  ctx.save();ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0);ctx.restore();
 }
 if(layer.mapped)remapCanvas(ctx,layer.colors,w,h)
}
function layerTone(layer){
 const b=Number(layer?.brightness)||0,c=Number(layer?.contrast)||0,s=Number(layer?.saturation)||0;
 return (b||c||s)?{b:1+b/100,c:1+c/100,s:1+s/100}:null;
}
function toneFilterCss(layer){
 const tone=layerTone(layer);
 return tone?('brightness('+tone.b+') contrast('+tone.c+') saturate('+tone.s+')'):'';
}
const toneLutCache=new Map();
// Fallback for engines without ctx.filter: adjust the layer surface in place.
function applyTone(canvas,layer){
 const tone=layerTone(layer);if(!tone)return;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const image=ctx.getImageData(0,0,canvas.width,canvas.height),d=image.data;
 const key=tone.b+'|'+tone.c;
 let lut=toneLutCache.get(key);
 if(!lut){
  lut=new Uint8ClampedArray(256);
  for(let i=0;i<256;i++)lut[i]=Math.max(0,Math.min(255,((i*tone.b)-128)*tone.c+128));
  if(toneLutCache.size>24)toneLutCache.clear();
  toneLutCache.set(key,lut);
 }
 const s=tone.s;
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue;
  const r=lut[d[i]],g=lut[d[i+1]],b=lut[d[i+2]];
  const l=0.2126*r+0.7152*g+0.0722*b;
  d[i]=l+(r-l)*s;d[i+1]=l+(g-l)*s;d[i+2]=l+(b-l)*s;
 }
 ctx.putImageData(image,0,0);
}
function warpLayerSurface(source,layer,w,h,shiftContent=false){
  const scale=Math.max(.01,Number(layer.scale)||1),rotation=Number(layer.rotation)||0;
  const ox=layerShift(layer,'offsetX'),oy=layerShift(layer,'offsetY');
  if(scale===1&&rotation===0&&(!shiftContent||(!ox&&!oy)))return source;
  const out=createCanvas(w,h),ctx=out.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.translate(w/2+ox,h/2+oy);
  ctx.rotate(rotation*Math.PI/180);
  ctx.scale(scale,scale);
  ctx.translate(shiftContent?-w/2:-(w/2+ox),shiftContent?-h/2:-(h/2+oy));
  ctx.drawImage(source,0,0);
  return out;
}
const LAYER_SCOPE_KEYS=['scale','rotation','offsetX','offsetY','brightness','contrast','saturation','opacity','mode','mapped','colors','preset','angle','range','phase','motion','effect','effectMask','maskBlend','effectUse'];
const LAYER_SCOPE_DEFAULTS={scale:1,rotation:0,offsetX:0,offsetY:0,brightness:0,contrast:0,saturation:0,opacity:100,mode:'source-over',mapped:false,colors:[],preset:null,angle:0,range:'hue',phase:0,motion:0,effect:null,effectMask:null,maskBlend:null,effectUse:'texture'};
function cloneScopeValue(value){
 if(value==null||typeof value!=='object')return value;
 try{return typeof structuredClone==='function'?structuredClone(value):JSON.parse(JSON.stringify(value))}catch{return Array.isArray(value)?value.slice():{...value}}
}
function captureLayerScopeBase(layer){
 const base={};
 for(const key of LAYER_SCOPE_KEYS){
  const value=layer[key]===undefined?LAYER_SCOPE_DEFAULTS[key]:layer[key];
  base[key]=cloneScopeValue(value);
 }
 return base;
}
function layerWithScopeBase(layer){
 const base=layer.selectionScope?.base;if(!base)return layer;
 const copy={...layer};
 for(const key of LAYER_SCOPE_KEYS)copy[key]=cloneScopeValue(base[key]);
 delete copy.selectionScope;
 return copy;
}
function scopeLayerVariant(layer,plan){
 if(!plan||!layer?.selectionScope)return layer;
 if(plan.target===layer)return layer;
 return layerWithScopeBase(layer);
}
function scopeRectFromSelection(){
 if(!selectionFits(selection)||floatingSelection)return null;
 const rect={x:selection.x,y:selection.y,w:selection.w,h:selection.h,frame:selection.frame};
 if(rect.x<=0&&rect.y<=0&&rect.x+rect.w>=board.width&&rect.y+rect.h>=frameHeight())return null;
 return rect;
}
function syncScopeBadge(layer=active()){
 const badge=$('scopeBadge');if(!badge)return;
 const has=!!layer?.selectionScope;
 badge.hidden=!has;
 if(has){
  badge.textContent='仅选区 ×';
  badge.title='局部调整只作用于选区；点击应用到整层';
  badge.setAttribute('aria-label','局部调整只作用于选区，点击应用到整层');
 }
}
function claimLayerScope(layer=active()){
 if(!layer||layer.locked)return false;
 const rect=scopeRectFromSelection();if(!rect)return false;
 let scope=layer.selectionScope;
 if(!scope){
  layer.selectionScope={rects:[rect],base:captureLayerScopeBase(layer)};
  syncScopeBadge(layer);renderLayers();
  board.status='局部调整已开启：只作用于选区';
  updateView();
 }else if(!scope.rects.some(item=>item.x===rect.x&&item.y===rect.y&&item.w===rect.w&&item.h===rect.h&&item.frame===rect.frame)){
  scope.rects.push(rect);
  syncScopeBadge(layer);renderLayers();
  board.status='已把当前选区加入局部调整范围';
  updateView();
 }
 return true;
}
function scopedLayers(b){
 const frame=b.sprite?b.sprite.active:0;
 return (b.layers||[]).filter(layer=>layer?.selectionScope&&(!b.sprite||(layer.selectionScope.frame??0)===frame));
}
let scopeComposeDepth=0;
function composeFrame(canvas,b,original=false){
 const scopes=original?[]:scopedLayers(b);
 if(!scopes.length||scopeComposeDepth)return composeFrameRaw(canvas,b,original);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 scopeComposeDepth++;
 try{
  composeFrameRaw(canvas,b,false,{baseAll:true});
  for(const target of scopes){
   const tile=createCanvas(canvas.width,canvas.height);
   composeFrameRaw(tile,b,false,{target});
   for(const rect of target.selectionScope.rects||[]){
    const x=Math.max(0,Math.floor(rect.x)),y=Math.max(0,Math.floor(rect.y));
    const right=Math.min(canvas.width,Math.ceil(rect.x+rect.w)),bottom=Math.min(canvas.height,Math.ceil(rect.y+rect.h));
    const w=right-x,h=bottom-y;if(w<=0||h<=0)continue;
    ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;if('filter' in ctx)ctx.filter='none';
    ctx.clearRect(x,y,w,h);ctx.drawImage(tile,x,y,w,h,x,y,w,h);ctx.restore();
   }
  }
 }finally{scopeComposeDepth--;}
}
function composeFrameRaw(canvas,b,original=false,scopePlan=null){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.clearRect(0,0,w,h);
 if(original){
  const base=baseOf(b),ref=base?.asset?base:b.layers.find(l=>l.asset);
  if(ref)drawNative(ctx,ref.asset.image,w,h,layerShift(ref,'offsetX'),layerShift(ref,'offsetY'));return;
 }
 const surface=createCanvas(w,h),paint=surface.getContext('2d',{willReadFrequently:true});
 let clipped;
 for(let i=0;i<b.layers.length;i++){
  const layerIndex=i,layer=scopeLayerVariant(b.layers[i],scopePlan);
  if(layer.kind==='effectMask'&&layer.effectMask?.use==='mask'){
   if(!layer.visible||!layer.opacity)continue;
   const maskCanvas=createCanvas(w,h);
   paintEffectMask(maskCanvas.getContext('2d'),layer,w,h,true,ctx.canvas);
   const maskSurface=warpLayerSurface(maskCanvas,layer,w,h,true);
   ctx.save();ctx.globalCompositeOperation='destination-in';ctx.globalAlpha=1;ctx.drawImage(maskSurface,0,0);ctx.restore();
   continue;
  }
  if(layer.mode==='clip'||!layer.visible||!layer.opacity)continue;
  paint.clearRect(0,0,w,h);
  let coverage=null,usesRaster=false;
  if(layer.kind==='beam'){
   const backdrop=ctx.getImageData(0,0,w,h),pixels=backdrop.data;
   coverage=new Uint8Array(w*h);
   for(let k=3,p=0;k<pixels.length;k+=4,p++){coverage[p]=pixels[k];pixels[k]=255}
   ctx.putImageData(backdrop,0,0);
   paintBeam(paint,w,h,layer.effect,layerShift(layer,'offsetX'),layerShift(layer,'offsetY'));
  }else if(layer.kind==='spectrum')paintSpectrumLayer(paint,layer,w,h);
  else if(layer.kind==='flow')paintFlowLayer(paint,layer,w,h);
  else if(layer.kind==='effectMask')paintEffectMask(paint,layer,w,h,layer.effectMask?.use==='mask',layer.effectMask?.use==='mask'?null:ctx.canvas);
  else if(layer.asset||stroke?.layer===layer){usesRaster=true;
   raster(paint,layer,w,h);
   if(layer.mapped)remapCanvas(paint,layer.colors,w,h)
  }else if(layer.mapped&&!layer.isBase&&layer.kind!=='pixels'){
   const backdrop=ctx.getImageData(0,0,w,h),pixels=backdrop.data;coverage=new Uint8Array(w*h);
   for(let k=3,p=0;k<pixels.length;k+=4,p++){coverage[p]=pixels[k];pixels[k]=255}
   ctx.putImageData(backdrop,0,0);remap(pixels,layer.colors);
   const fw=layer.fieldW||w,fh=layer.fieldH||h;
   paint.putImageData(backdrop,0,0,Math.floor((w-fw)/2)+layerShift(layer,'offsetX'),Math.floor((h-fh)/2)+layerShift(layer,'offsetY'),fw,fh);
  }else continue;
  // Paint the clipping stack inside its own base surface before blending that surface.
  while(b.layers[i+1]?.mode==='clip'&&b.layers[i+1]?.kind!=='effectMask'){
   const clip=scopeLayerVariant(b.layers[++i],scopePlan);if(!clip.visible||!clip.opacity)continue;
   clipped??=createCanvas(w,h);
   const clipCtx=clipped.getContext('2d');clipCtx.clearRect(0,0,w,h);
   if(clip.kind==='stripe')paintStripe(clipCtx,clip,w,h);
   else if(clip.kind==='flow'){
    paintFlowLayer(clipCtx,clip,w,h);
   }else if(clip.kind==='effectMask')paintEffectMask(clipCtx,clip,w,h,clip.effectMask?.use==='mask',clip.effectMask?.use==='mask'?null:ctx.canvas);
   else paintSpectrumLayer(clipCtx,clip,w,h);
   const clipSurface=warpLayerSurface(clipped,clip,w,h,clip.kind==='effectMask');
   const alphaMask=(clip.kind==='stripe'&&clip.effectUse==='alpha')||(clip.kind==='effectMask'&&clip.effectMask?.use==='mask');
   paint.save();paint.globalCompositeOperation=alphaMask?'destination-in':'source-atop';paint.globalAlpha=alphaMask?1:clip.opacity/100;
   paint.drawImage(clipSurface,0,0);paint.restore();
  }
  const layerSurface=usesRaster?surface:warpLayerSurface(surface,layer,w,h,layer.kind==='effectMask');
  // Colour adjustments ride on the blend draw: the compositor filters the
  // layer surface on the way in, so no extra full-canvas pass is needed.
  const toneCss=toneFilterCss(layer),filterable='filter' in ctx;
  if(toneCss&&!filterable)applyTone(layerSurface,layer);
  ctx.save();
  if(toneCss&&filterable)ctx.filter=toneCss;
  if(hasMaskedSource(b.layers,layerIndex,layer))blendWithinCoverage(ctx,layerSurface,layer);
  else blend(ctx,layerSurface,layer);
  ctx.restore();
  if(coverage){const result=ctx.getImageData(0,0,w,h);
   for(let k=3,p=0;k<result.data.length;k+=4,p++)result.data[k]=coverage[p];
   ctx.putImageData(result,0,0);
  }
 }
}
let previewPixels=null,previewOwner=null,viewport=null,drag=null,vectorFrame=0;
const previewCanvas=createCanvas(1,1);
function schedule(){
 if(frame)return;
 frame=requestAnimationFrame(()=>{
  frame=0;if(previewCanvas.width!==board.width)previewCanvas.width=board.width;
  if(previewCanvas.height!==board.height)previewCanvas.height=board.height;
  const onion=board.sprite&&board.onionSkin&&board.focusFrame&&!board.comparing;
  const previewMask=maskPreviewLayer();
  if(previewMask){composeMaskPreview(previewCanvas,board,previewMask)}else if(onion){
   const ctx=previewCanvas.getContext('2d'),w=board.width,h=board.sprite.frameHeight,top=board.sprite.active*h;
   ctx.clearRect(0,0,previewCanvas.width,previewCanvas.height);
   const ghost=createCanvas(w,h),gctx=ghost.getContext('2d');
   for(const i of [board.sprite.active-1,board.sprite.active+1]){
    if(i<0||i>=board.sprite.frames.length)continue;
    gctx.clearRect(0,0,w,h);composeFrame(ghost,{...board,height:h,layers:frameLayers(board,i)});
    ctx.globalAlpha=i===board.sprite.active-1?0.28:0.16;ctx.drawImage(ghost,0,top);
   }
   gctx.clearRect(0,0,w,h);composeFrame(ghost,{...board,height:h,layers:board.layers});
   ctx.globalAlpha=1;ctx.drawImage(ghost,0,top);
  }else compose(previewCanvas,board,board.comparing);
  previewPixels=previewCanvas.getContext('2d').getImageData(0,0,board.width,board.height);
  previewOwner=board;renderVector();
 });
}
function renderVector(){
 if(!previewPixels||previewOwner!==board)return;
 const svg=$('picture'),box=svg.getBoundingClientRect(),sw=box.width||640,sh=box.height||360;
 // Align the SVG viewport itself before mapping runs to device pixels. Some engines
 // round an outer SVG's layout origin to a CSS pixel even on high-density screens.
 const left=box.left-(parseFloat(svg.style.left)||0),screenTop=box.top-(parseFloat(svg.style.top)||0);
 svg.style.position='relative';svg.style.left=(Math.round(left)-left)+'px';svg.style.top=(Math.round(screenTop)-screenTop)+'px';
 const {width:w,height:h,data}=previewPixels;
 const focused=board.sprite&&board.focusFrame&&!board.maskPreviewId,viewHeight=focused?board.sprite.frameHeight:h,top=focused?board.sprite.active*viewHeight:0;
 const scale=Math.min(sw/w,sh/viewHeight)*board.zoom/100,vw=sw/scale,vh=sh/scale;
 const clampPan=(p,extent,view)=>Math.max(-Math.max(0,extent-view)/2,Math.min(Math.max(0,extent-view)/2,p||0));
 const px=clampPan(board.panX,w,vw),py=clampPan(board.panY,viewHeight,vh);
 const x0=(w-vw)/2+px,y0=top+(viewHeight-vh)/2+py;
 viewport={scale,px,py,w,h:viewHeight,vw,vh,x0,y0,top};
 $('stage').classList.toggle('magnified',vw<w||vh<viewHeight);
 svg.setAttribute('viewBox',[x0,y0,vw,vh].join(' '));
 $('paper').setAttribute('width',w);$('paper').setAttribute('y',top);$('paper').setAttribute('height',viewHeight);
 const right=Math.min(w,Math.ceil(x0+vw)),bottom=Math.min(top+viewHeight,Math.ceil(y0+vh));
 const startX=Math.max(0,Math.floor(x0)),startY=Math.max(top,Math.floor(y0));
 // Simplify dense overview frames; inspecting a pixel always uses its native value.
 const step=scale>=1?1:Math.max(1,Math.ceil(Math.sqrt((right-startX)*(bottom-startY)/100000)));
 // Use the same physical-pixel boundary for both adjoining runs at fractional zoom or DPR.
 const matrix=svg.getScreenCTM?.(),dpr=window.devicePixelRatio||1;
 const sx=matrix?.a>0?matrix.a*dpr:1,sy=matrix?.d>0?matrix.d*dpr:1;
 const ox=(matrix?.e||0)*dpr%1,oy=(matrix?.f||0)*dpr%1;
 const snapX=x=>Math.round(x*sx+ox),snapY=y=>Math.round(y*sy+oy);
 const pixelPaths=$('pixelPaths');
 pixelPaths.setAttribute('transform','matrix('+[1/sx,0,0,1/sy,-ox/sx,-oy/sy].join(' ')+')');
 const paths=new Map(),word=new Uint32Array(data.buffer,data.byteOffset,data.length/4);
 for(let y=Math.max(top,startY-startY%step);y<bottom;y+=step){
  const row=snapY(y),dy=snapY(Math.min(y+step,top+viewHeight))-row;
  if(!dy)continue;
  for(let x=startX-startX%step;x<right;){
   const at=y*w+x,k=word[at],p=at*4;let end=x+step;
   while(end<right&&word[y*w+end]===k)end+=step;
   if(data[p+3]){
    let group=paths.get(k);if(!group){group={color:'#'+((1<<24)+(data[p]<<16)+(data[p+1]<<8)+data[p+2]).toString(16).slice(1),alpha:data[p+3],runs:[]};paths.set(k,group)}
    const col=snapX(x),dx=snapX(Math.min(end,w))-col;
    if(dx)group.runs.push('M'+col+' '+row+'h'+dx+'v'+dy+'h-'+dx+'z');
   }
   x=end;
  }
 }
 const markup=[];for(const {color,alpha,runs} of paths.values())
  markup.push('<path fill="'+color+'"'+(alpha<255?' fill-opacity="'+alpha/255+'"':'')+' d="'+runs.join('')+'"/>');
 pixelPaths.innerHTML=markup.join('');
 renderGrid(startX,startY,right,bottom,scale);
}
function requestVector(){
 if(vectorFrame)return;vectorFrame=requestAnimationFrame(()=>{vectorFrame=0;renderVector()});
}
if(window.ResizeObserver)new ResizeObserver(requestVector).observe($('stage'));
else window.addEventListener('resize',requestVector);
$('picture').onpointerdown=e=>{
 if(e.button!==0||!viewport||!$('stage').classList.contains('magnified'))return;
 drag={x:e.clientX,y:e.clientY,...viewport};$('picture').setPointerCapture(e.pointerId);$('stage').classList.add('panning');
};
$('picture').onpointermove=e=>{
 if(!drag)return;
 const limit=(v,extent)=>Math.max(-extent,Math.min(extent,v));
 board.panX=limit(drag.px+(drag.x-e.clientX)/drag.scale,Math.max(0,drag.w-drag.vw)/2);
 board.panY=limit(drag.py+(drag.y-e.clientY)/drag.scale,Math.max(0,drag.h-drag.vh)/2);
 requestVector();
};
$('picture').onlostpointercapture=()=>{if(drag){drag=null;$('stage').classList.remove('panning');saveLater(board)}};

function updateView(){
 workflowUI();
 const ref=referenceOf(board),zoom=board.zoom;
 $('canvasDocument').textContent=board.realMode?'真实画布':(ref?'底图 '+ref.name:titleOf(board));
 $('dimensions').textContent=board.width?board.width+' × '+board.height+' px':'空白画布';
 $('stage').style.setProperty('--zoom',zoom/100);$('zoomValue').textContent=Math.round(zoom)+'%';$('minus').disabled=zoom<=minZoom();$('plus').disabled=zoom>=maxZoom();
 $('emptyCanvas').hidden=true;$('export').disabled=false;$('compare').disabled=!ref;
 $('compare').setAttribute('aria-pressed',String(board.comparing));const compareLabel=board.comparing?'返回效果':'对比原图';$('compare').setAttribute('aria-label',compareLabel);$('compare').title=compareLabel;
 $('status').textContent=board.status;
}
function refresh(save=true){initHistory(board);renderPaintUI();frameControls();drawTabs();renderLayers();renderProperties();renderPresets();updateView();schedule();renderSelection();if(save)saveLater(board)}
function maxZoom(){return Math.max(6400,Math.max(board.width,board.height)*100)}
function fitScale(){
 const box=$('picture').getBoundingClientRect();
 const h=board.sprite&&board.focusFrame?board.sprite.frameHeight:board.height;
 return Math.min((box.width||640)/board.width,(box.height||360)/h);
}
function minZoom(){return Math.min(25,100/fitScale())}
function zoomTo(value){board.zoom=Math.max(minZoom(),Math.min(maxZoom(),value));updateView();renderVector();saveLater(board)}
$('minus').onclick=()=>zoomTo(board.zoom/2);$('plus').onclick=()=>zoomTo(board.zoom*2);
$('zoomValue').onclick=()=>{board.panX=board.panY=0;zoomTo(100)};
$('compare').onclick=()=>{board.comparing=!board.comparing;updateView();schedule();saveLater(board)};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('preview').requestFullscreen()}catch{$('status').textContent='当前浏览器不支持全屏'}};
function decodeImage(im,url){
 return new Promise((resolve,reject)=>{
  let done=false;
  const finish=(fn,value)=>{if(done)return;done=true;clearTimeout(timer);fn(value)};
  // decode() can stay pending forever in embedded webviews; never let a
  // single image hold up the whole workspace restore.
  const timer=setTimeout(()=>finish(reject,new Error('图片解码超时')),10000);
  im.onload=()=>finish(resolve,im);
  im.onerror=()=>finish(reject,new Error('图片无法解码'));
  im.src=url;
  // decode() is only a shortcut: it rejects for detached or already-loaded
  // sources, and a rejection alone must not fail a picture that still loads.
  if(typeof im.decode==='function'){
   try{im.decode().then(()=>finish(resolve,im),()=>{})}catch{}
  }
 });
}
async function decodeAsset(url,name){
 const im=new Image();
 await decodeImage(im,url);
 const scale=Math.min(1,80/Math.max(im.width,im.height)),thumb=createCanvas(Math.max(1,Math.round(im.width*scale)),Math.max(1,Math.round(im.height*scale)));
 thumb.getContext('2d').drawImage(im,0,0,thumb.width,thumb.height);
 return {url,name,image:im,thumb:thumb.toDataURL('image/png')};
}
function readFile(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file)})}
const imports=new WeakMap(),baseSlot=new WeakMap();
function showImportToast(message, duration, layerId){
  const el=$('importToast');
  if(!el)return;
  el.textContent=message;
  el.dataset.layer=layerId||'';
  el.hidden=false;
  clearTimeout(el._t);
  el._t=setTimeout(()=>{el.hidden=true},duration||3200);
}
function targetFor(base=false){
 const layer=base?baseOf(board):active();
 return {board,layer:layer||null};
}
function pickImage(target){importTarget=target;$('file').click()}
$('import').onclick=()=>pickImage({createWorkspace:true});
$('emptyCanvas').onclick=()=>pickImage(targetFor(true));
$('layerImport').onclick=()=>pickImage({...targetFor(),replace:true});
async function importFile(file,target){
 if(!file)return;
 if(file.size>50*1024*1024){if(board){board.status='图片超过 50 MB 上限，请先压缩后再导入';updateView()}return;}
 const {board:b,layer,createWorkspace,replace}=target,epoch=projectEpoch;
 let gifImport=false;
 // A late decode belongs to the initiating layer, even after switching workspaces.
 const slots=layer?imports:baseSlot,key=layer||b||target,token=Symbol();slots.set(key,token);
 try{
  const url=await readFile(file),start=url.indexOf(',')+1,signature=url.slice(start,start+8);
  if(epoch!==projectEpoch)return;
  gifImport=signature==='R0lGODdh'||signature==='R0lGODlh';
  if(gifImport){
   const bytes=Uint8Array.from(atob(url.slice(start)),c=>c.charCodeAt(0));
   await openGifWorkspace(bytes,file.name,()=>epoch===projectEpoch);return;
  }
  const asset=await decodeAsset(url,file.name);if(epoch!==projectEpoch)return;
  if(createWorkspace){
   if(slots.get(key)!==token)return;
   openNewWorkspace({width:asset.image.naturalWidth||asset.image.width,height:asset.image.naturalHeight||asset.image.height},asset);
   return;
  }
  if(slots.get(key)!==token||!boards.includes(b)||(layer&&!b.layers.includes(layer)))return;
  let dest=layer;
  if(!dest){dest=makeBase();b.layers.unshift(dest);b.selected=dest.id}
  dest.asset=asset;dest.visible=true;
  // "Import image" inside 图层属性 replaces that layer's image. The gradient
  // stack (rainbow clip + luminosity copy) only belongs to a brand-new import.
  if(!replace)addImportLayers(b,dest);
  b.comparing=false;b.status=asset.name+(replace?' 已替换「':' 已导入「')+dest.name+'」';
  if(board===b)refresh(false);  if(board===b&&replace&&layer){const hint=dest.mapped?(matchMedia('(max-width: 780px)').matches?' · 仍按渐变映射着色':' · 渐变映射仍开启，画面会按渐变着色'):'';showImportToast('已替换「'+dest.name+'」的图片'+hint,4200,layer.id)}saveLater(b);
 }catch(error){
  const owner=gifImport||createWorkspace?board:b;
  if(slots.get(key)===token&&boards.includes(owner)){
   owner.status=gifImport?'GIF 导入失败：'+error.message:'无法读取图片，请检查文件格式';if(owner===board)updateView();
  }
 }
}
$('file').oncancel=()=>{importTarget=null};
$('file').onchange=e=>{const target=importTarget||targetFor();importTarget=null;importFile(e.target.files[0],target);e.target.value=''};
const stage=$('stage');let dragDepth=0;
stage.ondragenter=e=>{e.preventDefault();dragDepth++;stage.classList.add('dragging')};stage.ondragover=e=>e.preventDefault();
stage.ondragleave=()=>{if(--dragDepth<=0)stage.classList.remove('dragging')};stage.ondrop=e=>{e.preventDefault();dragDepth=0;stage.classList.remove('dragging');importFile(e.dataTransfer.files[0],targetFor())};
$('export').onclick=()=>{
 exportBoard=board;
 for(const [id,value] of [['outW',board.width],['outH',board.height]]){
  const field=$(id);field.min=16;field.max=Math.max(value,4096);field.step=1;field.value=value;
 }
 exportRatio=board.width/board.height;
 $('lockRatio').checked=false;
 for(const chip of $('exportForm').querySelectorAll('.size-chip'))chip.classList.remove('is-active');
 $('exportDialog').querySelector('.size-tip').textContent=board.sprite?'默认导出完整纵向序列。':'默认按当前画布尺寸导出；可选常用画幅或锁定比例。';
 $('exportSize').textContent=titleOf(board)+' · 当前画布 '+board.width+' × '+board.height+' px';
 $('exportDialog').showModal();
};
$('lockRatio').onchange=()=>{
 if(!$('lockRatio').checked)return;
 const w=$('outW').valueAsNumber,h=$('outH').valueAsNumber;
 if(w>0&&h>0)exportRatio=w/h;
};
$('outW').onchange=$('outH').onchange=e=>{
 for(const chip of $('exportForm').querySelectorAll('.size-chip'))chip.classList.remove('is-active');
 if(!$('lockRatio').checked||!exportRatio)return;
 const w=$('outW'),h=$('outH'),v=e.target.valueAsNumber;
 if(!Number.isFinite(v))return;
 const target=e.target===w?Math.round(v/exportRatio):Math.round(v*exportRatio);
 const other=e.target===w?h:w;
 other.value=Math.min(4096,Math.max(16,target));
};
for(const chip of $('exportForm').querySelectorAll('.size-chip')){
 chip.onclick=()=>{
  const parts=chip.dataset.ratio.split(':').map(Number),r=parts[0]/parts[1];
  let w,h;
  if(r===1){w=h=2048}
  else if(r>1){w=1920;h=Math.round(w/r)}
  else {h=1920;w=Math.round(h*r)}
  w=Math.min(4096,Math.max(16,w));h=Math.min(4096,Math.max(16,h));
  $('outW').value=w;$('outH').value=h;exportRatio=r;$('lockRatio').checked=true;
  for(const c of $('exportForm').querySelectorAll('.size-chip'))c.classList.toggle('is-active',c===chip);
 };
}
$('cancelExport').onclick=()=>$('exportDialog').close();
$('exportForm').onsubmit=async e=>{
 e.preventDefault();const b=exportBoard,size=readSize('out');if(!b||!size)return;
 const btn=$('save');btn.disabled=true;$('status').textContent='正在导出图片…';
 try{await new Promise(resolve=>setTimeout(resolve,30));const type=$('format').value,canvas=createCanvas(size.width,size.height);compose(canvas,b);
  if(type==='jpeg'){const ctx=canvas.getContext('2d');ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height)}
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(new Error('导出失败')),'image/'+type,.95));
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=titleOf(b)+'-'+(referenceOf(b)?.name||'画布').replace(/\.[^.]+$/,'')+'.'+(blob.type==='image/jpeg'?'jpg':blob.type.split('/')[1]);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  $('exportDialog').close();b.status='图片已导出';
 }catch{b.status='导出失败，请尝试较小的图片'}finally{btn.disabled=false;updateView()}
};
if($('copyExport'))$('copyExport').onclick=async()=>{
 const b=exportBoard,size=readSize('out');if(!b||!size)return;
 if(!navigator.clipboard||typeof ClipboardItem!=='function'){b.status='当前浏览器不支持直接复制图片，请点击下载';updateView();return}
 const btn=$('copyExport');btn.disabled=true;$('status').textContent='正在复制到剪贴板…';
 try{
  await new Promise(resolve=>setTimeout(resolve,20));
  const canvas=createCanvas(size.width,size.height);compose(canvas,b);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(new Error('复制失败')),'image/png'));
  await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
  $('exportDialog').close();b.status='图片已复制到剪贴板';
 }catch{b.status='复制失败，请确认页面处于聚焦状态或直接下载'}finally{btn.disabled=false;updateView()}
};
const timers=new Map();
function rememberActive(){try{sessionStorage.setItem('chroma.active',board.id)}catch{}}
function openStore(){return new Promise((resolve,reject)=>{
 let settled=false;
 const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);fn(value)};
 // A blocked or silently ignored open request used to leave the whole app
 // inert behind the splash. Fall back to the in-memory session instead.
 const timer=setTimeout(()=>finish(resolve,null),2500);
 let request;
 try{request=indexedDB.open('chroma-workspaces',1)}
 catch(err){finish(reject,err);return}
 request.onupgradeneeded=()=>{try{request.result.createObjectStore('boards',{keyPath:'id'})}catch{}}
 request.onsuccess=()=>{if(settled){try{request.result.close()}catch{}return}finish(resolve,request.result)};
 request.onerror=()=>finish(reject,request.error||new Error('IndexedDB 不可用'));
 request.onblocked=()=>finish(resolve,null);
})}
function serialize(b,assetURL){
 const assets=[],assetIds=new Map();
 function packAsset(asset){
  if(!asset)return null;
  if(!assetIds.has(asset)){assetIds.set(asset,assets.length);assets.push({url:assetURL?assetURL(asset):asset.url===demoURL?'@demo':asset.url===pixelDemoURL?'@pixels':asset.url,name:asset.name})}
  return assetIds.get(asset);
 }
 const storeLayer=l=>({...l,asset:packAsset(l.asset),...(l.flowAlpha?{flowAlpha:packAsset(l.flowAlpha)}:{})});
 const {inactiveCanvas,realMode,sequenceBackups,...root}=b;
 const sequence=realMode?inactiveCanvas:b,real=realMode?canvasState(b):inactiveCanvas;
 const layers=sequence.layers.map(storeLayer);
 const sprite=sequence.sprite?{...sequence.sprite,frames:sequence.sprite.frames.map(frame=>frame?frame.map(storeLayer):null)}:undefined;
 const realCanvas=real?{...real,layers:real.layers.map(storeLayer)}:undefined;
 const backups=sequenceBackups?.map(old=>({...mapDocumentLayers(old,storeLayer),sequenceRevision:old.sequenceRevision,appliedSource:old.appliedSource,savedAt:old.savedAt}));
 return {...root,...canvasState(sequence),assets,layers,sprite,...(backups?.length?{sequenceBackups:backups}:{}),...(realCanvas?{realCanvas,realMode:!!realMode}:{})};

}
async function restore(data,decode=decodeAsset){
 const assets=await Promise.all(data.assets.map(a=>decode(a.url==='@demo'?demoURL:a.url==='@pixels'?pixelDemoURL:a.url,a.name)));
 const {assets:stored,...b}=data;
 b.width=b.width||32;b.height=b.height||32;
 const unpack=l=>({...l,asset:l.asset===null?null:assets[l.asset],...(l.flowAlpha!=null?{flowAlpha:assets[l.flowAlpha]}:{})});
 if(b.sequenceBackups)b.sequenceBackups=b.sequenceBackups.map(old=>({...mapDocumentLayers(old,unpack),sequenceRevision:old.sequenceRevision,appliedSource:old.appliedSource,savedAt:old.savedAt}));

 b.layers=b.layers.map(unpack);
 if(b.sprite)b.sprite.frames=b.sprite.frames.map(frame=>frame?frame.map(unpack):null);if(b.realCanvas){
  b.inactiveCanvas={...canvasState(b.realCanvas),layers:b.realCanvas.layers.map(unpack)};delete b.realCanvas;
  const reopen=b.realMode;b.realMode=false;if(reopen)swapCanvas(b);
 }
 b.status='工作台已恢复';return b;
}
function saveNow(b){
 clearTimeout(timers.get(b));timers.delete(b);if(!db||!boards.includes(b))return;
 const warn=(err)=>{
  const quota=err&&(err.name==='QuotaExceededError'||err.code===22||/quota/i.test(String(err.message||'')));
  b.status=quota?'本地存储空间已满，请先导出 .chroma 备份或清理多余画板':'浏览器存储不可用，本次编辑仅保留在当前页面';
  if(b===board)updateView();
 };
 try{
  const tx=db.transaction('boards','readwrite');
  tx.onabort=()=>warn(tx.error);
  tx.onerror=()=>warn(tx.error);
  tx.objectStore('boards').put(serialize(b));
 }catch(err){warn(err)}
}
function saveLater(b){recordEdit(b);if(b===board)workflowUI();if(!db)return;clearTimeout(timers.get(b));timers.set(b,setTimeout(()=>saveNow(b),200))}
function removeSaved(b){clearTimeout(timers.get(b));timers.delete(b);if(!db)return;try{db.transaction('boards','readwrite').objectStore('boards').delete(b.id)}catch{}}
window.addEventListener('pagehide',()=>{for(const b of [...timers.keys()])saveNow(b)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const b of [...timers.keys()])saveNow(b)});
// ---------- Effect Mask 2.0 ----------
// 统一参数化蒙版：所有蒙版都是普通图层对象上的一个 effectMask 字段。
// 像素只在使用时按参数生成，不修改原图；图层自身可隐藏、锁定、复制、排序和删除。
const EFFECT_MASK_TYPES=[
 {id:'diagonal',name:'对角线单斜纹',desc:'单条斜向渐变带，可调角度与带宽',params:{angle:45,width:36,offset:0,softness:25}},
 {id:'alpha',name:'黑白透明度',desc:'按下方图像亮度生成黑白透明度',params:{threshold:50,softness:18,contrast:30}},
 {id:'radial',name:'径向渐变',desc:'由中心向外渐隐的圆形蒙版',params:{centerX:50,centerY:50,radius:45,softness:30}},
 {id:'linear',name:'线性渐变',desc:'沿指定方向从可见过渡到透明',params:{angle:90,start:15,end:85,softness:20}},
 {id:'grid',name:'网格',desc:'参数化网格线，适合切片与像素风',params:{angle:0,cell:12,thickness:8,softness:10}},
 {id:'halftone',name:'半色调',desc:'规则网点，适合印刷与复古质感',params:{angle:0,cell:12,dot:55,softness:12}},
 {id:'noise',name:'噪波',desc:'颗粒噪点透明度，可调密度与尺度',params:{scale:6,coverage:50,softness:10,seed:1}},
 {id:'scanline',name:'扫描线',desc:'横向扫描线，可调间距与线宽',params:{angle:0,spacing:8,thickness:30,softness:8}}
];
const maskTypeMap=Object.fromEntries(EFFECT_MASK_TYPES.map(meta=>[meta.id,meta]));
const MASK_FIELD_DEFS={
 diagonal:[{key:'angle',label:'角度',min:0,max:360,step:1,unit:'°'},{key:'width',label:'带宽',min:2,max:100,step:1,unit:'%'},{key:'offset',label:'偏移',min:-100,max:100,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'}],
 alpha:[{key:'threshold',label:'阈值',min:0,max:100,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'},{key:'contrast',label:'对比',min:0,max:100,step:1,unit:'%'}],
 radial:[{key:'centerX',label:'中心X',min:0,max:100,step:1,unit:'%'},{key:'centerY',label:'中心Y',min:0,max:100,step:1,unit:'%'},{key:'radius',label:'半径',min:1,max:100,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'}],
 linear:[{key:'angle',label:'角度',min:0,max:360,step:1,unit:'°'},{key:'start',label:'起点',min:0,max:100,step:1,unit:'%'},{key:'end',label:'终点',min:0,max:100,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'}],
 grid:[{key:'angle',label:'角度',min:0,max:360,step:1,unit:'°'},{key:'cell',label:'网格',min:2,max:50,step:1,unit:'%'},{key:'thickness',label:'线宽',min:1,max:80,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'}],
 halftone:[{key:'angle',label:'角度',min:0,max:360,step:1,unit:'°'},{key:'cell',label:'网点',min:2,max:50,step:1,unit:'%'},{key:'dot',label:'圆点',min:1,max:100,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'}],
 noise:[{key:'scale',label:'颗粒',min:1,max:40,step:1,unit:'%'},{key:'coverage',label:'密度',min:0,max:100,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'},{key:'seed',label:'种子',min:1,max:999,step:1,unit:''}],
 scanline:[{key:'angle',label:'角度',min:0,max:360,step:1,unit:'°'},{key:'spacing',label:'间距',min:2,max:40,step:1,unit:'%'},{key:'thickness',label:'线宽',min:1,max:100,step:1,unit:'%'},{key:'softness',label:'羽化',min:0,max:100,step:1,unit:'%'}]
};
const maskThumbCache=new Map();
function isEffectMask(layer){return !!layer&&layer.kind==='effectMask'&&!!layer.effectMask}
function maskMeta(type){return maskTypeMap[type]||EFFECT_MASK_TYPES[0]}
function maskTypeName(type){return maskMeta(type).name}
function defaultMaskParams(type){const meta=maskMeta(type);return {...meta.params}}
function cloneEffectMask(mask,preview=false){if(!mask)return null;return {type:mask.type,params:{...mask.params},use:mask.use,invert:!!mask.invert,preview:!!(preview||mask.preview)}}
function maskSmooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function maskHash(x,y,seed){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function paintEffectMask(ctx,layer,width,height,asMask=true,sourceCanvas=null){
 const mask=layer?.effectMask;if(!mask||!ctx)return;
 const p=mask.params||{},type=mask.type;
 const image=ctx.createImageData(width,height),out=image.data;
 let sourceData=null;
 if(type==='alpha'&&sourceCanvas&&sourceCanvas.width===width&&sourceCanvas.height===height){
  try{sourceData=sourceCanvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data}catch{sourceData=null}
 }
 const opacity=Math.max(0,Math.min(1,(Number(layer.opacity)||0)/100));
 const angle=(Number(p.angle)||0)*Math.PI/180;
 const short=Math.min(width,height);
 const cos=Math.cos(angle),sin=Math.sin(angle);
 for(let y=0;y<height;y++){
  for(let x=0;x<width;x++){
   const at=(y*width+x)*4;
   let value=1;
   if(type==='diagonal'||type==='linear'||type==='radial'||type==='alpha'||type==='grid'||type==='halftone'||type==='noise'||type==='scanline'){
    if(type==='diagonal'){
     const extent=Math.abs(cos)*width+Math.abs(sin)*height;
     const projection=cos*(x-width/2)+sin*(y-height/2)+(Number(p.offset)||0)*extent/100;
     const half=short*(Number(p.width)||0)/200;
     const feather=Math.max(.001,short*(Number(p.softness)||0)/200);
     value=1-maskSmooth((Math.abs(projection)-half)/feather);
    }else if(type==='linear'){
     const nx=(x-width/2)/(width||1),ny=(y-height/2)/(height||1);
     const projection=(nx*cos+ny*sin)/2+.5;
     const start=(Number(p.start)||0)/100,end=(Number(p.end)||100)/100;
     const span=Math.max(.001,end-start),feather=Math.max(.001,(Number(p.softness)||0)/100*.5);
     value=1-maskSmooth((projection-start+feather)/(span+feather*2));
    }else if(type==='radial'){
     const nx=x/(width||1),ny=y/(height||1);
     const dx=nx-(Number(p.centerX)||0)/100,dy=ny-(Number(p.centerY)||0)/100;
     const radius=(Number(p.radius)||0)/100;
     const feather=Math.max(.001,(Number(p.softness)||0)/100*.5);
     value=1-maskSmooth((Math.hypot(dx,dy)-radius)/feather);
    }else if(type==='alpha'){
     const lum=sourceData?(sourceData[at]*.2126+sourceData[at+1]*.7152+sourceData[at+2]*.0722)/255:.5;
     const threshold=(Number(p.threshold)||0)/100;
     const feather=Math.max(.001,(Number(p.softness)||0)/100*.5+(Number(p.contrast)||0)/100*.5);
     value=maskSmooth((lum-threshold+feather)/(feather*2));
    }else if(type==='grid'||type==='halftone'){
     const u=cos*(x-width/2)+sin*(y-height/2),v=-sin*(x-width/2)+cos*(y-height/2);
     const cell=Math.max(2,short*(Number(p.cell)||0)/100);
     const gx=Math.abs(((u+cell/2)%cell+cell)%cell-cell/2);
     const gy=Math.abs(((v+cell/2)%cell+cell)%cell-cell/2);
     const feather=Math.max(.001,cell*(Number(p.softness)||0)/200);
     if(type==='grid'){
      const line=Math.min(gx,gy),half=cell*(Number(p.thickness)||0)/200;
      value=1-maskSmooth((line-half)/feather);
     }else{
      const distance=Math.hypot(gx,gy),radius=cell*(Number(p.dot)||0)/200;
      value=1-maskSmooth((distance-radius)/feather);
     }
    }else if(type==='noise'){
     const cell=Math.max(1,short*(Number(p.scale)||1)/100);
     const n=maskHash(Math.floor(x/cell),Math.floor(y/cell),Number(p.seed)||1);
     const threshold=(Number(p.coverage)||0)/100;
     const feather=Math.max(.001,(Number(p.softness)||0)/100*.5);
     value=maskSmooth((n-threshold+feather)/(feather*2));
    }else if(type==='scanline'){
     const coordinate=-sin*(x-width/2)+cos*(y-height/2);
     const period=Math.max(2,short*(Number(p.spacing)||0)/100);
     const position=((coordinate+period/2)%period+period)%period;
     const line=Math.abs(position-period/2),half=period*(Number(p.thickness)||0)/200;
     const feather=Math.max(.001,period*(Number(p.softness)||0)/200);
     value=1-maskSmooth((line-half)/feather);
    }
   }
   if(mask.invert)value=1-value;
   if(asMask)value*=opacity;
   if(asMask){out[at]=255;out[at+1]=255;out[at+2]=255;out[at+3]=Math.round(value*255)}
   else{const gray=Math.round(value*255);out[at]=gray;out[at+1]=gray;out[at+2]=gray;out[at+3]=255}
  }
 }
 ctx.putImageData(image,0,0);
}
function maskThumbURL(type,params,invert){
 const key=(type||'')+'|'+JSON.stringify(params||{})+'|'+(invert?'1':'0');
 if(maskThumbCache.has(key))return maskThumbCache.get(key);
 const w=120,h=76,canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
 ctx.fillStyle='#101217';ctx.fillRect(0,0,w,h);
 const maskCanvas=createCanvas(w,h),mctx=maskCanvas.getContext('2d');
 const source=createCanvas(w,h);
 if(type==='alpha'){const sc=source.getContext('2d'),ramp=sc.createLinearGradient(0,0,w,0);ramp.addColorStop(0,'#fff');ramp.addColorStop(1,'#000');sc.fillStyle=ramp;sc.fillRect(0,0,w,h)}
 paintEffectMask(mctx,{opacity:100,effectMask:{type:type||'diagonal',params:params||defaultMaskParams(type),invert:!!invert}},w,h,false,type==='alpha'?source:null);
 ctx.drawImage(maskCanvas,0,0);
 const url=canvas.toDataURL();maskThumbCache.set(key,url);return url;
}
function addEffectMask(typeId){
 const meta=maskMeta(typeId);
 const layer=makeLayer(meta.name+' 蒙版','银盐黑白','clip');
 layer.kind='effectMask';
 layer.effectMask={type:meta.id,params:defaultMaskParams(meta.id),use:'mask',invert:false,preview:false};
 layer.effectMaskDefault=cloneEffectMask(layer.effectMask,false);
 layer.maskBlend='soft-light';
 layer.mapped=layer.original.mapped=false;
 layer.original.mode='clip';
 layer.opacity=100;layer.visible=true;layer.locked=false;
 let target=active(),index=target?board.layers.indexOf(target):board.layers.length-1;
 if(index<0)index=board.layers.length-1;
 while(board.layers[index+1]?.mode==='clip')index++;
 board.maskPreviewId=null;
 for(const other of board.layers)if(other.effectMask)other.effectMask.preview=false;
 board.layers.splice(index+1,0,layer);
 board.selected=layer.id;board.comparing=false;
 board.status='已添加蒙版「'+meta.name+'」';
 refresh();
}
function resetEffectMask(){
 const layer=active();if(!isEffectMask(layer)||layer.locked)return;
 claimLayerScope(layer);
 const mask=layer.effectMaskDefault||{type:layer.effectMask.type,params:defaultMaskParams(layer.effectMask.type),use:'mask',invert:false};
 layer.effectMask=cloneEffectMask(mask,board.maskPreviewId===layer.id);
 layer.mode=layer.effectMask.use==='mask'?'clip':(layer.maskBlend||'soft-light');
 board.status='蒙版参数已重置';refresh();
}
function toggleMaskPreview(layer){
 if(!isEffectMask(layer))return;
 const on=board.maskPreviewId!==layer.id;
 for(const other of board.layers)if(other.effectMask)other.effectMask.preview=false;
 board.maskPreviewId=on?layer.id:null;
 layer.effectMask.preview=on;
 board.comparing=false;
 board.status=on?'正在独立预览：'+layer.name:'已退出蒙版预览';
 refresh();
}
function maskPreviewLayer(){
 if(board.maskPreviewId){
  const layer=board.layers.find(item=>item.id===board.maskPreviewId);
  if(isEffectMask(layer)&&layer.visible)return layer;
 }
 const layer=board.layers.find(item=>isEffectMask(item)&&item.effectMask.preview&&item.visible);
 if(layer){board.maskPreviewId=layer.id;return layer}
 return null;
}
function maskPreviewSource(scene,layer,w,h){
 const layers=Array.isArray(scene.layers)?scene.layers:[];
 const index=layers.indexOf(layer);
 if(index<=0)return null;
 const source=createCanvas(w,h);
 composeFrame(source,{...scene,layers:layers.slice(0,index)},false);
 return source;
}
function paintMaskPreviewTile(canvas,layer,w,h,scene){
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.fillStyle='#0e1015';ctx.fillRect(0,0,w,h);
 const maskCanvas=createCanvas(w,h);
 paintEffectMask(maskCanvas.getContext('2d'),layer,w,h,false,maskPreviewSource(scene,layer,w,h));
 const maskSurface=warpLayerSurface(maskCanvas,layer,w,h,true);
 ctx.drawImage(maskSurface,0,0);
}
function composeMaskPreview(canvas,b,layer){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 if(!b.sprite){paintMaskPreviewTile(canvas,layer,w,h,b);return}
 const fh=b.sprite.frameHeight,tile=createCanvas(w,fh);
 for(let i=0;i<b.sprite.frames.length;i++){
  const scene={...b,height:fh,layers:frameLayers(b,i)||[],sprite:{...b.sprite,active:i}};
  paintMaskPreviewTile(tile,layer,w,fh,scene);
  ctx.drawImage(tile,0,i*fh);
 }
}
function validEffectMaskLayer(layer){
 const mask=layer.effectMask;
 if(!mask||!maskTypeMap[mask.type]||!['mask','texture'].includes(mask.use)||typeof mask.invert!=='boolean')return false;
 if(mask.use==='mask'?layer.mode!=='clip':!validMode(layer.mode))return false;
 if(mask.preview!=null&&typeof mask.preview!=='boolean')return false;
 if(layer.maskBlend!=null&&!validMode(layer.maskBlend))return false;
 const fields=MASK_FIELD_DEFS[mask.type]||[];
 for(const field of fields){const value=mask.params?.[field.key];if(!Number.isFinite(value)||value<field.min||value>field.max)return false}
 return true;
}
function drawMaskFields(){
 const layer=active(),show=isEffectMask(layer);
 $('maskPanel').hidden=!show;
 if(!show)return;
 const mask=layer.effectMask,type=mask.type,meta=maskMeta(type);
 const typeSelect=$('maskType');
 typeSelect.replaceChildren(...EFFECT_MASK_TYPES.map(item=>new Option(item.name,item.id)));
 typeSelect.value=type;typeSelect.disabled=!!layer.locked;
 const use=$('maskUse');use.value=mask.use;use.disabled=!!layer.locked;
 $('maskInvert').checked=!!mask.invert;$('maskInvert').disabled=!!layer.locked;
 $('maskReset').disabled=!!layer.locked;
 $('maskPreview').setAttribute('aria-pressed',String(board.maskPreviewId===layer.id));
 $('maskPreview').title=board.maskPreviewId===layer.id?'关闭独立预览':'开启独立预览';
 const fields=$('maskFields');fields.replaceChildren();
 for(const field of MASK_FIELD_DEFS[type]||[]){
  const row=document.createElement('label');row.className='mask-field';
  const name=document.createElement('span');name.textContent=field.label;
  const input=document.createElement('input');input.type='range';input.min=field.min;input.max=field.max;input.step=field.step;input.value=mask.params[field.key];input.disabled=!!layer.locked;input.setAttribute('aria-label',meta.name+' '+field.label);
  const output=document.createElement('output');output.textContent=Number(mask.params[field.key]);
  const unit=document.createElement('span');unit.textContent=field.unit||'';
  const sync=()=>{if(layer.locked)return;claimLayerScope(layer);const value=Number(input.value);mask.params[field.key]=value;output.textContent=value;schedule();saveLater(board)};
  input.oninput=sync;input.onchange=()=>{sync();renderLayers()};
  row.append(name,input,output,unit);fields.append(row);
 }
}
$('maskType').onchange=e=>{const layer=active();if(!isEffectMask(layer)||layer.locked)return;claimLayerScope(layer);const type=e.target.value,meta=maskMeta(type);layer.effectMask.type=type;layer.effectMask.params=defaultMaskParams(type);layer.effectMaskDefault=cloneEffectMask({type,params:defaultMaskParams(type),use:'mask',invert:false},false);layer.name=meta.name+' 蒙版';refresh()};
$('maskUse').onchange=e=>{const layer=active();if(!isEffectMask(layer)||layer.locked)return;claimLayerScope(layer);layer.effectMask.use=e.target.value;if(layer.effectMask.use==='mask'){if(layer.mode!=='clip')layer.maskBlend=layer.mode;layer.mode='clip'}else layer.mode=layer.maskBlend||'soft-light';refresh()};
$('maskInvert').onchange=e=>{const layer=active();if(!isEffectMask(layer)||layer.locked)return;claimLayerScope(layer);layer.effectMask.invert=e.target.checked;refresh()};
$('maskReset').onclick=resetEffectMask;
$('maskPreview').onclick=()=>{const layer=active();if(isEffectMask(layer))toggleMaskPreview(layer)};
function renderMaskGallery(){
 const holder=$('maskGallery');holder.replaceChildren();
 for(const meta of EFFECT_MASK_TYPES){
  const card=document.createElement('button');card.type='button';card.className='mask-card';card.title='添加'+meta.name+'蒙版';
  const pic=document.createElement('span');pic.className='mask-thumb';pic.style.backgroundImage='url("'+maskThumbURL(meta.id,meta.params,false)+'")';
  const text=document.createElement('span');text.className='mask-card-text';
  const title=document.createElement('b');title.textContent=meta.name;
  const desc=document.createElement('small');desc.textContent=meta.desc;
  text.append(title,desc);card.append(pic,text);
  card.onclick=()=>{addEffectMask(meta.id);$('maskDialog').close()};
  holder.append(card);
 }
}
$('addMask').onclick=()=>{renderMaskGallery();$('maskDialog').showModal()};
$('maskClose').onclick=()=>$('maskDialog').close();

async function start(){
 document.body.inert=true;
 try{
  await begin();
 }catch(err){
  // Whatever happens while reading storage, never leave the shell locked.
  try{board=board||newBoard(1,true);boards=boards.length?boards:[board];refresh(false)}catch{}
  try{document.body.inert=false}catch{}
  throw err;
 }finally{
  document.body.inert=false;
 }
}
async function begin(){
 let storageAvailable=true;
 try{
  db=await openStore();
  if(!db)throw new Error('IndexedDB 不可用');
  const rows=await new Promise((resolve,reject)=>{const req=db.transaction('boards').objectStore('boards').getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
  boards=await Promise.all(rows.sort((a,b)=>a.number-b.number).map(row=>restore(row)));
 }catch{db=null;storageAvailable=false}
 if(!boards.length){
  board=newBoard(1,true);boards=[board];
  try{const layer=baseOf(board);layer.asset=await decodeAsset(pixelDemoURL,'Alpine Pixels.png')}catch{board.status='请导入图片开始编辑'}
  if(!storageAvailable)board.status='工作台就绪 · 仅本次会话';saveLater(board);
 }else{
  let selected;try{selected=sessionStorage.getItem('chroma.active')}catch{}
  board=boards.find(b=>b.id===selected)||boards[0];
 }
 projectGallery.include(boards);rememberActive();refresh(false);
}
const gifCodec=(()=>{const exports={};
/* gifenc 1.0.3
The MIT License (MIT)
Copyright (c) 2017 Matt DesLauriers

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE
OR OTHER DEALINGS IN THE SOFTWARE.

*/
var __defProp = Object.defineProperty;
var __markAsModule = (target) => __defProp(target, "__esModule", {value: true});
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {get: all[name], enumerable: true});
};

// src/index.js
__markAsModule(exports);
__export(exports, {
  GIFEncoder: () => GIFEncoder,
  applyPalette: () => applyPalette,
  default: () => src_default,
  nearestColor: () => nearestColor,
  nearestColorIndex: () => nearestColorIndex,
  nearestColorIndexWithDistance: () => nearestColorIndexWithDistance,
  prequantize: () => prequantize,
  quantize: () => quantize,
  snapColorsToPalette: () => snapColorsToPalette
});

// src/constants.js
var constants_default = {
  signature: "GIF",
  version: "89a",
  trailer: 59,
  extensionIntroducer: 33,
  applicationExtensionLabel: 255,
  graphicControlExtensionLabel: 249,
  imageSeparator: 44,
  signatureSize: 3,
  versionSize: 3,
  globalColorTableFlagMask: 128,
  colorResolutionMask: 112,
  sortFlagMask: 8,
  globalColorTableSizeMask: 7,
  applicationIdentifierSize: 8,
  applicationAuthCodeSize: 3,
  disposalMethodMask: 28,
  userInputFlagMask: 2,
  transparentColorFlagMask: 1,
  localColorTableFlagMask: 128,
  interlaceFlagMask: 64,
  idSortFlagMask: 32,
  localColorTableSizeMask: 7
};

// src/stream.js
function createStream(initialCapacity = 256) {
  let cursor = 0;
  let contents = new Uint8Array(initialCapacity);
  return {
    get buffer() {
      return contents.buffer;
    },
    reset() {
      cursor = 0;
    },
    bytesView() {
      return contents.subarray(0, cursor);
    },
    bytes() {
      return contents.slice(0, cursor);
    },
    writeByte(byte) {
      expand(cursor + 1);
      contents[cursor] = byte;
      cursor++;
    },
    writeBytes(data, offset = 0, byteLength = data.length) {
      expand(cursor + byteLength);
      for (let i = 0; i < byteLength; i++) {
        contents[cursor++] = data[i + offset];
      }
    },
    writeBytesView(data, offset = 0, byteLength = data.byteLength) {
      expand(cursor + byteLength);
      contents.set(data.subarray(offset, offset + byteLength), cursor);
      cursor += byteLength;
    }
  };
  function expand(newCapacity) {
    var prevCapacity = contents.length;
    if (prevCapacity >= newCapacity)
      return;
    var CAPACITY_DOUBLING_MAX = 1024 * 1024;
    newCapacity = Math.max(newCapacity, prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2 : 1.125) >>> 0);
    if (prevCapacity != 0)
      newCapacity = Math.max(newCapacity, 256);
    const oldContents = contents;
    contents = new Uint8Array(newCapacity);
    if (cursor > 0)
      contents.set(oldContents.subarray(0, cursor), 0);
  }
}

// src/lzwEncode.js
var BITS = 12;
var DEFAULT_HSIZE = 5003;
var MASKS = [
  0,
  1,
  3,
  7,
  15,
  31,
  63,
  127,
  255,
  511,
  1023,
  2047,
  4095,
  8191,
  16383,
  32767,
  65535
];
function lzwEncode(width, height, pixels, colorDepth, outStream = createStream(512), accum = new Uint8Array(256), htab = new Int32Array(DEFAULT_HSIZE), codetab = new Int32Array(DEFAULT_HSIZE)) {
  const hsize = htab.length;
  const initCodeSize = Math.max(2, colorDepth);
  accum.fill(0);
  codetab.fill(0);
  htab.fill(-1);
  let cur_accum = 0;
  let cur_bits = 0;
  const init_bits = initCodeSize + 1;
  const g_init_bits = init_bits;
  let clear_flg = false;
  let n_bits = g_init_bits;
  let maxcode = (1 << n_bits) - 1;
  const ClearCode = 1 << init_bits - 1;
  const EOFCode = ClearCode + 1;
  let free_ent = ClearCode + 2;
  let a_count = 0;
  let ent = pixels[0];
  let hshift = 0;
  for (let fcode = hsize; fcode < 65536; fcode *= 2) {
    ++hshift;
  }
  hshift = 8 - hshift;
  outStream.writeByte(initCodeSize);
  output(ClearCode);
  const length = pixels.length;
  for (let idx = 1; idx < length; idx++) {
    next_block: {
      const c = pixels[idx];
      const fcode = (c << BITS) + ent;
      let i = c << hshift ^ ent;
      if (htab[i] === fcode) {
        ent = codetab[i];
        break next_block;
      }
      const disp = i === 0 ? 1 : hsize - i;
      while (htab[i] >= 0) {
        i -= disp;
        if (i < 0)
          i += hsize;
        if (htab[i] === fcode) {
          ent = codetab[i];
          break next_block;
        }
      }
      output(ent);
      ent = c;
      if (free_ent < 1 << BITS) {
        codetab[i] = free_ent++;
        htab[i] = fcode;
      } else {
        htab.fill(-1);
        free_ent = ClearCode + 2;
        clear_flg = true;
        output(ClearCode);
      }
    }
  }
  output(ent);
  output(EOFCode);
  outStream.writeByte(0);
  return outStream.bytesView();
  function output(code) {
    cur_accum &= MASKS[cur_bits];
    if (cur_bits > 0)
      cur_accum |= code << cur_bits;
    else
      cur_accum = code;
    cur_bits += n_bits;
    while (cur_bits >= 8) {
      accum[a_count++] = cur_accum & 255;
      if (a_count >= 254) {
        outStream.writeByte(a_count);
        outStream.writeBytesView(accum, 0, a_count);
        a_count = 0;
      }
      cur_accum >>= 8;
      cur_bits -= 8;
    }
    if (free_ent > maxcode || clear_flg) {
      if (clear_flg) {
        n_bits = g_init_bits;
        maxcode = (1 << n_bits) - 1;
        clear_flg = false;
      } else {
        ++n_bits;
        maxcode = n_bits === BITS ? 1 << n_bits : (1 << n_bits) - 1;
      }
    }
    if (code == EOFCode) {
      while (cur_bits > 0) {
        accum[a_count++] = cur_accum & 255;
        if (a_count >= 254) {
          outStream.writeByte(a_count);
          outStream.writeBytesView(accum, 0, a_count);
          a_count = 0;
        }
        cur_accum >>= 8;
        cur_bits -= 8;
      }
      if (a_count > 0) {
        outStream.writeByte(a_count);
        outStream.writeBytesView(accum, 0, a_count);
        a_count = 0;
      }
    }
  }
}
var lzwEncode_default = lzwEncode;

// src/rgb-packing.js
function rgb888_to_rgb565(r, g, b) {
  return r << 8 & 63488 | g << 2 & 992 | b >> 3;
}
function rgba8888_to_rgba4444(r, g, b, a) {
  return r >> 4 | g & 240 | (b & 240) << 4 | (a & 240) << 8;
}
function rgb888_to_rgb444(r, g, b) {
  return r >> 4 << 8 | g & 240 | b >> 4;
}

// src/pnnquant2.js
function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}
function sqr(value) {
  return value * value;
}
function find_nn(bins, idx, hasAlpha) {
  var nn = 0;
  var err = 1e100;
  const bin1 = bins[idx];
  const n1 = bin1.cnt;
  const wa = bin1.ac;
  const wr = bin1.rc;
  const wg = bin1.gc;
  const wb = bin1.bc;
  for (var i = bin1.fw; i != 0; i = bins[i].fw) {
    const bin = bins[i];
    const n2 = bin.cnt;
    const nerr2 = n1 * n2 / (n1 + n2);
    if (nerr2 >= err)
      continue;
    var nerr = 0;
    if (hasAlpha) {
      nerr += nerr2 * sqr(bin.ac - wa);
      if (nerr >= err)
        continue;
    }
    nerr += nerr2 * sqr(bin.rc - wr);
    if (nerr >= err)
      continue;
    nerr += nerr2 * sqr(bin.gc - wg);
    if (nerr >= err)
      continue;
    nerr += nerr2 * sqr(bin.bc - wb);
    if (nerr >= err)
      continue;
    err = nerr;
    nn = i;
  }
  bin1.err = err;
  bin1.nn = nn;
}
function create_bin() {
  return {
    ac: 0,
    rc: 0,
    gc: 0,
    bc: 0,
    cnt: 0,
    nn: 0,
    fw: 0,
    bk: 0,
    tm: 0,
    mtm: 0,
    err: 0
  };
}
function create_bin_list(data, format) {
  const bincount = format === "rgb444" ? 4096 : 65536;
  const bins = new Array(bincount);
  const size = data.length;
  if (format === "rgba4444") {
    for (let i = 0; i < size; ++i) {
      const color = data[i];
      const a = color >> 24 & 255;
      const b = color >> 16 & 255;
      const g = color >> 8 & 255;
      const r = color & 255;
      const index = rgba8888_to_rgba4444(r, g, b, a);
      let bin = index in bins ? bins[index] : bins[index] = create_bin();
      bin.rc += r;
      bin.gc += g;
      bin.bc += b;
      bin.ac += a;
      bin.cnt++;
    }
  } else if (format === "rgb444") {
    for (let i = 0; i < size; ++i) {
      const color = data[i];
      const b = color >> 16 & 255;
      const g = color >> 8 & 255;
      const r = color & 255;
      const index = rgb888_to_rgb444(r, g, b);
      let bin = index in bins ? bins[index] : bins[index] = create_bin();
      bin.rc += r;
      bin.gc += g;
      bin.bc += b;
      bin.cnt++;
    }
  } else {
    for (let i = 0; i < size; ++i) {
      const color = data[i];
      const b = color >> 16 & 255;
      const g = color >> 8 & 255;
      const r = color & 255;
      const index = rgb888_to_rgb565(r, g, b);
      let bin = index in bins ? bins[index] : bins[index] = create_bin();
      bin.rc += r;
      bin.gc += g;
      bin.bc += b;
      bin.cnt++;
    }
  }
  return bins;
}
function quantize(rgba, maxColors, opts = {}) {
  const {
    format = "rgb565",
    clearAlpha = true,
    clearAlphaColor = 0,
    clearAlphaThreshold = 0,
    oneBitAlpha = false
  } = opts;
  if (!rgba || !rgba.buffer) {
    throw new Error("quantize() expected RGBA Uint8Array data");
  }
  if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
    throw new Error("quantize() expected RGBA Uint8Array data");
  }
  const data = new Uint32Array(rgba.buffer);
  let useSqrt = opts.useSqrt !== false;
  const hasAlpha = format === "rgba4444";
  const bins = create_bin_list(data, format);
  const bincount = bins.length;
  const bincountMinusOne = bincount - 1;
  const heap = new Uint32Array(bincount + 1);
  var maxbins = 0;
  for (var i = 0; i < bincount; ++i) {
    const bin = bins[i];
    if (bin != null) {
      var d = 1 / bin.cnt;
      if (hasAlpha)
        bin.ac *= d;
      bin.rc *= d;
      bin.gc *= d;
      bin.bc *= d;
      bins[maxbins++] = bin;
    }
  }
  if (sqr(maxColors) / maxbins < 0.022) {
    useSqrt = false;
  }
  var i = 0;
  for (; i < maxbins - 1; ++i) {
    bins[i].fw = i + 1;
    bins[i + 1].bk = i;
    if (useSqrt)
      bins[i].cnt = Math.sqrt(bins[i].cnt);
  }
  if (useSqrt)
    bins[i].cnt = Math.sqrt(bins[i].cnt);
  var h, l, l2;
  for (i = 0; i < maxbins; ++i) {
    find_nn(bins, i, false);
    var err = bins[i].err;
    for (l = ++heap[0]; l > 1; l = l2) {
      l2 = l >> 1;
      if (bins[h = heap[l2]].err <= err)
        break;
      heap[l] = h;
    }
    heap[l] = i;
  }
  var extbins = maxbins - maxColors;
  for (i = 0; i < extbins; ) {
    var tb;
    for (; ; ) {
      var b1 = heap[1];
      tb = bins[b1];
      if (tb.tm >= tb.mtm && bins[tb.nn].mtm <= tb.tm)
        break;
      if (tb.mtm == bincountMinusOne)
        b1 = heap[1] = heap[heap[0]--];
      else {
        find_nn(bins, b1, false);
        tb.tm = i;
      }
      var err = bins[b1].err;
      for (l = 1; (l2 = l + l) <= heap[0]; l = l2) {
        if (l2 < heap[0] && bins[heap[l2]].err > bins[heap[l2 + 1]].err)
          l2++;
        if (err <= bins[h = heap[l2]].err)
          break;
        heap[l] = h;
      }
      heap[l] = b1;
    }
    var nb = bins[tb.nn];
    var n1 = tb.cnt;
    var n2 = nb.cnt;
    var d = 1 / (n1 + n2);
    if (hasAlpha)
      tb.ac = d * (n1 * tb.ac + n2 * nb.ac);
    tb.rc = d * (n1 * tb.rc + n2 * nb.rc);
    tb.gc = d * (n1 * tb.gc + n2 * nb.gc);
    tb.bc = d * (n1 * tb.bc + n2 * nb.bc);
    tb.cnt += nb.cnt;
    tb.mtm = ++i;
    bins[nb.bk].fw = nb.fw;
    bins[nb.fw].bk = nb.bk;
    nb.mtm = bincountMinusOne;
  }
  let palette = [];
  var k = 0;
  for (i = 0; ; ++k) {
    let r = clamp(Math.round(bins[i].rc), 0, 255);
    let g = clamp(Math.round(bins[i].gc), 0, 255);
    let b = clamp(Math.round(bins[i].bc), 0, 255);
    let a = 255;
    if (hasAlpha) {
      a = clamp(Math.round(bins[i].ac), 0, 255);
      if (oneBitAlpha) {
        const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
        a = a <= threshold ? 0 : 255;
      }
      if (clearAlpha && a <= clearAlphaThreshold) {
        r = g = b = clearAlphaColor;
        a = 0;
      }
    }
    const color = hasAlpha ? [r, g, b, a] : [r, g, b];
    const exists = existsInPalette(palette, color);
    if (!exists)
      palette.push(color);
    if ((i = bins[i].fw) == 0)
      break;
  }
  return palette;
}
function existsInPalette(palette, color) {
  for (let i = 0; i < palette.length; i++) {
    const p = palette[i];
    let matchesRGB = p[0] === color[0] && p[1] === color[1] && p[2] === color[2];
    let matchesAlpha = p.length >= 4 && color.length >= 4 ? p[3] === color[3] : true;
    if (matchesRGB && matchesAlpha)
      return true;
  }
  return false;
}

// src/color.js
function euclideanDistanceSquared(a, b) {
  var sum = 0;
  var n;
  for (n = 0; n < a.length; n++) {
    const dx = a[n] - b[n];
    sum += dx * dx;
  }
  return sum;
}

// src/palettize.js
function roundStep(byte, step) {
  return step > 1 ? Math.round(byte / step) * step : byte;
}
function prequantize(rgba, {roundRGB = 5, roundAlpha = 10, oneBitAlpha = null} = {}) {
  const data = new Uint32Array(rgba.buffer);
  for (let i = 0; i < data.length; i++) {
    const color = data[i];
    let a = color >> 24 & 255;
    let b = color >> 16 & 255;
    let g = color >> 8 & 255;
    let r = color & 255;
    a = roundStep(a, roundAlpha);
    if (oneBitAlpha) {
      const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
      a = a <= threshold ? 0 : 255;
    }
    r = roundStep(r, roundRGB);
    g = roundStep(g, roundRGB);
    b = roundStep(b, roundRGB);
    data[i] = a << 24 | b << 16 | g << 8 | r << 0;
  }
}
function applyPalette(rgba, palette, format = "rgb565") {
  if (!rgba || !rgba.buffer) {
    throw new Error("quantize() expected RGBA Uint8Array data");
  }
  if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
    throw new Error("quantize() expected RGBA Uint8Array data");
  }
  if (palette.length > 256) {
    throw new Error("applyPalette() only works with 256 colors or less");
  }
  const data = new Uint32Array(rgba.buffer);
  const length = data.length;
  const bincount = format === "rgb444" ? 4096 : 65536;
  const index = new Uint8Array(length);
  const cache = new Array(bincount);
  const hasAlpha = format === "rgba4444";
  if (format === "rgba4444") {
    for (let i = 0; i < length; i++) {
      const color = data[i];
      const a = color >> 24 & 255;
      const b = color >> 16 & 255;
      const g = color >> 8 & 255;
      const r = color & 255;
      const key = rgba8888_to_rgba4444(r, g, b, a);
      const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGBA(r, g, b, a, palette);
      index[i] = idx;
    }
  } else {
    const rgb888_to_key = format === "rgb444" ? rgb888_to_rgb444 : rgb888_to_rgb565;
    for (let i = 0; i < length; i++) {
      const color = data[i];
      const b = color >> 16 & 255;
      const g = color >> 8 & 255;
      const r = color & 255;
      const key = rgb888_to_key(r, g, b);
      const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGB(r, g, b, palette);
      index[i] = idx;
    }
  }
  return index;
}
function nearestColorIndexRGBA(r, g, b, a, palette) {
  let k = 0;
  let mindist = 1e100;
  for (let i = 0; i < palette.length; i++) {
    const px2 = palette[i];
    const a2 = px2[3];
    let curdist = sqr2(a2 - a);
    if (curdist > mindist)
      continue;
    const r2 = px2[0];
    curdist += sqr2(r2 - r);
    if (curdist > mindist)
      continue;
    const g2 = px2[1];
    curdist += sqr2(g2 - g);
    if (curdist > mindist)
      continue;
    const b2 = px2[2];
    curdist += sqr2(b2 - b);
    if (curdist > mindist)
      continue;
    mindist = curdist;
    k = i;
  }
  return k;
}
function nearestColorIndexRGB(r, g, b, palette) {
  let k = 0;
  let mindist = 1e100;
  for (let i = 0; i < palette.length; i++) {
    const px2 = palette[i];
    const r2 = px2[0];
    let curdist = sqr2(r2 - r);
    if (curdist > mindist)
      continue;
    const g2 = px2[1];
    curdist += sqr2(g2 - g);
    if (curdist > mindist)
      continue;
    const b2 = px2[2];
    curdist += sqr2(b2 - b);
    if (curdist > mindist)
      continue;
    mindist = curdist;
    k = i;
  }
  return k;
}
function snapColorsToPalette(palette, knownColors, threshold = 5) {
  if (!palette.length || !knownColors.length)
    return;
  const paletteRGB = palette.map((p) => p.slice(0, 3));
  const thresholdSq = threshold * threshold;
  const dim = palette[0].length;
  for (let i = 0; i < knownColors.length; i++) {
    let color = knownColors[i];
    if (color.length < dim) {
      color = [color[0], color[1], color[2], 255];
    } else if (color.length > dim) {
      color = color.slice(0, 3);
    } else {
      color = color.slice();
    }
    const r = nearestColorIndexWithDistance(paletteRGB, color.slice(0, 3), euclideanDistanceSquared);
    const idx = r[0];
    const distanceSq = r[1];
    if (distanceSq > 0 && distanceSq <= thresholdSq) {
      palette[idx] = color;
    }
  }
}
function sqr2(a) {
  return a * a;
}
function nearestColorIndex(colors, pixel, distanceFn = euclideanDistanceSquared) {
  let minDist = Infinity;
  let minDistIndex = -1;
  for (let j = 0; j < colors.length; j++) {
    const paletteColor = colors[j];
    const dist = distanceFn(pixel, paletteColor);
    if (dist < minDist) {
      minDist = dist;
      minDistIndex = j;
    }
  }
  return minDistIndex;
}
function nearestColorIndexWithDistance(colors, pixel, distanceFn = euclideanDistanceSquared) {
  let minDist = Infinity;
  let minDistIndex = -1;
  for (let j = 0; j < colors.length; j++) {
    const paletteColor = colors[j];
    const dist = distanceFn(pixel, paletteColor);
    if (dist < minDist) {
      minDist = dist;
      minDistIndex = j;
    }
  }
  return [minDistIndex, minDist];
}
function nearestColor(colors, pixel, distanceFn = euclideanDistanceSquared) {
  return colors[nearestColorIndex(colors, pixel, distanceFn)];
}

// src/index.js
function GIFEncoder(opt = {}) {
  const {initialCapacity = 4096, auto = true} = opt;
  const stream = createStream(initialCapacity);
  const HSIZE = 5003;
  const accum = new Uint8Array(256);
  const htab = new Int32Array(HSIZE);
  const codetab = new Int32Array(HSIZE);
  let hasInit = false;
  return {
    reset() {
      stream.reset();
      hasInit = false;
    },
    finish() {
      stream.writeByte(constants_default.trailer);
    },
    bytes() {
      return stream.bytes();
    },
    bytesView() {
      return stream.bytesView();
    },
    get buffer() {
      return stream.buffer;
    },
    get stream() {
      return stream;
    },
    writeHeader,
    writeFrame(index, width, height, opts = {}) {
      const {
        transparent = false,
        transparentIndex = 0,
        delay = 0,
        palette = null,
        repeat = 0,
        colorDepth = 8,
        dispose = -1
      } = opts;
      let first = false;
      if (auto) {
        if (!hasInit) {
          first = true;
          writeHeader();
          hasInit = true;
        }
      } else {
        first = Boolean(opts.first);
      }
      width = Math.max(0, Math.floor(width));
      height = Math.max(0, Math.floor(height));
      if (first) {
        if (!palette) {
          throw new Error("First frame must include a { palette } option");
        }
        encodeLogicalScreenDescriptor(stream, width, height, palette, colorDepth);
        encodeColorTable(stream, palette);
        if (repeat >= 0) {
          encodeNetscapeExt(stream, repeat);
        }
      }
      const delayTime = Math.round(delay / 10);
      encodeGraphicControlExt(stream, dispose, delayTime, transparent, transparentIndex);
      const useLocalColorTable = Boolean(palette) && !first;
      encodeImageDescriptor(stream, width, height, useLocalColorTable ? palette : null);
      if (useLocalColorTable)
        encodeColorTable(stream, palette);
      encodePixels(stream, index, width, height, colorDepth, accum, htab, codetab);
    }
  };
  function writeHeader() {
    writeUTFBytes(stream, "GIF89a");
  }
}
function encodeGraphicControlExt(stream, dispose, delay, transparent, transparentIndex) {
  stream.writeByte(33);
  stream.writeByte(249);
  stream.writeByte(4);
  if (transparentIndex < 0) {
    transparentIndex = 0;
    transparent = false;
  }
  var transp, disp;
  if (!transparent) {
    transp = 0;
    disp = 0;
  } else {
    transp = 1;
    disp = 2;
  }
  if (dispose >= 0) {
    disp = dispose & 7;
  }
  disp <<= 2;
  const userInput = 0;
  stream.writeByte(0 | disp | userInput | transp);
  writeUInt16(stream, delay);
  stream.writeByte(transparentIndex || 0);
  stream.writeByte(0);
}
function encodeLogicalScreenDescriptor(stream, width, height, palette, colorDepth = 8) {
  const globalColorTableFlag = 1;
  const sortFlag = 0;
  const globalColorTableSize = colorTableSize(palette.length) - 1;
  const fields = globalColorTableFlag << 7 | colorDepth - 1 << 4 | sortFlag << 3 | globalColorTableSize;
  const backgroundColorIndex = 0;
  const pixelAspectRatio = 0;
  writeUInt16(stream, width);
  writeUInt16(stream, height);
  stream.writeBytes([fields, backgroundColorIndex, pixelAspectRatio]);
}
function encodeNetscapeExt(stream, repeat) {
  stream.writeByte(33);
  stream.writeByte(255);
  stream.writeByte(11);
  writeUTFBytes(stream, "NETSCAPE2.0");
  stream.writeByte(3);
  stream.writeByte(1);
  writeUInt16(stream, repeat);
  stream.writeByte(0);
}
function encodeColorTable(stream, palette) {
  const colorTableLength = 1 << colorTableSize(palette.length);
  for (let i = 0; i < colorTableLength; i++) {
    let color = [0, 0, 0];
    if (i < palette.length) {
      color = palette[i];
    }
    stream.writeByte(color[0]);
    stream.writeByte(color[1]);
    stream.writeByte(color[2]);
  }
}
function encodeImageDescriptor(stream, width, height, localPalette) {
  stream.writeByte(44);
  writeUInt16(stream, 0);
  writeUInt16(stream, 0);
  writeUInt16(stream, width);
  writeUInt16(stream, height);
  if (localPalette) {
    const interlace = 0;
    const sorted = 0;
    const palSize = colorTableSize(localPalette.length) - 1;
    stream.writeByte(128 | interlace | sorted | 0 | palSize);
  } else {
    stream.writeByte(0);
  }
}
function encodePixels(stream, index, width, height, colorDepth = 8, accum, htab, codetab) {
  lzwEncode_default(width, height, index, colorDepth, stream, accum, htab, codetab);
}
function writeUInt16(stream, short) {
  stream.writeByte(short & 255);
  stream.writeByte(short >> 8 & 255);
}
function writeUTFBytes(stream, text) {
  for (var i = 0; i < text.length; i++) {
    stream.writeByte(text.charCodeAt(i));
  }
}
function colorTableSize(length) {
  return Math.max(Math.ceil(Math.log2(length)), 1);
}
var src_default = GIFEncoder;

return exports;})();
function frameLayers(b,i){
 return b.sprite.active===i?b.layers:b.sprite.frames[i];
}
function copyFrame(layers){
 return layers.map(l=>{const copy={...l,id:uid(),original:{...l.original},colors:[...l.colors]};if(l.selectionScope)copy.selectionScope={...l.selectionScope,rects:l.selectionScope.rects.map(rect=>({...rect})),base:cloneScopeValue(l.selectionScope.base)};if(l.effectMask){copy.effectMask=cloneEffectMask(l.effectMask,false);copy.effectMaskDefault=cloneEffectMask(l.effectMaskDefault,false)}return copy});
}
function compose(canvas,b,original=false){
 if(!b.sprite)return composeFrame(canvas,b,original);
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),h=b.sprite.frameHeight;
 const tile=createCanvas(b.width,h),ox=Math.floor((canvas.width-b.width)/2),oy=Math.floor((canvas.height-b.height)/2);
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<b.sprite.frames.length;i++){
  const y=oy+i*h;if(y+h<=0||y>=canvas.height)continue;
  composeFrame(tile,{...b,height:h,layers:frameLayers(b,i)},original);
  ctx.drawImage(tile,ox,y);
 }
}
let frameStripKey='';
function drawFrameThumb(canvas,index){
 const s=board.sprite;if(!s)return;
 const w=board.width,h=s.frameHeight,layers=frameLayers(board,index);
 const tile=createCanvas(w,h);composeFrame(tile,{...board,height:h,layers});
 const ctx=canvas.getContext('2d'),size=canvas.width;
 ctx.clearRect(0,0,size,size);
 const scale=Math.min((size-2)/w,(size-2)/h),dw=Math.max(1,Math.round(w*scale)),dh=Math.max(1,Math.round(h*scale));
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(tile,0,0,w,h,Math.round((size-dw)/2),Math.round((size-dh)/2),dw,dh);
}
function renderFrameStrip(){
 const s=board.sprite,strip=$('frameStrip');
 if(!s){strip.hidden=true;strip.replaceChildren();frameStripKey='';return}
 strip.hidden=false;
 const key=board.id+'|'+s.frames.length+'|'+s.active+'|'+board.width+'|'+s.frameHeight;
 if(key!==frameStripKey){
  strip.replaceChildren();
  for(let i=0;i<s.frames.length;i++){
   const btn=document.createElement('button');btn.type='button';btn.className='frame-thumb'+(i===s.active?' is-active':'');
   btn.title='跳到帧 '+(i+1);btn.setAttribute('aria-label','第 '+(i+1)+' 帧');
   const thumb=document.createElement('canvas');thumb.width=thumb.height=48;
   const no=document.createElement('span');no.className='frame-no';no.textContent=String(i+1);
   btn.append(thumb,no);btn.onclick=()=>selectPaintFrame(i);strip.append(btn);
  }
  for(let i=0;i<s.frames.length;i++)drawFrameThumb(strip.children[i].querySelector('canvas'),i);
  frameStripKey=key;
  requestAnimationFrame(()=>{
   const active=strip.querySelector('.frame-thumb.is-active');if(!active)return;
   const sr=strip.getBoundingClientRect(),ar=active.getBoundingClientRect();
   if(ar.left<sr.left||ar.right>sr.right)strip.scrollLeft+=ar.left-sr.left-(sr.width-ar.width)/2;
  });
 }else{
  const active=strip.querySelector('.frame-thumb.is-active canvas');
  if(active)drawFrameThumb(active,s.active);
 }
}
function addSpriteFrame(){
 const s=board.sprite;if(!s)return;
 const h=s.frameHeight,nextPixels=board.width*(s.frames.length+1)*h;
 if((s.frames.length+1)*h>32767||nextPixels>16777216){board.status='序列过大，无法再加帧';updateView();return}
 const selectedIndex=Math.max(0,board.layers.indexOf(active()));
 recordEdit(board);
 const src=board.layers;
 s.frames[s.active]=src;
 const copy=copyFrame(src);
 s.frames.splice(s.active+1,0,copy);
 if(s.delays)s.delays.splice(s.active+1,0,s.delays[s.active]??100);
 s.active++;
 board.layers=copy;s.frames[s.active]=null;
 board.height=s.frames.length*h;
 const selected=copy[Math.min(selectedIndex,copy.length-1)]||copy.at(-1);
 board.selected=selected?.id;
 board.status='已复制当前帧';
 refresh();
}
function deleteSpriteFrame(){
 const s=board.sprite;if(!s||s.frames.length<=1){board.status='至少保留一帧';updateView();return}
 const selectedIndex=Math.max(0,board.layers.indexOf(active()));
 recordEdit(board);
 s.frames[s.active]=board.layers;
 s.frames.splice(s.active,1);
 if(s.delays)s.delays.splice(s.active,1);
 const next=Math.min(s.active,s.frames.length-1);
 board.layers=s.frames[next];s.frames[next]=null;s.active=next;
 board.height=s.frames.length*s.frameHeight;
 const selected=board.layers[Math.min(selectedIndex,board.layers.length-1)]||board.layers.at(-1);
 board.selected=selected?.id;
 board.status='已删除当前帧';
 refresh();
}
function frameControls(){
 const s=board.sprite;
 $('frameNav').hidden=!s;$('frameAdd').hidden=!s;$('frameDelete').hidden=!s;$('onionSkin').hidden=!s;
 if(!s){renderFrameStrip();return}
 $('frameLabel').textContent=(s.active+1)+' / '+s.frames.length;
 $('prevFrame').disabled=s.active<=0;
 $('nextFrame').disabled=s.active>=s.frames.length-1;
 $('frameAdd').disabled=(s.frames.length+1)*s.frameHeight>32767||board.width*(s.frames.length+1)*s.frameHeight>16777216;
 $('frameDelete').disabled=s.frames.length<=1;
 renderFrameStrip();
}
$('frameAdd').onclick=()=>addSpriteFrame();
$('frameDelete').onclick=()=>deleteSpriteFrame();
$('prevFrame').onclick=()=>{if(board.sprite)selectPaintFrame(board.sprite.active-1)};
$('nextFrame').onclick=()=>{if(board.sprite)selectPaintFrame(board.sprite.active+1)};
$('frameNav').addEventListener('wheel',e=>{
 if(!board.sprite)return;
 e.preventDefault();
 const dir=e.deltaY>0?1:-1;
 selectPaintFrame(Math.max(0,Math.min(board.sprite.frames.length-1,board.sprite.active+dir)));
},{passive:false});
const BRUSH_STEPS=[1,2,3,4,8];
function stepBrushWidth(dir){
 const sel=$('brushWidth'),cur=Number(sel.value)||1;
 let i=BRUSH_STEPS.indexOf(cur);if(i<0)i=0;
 const next=BRUSH_STEPS[Math.max(0,Math.min(BRUSH_STEPS.length-1,i+dir))];
 if(next===cur)return;
 sel.value=String(next);
 try{if(hoverPoint)cursorAt(hoverPoint)}catch(_){}
}
$('brushWidth').closest('.brush-size').addEventListener('wheel',e=>{
 e.preventDefault();stepBrushWidth(e.deltaY>0?1:-1);
},{passive:false});
$('brushWidth').onchange=()=>{try{if(hoverPoint)cursorAt(hoverPoint)}catch(_){}};
$('brushWidth').closest('.brush-size').addEventListener('click',e=>{
 if(e.target===$('brushWidth'))return;
 e.preventDefault();
 try{$('brushWidth').showPicker()}catch(_){$('brushWidth').focus()}
});
$('makeSheet').onclick=()=>{
 $('frameCount').value=board.sprite?.frames.length||1;sheetHint();$('sheetDialog').showModal();$('frameCount').select();
};
function sheetHint(){
 const n=$('frameCount').valueAsNumber,h=board.sprite?.frameHeight||board.height;
 $('sheetHint').textContent=Number.isSafeInteger(n)&&n>=1?'单帧 '+board.width+' × '+h+' px，序列 '+board.width+' × '+h*n+' px'+(board.sprite&&n<board.sprite.frames.length?'。缩短序列将移除末尾帧。':''):'请输入至少 1 帧。';
}
$('frameCount').oninput=sheetHint;
$('sheetForm').onsubmit=e=>{
 e.preventDefault();const n=$('frameCount').valueAsNumber;
 if(!Number.isSafeInteger(n)||n<1)return;
 const prev=board.sprite,h=prev?.frameHeight||board.height;
 if(n*h>32767||n*h*board.width>16777216){$('sheetHint').textContent='序列过大。请减少帧数，使总高不超过 32767 px、总像素不超过 16777216。';return}
 const first=prev?frameLayers(board,0):board.layers;
 const frames=Array.from({length:n},(_,i)=>prev&&i<prev.frames.length?frameLayers(board,i):i===0?first:copyFrame(first));
 const active=Math.min(prev?.active||0,n-1);board.layers=frames[active];frames[active]=null;
 board.sprite={active,frameHeight:h,frames};
 if(prev?.delays)board.sprite.delays=Array.from({length:n},(_,i)=>prev.delays[i]??prev.delays[0]);board.height=n*h;board.fps=board.fps||12;
 if(!board.layers.some(l=>l.id===board.selected))board.selected=board.layers.at(-1)?.id??null;
 board.comparing=false;board.panX=board.panY=0;board.zoom=100;
 board.status='已生成 '+n+' 帧纵向精灵序列';$('sheetDialog').close();refresh();
};
$('closeSheet').onclick=()=>$('sheetDialog').close();
let player=null,animation=0;
function stopPlayback(){
 cancelAnimationFrame(animation);animation=0;$('playFrames').textContent='播放';
}
function showFrame(i){
 if(!player||!Number.isFinite(i))return;
 i=Math.max(0,Math.min(player.count-1,Math.trunc(i)));
 player.index=i;const {sheet,h}=player,view=$('frameWindow');
 const viewW=player.viewW||sheet.width,viewX=player.viewX||0;
 if(view.width!==viewW)view.width=viewW;if(view.height!==h)view.height=h;
 const ctx=view.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,view.width,h);
 const sw=Math.max(0,Math.min(viewW,sheet.width-viewX));
 if(sw)ctx.drawImage(sheet,viewX,i*h,sw,h,0,0,sw,h);
 $('scrubber').value=i;$('frameReadout').textContent='帧 '+(i+1)+' / '+player.count;
 const ticks=$('ticks');ticks.querySelector('[aria-current]')?.removeAttribute('aria-current');
 const tick=ticks.children[i];tick.setAttribute('aria-current','step');
 if(tick.offsetLeft<ticks.scrollLeft||tick.offsetLeft+tick.offsetWidth>ticks.scrollLeft+ticks.clientWidth)ticks.scrollLeft=tick.offsetLeft;
}
function setSliceHeight(){
 stopPlayback();const h=$('sliceH').valueAsNumber,p=player,partial=!!p.realPreview;
 if(!Number.isInteger(h)||h<1||(!partial&&p.sheet.height%h)){$('sliceH').setCustomValidity('单帧高度必须能整除序列总高度');$('sliceH').reportValidity();$('gifSave').disabled=$('playFrames').disabled=true;return}
 $('sliceH').setCustomValidity('');$('gifSave').disabled=false;
 p.h=h;p.count=partial?Math.max(1,Math.ceil(p.sheet.height/h)):p.sheet.height/h;$('playFrames').disabled=p.count<2;
 const ticks=document.createDocumentFragment();
 for(let i=0;i<p.count;i++){const btn=document.createElement('button');btn.type='button';btn.textContent=i+1;btn.title='跳到帧 '+(i+1);btn.onclick=()=>{stopPlayback();showFrame(i)};ticks.append(btn)}
 $('ticks').replaceChildren(ticks);$('scrubber').max=p.count-1;$('scrubber').disabled=p.count===1;showFrame(0);
}
$('animPreview').onclick=()=>{
 const seq=originalDoc(board),sprite=board.sprite||seq?.sprite;
 const realPreview=!!(board.realMode&&seq?.sprite);
 const frameH=realPreview?seq.sprite.frameHeight:(board.sprite?.frameHeight||board.sheetSlice||board.height);
 const sheet=createCanvas(board.width,board.height);compose(sheet,board);
 const viewW=realPreview?seq.width:sheet.width;
 const viewX=realPreview?Math.max(0,Math.floor((sheet.width-viewW)/2)):0;
 player={sheet,board,index:0,count:1,viewW,viewX,realPreview,sprite};
 $('sliceH').value=frameH;$('sliceH').max=Math.max(board.height,frameH);
 $('sliceH').disabled=!!board.sprite||realPreview;$('fps').value=board.fps||12;$('gifStatus').textContent='';
 $('timingLabel').hidden=!sprite?.delays;
 $('timingMode').value=board.originalTiming&&sprite?.delays?'original':'fixed';
 $('fps').disabled=$('timingMode').value==='original';
 $('playerDialog').showModal();$('sheetExports').hidden=!board.sprite;setSliceHeight();
};
$('sliceH').oninput=()=>{setSliceHeight();if($('sliceH').validity.valid){board.sheetSlice=player.h;saveLater(board)}};
$('scrubber').oninput=e=>{stopPlayback();showFrame(Number(e.target.value))};
function startPlayback(){
 if(!$('fps').reportValidity()||player.count<=1)return;
 const p=player,rate=$('fps').valueAsNumber,initial=p.index;
 const delays=p.board.originalTiming?p.sprite?.delays:null;
 let start,total=0;
 const ends=delays?.map(d=>(total+=d||100));
 $('playFrames').textContent='暂停';
 function step(now){
  if(player!==p||!$('playerDialog').open)return;
  start??=now;
  const elapsed=Math.max(0,now-start);
  let index;
  if(ends){
   const phase=(elapsed+(ends[initial-1]||0))%total;
   let left=0,right=ends.length-1;while(left<right){const mid=(left+right)>>>1;if(ends[mid]<=phase)left=mid+1;else right=mid}index=left;
  }else index=(initial+Math.floor(elapsed*rate/1000))%p.count;
  if(index!==p.index)showFrame(index);animation=requestAnimationFrame(step);
 }
 animation=requestAnimationFrame(step);
}
$('playFrames').onclick=()=>animation?stopPlayback():startPlayback();
$('timingMode').onchange=e=>{
 const running=!!animation;stopPlayback();board.originalTiming=e.target.value==='original';
 $('fps').disabled=board.originalTiming;saveLater(board);if(running)startPlayback();
};
$('fps').oninput=()=>{
 const running=!!animation;stopPlayback();if(!$('fps').validity.valid)return;
 board.fps=$('fps').valueAsNumber;saveLater(board);if(running)startPlayback();
};
$('closePlayer').onclick=()=>$('playerDialog').close();
$('playerDialog').addEventListener('close',()=>{stopPlayback();player=null});
function encodePixels(rgba){
 const exact=new Map(),palette=[[0,0,0]],indexed=new Uint8Array(rgba.length/4);let transparent=false,overflow=false;
 for(let p=0;p<indexed.length;p++){
  const i=p*4;if(rgba[i+3]<128){transparent=true;continue}
  const key=rgba[i]*65536+rgba[i+1]*256+rgba[i+2];
  let entry=exact.get(key);
  if(entry===undefined){if(palette.length===256){overflow=true;break}entry=palette.length;exact.set(key,entry);palette.push([rgba[i],rgba[i+1],rgba[i+2]])}
  indexed[p]=entry;
 }
 if(!overflow){if(palette.length===1)palette.push([0,0,0]);return {indexed,palette,transparent}}
 const samples=Uint8Array.from(rgba),colors=gifCodec.quantize(samples,255),indices=gifCodec.applyPalette(samples,colors);
 for(let p=0;p<indices.length;p++){if(rgba[p*4+3]<128){transparent=true;indices[p]=0}else indices[p]++}
 return {indexed:indices,palette:[[0,0,0],...colors],transparent};
}
let activeGifWorker=null;
window.__chromaBusyExports=0;
$('playerDialog').addEventListener('close',()=>{if(activeGifWorker){activeGifWorker.terminate();activeGifWorker=null;window.__chromaBusyExports=Math.max(0,window.__chromaBusyExports-1)}});
$('gifSave').onclick=async()=>{
 if(!$('fps').reportValidity()||!$('sliceH').validity.valid)return;
 stopPlayback();const p=player,rate=$('fps').valueAsNumber,h=p.h,w=p.viewW||p.sheet.width,count=p.count,sx=p.viewX||0;
 const button=$('gifSave');button.disabled=true;window.__chromaBusyExports++;
 const ctx=p.sheet.getContext('2d',{willReadFrequently:true});
 const finishDownload=(bytes)=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([bytes],{type:'image/gif'}));
  a.download=titleOf(p.board)+'-精灵动画.gif';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  $('gifStatus').textContent='GIF 已导出';
 };
 try{
  const frames=[],delays=[],transfers=[];
  for(let i=0;i<count;i++){
   if(player!==p||!$('playerDialog').open)return;
   const buf=ctx.getImageData(sx,i*h,w,h).data.buffer;
   frames.push(buf);transfers.push(buf);
   delays.push(p.board.originalTiming&&p.sprite?.delays?p.sprite.delays[i]:10*(Math.round((i+1)*100/rate)-Math.round(i*100/rate)));
  }
  if(typeof Worker==='function'){
   await new Promise((resolve,reject)=>{
    const wk=new Worker('./scripts/gif-worker.js?v=14');
    activeGifWorker=wk;
    wk.onmessage=(ev)=>{
     const m=ev.data;
     if(player!==p||!$('playerDialog').open){wk.terminate();activeGifWorker=null;resolve();return}
     if(m.type==='progress'){$('gifStatus').textContent='后台编码中 '+m.current+' / '+m.total}
     else if(m.type==='done'){wk.terminate();activeGifWorker=null;finishDownload(new Uint8Array(m.buffer));resolve()}
     else if(m.type==='error'){wk.terminate();activeGifWorker=null;reject(new Error(m.message))}
    };
    wk.onerror=(err)=>{wk.terminate();activeGifWorker=null;reject(err)};
    wk.postMessage({frames,delays,width:w,height:h},transfers);
   });
  }else{
   const encoder=gifCodec.GIFEncoder();
   for(let i=0;i<count;i++){
    if(player!==p||!$('playerDialog').open)return;
    $('gifStatus').textContent='正在编码 '+(i+1)+' / '+count;
    const data=encodePixels(new Uint8ClampedArray(frames[i]));
    encoder.writeFrame(data.indexed,w,h,{palette:data.palette,transparent:true,transparentIndex:0,dispose:2,delay:delays[i],repeat:0});
    if(i%4===0)await new Promise(r=>setTimeout(r,0));
   }
   encoder.finish();finishDownload(encoder.bytesView());
  }
 }catch{$('gifStatus').textContent='GIF 编码失败，请检查帧尺寸。'}
 finally{window.__chromaBusyExports=Math.max(0,window.__chromaBusyExports-1);if(player===p)button.disabled=false}
};

const BG_PALETTES = {
 aurora: ['#07131c','#123a4a','#2d6070','#9ef0c8'],
 sunset: ['#1b1035','#5b3a7e','#ff6b4a','#ffd08a'],
 candy: ['#2b153f','#7b4bc4','#ff8fc7','#ffe6a7'],
 forest: ['#07140f','#123c2d','#3f7d54','#d6f59c'],
 ember: ['#120706','#3d0d0a','#9f2b1c','#ffb347'],
 mono: ['#0b0b10','#2b2b38','#77778a','#f0eff5']
};
const BG_NAMES = {mesh:'网格渐变',aurora:'极光',waves:'层叠波浪',grain:'颗粒星云',grid:'透视网格'};
function bgRng(seed){ let x=(Number(seed)||1)>>>0; return ()=>{ x=(x*1664525+1013904223)>>>0; return x/4294967296; }; }
function bgRgba(hex,alpha=1){ const n=parseInt(hex.slice(1),16); return `rgba(${n>>16},${(n>>8)&255},${n&255},${alpha})`; }
function bgBase(ctx,w,h,colors,angle){
 const rad=angle*Math.PI/180,len=Math.abs(w*Math.cos(rad))+Math.abs(h*Math.sin(rad));
 const x=Math.cos(rad)*len/2,y=Math.sin(rad)*len/2,cx=w/2,cy=h/2;
 const g=ctx.createLinearGradient(cx-x,cy-y,cx+x,cy+y);
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}
function bgNoise(ctx,w,h,alpha=0.16,seed=1){
 const nw=Math.max(32,Math.round(w/5)),nh=Math.max(18,Math.round(h/5)),c=createCanvas(nw,nh),d=c.getContext('2d').createImageData(nw,nh),p=d.data,r=bgRng(seed);
 for(let i=0;i<p.length;i+=4){const v=r()*255;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}
 c.getContext('2d').putImageData(d,0,0);
 ctx.save();ctx.globalAlpha=alpha;ctx.globalCompositeOperation='overlay';ctx.imageSmoothingEnabled=true;ctx.drawImage(c,0,0,w,h);ctx.restore();
}
function bgMesh(ctx,w,h,colors,seed,density,angle){
 bgBase(ctx,w,h,colors,angle);const r=bgRng(seed),n=Math.round(8+density*.22);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){
  const x=r()*w,y=r()*h,rad=Math.max(w,h)*(.12+r()*.32),c=colors[1+Math.floor(r()*(colors.length-1))];
  const g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,bgRgba(c,.28+r()*.25));g.addColorStop(1,bgRgba(c,0));
  ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2);
 }
 ctx.restore();bgNoise(ctx,w,h,.07,seed);
}
function bgAurora(ctx,w,h,colors,seed,density,angle){
 const r=bgRng(seed);bgBase(ctx,w,h,[colors[0],colors[1]],angle);
 const bands=3+Math.round(density/30);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let b=0;b<bands;b++){
  const baseY=h*(.16+r()*.5),amp=h*(.06+r()*.12),phase=r()*6.28,freq=1.2+r()*2.4,c=colors[1+Math.floor(r()*(colors.length-1))];
  const grad=ctx.createLinearGradient(0,baseY-h*.15,0,baseY+h*.2);
  grad.addColorStop(0,bgRgba(c,0));grad.addColorStop(.5,bgRgba(c,.18+r()*.12));grad.addColorStop(1,bgRgba(colors[3],0));
  ctx.strokeStyle=grad;ctx.lineWidth=h*(.08+r()*.1);ctx.lineJoin='round';
  for(let o=0;o<3;o++){
   ctx.globalAlpha=.45;ctx.beginPath();
   for(let x=0;x<=w;x+=w/240){const y=baseY+Math.sin(x/w*Math.PI*2*freq+phase)*amp+o*3;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
   ctx.stroke();
  }
 }
 ctx.globalAlpha=1;
 for(let i=0;i<Math.round(density*1.4);i++){const x=r()*w,y=r()*h*.8,a=.25+r()*.6;ctx.fillStyle=bgRgba(colors[3],a);ctx.beginPath();ctx.arc(x,y,1+r()*1.5,0,6.283);ctx.fill()}
 ctx.restore();
}
function bgWaves(ctx,w,h,colors,seed,density,angle){
 const r=bgRng(seed);bgBase(ctx,w,h,colors,angle);
 const layers=4+Math.round(density/22);
 for(let i=0;i<layers;i++){
  const y=h*(.44+i*.1),amp=h*(.03+r()*.055),freq=1+r()*2.2,phase=r()*6.28,c=colors[1+Math.floor(r()*(colors.length-1))];
  const g=ctx.createLinearGradient(0,y-h*.1,0,h);g.addColorStop(0,bgRgba(c,.55));g.addColorStop(1,bgRgba(colors[0],.8));
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,h);
  for(let x=0;x<=w;x+=w/160){const yy=y+Math.sin(x/w*Math.PI*2*freq+phase)*amp;ctx.lineTo(x,yy)}
  ctx.lineTo(w,h);ctx.closePath();ctx.fill();
 }
 bgNoise(ctx,w,h,.1,seed);
}
function bgGrain(ctx,w,h,colors,seed,density,angle){
 const r=bgRng(seed);bgBase(ctx,w,h,colors,angle);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<Math.round(6+density*.16);i++){
  const x=r()*w,y=r()*h,rad=Math.max(w,h)*(.06+r()*.18),c=colors[1+Math.floor(r()*(colors.length-1))];
  const g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,bgRgba(c,.24));g.addColorStop(1,bgRgba(c,0));
  ctx.fillStyle=g;ctx.fillRect(x-rad,y-rad,rad*2,rad*2);
 }
 ctx.restore();bgNoise(ctx,w,h,.3,seed);
}
function bgGrid(ctx,w,h,colors,seed,density,angle){
 const r=bgRng(seed),horizon=h*.57,neon=colors[3],accent=colors[2];
 bgBase(ctx,w,h,[colors[0],colors[0]],angle);
 const sun=ctx.createRadialGradient(w*.5,horizon,0,w*.5,horizon,w*.42);
 sun.addColorStop(0,bgRgba(accent,.7));sun.addColorStop(.5,bgRgba(accent,.18));sun.addColorStop(1,bgRgba(accent,0));
 ctx.fillStyle=sun;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.strokeStyle=bgRgba(neon,.45);ctx.shadowColor=neon;ctx.shadowBlur=8;ctx.lineWidth=1.2;
 for(let i=-12;i<=12;i++){ctx.beginPath();ctx.moveTo(w/2+i*w*.06,horizon);ctx.lineTo(w/2+i*w*.18,h);ctx.stroke()}
 for(let i=1;i<10+Math.round(density/20);i++){const t=i/10,p=1-Math.pow(1-t,2),y=horizon+(h-horizon)*p;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 ctx.restore();
 for(let i=0;i<40;i++){const x=r()*w,y=r()*horizon,a=.2+r()*.6;ctx.fillStyle=bgRgba(neon,a);ctx.fillRect(x,y,1,1)}
}
function drawChromaBackground(canvas,type,palette,seed,density,angle){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),colors=BG_PALETTES[palette]||BG_PALETTES.aurora;
 ctx.clearRect(0,0,w,h);
 if(type==='aurora')bgAurora(ctx,w,h,colors,seed,density,angle);
 else if(type==='waves')bgWaves(ctx,w,h,colors,seed,density,angle);
 else if(type==='grain')bgGrain(ctx,w,h,colors,seed,density,angle);
 else if(type==='grid')bgGrid(ctx,w,h,colors,seed,density,angle);
 else bgMesh(ctx,w,h,colors,seed,density,angle);
}
function bgSettings(){return {type:$('bgType').value,palette:$('bgPalette').value,seed:Number($('bgSeed').value)||1,density:Number($('bgDensity').value)||50,angle:Number($('bgAngle').value)||0};}
function renderBgPreview(){
 const b=bgSettings(),s=Math.min(460/board.width,300/(board.sprite?.frameHeight||board.height));
 const c=$('bgPreview');c.width=Math.max(1,Math.round(board.width*s));c.height=Math.max(1,Math.round((board.sprite?.frameHeight||board.height)*s));
 drawChromaBackground(c,b.type,b.palette,b.seed,b.density,b.angle);
 $('bgMeta').textContent=BG_NAMES[b.type]+' · '+c.width+' × '+c.height+' 预览';
 $('bgDensityOut').value=b.density+'%';$('bgAngleOut').value=b.angle+'°';$('bgAdd').disabled=!!board.sprite;
}
function openBgGenerator(){ $('bgStatus').textContent=board.sprite?'当前是精灵序列，请新建单帧工作台再添加背景。':'调整参数后自动预览；添加后位于原始图像下方。';$('bgAdd').disabled=!!board.sprite;renderBgPreview();$('bgDialog').showModal(); }
$('addBackdrop').onclick=openBgGenerator;
$('bgClose').onclick=()=>$('bgDialog').close();
$('bgType').onchange=renderBgPreview;$('bgPalette').onchange=renderBgPreview;
$('bgSeed').onchange=renderBgPreview;
$('bgDensity').oninput=()=>{$('bgDensityOut').value=$('bgDensity').value+'%';renderBgPreview()};
$('bgAngle').oninput=()=>{$('bgAngleOut').value=$('bgAngle').value+'°';renderBgPreview()};
$('bgRandom').onclick=()=>{$('bgSeed').value=String(Math.floor(Math.random()*99999999)+1);renderBgPreview()};
$('bgRegenerate').onclick=()=>{$('bgRandom').onclick();$('bgStatus').textContent='已换一个随机种子';};
$('bgAdd').onclick=()=>{
 const b=board;if(b.sprite){$('bgStatus').textContent='当前是精灵序列，无法添加整张背景。';return}
 const cfg=bgSettings(),canvas=createCanvas(b.width,b.height);
 drawChromaBackground(canvas,cfg.type,cfg.palette,cfg.seed,cfg.density,cfg.angle);
 recordEdit(b);
 const layer=makeLayer('背景 · '+BG_NAMES[cfg.type],'暮光紫霞');layer.asset=canvasAsset(canvas,'背景-'+BG_NAMES[cfg.type]+'.png');layer.mapped=false;layer.original.mapped=false;
 const baseIndex=b.layers.findIndex(l=>l.isBase);
 b.layers.splice(baseIndex>=0?baseIndex:0,0,layer);
 b.selected=layer.id;b.comparing=false;b.status='已添加「'+layer.name+'」';$('bgDialog').close();refresh();
};
$('bgSave').onclick=()=>{
 const b=board,cfg=bgSettings(),canvas=createCanvas(b.width,b.sprite?.frameHeight||b.height);
 drawChromaBackground(canvas,cfg.type,cfg.palette,cfg.seed,cfg.density,cfg.angle);
 canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='背景-'+BG_NAMES[cfg.type]+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);$('bgStatus').textContent='背景 PNG 已导出';},'image/png');
};
function playerSheetBase(){const b=player?.board;return ((b?titleOf(b):'')||'Chroma').replace(/\.[^.]*$/,'')||'Chroma'}
function playerExportSheet(){
 const p=player,b=p?.board;if(!b?.sprite){$('gifStatus').textContent='当前画布不是精灵序列。';return}
 const w=b.width,h=b.sprite.frameHeight,n=b.sprite.frames.length;
 const full=createCanvas(w,b.height),sheet=createCanvas(w*n,h);compose(full,b);
 const ctx=sheet.getContext('2d');for(let i=0;i<n;i++)ctx.drawImage(full,0,i*h,w,h,i*w,0,w,h);
 const button=$('sheetSave');button.disabled=true;$('gifStatus').textContent='正在导出精灵表…';
 sheet.toBlob(blob=>{
  if(!blob){$('gifStatus').textContent='精灵表导出失败';button.disabled=false;return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=playerSheetBase()+'-精灵表.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);$('gifStatus').textContent='精灵表 PNG 已导出';button.disabled=false;
 },'image/png');
}
function playerExportJson(){
 const p=player,b=p?.board;if(!b?.sprite){$('gifStatus').textContent='当前画布不是精灵序列。';return}
 const w=b.width,h=b.sprite.frameHeight,n=b.sprite.frames.length,base=playerSheetBase();
 const frames=Array.from({length:n},(_,i)=>({index:i,x:i*w,y:0,w,h}));
 const meta={name:base,image:base+'-精灵表.png',frameWidth:w,frameHeight:h,columns:n,rows:1,fps:b.fps||12,frames,delays:b.sprite.delays||null};
 const blob=new Blob([JSON.stringify(meta,null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=base+'-精灵表.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),60000);$('gifStatus').textContent='精灵表 JSON 已导出';
}
$('sheetSave').onclick=playerExportSheet;
$('sheetJson').onclick=playerExportJson;
function playerExportVideo(){
 const p=player,b=p?.board;if(!b?.sprite){$('gifStatus').textContent='当前画布不是精灵序列。';return}
 if(typeof MediaRecorder!=='function'||typeof HTMLCanvasElement.prototype.captureStream!=='function'){$('gifStatus').textContent='当前浏览器不支持 WebM 录制。';return}
 const w=b.width,h=b.sprite.frameHeight,n=b.sprite.frames.length,fps=Math.max(1,Number($('fps').value)||12);
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
 const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
 if(!mime){$('gifStatus').textContent='当前浏览器没有可用的 WebM 编码器。';return}
 const stream=canvas.captureStream(0),track=stream.getVideoTracks()[0];
 if(!track||typeof track.requestFrame!=='function'){$('gifStatus').textContent='当前浏览器不支持逐帧 WebM 录制。';stream.getTracks().forEach(t=>t.stop());return}
 let recorder,chunks=[],frame=0,timer=0;
 const button=$('videoSave');button.disabled=true;$('gifStatus').textContent='正在录制 WebM…';
 try{recorder=new MediaRecorder(stream,{mimeType:mime});}catch(err){button.disabled=false;$('gifStatus').textContent='WebM 录制初始化失败：'+err.message;stream.getTracks().forEach(t=>t.stop());return}
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 recorder.onstop=()=>{
  clearTimeout(timer);stream.getTracks().forEach(t=>t.stop());
  const blob=new Blob(chunks,{type:mime.split(';')[0]});
  if(!blob.size){$('gifStatus').textContent='WebM 导出失败：编码器没有输出';button.disabled=false;return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=playerSheetBase()+'-动画.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  $('gifStatus').textContent='WebM 已导出 · '+n+' 帧 · '+fps+' FPS';button.disabled=false;
 };
 recorder.start();
 const tick=()=>{
  if(frame>=n){timer=setTimeout(()=>{if(recorder.state!=='inactive')recorder.stop()},Math.max(80,1000/fps));return}
  ctx.clearRect(0,0,w,h);composeFrame(canvas,{...b,height:h,layers:frameLayers(b,frame)});
  track.requestFrame();frame++;
  timer=setTimeout(tick,1000/fps);
 };
 tick();
}
$('videoSave').onclick=playerExportVideo;

// (c) Dean McNamee <dean@gmail.com>, 2013.
//
// https://github.com/deanm/omggif
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to
// deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
// sell copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
// FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
// IN THE SOFTWARE.
//
// omggif is a JavaScript implementation of a GIF 89a encoder and decoder,
// including animation and compression.  It does not rely on any specific
// underlying system, so should run in the browser, Node, or Plask.

function GifReaderLZWOutputIndexStream(code_stream, p, output, output_length) {
  var min_code_size = code_stream[p++];

  var clear_code = 1 << min_code_size;
  var eoi_code = clear_code + 1;
  var next_code = eoi_code + 1;

  var cur_code_size = min_code_size + 1;  // Number of bits per code.
  // NOTE: This shares the same name as the encoder, but has a different
  // meaning here.  Here this masks each code coming from the code stream.
  var code_mask = (1 << cur_code_size) - 1;
  var cur_shift = 0;
  var cur = 0;

  var op = 0;  // Output pointer.

  var subblock_size = code_stream[p++];

  // TODO(deanm): Would using a TypedArray be any faster?  At least it would
  // solve the fast mode / backing store uncertainty.
  // var code_table = Array(4096);
  var code_table = new Int32Array(4096);  // Can be signed, we only use 20 bits.

  var prev_code = null;  // Track code-1.

  while (true) {
    // Read up to two bytes, making sure we always 12-bits for max sized code.
    while (cur_shift < 16) {
      if (subblock_size === 0) break;  // No more data to be read.

      cur |= code_stream[p++] << cur_shift;
      cur_shift += 8;

      if (subblock_size === 1) {  // Never let it get to 0 to hold logic above.
        subblock_size = code_stream[p++];  // Next subblock.
      } else {
        --subblock_size;
      }
    }

    // TODO(deanm): We should never really get here, we should have received
    // and EOI.
    if (cur_shift < cur_code_size)
      break;

    var code = cur & code_mask;
    cur >>= cur_code_size;
    cur_shift -= cur_code_size;

    // TODO(deanm): Maybe should check that the first code was a clear code,
    // at least this is what you're supposed to do.  But actually our encoder
    // now doesn't emit a clear code first anyway.
    if (code === clear_code) {
      // We don't actually have to clear the table.  This could be a good idea
      // for greater error checking, but we don't really do any anyway.  We
      // will just track it with next_code and overwrite old entries.

      next_code = eoi_code + 1;
      cur_code_size = min_code_size + 1;
      code_mask = (1 << cur_code_size) - 1;

      // Don't update prev_code ?
      prev_code = null;
      continue;
    } else if (code === eoi_code) {
      break;
    }

    // We have a similar situation as the decoder, where we want to store
    // variable length entries (code table entries), but we want to do in a
    // faster manner than an array of arrays.  The code below stores sort of a
    // linked list within the code table, and then "chases" through it to
    // construct the dictionary entries.  When a new entry is created, just the
    // last byte is stored, and the rest (prefix) of the entry is only
    // referenced by its table entry.  Then the code chases through the
    // prefixes until it reaches a single byte code.  We have to chase twice,
    // first to compute the length, and then to actually copy the data to the
    // output (backwards, since we know the length).  The alternative would be
    // storing something in an intermediate stack, but that doesn't make any
    // more sense.  I implemented an approach where it also stored the length
    // in the code table, although it's a bit tricky because you run out of
    // bits (12 + 12 + 8), but I didn't measure much improvements (the table
    // entries are generally not the long).  Even when I created benchmarks for
    // very long table entries the complexity did not seem worth it.
    // The code table stores the prefix entry in 12 bits and then the suffix
    // byte in 8 bits, so each entry is 20 bits.

    if(code>next_code || (code===next_code && prev_code===null))throw Error("GIF 字典索引无效");
    var chase_code = code < next_code ? code : prev_code;

    // Chase what we will output, either {CODE} or {CODE-1}.
    var chase_length = 0;
    var chase = chase_code;
    while (chase > clear_code) {
      chase = code_table[chase] >> 8;
      ++chase_length;
    }

    var k = chase;

    var op_end = op + chase_length + (chase_code !== code ? 1 : 0);
    if (op_end > output_length) {
      throw Error("GIF 像素数据过长");
    }

    // Already have the first byte from the chase, might as well write it fast.
    output[op++] = k;

    op += chase_length;
    var b = op;  // Track pointer, writing backwards.

    if (chase_code !== code)  // The case of emitting {CODE-1} + k.
      output[op++] = k;

    chase = chase_code;
    while (chase_length--) {
      chase = code_table[chase];
      output[--b] = chase & 0xff;  // Write backwards.
      chase >>= 8;  // Pull down to the prefix code.
    }

    if (prev_code !== null && next_code < 4096) {
      code_table[next_code++] = prev_code << 8 | k;
      // TODO(deanm): Figure out this clearing vs code growth logic better.  I
      // have an feeling that it should just happen somewhere else, for now it
      // is awkward between when we grow past the max and then hit a clear code.
      // For now just check if we hit the max 12-bits (then a clear code should
      // follow, also of course encoded in 12-bits).
      if (next_code >= code_mask+1 && cur_code_size < 12) {
        ++cur_code_size;
        code_mask = code_mask << 1 | 1;
      }
    }

    prev_code = code;
  }

  if (op !== output_length) {
    throw Error("GIF 像素数据不完整");
  }

  return output;
}


function parseGif(bytes){
 let pos=6;
 function take(n){if(pos+n>bytes.length)throw Error('GIF 数据不完整');const start=pos;pos+=n;return start}
 function byte(){return bytes[take(1)]}
 function word(){const p=take(2);return bytes[p]+256*bytes[p+1]}
 function skipBlocks(){for(let n=byte();n;n=byte())take(n)}
 function palette(flags){
  if(!(flags&128))return null;
  const length=3*(2<<(flags&7)),start=take(length);
  return bytes.subarray(start,start+length);
 }
 const width=word(),height=word(),flags=byte(),background=byte();byte();
 if(!width||!height||width>32767||height>32767||width*height>16777216)throw Error('GIF 单帧尺寸超过画布范围');
 const global=palette(flags),frames=[];let control={};
 while(pos<bytes.length){
  const tag=byte();if(tag===0x3b)break;
  if(tag===0x21){
   const ext=byte();
   if(ext===0xf9){
    if(byte()!==4)throw Error('GIF 帧控制块无效');
    const f=byte(),delay=word()*10,index=byte();if(byte()!==0)throw Error('GIF 帧控制块不完整');
    control={delay,dispose:(f>>>2)&7,transparent:(f&1)?index:-1};
   }else{skipBlocks();if(ext===1)control={}}
   continue;
  }
  if(tag!==0x2c)throw Error('GIF 图像描述无效');
  const x=word(),y=word(),w=word(),h=word(),f=byte(),colors=palette(f)||global;
  if(!colors||!w||!h||x+w>width||y+h>height)throw Error('GIF 帧范围或色表无效');
  const offset=pos,min=byte();if(min<2||min>8)throw Error('GIF 压缩数据无效');skipBlocks();
  frames.push({x,y,w,h,colors,offset,interlaced:!!(f&64),delay:0,dispose:0,transparent:-1,...control});control={};
  if(frames.length*height>32767||frames.length*height*width>16777216)throw Error('GIF 的纵向序列超过当前画布容量');
 }
 if(!frames.length)throw Error('GIF 中没有图像帧');
 return {width,height,global,background,frames};
}
async function openGifWorkspace(bytes,name,isCurrent=()=>true){
 const {width,height,global,background,frames}=parseGif(bytes);
 const canvas=createCanvas(width,height),ctx=canvas.getContext('2d'),image=ctx.createImageData(width,height),pixels=image.data;
 const b=newBoard(0),layersByFrame=[];
 function clearRect(x,y,w,h,transparent){
  const color=background*3;
  const rgba=transparent||!global||color>=global.length?[0,0,0,0]:[global[color],global[color+1],global[color+2],255];
  for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++)pixels.set(rgba,(row*width+col)*4);
 }
 clearRect(0,0,width,height,frames[0].transparent!==-1);
 for(let i=0;i<frames.length;i++){
  if(!isCurrent())return;
  const f=frames[i],prior=f.dispose===3?pixels.slice():null,indices=new Uint8Array(f.w*f.h);
  GifReaderLZWOutputIndexStream(bytes,f.offset,indices,indices.length);
  let k=0;
  const passes=f.interlaced?[[0,8],[4,8],[2,4],[1,2]]:[[0,1]];
  for(const [start,step] of passes)for(let row=start;row<f.h;row+=step)for(let col=0;col<f.w;col++){
   const idx=indices[k++];if(idx===f.transparent)continue;
   const c=idx*3;if(c>=f.colors.length)throw Error('GIF 像素索引无效');
   const p=((f.y+row)*width+f.x+col)*4;
   pixels[p]=f.colors[c];pixels[p+1]=f.colors[c+1];pixels[p+2]=f.colors[c+2];pixels[p+3]=255;
  }
  ctx.putImageData(image,0,0);
  const base=makeBase();base.asset=await decodeAsset(canvas.toDataURL('image/png'),name+' · 帧 '+i);
  b.layers=[base];addImportLayers(b,base);layersByFrame.push(b.layers);
  if(f.dispose===2)clearRect(f.x,f.y,f.w,f.h,f.transparent!==-1);
  else if(prior)pixels.set(prior);
  if(i%8===7)await new Promise(resolve=>setTimeout(resolve,0));
 }
 if(!isCurrent())return;
 b.number=Math.max(...boards.map(item=>item.number))+1;
 b.width=width;b.height=height*frames.length;b.layers=layersByFrame[0];layersByFrame[0]=null;
 b.selected=b.layers.at(-1).id;b.sprite={active:0,frameHeight:height,frames:layersByFrame,delays:frames.map(f=>f.delay)};
 b.originalTiming=true;b.fps=12;b.status='已导入 '+frames.length+' 帧 GIF';activateWorkspace(b);
}

const baseSwatches=['#302943','#584570','#7856aa','#b893db','#e4c4df','#f8e3cf','#ffffff','#bfc1cb','#777785','#202129','#7d394e','#d4696b','#efa26b','#f0ce70','#83a567','#347d78','#46799e','#83b8cf'];
let tool='brush',stroke=null,spaceHeld=false,hoverPoint=null,jitterAmount=0;
const jitterOn=()=>$('brushJitter').getAttribute('aria-pressed')==='true';
const jitterLevel=()=>Number($('jitterRange').value);
function syncJitter(){
 const on=jitterOn();
 $('jitterRange').disabled=!on;
 $('jitterStrength').value=String(jitterLevel());
 $('jitterPill').classList.toggle('is-on',on);
 jitterAmount=on?jitterLevel()*10:0;
}
function jitterStep(dir){
 const el=$('jitterRange'),cur=jitterLevel(),next=Math.min(10,Math.max(1,cur+dir));
 if(next===cur)return false;
 el.value=String(next);syncJitter();
 return true;
}
$('brushJitter').addEventListener('click',()=>{
 $('brushJitter').setAttribute('aria-pressed',jitterOn()?'false':'true');
 syncJitter();
});
$('jitterStrength').onchange=()=>{
 $('jitterRange').value=$('jitterStrength').value;
 syncJitter();
};
function ptTrack(el){const lo=+el.min,hi=+el.max,cur=+el.value;el.style.setProperty('--pt-fill',((cur-lo)/((hi-lo)||1)*100).toFixed(1)+'%')}
function syncPtTracks(){for(const id of ['ptBlock','ptLimit','ptBrightness','ptContrast'])ptTrack($(id))}
['ptBlock','ptLimit','ptBrightness','ptContrast'].forEach(id=>{const el=$(id);el.addEventListener('input',()=>ptTrack(el));ptTrack(el)});
$('jitterStrength').closest('.jitter-pill').addEventListener('wheel',e=>{
 const d=e.deltaY||e.deltaX;
 if(!d)return;
 if(jitterStep(d<0?1:-1))e.preventDefault();
},{passive:false});
$('jitterStrength').closest('.jitter-pill').addEventListener('click',e=>{
 if(e.target.closest('.jitter-val')){
  if(e.target.closest('select'))return;
  try{$('jitterStrength').showPicker()}catch(_){$('jitterStrength').focus()}
  return;
 }
 if(e.target.closest('.jitter-toggle'))return;
 $('brushJitter').click();
});
const presetsPanel=document.querySelector('.presets');
const presetMobile=matchMedia('(max-width:620px)');
const presetFoldKey=()=>presetMobile.matches?'chroma.foldPresetsMobileCoral':'chroma.foldPresetsCoral';
function setPresetFold(folded,persist=true){
 presetsPanel.classList.toggle('is-folded',folded);
 $('presetFold').setAttribute('aria-expanded',String(!folded));
 $('presetFold').title=folded?'展开渐变库':'收起渐变库';
 if(persist){try{localStorage.setItem(presetFoldKey(),folded?'1':'0')}catch(_){}}
}
function applyPresetFold(){
 let stored=null;
 try{stored=localStorage.getItem(presetFoldKey())}catch(_){}
 setPresetFold(stored==null?false:stored==='1',false);
}
applyPresetFold();
if(presetMobile.addEventListener)presetMobile.addEventListener('change',applyPresetFold);
else if(presetMobile.addListener)presetMobile.addListener(applyPresetFold);
$('presetFold').addEventListener('click',()=>setPresetFold(!presetsPanel.classList.contains('is-folded')));
$('presetFav')?.addEventListener('click',()=>togglePresetFavorite(active()?.preset));
syncJitter();
const realHistory=new WeakMap();
const historyMap=b=>b.realMode?realHistory:historyByBoard;
const historyByBoard=new WeakMap(),assetKeys=new WeakMap();let assetSerial=0;
const layerState=l=>({...l,colors:[...l.colors],original:{...l.original},...(l.selectionScope?{selectionScope:{...l.selectionScope,rects:l.selectionScope.rects.map(rect=>({...rect})),base:cloneScopeValue(l.selectionScope.base)}}:{})});
function snapshot(b){
 const frames=b.sprite?b.sprite.frames.map((_,i)=>frameLayers(b,i).map(layerState)):[b.layers.map(layerState)];
 let sprite=null;
 if(b.sprite){const {frames:storedFrames,active:activeFrame,...timing}=b.sprite;sprite=structuredClone(timing)}

 return {frames,sprite,sourceVersion:b.sourceVersion,fps:b.fps,originalTiming:b.originalTiming,width:b.width,height:b.height,serial:b.serial,selected:b.selected,active:b.sprite?.active||0,custom:b.paintPalette?.slice()};
}
function stateKey(state){
 const {selected,active,revision,origin,...doc}=state;
 return JSON.stringify(doc,(key,value)=>{
  if((key!=='asset'&&key!=='flowAlpha')||!value)return value;
  if(!assetKeys.has(value))assetKeys.set(value,++assetSerial);return assetKeys.get(value);
 });
}
function initHistory(b){
 if(historyMap(b).has(b))return;
 b.sequenceRevision??=uid();
 const state=snapshot(b);
 if(!b.realMode){state.revision=b.sequenceRevision;state.origin=b.appliedSource}
 historyMap(b).set(b,{items:[state],position:0,key:stateKey(state)});
}
function recordEdit(b,provenance){
 if(stroke?.board===b)return;
 initHistory(b);const h=historyMap(b).get(b),state=snapshot(b),key=stateKey(state);
 if(h.key===key&&!provenance)return;
 if(!b.realMode){
  b.sequenceRevision=state.revision=provenance?.id||uid();
  b.appliedSource=state.origin=provenance?.origin;
 }
 h.items.splice(h.position+1);h.items.push(state);h.key=key;
 if(h.items.length>41)h.items.shift();
 // Keep old bitmap versions within a bounded memory budget.
 let bytes=0;const assets=new Set();
 for(let i=h.items.length-1;i>=0;i--){
  for(const frame of h.items[i].frames)for(const {asset} of frame)if(asset&&!assets.has(asset)){
   assets.add(asset);if(i<h.items.length-1)bytes+=asset.image.width*asset.image.height*4;
  }
  if(bytes>96*1024*1024){h.items.splice(0,Math.min(i+1,h.items.length-2));break}
 }
 h.position=h.items.length-1;if(b===board)historyButtons();
}
function historyButtons(){
 const h=historyMap(board).get(board);$('undoEdit').disabled=!h||h.position===0;
 $('redoEdit').disabled=!h||h.position===h.items.length-1;
}
function restoreEdit(step){
 if(stroke){endStroke(true);return}
 const h=historyMap(board).get(board),to=h.position+step;
 if(!h.items[to])return;
 const s=h.items[to],frames=s.frames.map(layers=>layers.map(layerState));
 board.layers=frames[s.active];frames[s.active]=null;
 board.sprite=s.sprite?{...s.sprite,delays:s.sprite.delays?.slice(),frames,active:s.active}:undefined;
 if(!board.realMode){board.sequenceRevision=s.revision;board.appliedSource=s.origin}
 Object.assign(board,{sourceVersion:s.sourceVersion,fps:s.fps,originalTiming:s.originalTiming,width:s.width,height:s.height,serial:s.serial,selected:s.selected,paintPalette:s.custom?.slice(),comparing:false});
 frameStripKey='';h.position=to;h.key=stateKey(s);board.status=step<0?'已撤销':'已重做';refresh();
}
$('undoEdit').onclick=()=>restoreEdit(-1);$('redoEdit').onclick=()=>restoreEdit(1);
Object.assign(paths,{
 brush:'m4 15 11-11a2 2 0 0 1 3 3L7 18l-5 2zM13 6l3 3',
 eraser:'m3 13 10-10 8 8-10 10H9zM7 9l8 8m-4 4h10',
 pick:'M14 4l6 6m-2-4 3-3m-6 4L4 18l-1 3 3-1L17 9',
 fill:'m3 12 8-8 9 9-8 8zM7 2l8 8M4 13h14m3 2s-3 4-1 5c3 1 3-2 1-5z',
 hand:'M8 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6c0 5-2 7-6 7h-2c-3 0-4-2-6-4l-3-5c-1-2 1-3 3-1l2 2z'
});
paths.layerMove='M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4';
const toolNames={layerMove:['移动图层','V'],select:['选区','M'],brush:['画笔','B'],eraser:['橡皮','E'],pick:['取色','I'],fill:['填充','G'],hand:['平移','H']};
for(const [key,[label,shortcut]] of Object.entries(toolNames)){
 const btn=document.createElement('button');btn.className='tool';btn.dataset.tool=key;btn.innerHTML=icon(key);btn.title=label+' ('+shortcut+')';btn.setAttribute('aria-label',label);
 btn.onclick=()=>chooseTool(key);$('toolSet').append(btn);
}
function chooseTool(key){if(stroke)endStroke(false);tool=key;renderPaintUI();cursorAt(hoverPoint)}
function renderPaintUI(){
 for(const btn of $('toolSet').children)btn.setAttribute('aria-pressed',String(btn.dataset.tool===tool));
 $('stage').classList.toggle('move-layer',tool==='layerMove');
 $('stage').classList.toggle('hand',tool==='hand'||spaceHeld);
 $('gridToggle').setAttribute('aria-pressed',String(!!board.pixelGrid));
 const bg=board.canvasBg||'checker';
 $('paper').setAttribute('fill',{checker:'url(#checker)',light:'#ffffff',dark:'#2b2b33'}[bg]);
 $('bgToggle').title='画布底色：'+{checker:'棋盘',light:'白底',dark:'深底'}[bg]+'，点击切换';$('bgToggle').setAttribute('aria-label',$('bgToggle').title);
 $('mirrorX').setAttribute('aria-pressed',String(!!board.mirrorX));
 $('mirrorY').setAttribute('aria-pressed',String(!!board.mirrorY));
 $('realToggle').hidden=!board.realMode&&(!board.sprite||board.focusFrame);
 $('realToggle').setAttribute('aria-pressed',String(!!board.realMode));
 $('realToggle').setAttribute('aria-label',board.realMode?'退出真实画布':'真实画布');
 $('realToggle').title=board.realMode?'退出真实画布，回到原序列':'真实画布：将整张序列作为独立图像编辑';
 $('makeSheet').disabled=!!board.realMode;
 $('spriteTools').hidden=!board.sprite&&!board.realMode;$('focusFrame').hidden=!board.sprite;$('focusFrame').setAttribute('aria-pressed',String(!!board.focusFrame));$('onionSkin').hidden=!board.sprite;$('onionSkin').setAttribute('aria-pressed',String(!!board.onionSkin));
 const focusLabel=board.focusFrame?'显示整张序列':'聚焦当前帧';$('focusFrame').setAttribute('aria-label',focusLabel);$('focusFrame').title=focusLabel;$('focusFrame').innerHTML=icon(board.focusFrame?'film':'focus');$('splitSheet').hidden=!!board.sprite||!!board.realMode;
 $('ink').value=board.paintInk||baseSwatches[0];drawSwatches();historyButtons();renderSelectionActions();
}
function drawSwatches(){
 const color=$('ink').value||'#302943';
 $('inkDot').style.setProperty('--ink',color);
 $('ink').title='当前颜色 '+color+'，点击打开全色域选色';
 $('ink').setAttribute('aria-label','当前颜色 '+color+'，点击打开全色域选色');
}
function setInk(color){$('ink').value=color;board.paintInk=color;drawSwatches();saveLater(board)}
$('ink').oninput=e=>setInk(e.target.value);

$('gridToggle').onclick=()=>{board.pixelGrid=!board.pixelGrid;renderPaintUI();renderVector();saveLater(board)};
$('bgToggle').onclick=()=>{
 const modes=['checker','light','dark'];board.canvasBg=modes[(modes.indexOf(board.canvasBg||'checker')+1)%3];
 renderPaintUI();saveLater(board);
};
$('mirrorX').onclick=()=>{board.mirrorX=!board.mirrorX;renderPaintUI();saveLater(board)};
$('mirrorY').onclick=()=>{board.mirrorY=!board.mirrorY;renderPaintUI();saveLater(board)};
function renderGrid(left,top,right,bottom,scale){
 const lines=[];
 if(board.pixelGrid&&scale>=2){
  // 低倍率下按间隔抽稀，避免大画布一次生成上万条网格线。
  const step=scale>=8?1:scale>=4?2:4;
  for(let x=Math.ceil(left/step)*step;x<=right;x+=step)lines.push('M'+x+' '+top+'V'+bottom);
  for(let y=Math.ceil(top/step)*step;y<=bottom;y+=step)lines.push('M'+left+' '+y+'H'+right);
 }
 $('pixelGrid').setAttribute('d',lines.join(''));
}
$('focusFrame').onclick=()=>{board.focusFrame=!board.focusFrame;if(!board.focusFrame)board.onionSkin=false;board.zoom=100;board.panX=board.panY=0;refresh()};
$('onionSkin').onclick=()=>{board.onionSkin=!board.onionSkin;if(board.onionSkin)board.focusFrame=true;board.zoom=100;board.panX=board.panY=0;refresh()};
const frameHeight=()=>board.sprite?.frameHeight||board.height;
function canvasAsset(canvas,name){
 const thumb=createCanvas(64,64),ctx=thumb.getContext('2d'),ratio=64/Math.max(canvas.width,canvas.height);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,0,0,canvas.width*ratio,canvas.height*ratio);
 return {name,url:canvas.toDataURL('image/png'),thumb:thumb.toDataURL('image/png'),image:canvas};
}
function splitVertical(height,fromImport){
 const b=board,n=b.height/height;
 if(b.sprite||height<1||!Number.isInteger(n)||n<2)return;
 const sheet=fromImport?baseOf(b).asset.image:createCanvas(b.width,b.height);
 if(!fromImport)composeFrame(sheet,b);
 const frames=Array.from({length:n},(_,i)=>{
  const tile=createCanvas(b.width,height);tile.getContext('2d').drawImage(sheet,0,i*height,b.width,height,0,0,b.width,height);
  const name='帧 '+i,asset=canvasAsset(tile,name);
  if(!fromImport){const layer=makeLayer(name);layer.kind='pixels';layer.mapped=layer.original.mapped=false;layer.asset=asset;return [layer]}
  const base=makeBase();base.asset=asset;const frame={layers:[base],serial:0};addImportLayers(frame,base);return frame.layers;
 });
 b.layers=frames[0];frames[0]=null;b.sprite={active:0,frames,frameHeight:height};b.fps=12;b.selected=b.layers.at(-1).id;
 b.focusFrame=false;b.comparing=false;b.status='已切分为 '+n+' 帧 · 每帧 '+b.width+' × '+height+' px';refresh();
}
$('splitSheet').onclick=()=>{$('splitHeight').value=Math.min(board.width,board.height);$('splitHeight').setCustomValidity('');$('splitDialog').showModal()};
$('closeSplit').onclick=()=>$('splitDialog').close();$('splitHeight').oninput=()=>$('splitHeight').setCustomValidity('');
$('splitForm').onsubmit=e=>{
 e.preventDefault();const field=$('splitHeight'),h=field.valueAsNumber;
 if(!Number.isInteger(h)||h<1||board.height%h||board.height/h<2){field.setCustomValidity('请输入能将画布等分为至少两帧的像素高度');field.reportValidity();return}
 splitVertical(h,false);$('splitDialog').close();
};
const surfaceSVG=$('picture');
function sheetPoint(e){
 if(!viewport||previewOwner!==board)return null;
 const box=surfaceSVG.getBoundingClientRect(),v=viewport;
 const x=Math.floor(v.x0+(e.clientX-box.left)/v.scale),y=Math.floor(v.y0+(e.clientY-box.top)/v.scale);
 if(x<0||x>=board.width||y<v.top||y>=v.top+v.h)return null;
 return {x,y,localY:y%frameHeight(),frame:Math.floor(y/frameHeight())};
}
function rawSheetPoint(e){
 if(!viewport||previewOwner!==board)return null;
 const box=surfaceSVG.getBoundingClientRect(),v=viewport;
 const x=Math.floor(v.x0+(e.clientX-box.left)/v.scale),y=Math.floor(v.y0+(e.clientY-box.top)/v.scale);
 const frame=selection?.frame??(board.sprite?.active||0),localY=y-(board.sprite?frame*frameHeight():0);
 return {x,y,localY,frame};
}
function cursorAt(pt){
 const r=$('brushCursor');r.toggleAttribute('hidden',!pt||tool==='hand'||tool==='layerMove'||tool==='select'||spaceHeld||(selectionFits(selection)&&!selectionInside(pt)));
 if(!pt){$('pixelCoords').textContent='';return}
 const size=['brush','eraser'].includes(tool)?Number($('brushWidth').value):1,half=Math.floor(size/2);
 r.setAttribute('x',pt.x-half);r.setAttribute('y',pt.y-half);r.setAttribute('width',size);r.setAttribute('height',size);
 $('pixelCoords').textContent=(board.sprite?'F'+pt.frame+' · ':'')+pt.x+', '+pt.localY;
}
function pickAt(pt){
 const c=createCanvas(board.width,frameHeight()),layers=board.sprite?frameLayers(board,pt.frame):board.layers;
 composeFrame(c,{...board,layers},board.comparing);
 const [r,g,b,a]=c.getContext('2d').getImageData(pt.x,pt.localY,1,1).data;
 if(!a){board.status='此像素透明';updateView();return}
 setInk('#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join(''));
}
function selectPaintFrame(index){
 if(!board.sprite||board.sprite.active===index)return;
 const from=board.layers.indexOf(active()),s=board.sprite;
 s.frames[s.active]=board.layers;board.layers=s.frames[index];s.frames[index]=null;s.active=index;
 board.selected=board.layers[from]?.id||board.layers.at(-1)?.id||null;
 if(selection&&selection.board===board&&selection.frame!==index){if(floatingSelection)discardFloatingSelection();selection=null}
 refresh();
}
let selection=null,selectDrag=null,clipboard=null,floatingSelection=null;
function selectionTop(frame=selection?.frame||0){return board.sprite?Math.max(0,frame|0)*frameHeight():0}
function selectionFits(sel){return !!sel&&sel.board===board&&sel.w>0&&sel.h>0&&(!board.sprite||sel.frame===board.sprite.active)}
function selectionOutside(sel=selection){
 if(!sel)return true;
 const fh=frameHeight();
 return sel.w<=0||sel.h<=0||sel.x>=board.width||sel.y>=fh||sel.x+sel.w<=0||sel.y+sel.h<=0;
}
function clampSelection(sel=selection){
 const fh=frameHeight();
 sel.x=Math.max(0,Math.min(board.width-1,Math.round(sel.x)));
 sel.y=Math.max(0,Math.min(fh-1,Math.round(sel.y)));
 sel.w=Math.max(1,Math.min(board.width-sel.x,Math.round(sel.w)));
 sel.h=Math.max(1,Math.min(fh-sel.y,Math.round(sel.h)));
 return sel;
}
function renderSelection(){
 const group=$('selectionLayer');
 if(!group)return;
 if(selection&&selection.board!==board)selection=null;
 if(!selectionFits(selection)){group.setAttribute('hidden','');renderSelectionActions();return}
 if(!selection.loose)clampSelection();
 const top=selectionTop(selection.frame),x=selection.x,y=top+selection.y,w=selection.w,h=selection.h;
 const tint=$('selectionTint'),line=$('selectionOutline'),alt=$('selectionOutlineAlt');
 for(const el of [tint,line,alt]){el.setAttribute('x',x);el.setAttribute('y',y);el.setAttribute('width',w);el.setAttribute('height',h)}
 group.removeAttribute('hidden');renderSelectionActions();renderFloatingSelection();
}
function renderFloatingSelection(){
 const preview=$('selectionFloat');if(!preview)return;
 if(!floatingSelection||!selectionFits(selection)){preview.setAttribute('hidden','');return}
 preview.setAttribute('href',floatingSelection.preview);
 preview.setAttribute('x',selection.x);preview.setAttribute('y',selectionTop(selection.frame)+selection.y);
 preview.setAttribute('width',selection.w);preview.setAttribute('height',selection.h);
 preview.removeAttribute('hidden');
}
function renderSelectionActions(){
 const group=$('selectionActions');if(!group)return;
 const has=selectionFits(selection);
 group.hidden=!has;
 if(!has)return;
 const layer=active(),editable=selectionEditable(layer);
 for(const id of ['selectionCut','selectionDelete'])$(id).disabled=!editable;
 $('selectionCopy').disabled=false;
 $('selectionFill').disabled=false;
 $('selectionPaste').disabled=!clipboard;
}
function selectionEditable(layer=active()){
 if(isEffect(layer))return false;
 return !!layer&&!layer.locked&&layer.visible!==false&&!layer.mapped&&!['spectrum','flow','clip'].includes(layer.kind)&&Math.abs((Number(layer.scale)||1)-1)<.001&&Math.abs(Number(layer.rotation)||0)<.001;
}
function layerFrameSurface(layer){
 const w=board.width,h=frameHeight(),surface=createCanvas(w,h),ctx=surface.getContext('2d',{willReadFrequently:true});
 const image=layer?.asset?.image;
 if(image)ctx.drawImage(image,Math.floor((w-image.width)/2)+(layer.offsetX||0),Math.floor((h-image.height)/2)+(layer.offsetY||0));
 return {surface,ctx};
}
function beginFloatingSelection(){
 if(floatingSelection)return true;
 if(!selectionFits(selection))return false;
 const layer=active();
 if(!layer||!selectionEditable(layer))return false;
 try{
  const {surface,ctx}=layerFrameSurface(layer);
  const floatCanvas=createCanvas(selection.w,selection.h);
  floatCanvas.getContext('2d').drawImage(surface,selection.x,selection.y,selection.w,selection.h,0,0,selection.w,selection.h);
  ctx.clearRect(selection.x,selection.y,selection.w,selection.h);
  const beforeAsset=layer.asset,beforeX=layer.offsetX||0,beforeY=layer.offsetY||0;
  layer.asset=canvasAsset(surface,layer.asset?.name||layer.name);layer.offsetX=layer.offsetY=0;
  floatingSelection={board,frame:selection.frame,canvas:floatCanvas,w:selection.w,h:selection.h,sourceX:selection.x,sourceY:selection.y,orig:{...selection},layer,beforeAsset,beforeX,beforeY,preview:floatCanvas.toDataURL('image/png')};
  schedule();renderFloatingSelection();return true;
 }catch{
  return false;
 }
}
function commitFloatingSelection(){
 const f=floatingSelection;if(!f||!selectionFits(selection))return false;
 try{
  const {surface,ctx}=layerFrameSurface(f.layer);
  ctx.drawImage(f.canvas,selection.x,selection.y,f.w,f.h);
  f.layer.asset=canvasAsset(surface,f.layer.asset?.name||f.layer.name);f.layer.offsetX=f.layer.offsetY=0;
 }catch{return false}
 floatingSelection=null;renderFloatingSelection();return true;
}
function discardFloatingSelection(){
 const f=floatingSelection;if(!f)return;
 f.layer.asset=f.beforeAsset;f.layer.offsetX=f.beforeX;f.layer.offsetY=f.beforeY;
 floatingSelection=null;renderFloatingSelection();schedule();
}
function dropFloatingSelection(){
 floatingSelection=null;renderFloatingSelection();schedule();
}
function selectionNote(text){board.status=text;updateView();renderSelectionActions()}
function clearSelection(){
 if(selectDrag)selectDrag=null;
 if(floatingSelection)discardFloatingSelection();
 const had=!!selection;selection=null;
 renderSelection();if(had){board.status='已取消选区';updateView()}
}
function selectAll(){
 selection={board,frame:board.sprite?.active||0,x:0,y:0,w:board.width,h:frameHeight(),loose:false};
 renderSelection();selectionNote('已全选 '+selection.w+' × '+selection.h+' px');
}
function nudgeSelection(dx,dy){
 if(!selectionFits(selection))return;
 selection.x+=dx;selection.y+=dy;
 if(!selection.loose)clampSelection(selection);
 renderSelection();
 selectionNote('选区位置 '+selection.x+', '+selection.y);
}
function makeSelectionLayer(name){
 const layer=makeLayer(name);layer.kind='pixels';layer.mapped=false;layer.original.mapped=false;
 layer.asset=canvasAsset(createCanvas(board.width,frameHeight()),name);
 board.layers.push(layer);board.selected=layer.id;
 return layer;
}
function ensureSelectionLayer(){
 let layer=active();
 if(layer&&selectionEditable(layer))return layer;
 return makeSelectionLayer('选区图层 '+String(++board.serial).padStart(2,'0'));
}
function selectionEdit(draw,note,create=false){
 if(!selectionFits(selection))return false;
 let layer=active();
 if(!layer||!selectionEditable(layer)){
  if(!create){selectionNote('当前图层不可编辑：请解锁图层或关闭渐变映射');return false}
  layer=ensureSelectionLayer();
 }
 const w=board.width,h=frameHeight(),surface=createCanvas(w,h),ctx=surface.getContext('2d',{willReadFrequently:true});
 const image=layer.asset?.image;
 if(image)ctx.drawImage(image,Math.floor((w-image.width)/2)+(layer.offsetX||0),Math.floor((h-image.height)/2)+(layer.offsetY||0));
 draw(ctx,selection,w,h);
 layer.asset=canvasAsset(surface,layer.asset?.name||layer.name);
 layer.offsetX=0;layer.offsetY=0;
 refresh();board.status=note;updateView();renderSelection();
 return true;
}
function copySelection(quiet=false){
 if(!selectionFits(selection))return false;
 const w=selection.w,h=selection.h,canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
 const src=createCanvas(board.width,frameHeight());
 const layers=board.sprite?frameLayers(board,selection.frame):board.layers;
 composeFrame(src,{...board,height:frameHeight(),layers},board.comparing);
 ctx.drawImage(src,selection.x,selection.y,w,h,0,0,w,h);
 clipboard={canvas,w,h};
 if(!quiet)selectionNote('已复制选区 '+w+' × '+h+' px');
 renderSelectionActions();return true;
}
function deleteSelection(){
 return selectionEdit((ctx)=>ctx.clearRect(selection.x,selection.y,selection.w,selection.h),'已清空选区');
}
function cutSelection(){
 if(!selectionFits(selection))return;
 if(!selectionEditable(active())){selectionNote('当前图层不可编辑，无法剪切');return}
 if(!copySelection(true))return;
 selectionEdit((ctx)=>ctx.clearRect(selection.x,selection.y,selection.w,selection.h),'已剪切选区');
}
function fillSelection(){
 if(!selectionFits(selection))return;
 selectionEdit((ctx)=>{ctx.fillStyle=$('ink').value;ctx.fillRect(selection.x,selection.y,selection.w,selection.h)},'已填充选区 '+selection.w+' × '+selection.h+' px',true);
}
function pasteSelection(){
 if(!clipboard||!clipboard.canvas)return;
 const frame=board.sprite?.active||0,cw=clipboard.w,ch=clipboard.h;
 let x=selectionFits(selection)?selection.x:Math.floor((board.width-cw)/2);
 let y=selectionFits(selection)?selection.y:Math.floor((frameHeight()-ch)/2);
 const w=Math.max(1,Math.min(cw,board.width-x)),h=Math.max(1,Math.min(ch,frameHeight()-y));
 selection={board,frame,x,y,w,h};clampSelection(selection);
 const layer=makeSelectionLayer('粘贴图层 '+String(++board.serial).padStart(2,'0'));
 const {surface,ctx}=layerFrameSurface(layer);
 ctx.drawImage(clipboard.canvas,0,0,cw,ch,x,y,w,h);
 layer.asset=canvasAsset(surface,layer.name);layer.offsetX=layer.offsetY=0;
 refresh();board.status='已粘贴选区 '+w+' × '+h+' px · 新建「'+layer.name+'」';updateView();renderSelection();
}
function selectionInside(pt){
 return selectionFits(selection)&&pt.x>=selection.x&&pt.x<selection.x+selection.w&&pt.localY>=selection.y&&pt.localY<selection.y+selection.h;
}
function startSelection(e,pt){
 selectPaintFrame(pt.frame);
 if(selection&&selection.board===board&&selection.frame!==pt.frame)selection=null;
 const inside=selectionInside(pt);
 if(inside){
  selectDrag={mode:'move',pointer:e.pointerId,startX:pt.x,startY:pt.localY,frame:pt.frame,orig:{...selection}};
 }else{
  selection={board,frame:pt.frame,x:pt.x,y:pt.localY,w:1,h:1,loose:false};
  selectDrag={mode:'new',pointer:e.pointerId,startX:pt.x,startY:pt.localY,frame:pt.frame};
 }
 surfaceSVG.setPointerCapture(e.pointerId);renderSelection();
}
function updateSelectionDrag(e){
 if(!selectDrag||!selection)return;
 const pt=rawSheetPoint(e);if(!pt)return;
 if(selectDrag.mode==='new'){
  const x=Math.min(selectDrag.startX,pt.x),y=Math.min(selectDrag.startY,pt.localY);
  selection={board,frame:selectDrag.frame,x,y,w:Math.abs(pt.x-selectDrag.startX)+1,h:Math.abs(pt.localY-selectDrag.startY)+1,loose:false};
 }else{
  const dx=pt.x-selectDrag.startX,dy=pt.localY-selectDrag.startY;
  if(!selectDrag.float&&(dx||dy)&&!selectDrag.blocked){
   selectDrag.float=beginFloatingSelection();
   if(!selectDrag.float){selectDrag.blocked=true;selection={...selectDrag.orig};selectionNote('当前图层不可编辑，无法移动选区内容');return}
  }
  if(selectDrag.blocked)return;
  selection={...selectDrag.orig,board,frame:selectDrag.frame,loose:true};
  selection.x=selectDrag.orig.x+dx;selection.y=selectDrag.orig.y+dy;
 }
 if(!selection.loose)clampSelection(selection);renderSelection();renderFloatingSelection();
 $('pixelCoords').textContent=(board.sprite?'F'+selection.frame+' · ':'')+selection.w+' × '+selection.h;
}
function finishSelection(e,apply){
 if(!selectDrag)return;
 const drag=selectDrag;selectDrag=null;
 if(!apply){
  if(drag.float)discardFloatingSelection();
  if(drag.mode==='move'&&drag.orig)selection={board,frame:drag.frame,...drag.orig};
  else selection=null;
 }else if(drag.mode==='new'&&selection&&selection.w<=1&&selection.h<=1)selection=null;
 if(selection&&!selection.loose)clampSelection(selection);
 if(apply&&drag.float&&selectionOutside(selection)){
  dropFloatingSelection();selection=null;renderSelection();
  refresh();board.status='选区已移出画布，内容已删除';updateView();return;
 }
 let moved=false;
 if(drag.float&&apply&&selection){
  moved=commitFloatingSelection();
  if(!moved){discardFloatingSelection();selection={board,frame:drag.frame,...drag.orig};renderSelection()}
 }
 renderSelection();
 if(moved){
  refresh();board.status='已移动选区 '+selection.w+' × '+selection.h+' px';updateView();
 }else if(drag.blocked)selectionNote('当前图层不可编辑，未移动选区');
 else if(selection)selectionNote('选区 '+selection.w+' × '+selection.h+' px');
 else{board.status='未选择区域';updateView()}
}
$('selectionCut').onclick=cutSelection;$('selectionCopy').onclick=()=>copySelection();
$('selectionPaste').onclick=pasteSelection;$('selectionFill').onclick=fillSelection;
$('selectionDelete').onclick=deleteSelection;$('selectionDeselect').onclick=clearSelection;
// 当前图层就地变为可绘制：已有画布就直接画，没有画布就当场栅格化一张，绝不自动新建图层。
function makeWritableLayer(layer){
 if(layer.asset)return layer;
 const w=board.width,h=frameHeight(),canvas=createCanvas(w,h),ctx=canvas.getContext('2d');
 if(layer.kind==='spectrum'){
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);
  layer.asset=canvasAsset(canvas,layer.name+' 蒙版');
 }else{
  layer.asset=canvasAsset(canvas,layer.name);
  layer.kind='pixels';layer.mapped=layer.original.mapped=false;
 }
 return layer;
}
function beginStroke(pt,pointer){
 selectPaintFrame(pt.frame);
 if(isEffect(active())){board.status='请在效果面板编辑参数';updateView();return false}
 if(selectionFits(selection)&&!selectionInside(pt)){board.status='只能在选区内绘制';updateView();return false}
 if(selectionFits(selection))board.status='';
 let layer=active();
 if(board.comparing){board.status='请先返回效果，再编辑像素';updateView();return false}
 if(!layer){const base=makeBase();board.layers.unshift(base);board.selected=base.id;layer=base}
 if(layer.locked){board.status='「'+layer.name+'」已锁定，请先解锁图层';updateView();return false}
 if(layer.mapped){board.status='渐变映射层「'+layer.name+'」不可绘制，请先关闭渐变映射';updateView();return false}
 const notes=[];
 if(!layer.visible){layer.visible=true;notes.push('已显示')}
 layer=makeWritableLayer(layer);
 if(notes.length)board.status=notes.join(' · ')+'「'+layer.name+'」';
 const w=board.width,h=frameHeight(),image=layer.asset?.image;
 const dx=layer.offsetX||0,dy=layer.offsetY||0;
 const sw=Math.max(w+2*Math.abs(dx),image?.width||0),sh=Math.max(h+2*Math.abs(dy),image?.height||0);
 if(sw*sh>67108864||Math.max(sw,sh)>32767){board.status='图层编辑范围过大，请将图层移近画布';updateView();return false}
 const surface=createCanvas(sw,sh),ctx=surface.getContext('2d',{willReadFrequently:true});
 const x0=Math.floor((w-sw)/2)+dx,y0=Math.floor((h-sh)/2)+dy;
 if(image)ctx.drawImage(image,Math.floor((w-image.width)/2)+dx-x0,Math.floor((h-image.height)/2)+dy-y0);
 ctx.fillStyle=$('ink').value;
 stroke={board,layer,surface,ctx,x0,y0,w,h,frame:pt.frame,pointer,size:Number($('brushWidth').value),ink:$('ink').value,last:null,changed:false};
 if(tool==='fill'){flood(pt.x,pt.localY);endStroke(false);return false}
 paintTo(pt);return true;
}
function flood(x,y){
 if(selectionFits(selection)&&!selectionInside({x,y,localY:y})){selectionNote('请在选区内填充');return}
 const s=stroke,ox=-s.x0,oy=-s.y0,img=s.ctx.getImageData(ox,oy,s.w,s.h),d=img.data;
 const words=new Uint32Array(d.buffer,d.byteOffset,d.length/4),pos=y*s.w+x,src=words[pos];
 const hex=$('ink').value;const color=new Uint32Array(new Uint8Array([1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).concat(255)).buffer)[0];
 if(color===src)return;
 const flow=selectionFits(selection)?{left:selection.x,top:selection.y,right:selection.x+selection.w,bottom:selection.y+selection.h}:null;
 const queue=new Uint32Array(words.length);let head=0,tail=0;
 function add(i){if(flow){const fx=i%s.w,fy=(i/s.w)|0;if(fx<flow.left||fx>=flow.right||fy<flow.top||fy>=flow.bottom)return}if(words[i]===src){words[i]=color;queue[tail++]=i}}
 add(pos);while(head<tail){
  const i=queue[head++],cx=i%s.w;
  if(cx)add(i-1);if(cx+1<s.w)add(i+1);if(i>=s.w)add(i-s.w);if(i+s.w<words.length)add(i+s.w);
 }
 s.ctx.putImageData(img,ox,oy);s.changed=true;
}
function jitterColor(hex,amount){
 const k=Math.min(100,Math.max(0,amount))/100,ch=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const lum=(Math.random()*2-1)*k*40;
 return '#'+ch.map(v=>Math.max(0,Math.min(255,Math.round(v+lum+(Math.random()*2-1)*k*12))).toString(16).padStart(2,'0')).join('');
}
function stampAt(s,x,y){
 const half=Math.floor(s.size/2);let left=Math.max(0,x-half),top=Math.max(0,y-half);
 let right=Math.min(s.w,x-half+s.size),bottom=Math.min(s.h,y-half+s.size);
 if(selectionFits(selection)&&s.frame===selection.frame){
  left=Math.max(left,selection.x);top=Math.max(top,selection.y);
  right=Math.min(right,selection.x+selection.w);bottom=Math.min(bottom,selection.y+selection.h);
 }
 if(right<=left||bottom<=top)return false;
 if(tool==='eraser')s.ctx.clearRect(left-s.x0,top-s.y0,right-left,bottom-top);
 else{
  s.ctx.fillStyle=jitterAmount>0?jitterColor(s.ink,jitterAmount):s.ink;
  s.ctx.fillRect(left-s.x0,top-s.y0,right-left,bottom-top);
 }
 return true;
}
function stampMirrored(s,x,y){
 let touched=stampAt(s,x,y);
 if(board.mirrorX)touched=stampAt(s,s.w-1-x,y)||touched;
 if(board.mirrorY)touched=stampAt(s,x,s.h-1-y)||touched;
 if(board.mirrorX&&board.mirrorY)touched=stampAt(s,s.w-1-x,s.h-1-y)||touched;
 return touched;
}
function paintTo(pt){
 const s=stroke;if(!pt||pt.frame!==s.frame){s.last=null;return}
 let x=s.last?.x??pt.x,y=s.last?.y??pt.localY;
 const tx=pt.x,ty=pt.localY,dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1;
 let error=dx+dy;
 while(true){
  stampMirrored(s,x,y);
  if(x===tx&&y===ty)break;
  const e=2*error;if(e>=dy){error+=dy;x+=sx}if(e<=dx){error+=dx;y+=sy}
 }
 s.changed=true;s.last={x:tx,y:ty};scheduleStrokePreview();
}
function endStroke(cancel){
 const s=stroke;if(!s)return;
 if(!cancel&&s.changed){
  try{s.layer.asset=canvasAsset(s.surface,s.layer.asset?.name||s.layer.name)}
  catch{cancel=true;s.board.status='无法保存笔画，画布可能超出浏览器容量'}
 }
 stroke=null;if(s.board===board)refresh();else saveLater(s.board);
}
let moving=null;
function layerShift(layer,axis){
 return (layer[axis]||0)+(moving?.layer===layer?moving[axis]:0);
}
function raster(ctx,layer,w,h){
 const image=stroke?.layer===layer?stroke.surface:layer.asset?.image;
 if(!image)return;
 const scale=Number(layer.scale)||1,rotation=Number(layer.rotation)||0;
 if(scale!==1||rotation!==0){
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.translate(w/2+layerShift(layer,'offsetX'),h/2+layerShift(layer,'offsetY'));
  ctx.rotate(rotation*Math.PI/180);ctx.scale(scale,scale);
  ctx.drawImage(image,-image.width/2,-image.height/2);ctx.restore();
 }else drawNative(ctx,image,w,h,layerShift(layer,'offsetX'),layerShift(layer,'offsetY'));
}
function moveStart(e,pt){
 selectPaintFrame(pt.frame);
 const layer=active();
 if(board.comparing||!layer||layer.locked||!layer.visible){
  board.status=board.comparing?'请先返回效果视图':layer?.locked?'请先解锁所选图层':'请选择一个可见图层';updateView();return;
 }
 if(selectionFits(selection)&&selectionInside(pt)){
  if(!selectionEditable(layer)){selectionNote('当前图层不可编辑，无法移动选区内容');return}
  moving={board,layer,id:e.pointerId,x:e.clientX,y:e.clientY,scale:viewport.scale,mode:'selection',orig:{...selection},float:false,blocked:false};
  surfaceSVG.setPointerCapture(e.pointerId);return;
 }
 moving={board,layer,id:e.pointerId,x:e.clientX,y:e.clientY,scale:viewport.scale,offsetX:0,offsetY:0};
 surfaceSVG.setPointerCapture(e.pointerId);
}
function movePreview(e){
 if(!moving||e.pointerId!==moving.id)return;
 if(moving.mode==='selection'){
  const dx=Math.round((e.clientX-moving.x)/moving.scale),dy=Math.round((e.clientY-moving.y)/moving.scale);
  if((dx||dy)&&!moving.float&&!moving.blocked){
   moving.float=beginFloatingSelection();
   if(!moving.float){moving.blocked=true;selectionNote('当前图层不可编辑，无法移动选区内容');return}
  }
  if(moving.blocked)return;
  selection={...moving.orig,board,frame:moving.orig.frame,loose:true};
  selection.x=moving.orig.x+dx;selection.y=moving.orig.y+dy;
  renderSelection();renderFloatingSelection();
  $('pixelCoords').textContent='选区 Δ '+dx+', '+dy+' px';return;
 }
 moving.offsetX=Math.round((e.clientX-moving.x)/moving.scale);
 moving.offsetY=Math.round((e.clientY-moving.y)/moving.scale);
 $('pixelCoords').textContent='Δ '+moving.offsetX+', '+moving.offsetY+' px';schedule();
}
function moveEnd(e,apply){
 if(!moving||e.pointerId!==moving.id)return;
 if(apply)movePreview(e);
 const m=moving;moving=null;
 if(m.mode==='selection'){
  if(apply&&m.float&&selectionOutside(selection)){
   dropFloatingSelection();selection=null;renderSelection();
   refresh();board.status='选区已移出画布，内容已删除';updateView();return;
  }
  if(apply&&m.float&&commitFloatingSelection()){
   refresh();board.status='已移动选区 '+selection.w+' × '+selection.h+' px';updateView();
  }else if(apply&&m.blocked){
   selection={...m.orig};renderSelection();board.status='当前图层不可编辑，未移动选区';updateView();schedule();
  }else if(apply&&!m.float){
   selection={...m.orig};renderSelection();schedule();
  }else{
   discardFloatingSelection();selection={...m.orig};renderSelection();
   board.status=apply?'无法移动选区内容':'已取消移动选区';updateView();schedule();
  }
  return;
 }
 if(apply&&m.board===board&&m.layer===active()&&(m.offsetX||m.offsetY)){
  m.layer.offsetX=(m.layer.offsetX||0)+m.offsetX;m.layer.offsetY=(m.layer.offsetY||0)+m.offsetY;
  board.status='已移动「'+m.layer.name+'」';refresh();
 }else schedule();
}
function reorderHandle(row,layer){
 row.dataset.layerId=layer.id;
 if(layer.locked)return;
 const grip=document.createElement('button');
 grip.type='button';grip.className='order-grip';grip.textContent='⠿';
 grip.title=grip.ariaLabel='拖动排序：'+layer.name;
 row.prepend(grip);grip.onclick=e=>e.stopPropagation();
 let pointer=null,destination=null;
 function clear(){
  for(const el of $('layerList').children)el.classList.remove('drop-before','drop-after');
  destination=null;
 }
 function scan(e){
  clear();
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#layerList .layer');
  if(!target||target===row)return;
  const stack=board.layers,src=stack.indexOf(layer),at=stack.findIndex(l=>l.id===target.dataset.layerId);
  if(src<0||at<0)return;
  const rect=target.getBoundingClientRect(),above=e.clientY<rect.top+rect.height/2;
  const index=at+Number(above)-Number(src<at+Number(above));
  if(src===index||stack.slice(Math.min(src,index),Math.max(src,index)+1).some(l=>l.locked))return;
  destination=index;target.classList.add(above?'drop-before':'drop-after');
 }
 grip.onpointerdown=e=>{
  if(e.button!==0||pointer!==null)return;
  e.stopPropagation();e.preventDefault();pointer=e.pointerId;grip.setPointerCapture(pointer);
 };
 grip.onpointermove=e=>{if(pointer===e.pointerId)scan(e)};
 grip.onpointerup=e=>{
  if(pointer!==e.pointerId)return;
  scan(e);const index=destination;clear();pointer=null;
  if(index===null)return;
  board.layers.splice(board.layers.indexOf(layer),1);board.layers.splice(index,0,layer);
  board.selected=layer.id;board.status='已调整图层顺序';refresh();
 };
 grip.onpointercancel=grip.onlostpointercapture=()=>{pointer=null;clear()};
 grip.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();board.selected=layer.id;move(e.key==='ArrowUp'?1:-1);
  $('layerList').querySelector('[data-layer-id="'+layer.id+'"] .order-grip')?.focus();
 };
}
const canvasMenuBtn=$('canvasMenuBtn'),canvasMenuPop=$('canvasMenuPop');
function setCanvasMenu(open){
 canvasMenuPop.hidden=!open;
 canvasMenuBtn.setAttribute('aria-expanded',String(open));
}
function openCanvasMenu(){
 const r=canvasMenuBtn.getBoundingClientRect();
 canvasMenuPop.style.top=(r.bottom+6)+'px';
 canvasMenuPop.style.right=Math.max(8,innerWidth-r.right)+'px';
 setCanvasMenu(true);
}
canvasMenuBtn.onclick=e=>{e.stopPropagation();canvasMenuPop.hidden?openCanvasMenu():setCanvasMenu(false)};
canvasMenuPop.addEventListener('click',e=>{if(e.target.closest('[role=menuitem]'))setCanvasMenu(false)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#canvasMenu'))setCanvasMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setCanvasMenu(false)});
window.addEventListener('scroll',()=>setCanvasMenu(false),true);
$('boardResize').onclick=()=>{
 const h=frameHeight();
 for(const [key,n] of [['resizeW',board.width],['resizeH',h]]){
  const field=$(key);field.value=n;field.max=Math.max(4096,n);field.setCustomValidity('');
 }
 $('resizeHeightLabel').textContent=board.sprite?'每帧高度':'高度';
 $('resizeNote').textContent=board.sprite?'各帧以中心对齐调整画布，保留 '+board.sprite.frames.length+' 帧。':'图层按中心对齐，保持原有像素大小。';
 $('resizeDialog').showModal();$('resizeW').focus();
};
$('resizeCancel').onclick=()=>$('resizeDialog').close();
for(const id of ['resizeW','resizeH'])$(id).oninput=()=>$('resizeH').setCustomValidity('');
$('resizeForm').onsubmit=e=>{
 e.preventDefault();
 const size=readSize('resize');if(!size)return;
 const n=board.sprite?.frames.length||1,w=size.width,h=size.height,oldH=frameHeight();
 if(n*h>32767||w*h*n>16777216){
  $('resizeH').setCustomValidity('画布总高最多 32767 px，总像素最多 16777216。');$('resizeH').reportValidity();return;
 }
 if(w!==board.width||h!==oldH){
  for(let i=0;i<n;i++)for(const layer of (board.sprite?frameLayers(board,i):board.layers)){
   if(layer.kind==='spectrum'||layer.mode==='clip'||(!layer.asset&&layer.mapped&&!layer.isBase)){
    layer.fieldW??=board.width;layer.fieldH??=oldH;
   }
  }
  board.width=w;board.height=h*n;if(board.sprite)board.sprite.frameHeight=h;
  board.panX=board.panY=0;board.zoom=100;board.status='画布已调整为 '+w+' × '+board.height+' px';refresh();
 }
 $('resizeDialog').close();
};

const panStart=surfaceSVG.onpointerdown,panMove=surfaceSVG.onpointermove,panEnd=surfaceSVG.onlostpointercapture;
surfaceSVG.onpointerdown=e=>{
 if(stroke||drag||moving||selectDrag)return;
 if(e.button===2){const pt=sheetPoint(e);if(pt)pickAt(pt);e.preventDefault();return}
 if(tool==='hand'||spaceHeld||e.button===1){panStart({button:0,clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId});return}
 if(e.button!==0)return;const pt=sheetPoint(e);if(!pt)return;
 e.preventDefault();surfaceSVG.focus({preventScroll:true});if(tool==='pick'||e.altKey){pickAt(pt);return}
 if(tool==='layerMove'){moveStart(e,pt);return}
 if(tool==='select'){startSelection(e,pt);return}
 if(beginStroke(pt,e.pointerId))surfaceSVG.setPointerCapture(e.pointerId);
};
surfaceSVG.onpointermove=e=>{
 if(selectDrag){updateSelectionDrag(e);return}
 if(moving){movePreview(e);return}
 if(drag){panMove(e);return}
 const pt=sheetPoint(e);hoverPoint=pt;cursorAt(pt);
 if(stroke&&stroke.pointer===e.pointerId)paintTo(pt);
};
surfaceSVG.onpointerup=e=>{finishSelection(e,true);moveEnd(e,true);if(stroke?.pointer===e.pointerId){paintTo(sheetPoint(e));endStroke(false)}};
surfaceSVG.onpointercancel=e=>{finishSelection(e,false);moveEnd(e,false);if(stroke?.pointer===e.pointerId)endStroke(true)};
surfaceSVG.onlostpointercapture=e=>{finishSelection(e,true);moveEnd(e,false);panEnd();if(stroke?.pointer===e.pointerId)endStroke(false)};
surfaceSVG.onpointerleave=()=>{hoverPoint=null;cursorAt(null)};
surfaceSVG.addEventListener('contextmenu',e=>e.preventDefault());
function wheelPanCanvas(e){
 // Frame padding pages vertically; wheel over real pixels keeps zoom / Shift brush sizing.
 if(!viewport)return;
 const unit=e.deltaMode===1?16:e.deltaMode===2?viewport.vh:1;
 const delta=e.deltaY*unit/(viewport.scale||1);
 const max=Math.max(0,viewport.h-viewport.vh)/2;
 const next=Math.max(-max,Math.min(max,board.panY+delta));
 if(next===board.panY)return;
 board.panY=next;renderVector();saveLater(board);
}
surfaceSVG.addEventListener('wheel',e=>{
 if(!viewport||previewOwner!==board||stroke||moving)return;e.preventDefault();
 const pt=sheetPoint(e);
 if(!pt){wheelPanCanvas(e);return}
 if(e.shiftKey){stepBrushWidth(e.deltaY>0?1:-1);return}
 const ratio=e.deltaY<0?2:0.5,old=viewport;
 zoomTo(board.zoom*ratio);if(!viewport)return;
 const box=surfaceSVG.getBoundingClientRect(),v=viewport,rx=e.clientX-box.left,ry=e.clientY-box.top;
 board.panX=v.px+old.x0+rx/old.scale-v.x0-rx/v.scale;
 board.panY=v.py+old.y0+ry/old.scale-v.y0-ry/v.scale;renderVector();saveLater(board);
},{passive:false});
$('stage').addEventListener('wheel',e=>{
 if(e.defaultPrevented||!viewport||previewOwner!==board||stroke||moving)return;
 e.preventDefault();wheelPanCanvas(e);
},{passive:false});
let pinch=null,pinchGuard=false;
surfaceSVG.addEventListener('touchstart',e=>{
 if(e.touches.length!==2||!viewport)return;
 e.preventDefault();
 if(stroke)endStroke(true);
 if(selectDrag){selectDrag=null;selection=null;renderSelection()}
 if(moving){moving=null;schedule()}
 if(drag){drag=null;$('stage').classList.remove('panning')}
 const a=e.touches[0],b=e.touches[1],box=surfaceSVG.getBoundingClientRect();
 const dx=a.clientX-b.clientX,dy=a.clientY-b.clientY;
 const midX=(a.clientX+b.clientX)/2,midY=(a.clientY+b.clientY)/2;
 pinch={distance:Math.max(1,Math.hypot(dx,dy)),zoom:board.zoom,viewport:{...viewport},box,startX:midX-box.left,startY:midY-box.top};
 pinchGuard=true;
},{passive:false});
surfaceSVG.addEventListener('touchmove',e=>{
 if(!pinch||e.touches.length<2)return;
 e.preventDefault();
 const a=e.touches[0],b=e.touches[1];
 const midX=(a.clientX+b.clientX)/2,midY=(a.clientY+b.clientY)/2;
 const distance=Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
 zoomTo(pinch.zoom*distance/pinch.distance);
 if(!viewport)return;
 const v=viewport,rx=midX-pinch.box.left,ry=midY-pinch.box.top;
 board.panX=v.px+pinch.viewport.x0+pinch.startX/pinch.viewport.scale-v.x0-rx/v.scale;
 board.panY=v.py+pinch.viewport.y0+pinch.startY/pinch.viewport.scale-v.y0-ry/v.scale;
 renderVector();saveLater(board);
},{passive:false});
function endPinch(e){
 if(e.touches.length>=2)return;
 const active=!!pinch;
 if(active)pinch=null;
 if(!e.touches.length)pinchGuard=false;
 if(active)saveLater(board);
}
surfaceSVG.addEventListener('touchend',endPinch,{passive:true});
surfaceSVG.addEventListener('touchcancel',endPinch,{passive:true});
function releasePinch(e){if(e.touches.length)return;const active=!!pinch;pinch=null;pinchGuard=false;if(active)saveLater(board)}
document.addEventListener('touchend',releasePinch,{passive:true});
document.addEventListener('touchcancel',releasePinch,{passive:true});
const touchPointers=new Set();
surfaceSVG.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 touchPointers.add(e.pointerId);
 if(pinchGuard){e.preventDefault();e.stopImmediatePropagation()}
},{capture:true});
function releaseTouchPointer(e){
 if(e.pointerType!=='touch')return;
 touchPointers.delete(e.pointerId);
 if(touchPointers.size)return;
 const active=!!pinch;pinch=null;pinchGuard=false;
 if(active)saveLater(board);
}
document.addEventListener('pointerup',releaseTouchPointer,true);
document.addEventListener('pointercancel',releaseTouchPointer,true);
document.addEventListener('keydown',e=>{
 if(moving){if(e.key==='Escape'){e.preventDefault();moveEnd({pointerId:moving.id},false)}return}
 if(selectDrag){if(e.key==='Escape'){e.preventDefault();finishSelection(null,false)}return}
 if(!board||document.querySelector('dialog[open]')||e.target.closest?.('input,select,textarea,[contenteditable=true]'))return;
 const k=e.key.toLowerCase();
 if(e.ctrlKey||e.metaKey){
  if(k==='z'||k==='y'){e.preventDefault();restoreEdit(k==='y'||e.shiftKey?1:-1);return}
  if(k==='c'&&selectionFits(selection)){e.preventDefault();copySelection();return}
  if(k==='x'&&selectionFits(selection)){e.preventDefault();cutSelection();return}
  if(k==='v'&&clipboard){e.preventDefault();pasteSelection();return}
  if(k==='a'&&(tool==='select'||selectionFits(selection))){e.preventDefault();selectAll();return}
  return;
 }
 if(k==='escape'&&selectionFits(selection)){e.preventDefault();clearSelection();return}
 if((k==='delete'||k==='backspace')&&selectionFits(selection)){e.preventDefault();deleteSelection();return}
 if(e.altKey)return;
 if(selectionFits(selection)&&['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault();const step=e.shiftKey?10:1;
  nudgeSelection(k==='arrowleft'?-step:k==='arrowright'?step:0,k==='arrowup'?-step:k==='arrowdown'?step:0);return;
 }
 if(k===' '){if(e.target.closest?.('button'))return;e.preventDefault();spaceHeld=true;return}
 if(stroke)return;
 const key=Object.keys(toolNames).find(t=>toolNames[t][1].toLowerCase()===k);
 if(key){e.preventDefault();chooseTool(key)}
 if(k==='+'||k==='=')zoomTo(board.zoom*2);if(k==='-')zoomTo(board.zoom/2);
});
document.addEventListener('keyup',e=>{if(e.key===' ')spaceHeld=false});
window.addEventListener('blur',()=>{spaceHeld=false;if(stroke)endStroke(false)});

function scheduleStrokePreview(){
 if(frame||!stroke)return;
 if(previewOwner!==board||!previewPixels||previewPixels.width!==board.width||previewPixels.height!==board.height){schedule();return}
 frame=requestAnimationFrame(()=>{
  frame=0;
  if(!stroke||stroke.board!==board||previewOwner!==board){schedule();return}
  const h=frameHeight(),tile=createCanvas(board.width,h),top=stroke.frame*h;
  composeFrame(tile,board);const tileCtx=tile.getContext('2d'),bytes=tileCtx.getImageData(0,0,board.width,h);
  previewCanvas.getContext('2d').putImageData(bytes,0,top);
  previewPixels.data.set(bytes.data,top*board.width*4);renderVector();
 });
}

(() => {
 const studio=$('ptStudio'), pixels=$('ptPixels'), original=$('ptOriginal'), view=$('ptView');
 const drafts=new WeakMap();
 let state, sourceVersion=0, pending=0, dirty=true, loading=false, detectBusy=false, detectToken=0, detectError='';
 const PT_HEX={
  pico8:['#000000','#1D2B53','#7E2553','#008751','#AB5236','#5F574F','#C2C3C7','#FFF1E8','#FF004D','#FFA300','#FFEC27','#00E436','#29ADFF','#83769C','#FF77A8','#FFCCAA'],
  gbdmg:['#0F380F','#306230','#8BAC0F','#9BBC0F'],
  gbpocket:['#000000','#555555','#AAAAAA','#FFFFFF'],
  c64:['#000000','#FFFFFF','#880000','#AAFFEE','#CC44CC','#00CC55','#0000AA','#EEEE77','#DD8855','#664400','#FF7777','#333333','#777777','#AAFF66','#0088FF','#BBBBBB'],
  mono:['#000000','#FFFFFF'],
  sweetie:['#1A1C2C','#5D275D','#B13E53','#EF7D57','#FFCD75','#A7F070','#38B764','#257179','#29366F','#3B5DC9','#41A6F6','#73EFF7','#F4F4F4','#94B0C2','#566C86','#333C57'],
  endesga32:['#BE4A2F','#D77643','#EAD4AA','#E4A672','#B9863E','#733C3C','#8D5A4A','#B36B52','#E8B796','#F2E6D2','#C0A080','#7F6A5A','#A44A4A','#D97A5A','#F2A65A','#E8C27A','#8FA65A','#5A8F5A','#3F7A6A','#4A8FA6','#4A6AA6','#5A5A9F','#7A5A8F','#9F5A7A','#C06A6A','#E89A6A','#F2C27A','#D9D97A','#8FA67A','#6A8F7A','#5A6A7A','#4A4A5A']
 };
 const PT_PALETTES=Object.fromEntries(Object.entries(PT_HEX).map(([key,list])=>[key,list.map(value=>[parseInt(value.slice(1,3),16),parseInt(value.slice(3,5),16),parseInt(value.slice(5,7),16)])]));
 const PT_NAMES={pico8:'Pico-8',gbdmg:'Game Boy DMG',gbpocket:'Game Boy Pocket',c64:'Commodore 64',mono:'1-bit 黑白',sweetie:'Sweetie 16',endesga32:'Endesga 32'};
 const clampByte=value=>Math.max(0,Math.min(255,value));
 function ptNearest(r,g,b,palette){
  let best=0,bestDistance=Infinity;
  for(let i=0;i<palette.length;i++){
   const color=palette[i],dr=r-color[0],dg=g-color[1],db=b-color[2];
   const distance=dr*dr*0.8+dg*dg+db*db*0.6;
   if(distance<bestDistance){bestDistance=distance;best=i}
  }
  return best;
 }
 function ptLut(palette){
  const lut=new Uint8Array(32768);
  for(let r=0;r<32;r++)for(let g=0;g<32;g++)for(let b=0;b<32;b++)lut[(r<<10)|(g<<5)|b]=ptNearest(r*8+4,g*8+4,b*8+4,palette);
  return lut;
 }
 function ptLutIndex(r,g,b,lut){
  const ri=r<0?0:r>255?31:r>>3,gi=g<0?0:g>255?31:g>>3,bi=b<0?0:b>255?31:b>>3;
  return lut[(ri<<10)|(gi<<5)|bi];
 }
 function ptMap(data,w,h,palette,mode){
  if(!palette?.length)return;
  if(mode==='none'){
   const indices=gifCodec.applyPalette(data,palette);
   for(let k=0;k<indices.length;k++){
    const pos=k*4,color=palette[indices[k]];
    if(data[pos+3]){data[pos]=color[0];data[pos+1]=color[1];data[pos+2]=color[2]}
   }
   return;
  }
  const lut=ptLut(palette);
  if(mode==='floyd'){
   let current=new Float32Array(w*3),next=new Float32Array(w*3);
   for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
     const pos=(y*w+x)*4;
     if(!data[pos+3])continue;
     const r=clampByte(data[pos]+current[x*3]),g=clampByte(data[pos+1]+current[x*3+1]),b=clampByte(data[pos+2]+current[x*3+2]);
     const index=ptLutIndex(r,g,b,lut),color=palette[index];
     data[pos]=color[0];data[pos+1]=color[1];data[pos+2]=color[2];
     const er=r-color[0],eg=g-color[1],eb=b-color[2];
     if(x+1<w){current[(x+1)*3]+=er*7/16;current[(x+1)*3+1]+=eg*7/16;current[(x+1)*3+2]+=eb*7/16}
     if(y+1<h){
      if(x>0){next[(x-1)*3]+=er*3/16;next[(x-1)*3+1]+=eg*3/16;next[(x-1)*3+2]+=eb*3/16}
      next[x*3]+=er*5/16;next[x*3+1]+=eg*5/16;next[x*3+2]+=eb*5/16;
      if(x+1<w){next[(x+1)*3]+=er*1/16;next[(x+1)*3+1]+=eg*1/16;next[(x+1)*3+2]+=eb*1/16}
     }
    }
    const swap=current;current=next;next=swap;next.fill(0);
   }
   return;
  }
  if(mode==='atkinson'){
   let current=new Float32Array(w*3),next=new Float32Array(w*3),next2=new Float32Array(w*3);
   for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
     const pos=(y*w+x)*4;
     if(!data[pos+3])continue;
     const r=clampByte(data[pos]+current[x*3]),g=clampByte(data[pos+1]+current[x*3+1]),b=clampByte(data[pos+2]+current[x*3+2]);
     const index=ptLutIndex(r,g,b,lut),color=palette[index];
     data[pos]=color[0];data[pos+1]=color[1];data[pos+2]=color[2];
     const er=(r-color[0])/8,eg=(g-color[1])/8,eb=(b-color[2])/8;
     if(x+1<w){current[(x+1)*3]+=er;current[(x+1)*3+1]+=eg;current[(x+1)*3+2]+=eb}
     if(x+2<w){current[(x+2)*3]+=er;current[(x+2)*3+1]+=eg;current[(x+2)*3+2]+=eb}
     if(y+1<h){
      if(x>0){next[(x-1)*3]+=er;next[(x-1)*3+1]+=eg;next[(x-1)*3+2]+=eb}
      next[x*3]+=er;next[x*3+1]+=eg;next[x*3+2]+=eb;
      if(x+1<w){next[(x+1)*3]+=er;next[(x+1)*3+1]+=eg;next[(x+1)*3+2]+=eb}
     }
     if(y+2<h){next2[x*3]+=er;next2[x*3+1]+=eg;next2[x*3+2]+=eb}
    }
    const old=current;current=next;next=next2;next2=old;next2.fill(0);
   }
   return;
  }
  const matrix=mode==='bayer8'
   ?[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]]
   :[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const n=matrix.length,denom=n*n,strength=mode==='bayer8'?40:32;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const pos=(y*w+x)*4;
   if(!data[pos+3])continue;
   const threshold=(matrix[y%n][x%n]+0.5)/denom-0.5;
   const r=clampByte(data[pos]+threshold*strength),g=clampByte(data[pos+1]+threshold*strength),b=clampByte(data[pos+2]+threshold*strength);
   const color=palette[ptLutIndex(r,g,b,lut)];
   data[pos]=color[0];data[pos+1]=color[1];data[pos+2]=color[2];
  }
 }
 function ptAdjust(ctx,w,h){
  if(!state.brightness&&!state.contrast)return;
  const image=ctx.getImageData(0,0,w,h),data=image.data;
  const brightness=state.brightness*2.55,contrast=state.contrast;
  const factor=(259*(contrast+255))/(255*(259-contrast));
  for(let i=0;i<data.length;i+=4){
   if(!data[i+3])continue;
   data[i]=clampByte(factor*(data[i]-128)+128+brightness);
   data[i+1]=clampByte(factor*(data[i+1]-128)+128+brightness);
   data[i+2]=clampByte(factor*(data[i+2]-128)+128+brightness);
  }
  ctx.putImageData(image,0,0);
 }
 const note=text=>{$('ptStatus').textContent=text};
 const hex=color=>'#'+color.map(v=>v.toString(16).padStart(2,'0')).join('');
 const fit=(w,h,max)=>{const ratio=max?Math.min(1,max/Math.max(w,h)):1;return [Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio))]};
 function draw(canvas,image,w,h,smooth,region){
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingEnabled=smooth;
  if(smooth)ctx.imageSmoothingQuality='high';
  if(region)ctx.drawImage(image,region.x,region.y,region.w,region.h,0,0,w,h);
  else ctx.drawImage(image,0,0,w,h);
  return ctx;
 }
 function colorSample(image,count){
  const [w,h]=fit(image.width,image.height,224);
  const ctx=draw(createCanvas(w,h),image,w,h,false),data=ctx.getImageData(0,0,w,h).data;
  const exact=new Set(),samples=new Uint8Array(data.length);
  let end=0;
  for(let i=0;i<data.length;i+=4){
   if(!data[i+3])continue;
   samples.set(data.subarray(i,i+4),end);end+=4;
   if(exact.size<=count)exact.add((data[i]<<16)|(data[i+1]<<8)|data[i+2]);
  }
  if(exact.size<=count)return [...exact].map(v=>[v>>16,v>>8&255,v&255]);
  return gifCodec.quantize(samples.slice(0,end),count,{format:'rgb444'});
 }
 const fullRegion=image=>({x:0,y:0,w:image.width,h:image.height});
 const grid=region=>{
  if(state.autoGrid?.stepX&&state.autoGrid?.stepY){
   return fit(Math.max(1,Math.round(region.w/state.autoGrid.stepX)),Math.max(1,Math.round(region.h/state.autoGrid.stepY)),2048);
  }
  return fit(Math.ceil(region.w/state.block),Math.ceil(region.h/state.block),2048);
 };
 const size=()=>state.size==='grid'?grid(state.region):fit(state.region.w,state.region.h,Number(state.size));
 const dimensions=(w,h)=>w+' × '+h+' px';
 function buttons(ready){
  for(const id of ['ptPng','ptWebp','ptSvg','ptCopy','ptEdit'])$(id).disabled=!ready;
  $('ptCropOpen').disabled=loading||!state.source;
  $('ptCropReset').disabled=loading||!state.source||(state.region.w===state.source.width&&state.region.h===state.source.height);
  $('ptCompare').disabled=!state.source;
  updateDetectUI();
 }
 function wipe(){
  const enabled=$('ptCompare').checked&&!!state.source,pct=$('ptWipe').value;
  $('ptWipeBox').hidden=original.hidden=$('ptDivider').hidden=!enabled;
  original.style.clipPath='inset(0 '+(100-pct)+'% 0 0)';
  $('ptDivider').style.left=pct+'%';
 }
 function stepText(value){return Math.abs(value-1)<.04?'1':(Math.round(value*100)/100).toFixed(2)}
 function confidenceText(value){return value==='high'?'高置信':value==='medium'?'中置信':'低置信'}
 function updateDetectUI(){
  const active=!!state.autoGrid;
  const group=$('ptDetect').closest('.ptDetectGroup');
  group?.classList.toggle('is-detecting',detectBusy);
  $('ptDetectState').textContent=detectBusy?'检测中…':active?'自动':'手动';
  $('ptDetectClear').hidden=!active;
  $('ptDetectClear').disabled=detectBusy;
  $('ptDetect').textContent=active?'重新检测':'自动检测格子';
  $('ptDetect').disabled=!state.source||loading||detectBusy;
  $('ptDetectHint').classList.toggle('is-strong',active&&state.autoGrid.confidence==='high');
  if(detectBusy)$('ptDetectHint').textContent='正在分析边界与周期…';
  else if(detectError)$('ptDetectHint').textContent=detectError;
  else if(active){
   const gridText=state.autoGrid.cols+' × '+state.autoGrid.rows;
   const cost=state.autoGrid.cost?(' · '+(state.autoGrid.cost/1000).toFixed(2)+' s'):'';
   $('ptDetectHint').textContent='检测到 '+gridText+' · '+confidenceText(state.autoGrid.confidence)+cost+(state.autoGrid.consensus==='native:1px'?' · 原图已是像素网格':' · 可预览确认');
  }else if(state.detectResult&&state.detectResult.detected===false){
   $('ptDetectHint').textContent='没有找到成片的像素格子，已按普通图片处理并保留手动模式。';
  }else $('ptDetectHint').textContent='根据边界与周期估计原图的真实像素网格。';
 }
 function updateLabels(){
  const active=!!state.autoGrid;
  $('ptBlockVal').value=active?('自动 · '+stepText(state.autoGrid.stepX)+' × '+stepText(state.autoGrid.stepY)+' px'):state.block+' px';
  $('ptBlock').disabled=active;
  const fixed=state.paletteId!=='auto';
  $('ptLimit').disabled=fixed;
  $('ptLimitVal').value=fixed?(PT_NAMES[state.paletteId]+' · '+PT_PALETTES[state.paletteId].length+' 色'):(state.limit===256?'原色':state.limit+' 色');
  $('ptDither').disabled=!fixed&&state.limit>=256;
  $('ptBrightnessVal').value=(state.brightness>0?'+':'')+state.brightness;
  $('ptContrastVal').value=(state.contrast>0?'+':'')+state.contrast;
  $('ptPaletteSave').disabled=!state.palette?.length;
  updateDetectUI();
 }
 function outputLabels(){
  const [w,h]=size(),[gw,gh]=grid(state.region);
  $('ptNativeSize').textContent='像素画实际分辨率（'+dimensions(gw,gh)+'）';
  $('ptGridSize').textContent='像素画尺寸　'+dimensions(gw,gh)+(state.autoGrid?' · 自动':'');
  $('ptRegionSize').textContent=dimensions(state.region.w,state.region.h);
  const region=state.region,full=region.x===0&&region.y===0&&region.w===state.source.width&&region.h===state.source.height;
  $('ptCropReset').disabled=full;
  $('ptMetrics').textContent=(full?'原图 ':'裁切 ')+dimensions(region.w,region.h)+' · 像素画 '+gw+' × '+gh+' · 导出 '+dimensions(w,h);
  $('ptEditSize').textContent='编辑网格 '+gw+' × '+gh+' px，每格对应画布的一个像素。';
  updateDetectUI();
 }
 function render(){
  pending=0;
  if(!state.source||loading||!studio.open)return;
  try{
   const [w,h]=grid(state.region);
   const ctx=draw(pixels,state.source,w,h,false,state.region);
   ptAdjust(ctx,w,h);
   const palette=state.paletteId==='auto'?(state.limit<256?colorSample(pixels,state.limit):null):(PT_PALETTES[state.paletteId]||null);
   state.palette=palette;
   if(palette?.length){
    const data=ctx.getImageData(0,0,w,h);
    ptMap(data.data,w,h,palette,state.dither);
    ctx.putImageData(data,0,0);
   }else if(palette){
    // A sparse image can have all of its visible pixels outside the palette sample.
    const image=ctx.getImageData(0,0,w,h),a=image.data;
    for(let i=0;i<a.length;i+=4)if(a[i+3]){
     const fallback=[a[i],a[i+1],a[i+2]];
     for(let j=i;j<a.length;j+=4)if(a[j+3])a.set(fallback,j);
     ctx.putImageData(image,0,0);break;
    }
   }
   updateLabels();outputLabels();dirty=false;buttons(true);
   note(state.autoGrid?('自动识别网格：'+w+' × '+h+'。'):(Math.max(state.region.w,state.region.h)/state.block>2048?'处理网格最长边为 2048 格，导出尺寸由上限选项决定。':''));
  }catch(err){dirty=true;buttons(false);note('无法生成预览：'+err.message)}
 }
 function scheduleResult(){
  dirty=true;state.palette=null;updateLabels();if(state.source)outputLabels();buttons(false);
  if(!pending)pending=requestAnimationFrame(render);
 }
 function showSource(){
  const image=state.source;
  $('ptEmpty').hidden=!!image;view.hidden=!image;$('ptName').textContent=state.name||'尚未选择图片';
  if(image){
   const [w,h]=fit(state.region.w,state.region.h,1100);draw(original,image,w,h,true,state.region);
   view.style.setProperty('--ratio',state.region.w/state.region.h);scheduleResult();
  }else{
   $('ptMetrics').textContent=$('ptEditSize').textContent='';buttons(false);updateLabels();
  }
  wipe();
 }
 function use(image,name){
  state.source=image;state.name=name;state.region=fullRegion(image);
  state.autoGrid=null;state.detectResult=null;detectError='';
  ++detectToken;detectBusy=false;
  showSource();
  if(studio.open)setTimeout(()=>{if(studio.open&&state.source===image)detectGrid(true)},40);
 }
 function current(){
  ++sourceVersion;loading=false;
  try{
   const h=frameHeight(),c=createCanvas(board.width,h);
   composeFrame(c,{...board,height:h},board.comparing);
   use(c,titleOf(board)+(board.sprite?' · 帧 '+(board.sprite.active+1):''));
  }catch(err){note('无法读取当前画布：'+err.message)}
 }
 // --- pixel grid detection worker -------------------------------------------
 // The detector is a 50 KB pure-JS module with no DOM access, so it can run on
 // a Blob worker. Detection takes 0.4–0.6 s on desktop and several seconds on
 // phones; keeping it off the main thread means the preview paints immediately
 // and the sliders stay responsive while the analysis runs.
 let gridWorker=null,gridWorkerUrl=null,gridJobs=new Map(),gridJobId=0;
 const gridWorkerEntry=function(event){
  const job=event.data;
  try{
   const t=self.performance.now();
   const src=job.data;
   const bytes=src instanceof Uint8ClampedArray?src:new Uint8ClampedArray(src,job.offset||0,job.length||src.byteLength);
   const result=self.ChromaGridDetect.detectGrid(bytes,job.w,job.h,job.options||{});
   self.postMessage({id:job.id,ok:true,result,ms:Math.round(self.performance.now()-t)});
  }catch(err){
   self.postMessage({id:job.id,ok:false,error:String(err&&err.message||err)});
  }
 }.toString();
 function stopGridWorker(reason){
  if(gridWorker){try{gridWorker.terminate()}catch{}}
  gridWorker=null;
  if(gridWorkerUrl){try{URL.revokeObjectURL(gridWorkerUrl)}catch{}gridWorkerUrl=null}
  if(gridJobs.size){const err=new Error(reason||'检测已取消');for(const job of gridJobs.values())job.reject(err);gridJobs.clear()}
 }
 function gridWorkerHandle(){
  if(gridWorker)return gridWorker;
  if(typeof Worker!=='function')return null;
  const node=document.getElementById('chroma-grid-detect');
  if(!node||!node.textContent)return null;
  try{
   gridWorkerUrl=URL.createObjectURL(new Blob([node.textContent,'\n;self.onmessage=',gridWorkerEntry],{type:'text/javascript'}));
   const worker=new Worker(gridWorkerUrl);
   worker.onmessage=event=>{
    const msg=event.data||{},job=gridJobs.get(msg.id);
    if(!job)return;
    gridJobs.delete(msg.id);
    if(msg.ok)job.resolve(msg);else job.reject(new Error(msg.error||'检测失败'));
   };
   worker.onerror=()=>{
    const jobs=[...gridJobs.values()];gridJobs.clear();
    stopGridWorker('检测线程异常');
    for(const job of jobs)job.reject(new Error('检测线程异常'));
   };
   gridWorker=worker;
  }catch(err){stopGridWorker();return null}
  return gridWorker;
 }
 function detectGridAsync(data,w,h,options){
  return new Promise((resolve,reject)=>{
   // A newer image wins: drop whatever is still queued so the latest upload is
   // never stuck behind stale work.
   if(gridJobs.size)stopGridWorker('被新的检测取代');
   const runInline=()=>{
    const t=performance.now();
    const result=window.ChromaGridDetect.detectGrid(data,w,h,options);
    resolve({result,ms:Math.round(performance.now()-t),inline:true});
   };
   const worker=gridWorkerHandle();
   if(!worker){try{runInline()}catch(err){reject(err)}return}
   const id=++gridJobId;
   gridJobs.set(id,{resolve:msg=>{resolve({result:msg.result,ms:msg.ms,inline:false})},reject});
   try{worker.postMessage({id,w,h,options,data:data.buffer,offset:data.byteOffset,length:data.length},[data.buffer])}
   catch(err){gridJobs.delete(id);try{runInline()}catch(e){reject(e)}}
  });
 }
 function detectGrid(){
  if(!state.source||loading||!studio.open||detectBusy)return;
  const image=state.source,token=++detectToken;
  if(!window.ChromaGridDetect){detectError='检测组件未加载。';updateDetectUI();return}
  detectBusy=true;detectError='';updateDetectUI();note('正在识别像素格子…');
  let data,dw,dh;
  try{
   [dw,dh]=fit(image.width,image.height,1600);
   const ctx=draw(createCanvas(dw,dh),image,dw,dh,true);
   data=ctx.getImageData(0,0,dw,dh).data;
  }catch(err){
   detectBusy=false;detectError='无法读取图片：'+err.message;updateDetectUI();note('自动检测失败：'+err.message);return;
  }
  if(!window.ChromaGridDetect){detectBusy=false;detectError='检测组件未加载。';updateDetectUI();return}
  const started=performance.now();
  detectGridAsync(data,dw,dh,{maxSide:1600}).then(({result,ms})=>{
   if(token!==detectToken||!studio.open)return;
   const cost=ms||Math.round(performance.now()-started);
   if(result.detected===false){
    state.autoGrid=null;state.detectResult=result;
    if(state.block<=1){
     // A fresh import inherits the 1 px block of an empty canvas. Without a
     // detected grid that would show the photo untouched, so seed a gentle
     // pixelation the user can still drag.
     state.block=Math.max(2,Math.min(100,Math.round(Math.max(dw,dh)/160)));
     $('ptBlock').value=state.block;
    }
    detectBusy=false;detectError='';updateDetectUI();scheduleResult();
    note('没有找到成片的像素格子，已保留手动模式。');
    return;
   }
   const cols=Math.max(1,Math.round(result.cols)),rows=Math.max(1,Math.round(result.rows));
   state.autoGrid={cols,rows,stepX:image.width/cols,stepY:image.height/rows,confidence:result.confidence||'low',consensus:result.consensus||'',cost};
   state.detectResult=result;
   state.block=Math.max(1,Math.min(100,Math.round(state.autoGrid.stepX)));
   $('ptBlock').value=state.block;
   detectBusy=false;detectError='';updateDetectUI();scheduleResult();
   note('自动检测：'+cols+' × '+rows+' · '+confidenceText(state.autoGrid.confidence));
  },err=>{
   if(token!==detectToken)return;
   detectBusy=false;detectError='检测失败：'+err.message;updateDetectUI();note('自动检测失败：'+err.message);
  });
 }
 async function loadFile(file){
  if(!file)return;
  const token=++sourceVersion;
  loading=false;
  if(file.size>30*1024*1024||!(/^(image\/(jpeg|png|gif|webp|bmp|x-(ms-)?bmp))$/.test(file.type)||(!file.type&&/\.(jpe?g|png|webp|bmp|gif)$/i.test(file.name)))){
   buttons(!dirty&&!!state.source);note('请选择 30 MB 以内的 JPG、PNG、GIF、WebP 或 BMP 图片。');return;
  }
  loading=true;buttons(false);note('正在读取图片…');
  try{
   const url=await readFile(file);
   if(token!==sourceVersion)return;
   if(/^R0lGOD(dh|lh)/.test(url.split(',')[1])){
    // Reuse the animation importer so disposal, frame timing and editable frames survive.
    const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
    await openGifWorkspace(bytes,file.name,()=>token===sourceVersion&&studio.open);
    if(token===sourceVersion)studio.close();
    return;
   }
   const asset=await decodeAsset(url,file.name);
   if(token!==sourceVersion)return;
   loading=false;use(asset.image,file.name);
  }catch(err){if(token===sourceVersion){loading=false;if(dirty&&state.source)scheduleResult();else buttons(!!state.source);note('无法读取图片：'+err.message)}}
 }
 function download(blob,suffix){
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.href=url;link.download=(state.name.replace(/\.[^.]*$/,'')||'Chroma')+'-像素画.'+suffix;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 function png(){
  if(dirty||loading)return;
  try{
   const [w,h]=size();
   if(w*h>67108864||Math.max(w,h)>32767){note('此输出尺寸超出画布容量，请选择较小的输出尺寸上限。');return}
   let c=pixels;
   if(w!==pixels.width||h!==pixels.height){
    c=createCanvas(w,h);draw(c,pixels,w,h,false);
   }
   const source=state,version=sourceVersion;
   c.toBlob(blob=>{if(source===state&&version===sourceVersion){if(blob){download(blob,'png');note('PNG 已导出')}else note('无法生成 PNG，请降低输出尺寸。')}},'image/png');
  }catch(err){note('PNG 导出失败：'+err.message)}
 }
 function svgGrid(){
  const [w,h]=size();
  return [Math.min(w,pixels.width),Math.min(h,pixels.height)];
 }
 function svg(reduce=false){
  if(dirty||loading)return;
  try{
   let [w,h]=svgGrid();const [ow,oh]=size();
   if(w*h>65536){
    const scale=Math.sqrt(65536/(w*h));
    const sw=Math.max(1,Math.floor(w*scale)),sh=Math.max(1,Math.floor(h*scale));
    if(!reduce){$('ptSvgInfo').textContent='当前网格为 '+w+' × '+h+' 格。精简 SVG 使用 '+sw+' × '+sh+' 格；PNG 保留当前输出的全部细节。';$('ptSvgDialog').showModal();return}
    w=sw;h=sh;
   }
   const ctx=draw(createCanvas(w,h),pixels,w,h,false),data=ctx.getImageData(0,0,w,h),words=new Uint32Array(data.data.buffer);
   const paths=new Map();
   for(let y=0;y<h;y++)for(let x=0;x<w;){
    const index=y*w+x,rgba=words[index],i=index*4;let to=x+1;
    while(to<w&&words[y*w+to]===rgba)to++;
    if(data.data[i+3]){
     if(!paths.has(rgba))paths.set(rgba,{color:hex(Array.from(data.data.subarray(i,i+3))),opacity:data.data[i+3]/255,runs:[]});
     paths.get(rgba).runs.push('M'+x+' '+y+'h'+(to-x)+'v1H'+x+'z');
    }
    x=to;
   }
   const xml=['<svg xmlns="http://www.w3.org/2000/svg" width="'+ow+'" height="'+oh+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" shape-rendering="crispEdges">'];
   for(const {color,opacity,runs} of paths.values())xml.push('<path fill="'+color+'"'+(opacity<1?' fill-opacity="'+opacity.toFixed(5)+'"':'')+' d="'+runs.join('')+'"/>');
   xml.push('</svg>');download(new Blob(xml,{type:'image/svg+xml'}),'svg');note('SVG 已导出');
  }catch(err){note('SVG 导出失败：'+err.message)}
 }
 function edit(){
  if(dirty||loading)return;
  try{
   const c=createCanvas(pixels.width,pixels.height);draw(c,pixels,c.width,c.height,false);
   const next=newBoard(Math.max(...boards.map(b=>b.number))+1),base=baseOf(next);
   base.name='像素画';base.asset=canvasAsset(c,state.name+' · 像素画');base.locked=false;
   next.width=c.width;next.height=c.height;next.status='像素画已就绪，可直接绘制';
   activateWorkspace(next);studio.close();
  }catch(err){note('无法创建像素工作台：'+err.message)}
 }
 for(const n of [128,256,512,768,1024,1536,2048])$('ptSize').add(new Option('最长边 '+n+' px',n));
 function ptRestoreCustomPalette(){
 try{
  const data=JSON.parse(localStorage.getItem('chroma-custom-palette')||'null');
  if(!data||typeof data.name!=='string'||!Array.isArray(data.colors)||data.colors.length<2||data.colors.length>256)return;
  const colors=data.colors.filter(c=>/^#[0-9a-f]{6}$/i.test(c));if(colors.length<2)return;
  PT_HEX.custom=colors;PT_PALETTES.custom=colors.map(value=>[parseInt(value.slice(1,3),16),parseInt(value.slice(3,5),16),parseInt(value.slice(5,7),16)]);PT_NAMES.custom=data.name;
  let option=$('ptPalette').querySelector('option[value="custom"]');
  if(!option){option=document.createElement('option');option.value='custom';$('ptPalette').append(option)}
  option.textContent=data.name+' · '+colors.length+' 色';
 }catch{}
}
$('ptLaunch').onclick=()=>{
  ptRestoreCustomPalette();
  const fresh=!drafts.has(board);
  if(fresh)drafts.set(board,{source:null,name:'',block:8,limit:256,size:'grid',region:null,paletteId:'auto',dither:'none',brightness:0,contrast:0,autoGrid:null,detectResult:null});
  state=drafts.get(board);
  state.autoGrid=state.autoGrid||null;state.detectResult=state.detectResult||null;detectBusy=false;detectError='';++detectToken;
  if(state.paletteId!=='auto'&&!PT_PALETTES[state.paletteId])state.paletteId='auto';if(!['none','floyd','bayer4','bayer8','atkinson'].includes(state.dither))state.dither='none';state.brightness=state.brightness||0;state.contrast=state.contrast||0;state.palette=null;
  loading=false;note('');
  $('ptBlock').value=state.block;$('ptLimit').value=state.limit;$('ptSize').value=state.size;
  $('ptPalette').value=state.paletteId;$('ptDither').value=state.dither;$('ptBrightness').value=state.brightness;$('ptContrast').value=state.contrast;
  $('ptCompare').checked=false;studio.showModal();
  if(fresh){if(Math.max(board.width,frameHeight())<=64){state.block=1;$('ptBlock').value=1}current()}
  else{showSource()}
  syncPtTracks();
 };
 $('ptBack').onclick=()=>studio.close();
 studio.addEventListener('close',()=>{++sourceVersion;++detectToken;loading=false;detectBusy=false;stopGridWorker('工作台已关闭');cancelAnimationFrame(pending);pending=0;studio.classList.remove('ptDrag');$('ptLaunch').focus({preventScroll:true})});
 $('ptPick').onclick=$('ptEmpty').onclick=()=>$('ptFile').click();
 $('ptFile').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
 $('ptCurrent').onclick=current;
 studio.ondragover=e=>{if(Array.from(e.dataTransfer.types).includes('Files')){e.preventDefault();studio.classList.add('ptDrag')}};
 studio.ondragleave=e=>{if(!studio.contains(e.relatedTarget))studio.classList.remove('ptDrag')};
 studio.ondrop=e=>{e.preventDefault();studio.classList.remove('ptDrag');loadFile(e.dataTransfer.files[0])};
 $('ptBlock').oninput=e=>{if(state.autoGrid){state.autoGrid=null;state.detectResult=null;updateDetectUI()}state.block=+e.target.value;scheduleResult()};
 $('ptDetect').onclick=()=>detectGrid();
 $('ptDetectClear').onclick=()=>{state.autoGrid=null;state.detectResult=null;detectError='';updateDetectUI();scheduleResult();note('已切回手动像素块。')};
 $('ptLimit').oninput=e=>{state.limit=+e.target.value;scheduleResult()};
 $('ptPalette').onchange=e=>{state.paletteId=e.target.value;scheduleResult()};
  $('ptPaletteImport').onclick=()=>$('ptPaletteFile').click();
  $('ptPaletteFile').onchange=async e=>{
   const file=e.target.files?.[0];if(!file)return;
   try{
    const text=await file.text();
    const seen=new Set(),colors=[];
    for(const line of text.split(/\r?\n/)){const m=line.trim().match(/^#?([0-9a-f]{6})$/i);if(!m)continue;const hex='#'+m[1].toLowerCase();if(!seen.has(hex)){seen.add(hex);colors.push(hex)}}
    if(colors.length<2||colors.length>256)throw Error('需要 2–256 个十六进制颜色');
    const name=(file.name.replace(/\.[^.]+$/,'')||'自定义').slice(0,24);
    PT_HEX.custom=colors;PT_PALETTES.custom=colors.map(value=>[parseInt(value.slice(1,3),16),parseInt(value.slice(3,5),16),parseInt(value.slice(5,7),16)]);PT_NAMES.custom=name;
    let option=$('ptPalette').querySelector('option[value="custom"]');
    if(!option){option=document.createElement('option');option.value='custom';$('ptPalette').append(option)}
    option.textContent=name+' · '+colors.length+' 色';
    state.paletteId='custom';state.palette=null;$('ptPalette').value='custom';scheduleResult();
    note('已导入自定义调色板「'+name+'」 · '+colors.length+' 色');
    try{localStorage.setItem('chroma-custom-palette',JSON.stringify({name,colors}))}catch{}
   }catch(err){note('调色板导入失败：'+err.message)}
   e.target.value='';
  };
 $('ptDither').onchange=e=>{state.dither=e.target.value;scheduleResult()};
 $('ptBrightness').oninput=e=>{state.brightness=+e.target.value;$('ptBrightnessVal').value=(state.brightness>0?'+':'')+state.brightness;scheduleResult()};
 $('ptContrast').oninput=e=>{state.contrast=+e.target.value;$('ptContrastVal').value=(state.contrast>0?'+':'')+state.contrast;scheduleResult()};
 $('ptPaletteSave').onclick=()=>{
  const palette=state.palette;
  if(!palette?.length){note('当前没有可导出的调色板。');return}
  const text=palette.map(color=>hex(color)).join('\n')+'\n';
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
  link.href=url;link.download=(state.name.replace(/\.[^.]*$/,'')||'Chroma')+'-调色板.hex';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  note('调色板已导出，共 '+palette.length+' 色');
 };
 $('ptSize').onchange=e=>{state.size=e.target.value;if(state.source)outputLabels()};
 const cropDialog=$('ptCropDialog'),surface=$('ptCropSurface'),selection=$('ptSelection');
 const fields={x:$('ptCropX'),y:$('ptCropY'),w:$('ptCropW'),h:$('ptCropH')};
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
 let crop=null,gesture=null,lock=0;
 function paintSelection(){
  const {width:w,height:h}=state.source;
  Object.assign(selection.style,{left:100*crop.x/w+'%',top:100*crop.y/h+'%',width:100*crop.w/w+'%',height:100*crop.h/h+'%'});
  for(const [key,input] of Object.entries(fields)){
   input.value=crop[key];
   input.max={x:w-1,y:h-1,w:w-crop.x,h:h-crop.y}[key];
  }
  $('ptCropReadout').textContent='所选　'+dimensions(crop.w,crop.h);
  $('ptCropGrid').textContent='像素画　'+dimensions(...grid(crop));
  syncLock();
 }
 const presetStock=[16,32,48,64,96,128];
 function renderPresets(){
  const box=$('ptCropPresets');if(!box)return;
  const cap=Math.min(state.source.width,state.source.height);
  box.innerHTML='<span class="lbl">尺寸</span>';
  const make=(label,size)=>{
   const b=document.createElement('button');b.type='button';b.className='ptChip';b.textContent=label;
   b.dataset.size=String(size);b.title=size?('锁定 '+size+' × '+size):'自由缩放';
   b.disabled=size>0&&size>cap;b.setAttribute('aria-pressed',String(lock===size));box.appendChild(b);
  };
  presetStock.forEach(n=>{if(n<=cap)make(String(n),n)});
  make('自由',0);
 }
 function syncLock(){
  const on=lock>0;
  surface.classList.toggle('is-locked',on);
  fields.w.disabled=on;fields.h.disabled=on;
 }
 $('ptCropPresets').onclick=e=>{
  const b=e.target.closest('.ptChip');if(!b||b.disabled)return;
  const size=+b.dataset.size;
  if(!size){lock=0}else{
   lock=size;
   const n=Math.min(size,state.source.width,state.source.height);
   crop.w=n;crop.h=n;
   crop.x=clamp(crop.x,0,state.source.width-n);
   crop.y=clamp(crop.y,0,state.source.height-n);
  }
  paintSelection();renderPresets();syncLock();
 };
 function resetCrop(){state.region=fullRegion(state.source);showSource()}
 $('ptCropReset').onclick=resetCrop;
 $('ptCropOpen').onclick=()=>{
  crop={...state.region};
  const image=state.source,[w,h]=fit(image.width,image.height,1200);
  draw($('ptCropPhoto'),image,w,h,true);
  surface.style.setProperty('--crop-ratio',image.width/image.height);
  $('ptCropSourceSize').textContent='原图　'+dimensions(image.width,image.height);
  lock=0;renderPresets();syncLock();paintSelection();cropDialog.showModal();
 };
 $('ptCropAll').onclick=()=>{lock=0;crop=fullRegion(state.source);renderPresets();syncLock();paintSelection()};
 $('ptCropCancel').onclick=()=>cropDialog.close();
 $('ptCropApply').onclick=()=>{state.region={...crop};cropDialog.close();showSource()};
 cropDialog.addEventListener('close',()=>{gesture=null;crop=null});
 for(const [key,input] of Object.entries(fields)){
  input.oninput=()=>{
   if(!Number.isFinite(input.valueAsNumber))return;
   const value=clamp(Math.round(input.valueAsNumber),Number(input.min),Number(input.max));
   crop[key]=value;
   crop.w=Math.min(crop.w,state.source.width-crop.x);
   crop.h=Math.min(crop.h,state.source.height-crop.y);
   // Keep partially typed numbers editable until the field loses focus.
   const raw=input.value;paintSelection();input.value=raw;
  };
  input.onchange=input.onblur=()=>{if(crop)paintSelection()};
 }
 function point(e){
  const rect=surface.getBoundingClientRect();
  return {x:clamp(Math.round((e.clientX-rect.left)*state.source.width/rect.width),0,state.source.width),
          y:clamp(Math.round((e.clientY-rect.top)*state.source.height/rect.height),0,state.source.height)};
 }
 function between(a,b,max){
  const start=clamp(Math.min(a,b),0,max-1);
  return [start,Math.max(1,Math.max(a,b)-start)];
 }
 function resizeAt(e){
  const p=point(e),{start,initial,action}=gesture;
  if(action==='move'){
   crop.x=clamp(initial.x+p.x-start.x,0,state.source.width-crop.w);
   crop.y=clamp(initial.y+p.y-start.y,0,state.source.height-crop.h);
  }else if(action==='draw'){
   [crop.x,crop.w]=between(start.x,p.x,state.source.width);
   [crop.y,crop.h]=between(start.y,p.y,state.source.height);
  }else{
   let x0=initial.x,y0=initial.y,x1=initial.x+initial.w,y1=initial.y+initial.h;
   if(action.includes('w'))x0=clamp(initial.x+p.x-start.x,0,x1-1);
   if(action.includes('e'))x1=clamp(initial.x+initial.w+p.x-start.x,x0+1,state.source.width);
   if(action.includes('n'))y0=clamp(initial.y+p.y-start.y,0,y1-1);
   if(action.includes('s'))y1=clamp(initial.y+initial.h+p.y-start.y,y0+1,state.source.height);
   crop.x=Math.min(x0,x1);crop.y=Math.min(y0,y1);
   crop.w=Math.max(1,Math.abs(x1-x0));crop.h=Math.max(1,Math.abs(y1-y0));
  }
  paintSelection();
 }
 surface.onpointerdown=e=>{
  if(gesture||e.button!==0)return;
  const action=lock>0?'move':(e.target.dataset.corner||e.target.dataset.edge||(e.target.hasAttribute('data-move')?'move':'draw'));
  gesture={pointer:e.pointerId,start:point(e),initial:{...crop},action};
  e.preventDefault();surface.setPointerCapture(e.pointerId);
  if(action==='draw')resizeAt(e);
 };
 surface.onpointermove=e=>{if(gesture?.pointer===e.pointerId)resizeAt(e)};
 surface.onpointerup=e=>{if(gesture?.pointer===e.pointerId){resizeAt(e);gesture=null}};
 surface.onpointercancel=surface.onlostpointercapture=e=>{
  if(gesture?.pointer===e.pointerId){crop=gesture.initial;gesture=null;paintSelection()}
 };

 $('ptCompare').onchange=$('ptWipe').oninput=wipe;
 function slide(e){
  if(!$('ptCompare').checked)return;
  const r=view.getBoundingClientRect();$('ptWipe').value=Math.max(0,Math.min(100,100*(e.clientX-r.left)/r.width));wipe();
 }
 view.onpointerdown=e=>{if($('ptCompare').checked){view.setPointerCapture(e.pointerId);slide(e)}};
 view.onpointermove=e=>{if(view.hasPointerCapture(e.pointerId))slide(e)};
 
 function webp(){
  if(dirty||loading)return;
  try{
   const [w,h]=size();
   if(w*h>67108864||Math.max(w,h)>32767){note('此输出尺寸超出画布容量，请选择较小的输出尺寸上限。');return}
   let c=pixels;
   if(w!==pixels.width||h!==pixels.height){c=createCanvas(w,h);draw(c,pixels,w,h,false)}
   const source=state,version=sourceVersion;
   c.toBlob(blob=>{if(source===state&&version===sourceVersion){if(blob){download(blob,'webp');note('WebP 已导出')}else note('当前浏览器不支持 WebP 导出，请改用 PNG。')}},'image/webp',0.92);
  }catch(err){note('WebP 导出失败：'+err.message)}
 }
 async function copyPng(){
  if(dirty||loading)return;
  if(!navigator.clipboard||typeof ClipboardItem!=='function'){note('当前浏览器不支持直接复制图片，请点击下载 PNG。');return}
  try{
   const [w,h]=size();
   if(w*h>67108864||Math.max(w,h)>32767){note('此输出尺寸超出画布容量，请选择较小的输出尺寸上限。');return}
   let c=pixels;
   if(w!==pixels.width||h!==pixels.height){c=createCanvas(w,h);draw(c,pixels,w,h,false)}
   const blob=await new Promise((resolve,reject)=>c.toBlob(v=>v?resolve(v):reject(new Error('生成失败')),'image/png'));
   await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
   note('像素图已复制到剪贴板');
  }catch(err){note('复制失败：'+err.message)}
 }
 studio.addEventListener('chroma-pt-paste',ev=>{if(ev.detail&&ev.detail.file)loadFile(ev.detail.file)});
 $('ptPng').onclick=png;if($('ptWebp'))$('ptWebp').onclick=webp;if($('ptCopy'))$('ptCopy').onclick=copyPng;$('ptSvg').onclick=()=>svg();$('ptEdit').onclick=edit;
 $('ptCancelSvg').onclick=()=>$('ptSvgDialog').close();
 $('ptReduced').onclick=()=>{$('ptSvgDialog').close();svg(true)};
 $('ptFullPng').onclick=()=>{$('ptSvgDialog').close();png()};
})();

const projectGallery={};
(() => {
 const gallery=$('flowGallery'),editor=$('flowStudio'),mount=$('flowMount');
 let originals=[];
let originalsPromise=null;
function ensureOriginals(){
 if(!originalsPromise){
  originalsPromise=fetch('./assets/flow-originals.json?v=14')
   .then(r=>{if(!r.ok)throw Error('图库资源加载失败 ('+r.status+')');return r.json()})
   .then(data=>{originals=Array.isArray(data)?data:[];return originals})
   .catch(err=>{originalsPromise=null;msg('图库加载失败：'+err.message);return []});
 }
 return originalsPromise;
}
 const rainbow={id:'rainbow',name:'经典彩虹',thumb:null};
 const mine=new Map();
 projectGallery.read=async()=>{await openLibrary();return mine};
 projectGallery.include=workspaces=>{
  for(const workspace of workspaces)for(const item of workspace.projectGradients||[])mine.set(item.id,item);
 };
 let owner=null,selected=rainbow,library,loadPromise,frame=null,ticket=0,request=null,editItem=null;
 const msg=text=>{$('flowMessage').textContent=text};
 function openLibrary(){
  if(loadPromise)return loadPromise;
  loadPromise=new Promise(resolve=>{
   const open=indexedDB.open('chroma-flow-library',1);
   open.onupgradeneeded=()=>open.result.createObjectStore('gradients',{keyPath:'id'});
   open.onerror=open.onblocked=()=>resolve();
   open.onsuccess=()=>{
    library=open.result;library.onversionchange=()=>{library.close();library=null};
    const get=library.transaction('gradients').objectStore('gradients').getAll();
    get.onsuccess=()=>{for(const item of get.result)if(!mine.has(item.id))mine.set(item.id,item);resolve()};
    get.onerror=()=>resolve();
   };
  }).catch(()=>{});
  return loadPromise;
 }
 async function saveItem(item){
  let durable=false;
  if(library)try{
   await new Promise((resolve,reject)=>{
    const tx=library.transaction('gradients','readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
    tx.objectStore('gradients').put(item);
   });durable=true;
  }catch{}
  mine.set(item.id,item);
  return durable;
 }
 function background(el,item){
  if(item.params){el.style.backgroundImage='url('+(isBeam(item.params)?beamThumb(item.params):stripeThumb(item.params))+')';return}
  el.style.backgroundImage=item.thumb?'url("'+item.thumb+'")':'linear-gradient(110deg,#f55462,#faa34c,#f3df76,#64ca97,#64bdf3,#9272e2,#ef79c0)';
 }
 function choose(item){
  selected=item;background($('flowHero'),item);$('flowSelected').textContent=item.name;
  $('flowOrigin').textContent=item===rainbow?'Chroma · 可调整方向和 RGB 色域':mine.has(item.id)?'我的渐变 · 可再次编辑网格':'ColorFlow · ls.graphics';
  if(item.params)$('flowOrigin').textContent=isBeam(item.params)?'单根白色光带 · 添加混合':'斜纹蒙版';
  $('flowEdit').hidden=item===rainbow||!!item.params;
  $('flowApply').textContent=item.params?'应用效果':'应用为剪辑蒙版';
  for(const el of $('flowGrid').children)el.setAttribute('aria-pressed',String(el.dataset.key===item.id));
 }
 function drawList(prefer=selected){
  const group=$('flowGroup').value,search=$('flowSearch').value.trim().toLowerCase();
  const personal=[...mine.values()].reverse(),all=group==='effects'?effectChoices():group==='mine'?personal:group==='original'?originals:[rainbow,...personal,...originals];
  const items=all.filter(item=>item.name.toLowerCase().includes(search));
  const grid=$('flowGrid');grid.replaceChildren();grid.classList.remove('fg-empty-message');
  for(const item of items){
   const btn=document.createElement('button'),pic=document.createElement('span'),label=document.createElement('b');
   btn.type='button';btn.className='fg-tile';btn.dataset.key=item.id;label.textContent=item.name;background(pic,item);
   btn.append(pic,label);btn.onclick=()=>{choose(item);msg('');if(item.params)applyItem(item)};grid.append(btn);
  }
  $('flowCount').textContent='ColorFlow '+originals.length+' 款 · 我的渐变 '+mine.size+' 款';
  document.querySelector('.fg-detail').hidden=!items.length;
  if(items.length)choose(items.find(i=>i.id===prefer?.id)||items[0]);
  else{grid.classList.add('fg-empty-message');grid.textContent=group==='mine'&&!personal.length?'编辑预设后，点击「保存到图库」。':'没有匹配的渐变。'}
 }
 function maskOptions(){
  const target=$('flowTarget');target.replaceChildren();
  const a=active(),layers=owner.layers,idx=layers.indexOf(a);
  const effects=$('flowGroup').value==='effects';
  document.querySelector('label[for="flowTarget"]').textContent=owner.realMode?'应用到真实画布':owner.sprite?'应用到当前帧':'应用到画布';
  if(effects){
   target.add(new Option('新增独立效果图层','add'));
   if(isEffect(a)&&!a.locked){target.add(new Option('更换当前效果预设',a.id));target.value=a.id}return;
  }
  const nearby=a?.mode==='clip'?a:layers[idx+1]?.mode==='clip'?layers[idx+1]:a?.mode==='luminosity'?layers.slice(0,idx).reverse().find(l=>l.mode==='clip'):null;
  target.add(new Option('新增剪辑蒙版','add'));
  for(const l of layers)if(l.mode==='clip'&&l.kind!=='stripe'&&!l.locked)target.add(new Option('替换「'+l.name+'」',l.id));
  target.value=nearby&&nearby.kind!=='stripe'&&!nearby.locked?nearby.id:'add';
 }
 $('addRainbow').onclick=async()=>{
  owner=board;$('flowGroup').value='all';$('flowSearch').value='';msg('');
  await ensureOriginals();
  maskOptions();drawList(originals[0]);gallery.showModal();await openLibrary();
  if(gallery.open){const id=active()?.flowId;drawList(id?(mine.get(id)||originals.find(i=>i.id===id)||selected):selected)}
 };
 $('flowClose').onclick=()=>gallery.close();
 $('flowSearch').oninput=()=>{drawList();msg('')};$('flowGroup').onchange=()=>{maskOptions();drawList();msg('')};
 gallery.addEventListener('close',()=>{ticket++;owner=null});
 function readImage(url){
  return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('无法读取渐变图像'));img.src=url});
 }
 async function applyItem(item){
  const b=owner,run=++ticket,target=$('flowTarget').value,layer=b?.layers.find(l=>l.id===target);
  if(!b||b!==board||!gallery.open)return;
  if(item.params){if(!b.layers.some(l=>l.mode!=='clip')){msg('请先添加要应用蒙版的图像图层。');return}applyStripe(item,target!=='add');gallery.close();return}
  if(target!=='add'&&(!layer||layer.locked))throw Error('目标蒙版已更改，请重新选择。');
  const insertAt=b.layers.indexOf(active())+1;
  let asset=null;
  if(item!==rainbow){
   const img=await readImage(item.png||item.thumb);
   if(run!==ticket||b!==board||!gallery.open)return;
   const w=layer?.fieldW||b.width,h=layer?.fieldH||frameHeight(),c=createCanvas(w,h),ctx=c.getContext('2d');
   ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h);
   asset=canvasAsset(c,item.name+'.png');
  }
  if(run!==ticket||b!==board||!gallery.open)return;
  let dest=layer;
  if(!dest){dest=makeRainbow(b);b.layers.splice(insertAt,0,dest)}
  if(item===rainbow){
   if(dest.kind!=='spectrum'){dest.asset=dest.flowAlpha||null;delete dest.flowAlpha;dest.angle=0;dest.range='hue'}
   dest.kind='spectrum';dest.name='彩虹蒙版';delete dest.flowId;
  }else{
   if(dest.kind==='spectrum'&&dest.asset)dest.flowAlpha=dest.asset;
   if(mine.has(item.id)){
    b.projectGradients??=[];
    if(!b.projectGradients.some(g=>g.id===item.id))b.projectGradients.push(item);
   }
   dest.kind='flow';dest.asset=asset;dest.flowId=item.id;dest.name=item.name+' · 渐变蒙版';
  }
  dest.mapped=false;dest.original={...dest.original,mapped:false};dest.visible=true;
  b.selected=dest.id;b.comparing=false;
  b.status='已'+(layer?'替换':'添加')+'「'+dest.name+'」';gallery.close();refresh();
 }
 $('flowApply').onclick=async()=>{try{await applyItem(selected)}catch(e){msg(e.message)}};
 function busy(value){$('flowSave').disabled=$('flowSend').disabled=value}
 function editStatus(value){$('flowEditMessage').textContent=value}
 function post(type,extra={}){frame?.contentWindow?.postMessage({channel:'chroma-flow',type,...extra},'*')}
 let flowPackageCache='';
 async function decodeFlowPackage(){
  if(flowPackageCache)return flowPackageCache;
  const res=await fetch('./assets/flow-editor.html?v=14');
  if(!res.ok)throw Error('编辑器包加载失败 ('+res.status+')');
  flowPackageCache=await res.text();
  return flowPackageCache;
 }
 $('flowEdit').onclick=async()=>{
  editItem=selected;request=null;busy(true);editStatus('正在打开网格画布…');$('flowName').value=editItem.name;
  editor.showModal();frame=document.createElement('iframe');frame.title='ColorFlow 网格渐变编辑器';
  frame.setAttribute('sandbox','allow-scripts allow-downloads allow-modals');
  try{frame.srcdoc=await decodeFlowPackage()}catch(err){editStatus('编辑器解压失败：'+err.message);busy(false);return}
  if(!editor.open){busy(false);return}
  mount.replaceChildren(frame);
 };
 $('flowReturn').onclick=()=>editor.close();
 editor.addEventListener('close',()=>{request=null;frame=null;mount.replaceChildren()});
 function capture(apply){
  if(!frame||request)return;
  request={id:uid(),apply};busy(true);editStatus('正在保存当前画面…');post('capture',{request:request.id});
 }
 $('flowSave').onclick=()=>capture(false);$('flowSend').onclick=()=>capture(true);
 window.addEventListener('message',async e=>{
  const m=e.data;
  if(!frame||e.source!==frame.contentWindow||m?.channel!=='chroma-flow'||!editor.open)return;
  if(m.type==='boot'){post('init',{catalog:originals,scene:editItem.scene});return}
  if(m.type==='ready'){busy(false);editStatus('拖动网格点调整形状，选择控制点可改色。');return}
  if(m.type==='gallery'){editor.close();return}
  if(m.type==='error'){request=null;busy(!frame||$('flowSave').disabled&&/WebGL/i.test(m.message));editStatus('编辑器：'+m.message);return}
  if(m.type!=='captured'||!request||m.request!==request.id)return;
  const task=request,from=frame;
  try{
   if(typeof m.png!=='string'||!m.png.startsWith('data:image/png;base64,')||!m.scene?.grid)throw Error('未收到完整的网格画面，请重试。');
   const img=await readImage(m.png);
   if(from!==frame||!editor.open)return;
   const w=Math.min(200,img.width),c=createCanvas(w,Math.max(1,Math.round(w*img.height/img.width)));
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   const item={id:'user-'+uid(),name:$('flowName').value.trim()||editItem.name,scene:m.scene,png:m.png,thumb:c.toDataURL('image/png')};
   const durable=await saveItem(item);
   if(from!==frame||!editor.open)return;
   editor.close();$('flowGroup').value='mine';$('flowSearch').value='';drawList(item);
   msg(durable?'已保存，可从其他工作台使用。':'已保存在本次会话；当前浏览器未能写入本地图库。');
   if(task.apply){await applyItem(item);if(!durable){board.status+=' · 图库仅本次会话可用';updateView()}}
  }catch(err){editStatus(err.message);msg(err.message)}finally{if(from===frame){request=null;busy(false)}}
 });
})();

const projectKind='chroma-pixel-project';
const photoData=/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i;
let projectEpoch=0;
function projectImage(asset){
 if(photoData.test(asset.url))return asset.url;
 const image=asset.image,canvas=createCanvas(image.naturalWidth||image.width,image.naturalHeight||image.height);
 canvas.getContext('2d').drawImage(image,0,0);
 const png=canvas.toDataURL('image/png');
 if(!photoData.test(png))throw Error('无法保存素材「'+asset.name+'」');
 return png;
}
function usedGradients(b){
 const ids=new Set();
 const collect=layers=>{for(const layer of layers||[])if(layer.flowId)ids.add(layer.flowId)};
 for(const doc of [b,b.inactiveCanvas,...(b.sequenceBackups||[])])if(doc){collect(doc.layers);for(const layers of doc.sprite?.frames||[])collect(layers)}
 return ids;
}
function makeProject(library){
 const images=[],imageIds=new Map(),gradients=new Map();
 const records=boards.map(b=>{
  const record=serialize(b,projectImage);
  delete record.projectGradients;
  record.assets=record.assets.map(({url,name})=>{
   if(!imageIds.has(url)){imageIds.set(url,images.length);images.push(url)}
   return {name,image:imageIds.get(url)};
  });
  for(const id of usedGradients(b)){
   const item=library.get(id);if(item)gradients.set(id,item);
  }
  return record;
 });
 return {format:projectKind,version:1,activeBoard:board.id,boards:records,images,gradients:[...gradients.values()]};
}
$('saveProject').onclick=async()=>{
 const btn=$('saveProject');btn.disabled=true;
 try{
  const library=await projectGallery.read();
  const project=makeProject(library),blob=new Blob([JSON.stringify(project)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  const now=new Date(),local=new Date(now.getTime()-now.getTimezoneOffset()*60000);
  link.download='Chroma-'+local.toISOString().slice(0,19).replace('T','_').replace(/:/g,'-')+'.chroma';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  board.status='已导出项目 · '+project.boards.length+' 个工作台';updateView();
 }catch(e){board.status='项目保存失败：'+e.message;updateView()}finally{btn.disabled=false}
};

const SHARE_PREFIX='#share=',SHARE_LIMIT=3000000;
function shareBytesToText(bytes){
 let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
 return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function shareTextToBytes(text){
 const padded=text.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-text.length%4)%4);
 const binary=atob(padded),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 return bytes;
}
async function packShare(json){
 if(!('CompressionStream' in window))throw Error('当前浏览器不支持压缩分享');
 const stream=new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
 return shareBytesToText(new Uint8Array(await new Response(stream).arrayBuffer()));
}
async function unpackShare(data){
 if(!('DecompressionStream' in window))throw Error('当前浏览器不支持解压分享');
 const stream=new Blob([shareTextToBytes(data)]).stream().pipeThrough(new DecompressionStream('gzip'));
 return await new Response(stream).text();
}
async function copyText(text){
 try{await navigator.clipboard.writeText(text);return true}catch(_){}
 const area=document.createElement('textarea');area.value=text;area.setAttribute('readonly','');
 area.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.append(area);
 area.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}
 area.remove();return ok;
}
function shareHint(extra=''){
 const temporary=location.protocol==='file:'||/x-expires=|x-signature=/.test(location.search);
 return (temporary?'当前是本地或临时预览地址，链接可能仅本机有效或会过期；正式部署后可长期分享。':'')+extra;
}
$('shareProject').onclick=async()=>{
 const btn=$('shareProject');if(btn.disabled)return;btn.disabled=true;
 $('shareLink').value='';$('shareNote').textContent='正在生成压缩链接…';
 $('shareDialog').showModal();
 try{
  const project=makeProject(await projectGallery.read());
  const data=await packShare(JSON.stringify(project));
  const url=location.href.split('#')[0]+SHARE_PREFIX+data;
  if(url.length>SHARE_LIMIT)throw Error('链接超过 3 MB，建议改用「保存项目」文件分享');
  $('shareLink').value=url;
  const copied=await copyText(url);
  $('shareNote').textContent=shareHint(copied?'已复制到剪贴板。':'请点击「复制链接」后手动复制。');
 }catch(e){
  $('shareNote').textContent='生成失败：'+e.message;
 }
 finally{btn.disabled=false}
};
$('shareCopy').onclick=async()=>{
 if(!$('shareLink').value)return;
 const copied=await copyText($('shareLink').value);
 $('shareNote').textContent=shareHint(copied?'已复制到剪贴板。':'请手动选择链接后复制。');
};
$('shareClose').onclick=()=>$('shareDialog').close();
async function openSharedLink(){
 if(!location.hash.startsWith(SHARE_PREFIX))return;
 board.status='正在读取分享工作台…';updateView();
 try{
  const json=await unpackShare(location.hash.slice(SHARE_PREFIX.length));
  const next=await readProject({text:async()=>json});
  stagedProject=next;
  $('projectTitle').textContent='打开分享工作台';
  $('projectFileName').textContent='分享链接';
  $('projectNotice').textContent='分享链接包含 '+next.workspaces.length+' 个工作台。打开后将替换当前 '+boards.length+' 个工作台。如需保留当前内容，请先取消并保存项目。';
  $('confirmProject').disabled=false;
  projectDialog.showModal();
  board.status='分享链接已读取，等待确认';
  updateView();
 }catch(e){board.status='分享链接无法打开：'+e.message;updateView()}
}
function requireProject(ok,message){if(!ok)throw Error(message)}
const positiveInt=n=>Number.isSafeInteger(n)&&n>0;
const validIndex=(n,count)=>Number.isInteger(n)&&n>=0&&n<count;
const validMode=m=>m==='clip'||Object.hasOwn(modes,m);
const hexColor=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
function validateLayers(layers,count){
 requireProject(Array.isArray(layers),'缺少图层列表。');
 const ids=new Set();
 for(const l of layers){
  requireProject(l&&typeof l.id==='string'&&!ids.has(l.id)&&typeof l.name==='string','图层信息有误。');ids.add(l.id);
  requireProject(validMode(l.mode)&&Number.isFinite(l.opacity)&&l.opacity>=0&&l.opacity<=100,'图层混合设置有误。');
  requireProject(l.original&&byName(l.original.preset)&&validMode(l.original.mode)&&Array.isArray(l.colors)&&l.colors.length>=2&&l.colors.every(hexColor),'图层渐变设置有误。');
  requireProject(Object.keys(l.original).every(key=>['preset','mode','opacity','mapped','angle','range','phase'].includes(key))&&Number.isFinite(l.original.opacity)&&l.original.opacity>=0&&l.original.opacity<=100,'图层初始设置有误。');
  if(l.original.angle!=null)requireProject(Number.isInteger(l.original.angle)&&l.original.angle%45===0&&l.original.angle>=0&&l.original.angle<=315,'图层初始方向有误。');
  requireProject((l.asset===null||validIndex(l.asset,count))&&(l.flowAlpha==null||validIndex(l.flowAlpha,count)),'找不到图层引用的图片。');
  if(l.kind==='beam')requireProject(l.mode==='lighter'&&validBeam(l.effect)&&validBeam(l.effectDefault),'光带参数有误。');
  if(l.kind==='stripe')requireProject(l.mode==='clip'&&validStripe(l.effect)&&validStripe(l.effectDefault)&&(!l.effectUse||['alpha','texture'].includes(l.effectUse)),'斜纹参数有误。');
  if(l.kind==='effectMask')requireProject(validEffectMaskLayer(l),'蒙版参数有误。');
  if(l.kind==='effectMask'&&l.effectMaskDefault)requireProject(l.effectMaskDefault.type===l.effectMask.type&&MASK_FIELD_DEFS[l.effectMask.type].every(field=>Number.isFinite(l.effectMaskDefault.params?.[field.key])&&l.effectMaskDefault.params[field.key]>=field.min&&l.effectMaskDefault.params[field.key]<=field.max),'蒙版默认参数有误。');
  if(l.kind==='spectrum')requireProject(Number.isInteger(l.angle)&&l.angle%45===0&&l.angle>=0&&l.angle<=315,'彩虹渐变方向有误。');
  for(const value of [l.fieldW,l.fieldH])if(value!=null)requireProject(positiveInt(value),'图层范围有误。');
  for(const value of [l.offsetX,l.offsetY])if(value!=null)requireProject(Number.isSafeInteger(value),'图层位置有误。');
 }
}
function validateBoard(b,images){
 requireProject(b&&typeof b.id==='string'&&positiveInt(b.number)&&positiveInt(b.width)&&positiveInt(b.height),'工作台信息有误。');
 requireProject(Number.isSafeInteger(b.serial)&&b.serial>=0&&Number.isSafeInteger(b.page)&&b.page>=0&&(b.family==='全部'||Object.hasOwn(families,b.family)),'工作台设置有误。');
 for(const pos of [b.panX,b.panY])if(pos!=null)requireProject(Number.isFinite(pos),'工作台位置有误。');
 requireProject(Number.isFinite(b.zoom)&&b.zoom>0&&Array.isArray(b.assets),'工作台视图或素材表有误。');
 requireProject(!b.paintPalette||(Array.isArray(b.paintPalette)&&b.paintPalette.every(hexColor)),'画笔颜色有误。');
 for(const a of b.assets)requireProject(a&&typeof a.name==='string'&&validIndex(a.image,images.length),'找不到工作台引用的素材。');
 validateLayers(b.layers,b.assets.length);
 if(b.effectPresets)requireProject(Array.isArray(b.effectPresets)&&b.effectPresets.every(customEffect),'自定义效果预设有误。');
 if(b.sequenceBackups!=null)requireProject(Array.isArray(b.sequenceBackups),'序列备份列表无效。');
 for(const old of b.sequenceBackups||[]){
  requireProject(old?.sprite&&typeof old.sequenceRevision==='string'&&Number.isFinite(Date.parse(old.savedAt)),'序列备份不完整。');
  validateBoard({...b,...canvasState(old),realMode:false,realCanvas:undefined,sequenceBackups:undefined},images);
 }
 if(b.realMode)requireProject(!!b.realCanvas&&!!b.sprite,'缺少原始序列或真实画布。');
 if(b.realCanvas){
  const real=b.realCanvas;requireProject(!real.sprite&&real.width*real.height<=16777216&&real.height<=32767,'真实画布尺寸有误。');
  validateBoard({...b,...canvasState(real),realCanvas:undefined,realMode:false,sequenceBackups:undefined},images);
 }
 const s=b.sprite;
 if(s){
  requireProject(Array.isArray(s.frames)&&validIndex(s.active,s.frames.length)&&positiveInt(s.frameHeight)&&s.frameHeight*s.frames.length===b.height,'精灵序列尺寸或当前帧有误。');
  s.frames.forEach((frame,i)=>{if(i===s.active&&frame===null)return;validateLayers(frame,b.assets.length)});
  if(s.delays)requireProject(Array.isArray(s.delays)&&s.delays.length===s.frames.length&&s.delays.every(d=>Number.isFinite(d)&&d>=0),'精灵帧时长有误。');
 }
}
async function readProject(file){
 let p;
 try{p=JSON.parse(await file.text())}catch{throw Error('文件无法读取或内容不完整。')}
 requireProject(p?.format===projectKind,'请选择由渐变映射工作台保存的 .chroma 项目文件。');
 requireProject(p.version===1,'当前版本无法读取此项目格式。');
 requireProject(Array.isArray(p.images)&&p.images.every(url=>typeof url==='string'&&photoData.test(url)),'项目内嵌图片有误。');
 requireProject(Array.isArray(p.boards)&&p.boards.length&&Array.isArray(p.gradients),'项目缺少工作台或渐变数据。');
 const ids=new Set(),numbers=new Set(),gradients=new Map();
 for(const item of p.gradients){
  requireProject(item&&typeof item.id==='string'&&item.id.startsWith('user-')&&!gradients.has(item.id)&&typeof item.name==='string'&&photoData.test(item.png)&&photoData.test(item.thumb)&&item.scene?.grid,'自定义渐变素材有误。');
  gradients.set(item.id,item);
 }
 for(const b of p.boards){
  validateBoard(b,p.images);
  requireProject(!ids.has(b.id)&&!numbers.has(b.number),'项目包含重复的工作台。');
  ids.add(b.id);numbers.add(b.number);
 }
 requireProject(ids.has(p.activeBoard),'找不到上次编辑的工作台。');
 const cache=new Map();
 async function decode(url,name){
  if(!cache.has(url))cache.set(url,decodeAsset(url,name));
  try{return {...await cache.get(url),name}}catch{throw Error('无法解码图片「'+name+'」，文件可能已损坏。')}
 }
 const restored=[];
 for(const data of p.boards){
  const assets=data.assets.map(a=>({url:p.images[a.image],name:a.name}));
  const b=await restore({...data,assets},decode);
  b.projectGradients=[...usedGradients(b)].filter(id=>gradients.has(id)).map(id=>gradients.get(id));
  restored.push(b);
 }
 for(const item of gradients.values()){await decode(item.png,item.name);await decode(item.thumb,item.name)}
 return {workspaces:restored,active:restored.find(b=>b.id===p.activeBoard)};
}
function replaceSavedProject(next){
 if(!db)return Promise.resolve();
 const records=next.map(b=>serialize(b));
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('boards','readwrite'),store=tx.objectStore('boards');
  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('本地存储写入失败'));
  try{store.clear();for(const b of records)store.put(b)}catch(e){tx.abort();reject(e)}
 });
}
const projectDialog=$('projectDialog');
let stagedProject=null,projectRead=0,openingProject=false;
$('openProject').onclick=()=>{$('projectTitle').textContent='导入项目';$('projectFile').click()};
$('projectFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const token=++projectRead;stagedProject=null;
 $('confirmProject').disabled=true;$('projectFileName').textContent=file.name;
 $('projectNotice').textContent='正在读取项目…';projectDialog.showModal();
 try{
  const next=await readProject(file);if(token!==projectRead)return;
  stagedProject=next;
  $('projectNotice').textContent='项目包含 '+next.workspaces.length+' 个工作台。打开后将替换当前 '+boards.length+' 个工作台。如需保留当前内容，请先取消并保存项目。';
  $('confirmProject').disabled=false;
 }catch(e){if(token===projectRead)$('projectNotice').textContent='导入失败：'+e.message}
};
$('cancelProject').onclick=()=>projectDialog.close();
projectDialog.addEventListener('cancel',e=>{if(openingProject)e.preventDefault()});
projectDialog.addEventListener('close',()=>{projectRead++;stagedProject=null;if(location.hash.startsWith(SHARE_PREFIX))history.replaceState(null,'',location.pathname+location.search)});
$('confirmProject').onclick=async()=>{
 if(!stagedProject||openingProject)return;
 const next=stagedProject;openingProject=true;
 $('confirmProject').disabled=$('cancelProject').disabled=true;
 $('projectNotice').textContent='正在恢复工作台…';
 try{
  // Flush existing debounced edits before queuing the atomic replacement transaction.
  projectEpoch++;
  for(const old of [...timers.keys()])saveNow(old);
  await replaceSavedProject(next.workspaces);
  boards=next.workspaces;board=next.active;
  projectGallery.include(boards);rememberActive();hoverPoint=null;
  board.status='已导入项目 · '+boards.length+' 个工作台'+(db?'':' · 仅本次会话');
  refresh(false);projectDialog.close();
 }catch(e){$('projectNotice').textContent='项目未打开：'+e.message;$('confirmProject').disabled=false}
 finally{openingProject=false;$('cancelProject').disabled=false}
};

// The editor operates on one document at a time. The other document keeps its own
// layers, viewport and animation state, while both belong to the same workspace.
const canvasFields=['sourceVersion','layers','selected','width','height','serial','sprite','focusFrame','onionSkin','zoom','panX','panY','comparing','sheetSlice','fps','originalTiming','family','page','pixelGrid','canvasBg','mirrorX','mirrorY','paintInk','paintPalette'];
function canvasState(b){
 return Object.fromEntries(canvasFields.map(key=>[key,b[key]]));
}
function swapCanvas(b){
 const previous=canvasState(b),next=b.inactiveCanvas;
 for(const key of canvasFields)b[key]=next[key];
 b.inactiveCanvas=previous;b.realMode=!b.realMode;
}
// layerState copies editable layer properties; image assets are immutable after a stroke.
function mapDocumentLayers(doc,convert){
 const state=canvasState(doc);
 state.layers=doc.layers.map(convert);
 if(doc.sprite){
  const {frames,...timing}=doc.sprite;
  state.sprite={...structuredClone(timing),frames:frames.map((layers,i)=>i===doc.sprite.active?null:layers.map(convert))};
 }
 return state;
}
const originalDoc=b=>b.realMode?b.inactiveCanvas:b;
const realDoc=b=>b.realMode?b:b.inactiveCanvas;
function sourceStatus(b){
 const real=realDoc(b);
 if(!real?.sourceVersion)return '来源版本未知';
 return [b.sequenceRevision,b.appliedSource].includes(real.sourceVersion)?'来源已同步':'真实画布已过期';
}
function workflowUI(){
 const seq=originalDoc(board),real=realDoc(board),hasBackup=!!board.sequenceBackups?.length;
 const tools=$('workflowTools');tools.hidden=(!real||!seq?.sprite)&&!hasBackup;
 if(tools.hidden)return;
 $('workflowState').textContent=real&&seq?.sprite?sourceStatus(board):'';
 $('workflowState').classList.toggle('stale',!!real&&sourceStatus(board)!=='来源已同步');
 $('rebuildReal').hidden=!real||!seq?.sprite;
 $('applyReal').hidden=!board.realMode||!seq?.sprite;
 $('recoverSeq').hidden=!hasBackup;
}
function commitGestures(){
 if(stroke)endStroke(false);
 if(floatingSelection&&!commitFloatingSelection())throw Error('请先完成选区编辑。');
 clearSelection();
 recordEdit(board);
}
function captureSequence(seq,asOriginal=false){
 const image=createCanvas(seq.width,seq.height);
 compose(image,seq,asOriginal);
 const asset=canvasAsset(image,'真实画布.png');
 if(!asset.url.startsWith('data:image/png'))throw Error('无法合成完整尺寸的真实画布。');
 return asset;
}
function freshBase(asset){
 const base=makeBase();base.name='真实画布图层';base.locked=false;base.asset=asset;return base;
}
function rebuildReal(keep){
 const seq=originalDoc(board),asset=captureSequence(seq);
 if(!board.realMode)swapCanvas(board);
 recordEdit(board);
 const base=baseOf(board),replacement=keep&&base?{...base,asset}:freshBase(asset);
 if(keep)board.layers=base?board.layers.map(l=>l===base?replacement:l):[replacement,...board.layers];
 else board.layers=[replacement];
 if(!keep||!active())board.selected=replacement.id;
 board.width=seq.width;board.height=seq.height;board.sourceVersion=board.sequenceRevision;
 board.comparing=false;board.status='已按最新序列刷新真实画布';
}
function canSlice(seq,real){
 return real.width===seq.width&&real.height===seq.sprite.frameHeight*seq.sprite.frames.length;
}
function applyRealToSequence(append){
 const real=board,seq=originalDoc(board);
 if(!canSlice(seq,real))throw Error('尺寸已变化，请刷新真实画布或调整到原序列尺寸。');
 const sheet=createCanvas(real.width,real.height);
 compose(sheet,real,false);
 const {frameHeight:h,frames,active:current}=seq.sprite,w=seq.width;
 // Build every slice before changing either document or replacing the last backup.
 const next=frames.map((_,i)=>{
  const tile=createCanvas(w,h);
  tile.getContext('2d').drawImage(sheet,0,i*h,w,h,0,0,w,h);
  const name='真实画布合并 · 帧 '+(i+1);
  const layer=append?makeLayer(name):makeBase();
  layer.name=name;layer.kind='pixels';layer.locked=false;layer.mapped=layer.original.mapped=false;
  layer.asset=canvasAsset(tile,name+'.png');
  if(!layer.asset.url.startsWith('data:image/png'))throw Error('无法生成第 '+(i+1)+' 帧。');
  // Hidden originals retain their assets, parameters and ordering. Keeping them out
  // of the composite avoids compositing semi-transparent pixels twice.
  return append?[...frameLayers(seq,i).map(l=>({...l,visible:false})),layer]:[layer];
 });
 const backup={...mapDocumentLayers(seq,layerState),savedAt:new Date().toISOString(),sequenceRevision:board.sequenceRevision,appliedSource:board.appliedSource};
 const origin=real.sourceVersion||uid();
 real.sourceVersion=origin;
 swapCanvas(board);recordEdit(board);
 (board.sequenceBackups??=[]).push(backup);
 board.layers=next[current];next[current]=null;
 board.sprite={...board.sprite,frames:next};
 board.selected=board.layers.at(-1).id;board.comparing=false;
 recordEdit(board,{id:uid(),origin});
 board.status='已回写 '+next.length+' 帧 · 已备份原序列';
}
function recoverSequence(index){
 const backup=board.sequenceBackups[index];
 if(!backup)throw Error('请选择要恢复的备份。');
 const restored=mapDocumentLayers(backup,layerState);
 if(board.realMode)swapCanvas(board);
 recordEdit(board);
 for(const key of ['width','height','layers','selected','serial','sprite','fps','originalTiming'])board[key]=restored[key];
 board.comparing=false;
 recordEdit(board,{id:backup.sequenceRevision,origin:backup.appliedSource});
 board.status='已恢复回写前的序列和原始图层';
}
let workflowOperation=null,workflowOwner=null;
function openWorkflow(op){
 const seq=originalDoc(board),real=realDoc(board),s=seq.sprite;
 workflowOperation=op;workflowOwner=board;
 $('workflowChoices').replaceChildren();
 const choice=(value,text,selected)=>{
  const label=document.createElement('label'),radio=document.createElement('input');
  radio.type='radio';radio.name='workflowChoice';radio.value=value;radio.checked=selected;
  label.append(radio,document.createTextNode(text));$('workflowChoices').append(label);
 };
 const names={refresh:'刷新真实画布',apply:'应用回原序列',restore:'恢复回写前备份'};
 $('workflowTitle').textContent=$('workflowConfirm').textContent=names[op];
 $('workflowConfirm').disabled=false;
 let note='';
 if(op==='refresh'){
  note='按原序列 '+seq.width+' × '+seq.height+' px 重新合成。刷新后可在真实画布中撤销。';
  choice('flatten','重建单一图层，画面与序列一致',true);
  choice('keep','仅替换底图，保留真实画布的效果和其他图层',false);
 }else if(op==='apply'){
  note='按 '+seq.width+' × '+s.frameHeight+' px 自上而下拆成 '+s.frames.length+' 帧。每次回写前会自动备份原序列。';
  if(sourceStatus(board)!=='来源已同步')note+=' 原序列已变更或来源未知，本次使用当前真实画布。';
  choice('add','添加合并图层，保留并隐藏原图层',true);choice('replace','覆盖每帧原有内容',false);
  if(!canSlice(seq,real)){
   note+=' 当前真实画布为 '+real.width+' × '+real.height+' px，需要 '+seq.width+' × '+seq.height+' px。请先刷新或调整尺寸。';
   $('workflowConfirm').disabled=true;
  }
 }else{
  const select=document.createElement('select');select.id='backupVersion';select.setAttribute('aria-label','选择回写前备份');
  board.sequenceBackups.forEach((old,i)=>{
   const when=new Date(old.savedAt).toLocaleString('zh-CN',{hour12:false});
   select.prepend(new Option('第 '+(i+1)+' 次回写前 · '+when+' · '+old.sprite.frames.length+' 帧',i));
  });
  select.value=String(board.sequenceBackups.length-1);$('workflowChoices').append(select);
  note='恢复选定备份的全部帧、图层和动画设置。恢复后可在原序列中撤销。';
 }
 $('workflowNotice').textContent=note;$('workflowDialog').showModal();
}
$('rebuildReal').onclick=()=>openWorkflow('refresh');$('applyReal').onclick=()=>openWorkflow('apply');$('recoverSeq').onclick=()=>openWorkflow('restore');
$('workflowCancel').onclick=()=>$('workflowDialog').close();
$('workflowForm').onsubmit=e=>{
 e.preventDefault();if(workflowOwner!==board||$('workflowConfirm').disabled)return;
 try{
  commitGestures();
  const value=$('workflowChoices').querySelector('input:checked')?.value;
  if(workflowOperation==='refresh')rebuildReal(value==='keep');
  else if(workflowOperation==='apply')applyRealToSequence(value==='add');
  else recoverSequence(Number($('backupVersion').value));
  frameStripKey='';previewOwner=null;hoverPoint=null;
  $('workflowDialog').close();refresh();
 }catch(e){$('workflowNotice').textContent=e.message}
};

function toggleRealCanvas(){
 if(!board.realMode&&(!board.sprite||board.focusFrame))return;
 if(stroke)endStroke(false);
 if(floatingSelection&&!commitFloatingSelection())return;
 clearSelection();recordEdit(board);
 if(!board.inactiveCanvas){
  const layer=freshBase(captureSequence(board,board.comparing));
  board.inactiveCanvas={...canvasState(board),sourceVersion:board.sequenceRevision,layers:[layer],selected:layer.id,sprite:null,serial:0,
   focusFrame:false,onionSkin:false,comparing:false,sheetSlice:undefined};
 }
 swapCanvas(board);hoverPoint=null;frameStripKey='';previewOwner=null;
 board.status=board.realMode?'真实画布 · '+board.width+' × '+board.height+' px':'已返回原始序列';
 refresh();
}
$('realToggle').onclick=()=>{try{toggleRealCanvas()}catch(e){board.status='无法打开真实画布：'+e.message;updateView()}};
// A single infinite strip, measured perpendicular to its axis in native image pixels.
const beamFields=[['angle','角度','°',1],['width','线宽','px',0.5],['blur','模糊半径','px',0.5],['offset','位置偏移','px',0.5]];
const isBeam=p=>p?.type==='beam';
const isEffect=l=>l?.kind==='beam'||l?.kind==='stripe';
function validBeam(p){
 return isBeam(p)&&Number.isFinite(p.angle)&&p.angle>=0&&p.angle<=180&&
  Number.isFinite(p.width)&&p.width>=.5&&p.width<=65536&&Number.isFinite(p.blur)&&p.blur>=0&&p.blur<=65536&&
  Number.isFinite(p.offset)&&Math.abs(p.offset)<=65536;
}
function defaultBeam(){
 const short=Math.min(board.width,frameHeight());
 return {id:'beam-diagonal',name:'对角白色光带',params:{type:'beam',angle:45,width:Math.max(1,Math.round(short*.24)),blur:Math.max(.5,Math.round(short*.006)),offset:0}};
}
// Gauss-blurred strip coverage is the difference between two normal CDFs.
// Sampling around each edge keeps thin bands accurate on very large canvases.
function normalCDF(z){
 if(z<=-4)return 0;if(z>=4)return 1;
 const a=Math.abs(z),t=1/(1+.2316419*a);
 const tail=.3989422804*Math.exp(-a*a/2)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
 return z<0?tail:1-tail;
}
function paintBeam(ctx,w,h,p,dx=0,dy=0){
 const angle=p.angle*Math.PI/180,nx=Math.sin(angle),ny=Math.cos(angle);
 const cx=w/2+dx+nx*p.offset,cy=h/2+dy+ny*p.offset,half=p.width/2;
 const sigma=p.blur,r=half+(sigma?4*sigma:.5);
 const ramp=ctx.createLinearGradient(cx-nx*r,cy-ny*r,cx+nx*r,cy+ny*r);
 const stops=new Set([-r,0,r]);
 if(sigma){
  for(const edge of [-half,half])for(let i=-16;i<=16;i++){
   const at=edge+i*sigma/4;if(at>-r&&at<r)stops.add(at);
  }
 }else{
  for(const at of [-half-.5,-half+.5,half-.5,half+.5])if(at>-r&&at<r)stops.add(at);
 }
 for(const x of [...stops].sort((a,b)=>a-b)){
  const v=sigma?normalCDF((x+half)/sigma)-normalCDF((x-half)/sigma):
   Math.max(0,Math.min(half,x+.5)-Math.max(-half,x-.5));
  ramp.addColorStop(Math.min(1,Math.max(0,(x+r)/(2*r))),'rgba(255,255,255,'+Math.min(1,Math.max(0,v))+')');
 }
 ctx.fillStyle=ramp;ctx.fillRect(0,0,w,h);
}
function beamThumb(p){
 const c=createCanvas(100,70),ctx=c.getContext('2d'),ratio=70/Math.min(board.width,frameHeight());
 ctx.fillStyle='#18181b';ctx.fillRect(0,0,100,70);
 paintBeam(ctx,100,70,{...p,width:p.width*ratio,blur:p.blur*ratio,offset:p.offset*ratio});return c.toDataURL();
}
function beamBounds(key,p){
 if(key==='angle')return [0,180];
 const extent=Math.min(65536,Math.ceil(Math.hypot(board.width,frameHeight())));
 return [key==='offset'?-Math.max(extent,Math.abs(p.offset)):key==='width'?.5:0,Math.max(extent,p[key])];
}
function showBeamFields(l){
 $('beamPanel').hidden=l?.kind!=='beam';if(l?.kind!=='beam')return;
 for(const [key] of beamFields){
  const [min,max]=beamBounds(key,l.effect),slider=$('beam-'+key),num=$('beam-n-'+key);
  for(const el of [slider,num]){el.min=min;el.max=max;el.value=l.effect[key]}
 }
}
for(const [key,title,unit,step] of beamFields){
 const row=document.createElement('div');row.className='beam-field';
 const label=document.createElement('label'),slider=document.createElement('input'),num=document.createElement('input'),suffix=document.createElement('span');
 label.textContent=title;label.htmlFor=slider.id='beam-'+key;slider.type='range';num.type='number';num.id='beam-n-'+key;
 num.setAttribute('aria-label',title+'（'+unit+'）');slider.step=num.step=step;suffix.textContent=unit;
 function change(input,other){
  const l=active(),v=input.valueAsNumber;if(l?.kind!=='beam'||!input.validity.valid||!Number.isFinite(v))return;
  claimLayerScope(l);
  l.effect={...l.effect,[key]:v};other.value=v;schedule();
 }
 for(const [el,other] of [[slider,num],[num,slider]]){
  el.oninput=()=>change(el,other);
  el.onchange=()=>{showBeamFields(active());renderLayers();saveLater(board)};
 }
 row.append(label,slider,num,suffix);$('beamFields').append(row);
}
$('beamReset').onclick=()=>resetStripe();
$('beamSave').onclick=()=>$('stripeSave').click();

const stripeControls=[
 ['angle','角度',0,180,1,'°'],['width','纹宽',1,48,1,''],['spacing','间距',1,48,1,''],
 ['intensity','渐变强度',0,100,1,'%'],['softness','柔化',0,100,1,'%'],
 ['offset','偏移',-100,100,1,'%'],['scale','缩放',25,400,1,'%']
];
function validStripe(p){
 return p&&typeof p.invert==='boolean'&&stripeControls.every(([key,,min,max])=>Number.isFinite(p[key])&&p[key]>=min&&p[key]<=max);
}
const customStripe=p=>p&&typeof p.id==='string'&&p.id.startsWith('user-stripe-')&&typeof p.name==='string'&&(!p.use||['alpha','texture'].includes(p.use))&&validStripe(p.params);
const customEffect=p=>customStripe(p)||(p&&typeof p.id==='string'&&p.id.startsWith('user-beam-')&&typeof p.name==='string'&&validBeam(p.params));
const localStripes=new Map();
try{for(const p of JSON.parse(localStorage.getItem('chroma.stripe-presets')||'[]'))if(customEffect(p))localStripes.set(p.id,p)}catch{}
function effectChoices(){
 const all=new Map([defaultBeam(),...localStripes.values()].map(p=>[p.id,p]));
 for(const b of boards)for(const p of b.effectPresets||[])all.set(p.id,p);
 return [...all.values()].filter(p=>isBeam(p.params)||active()?.kind==='stripe');
}
// Evaluate a continuous profile perpendicular to the strokes in destination pixels.
// Projection across all four corners gives even transitions on wide and tall canvases.
function stripeImage(w,h,p,mask=false,opacity=1,shiftX=0,shiftY=0){
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h);
 const radians=p.angle*Math.PI/180,nx=-Math.sin(radians),ny=Math.cos(radians);
 const start=Math.min(0,nx*w)+Math.min(0,ny*h),span=Math.max(1,Math.abs(nx)*w+Math.abs(ny)*h);
 const unit=Math.min(w,h)/128*p.scale/100,period=Math.max(2,(p.width+p.spacing)*unit);
 const duty=p.width/(p.width+p.spacing),strength=p.intensity/100;
 const feather=Math.max(.001,p.softness/100*.5);
 const phase=p.offset/100-(shiftX*nx+shiftY*ny)/period;
 const samples=Math.ceil(span*8)+2,profile=new Uint8Array(samples);
 for(let n=0;n<samples;n++){
  const at=n/8,t=Math.min(1,at/span);
  const fill=duty+(t-duty)*strength;
  const cycle=at/period+phase,distance=Math.abs(cycle-Math.floor(cycle)-.5);
  const edge=Math.max(0,Math.min(1,(fill/2-distance)/feather+.5));
  let gray=255*edge*edge*(3-2*edge);
  if(p.invert)gray=255-gray;
  profile[n]=Math.round(mask?255-(255-gray)*opacity:gray);
 }
 const pixels=image.data;
 for(let y=0,i=0;y<h;y++){
  let at=(nx*.5+ny*(y+.5)-start)*8;
  for(let x=0;x<w;x++,i+=4,at+=nx*8){
   const v=profile[Math.round(at)];
   pixels[i]=pixels[i+1]=pixels[i+2]=mask?255:v;pixels[i+3]=mask?v:255;
  }
 }
 ctx.putImageData(image,0,0);return canvas;
}
const stripeCache=new WeakMap(),stripeThumbs=new WeakMap();
function paintStripe(ctx,layer,w,h){
 const mask=layer.effectUse==='alpha',dx=layerShift(layer,'offsetX'),dy=layerShift(layer,'offsetY');
 const key=[w,h,dx,dy,mask,mask?layer.opacity:100].join('/');
 let c=stripeCache.get(layer);
 if(!c||c.key!==key||c.params!==layer.effect){
  c={key,params:layer.effect,image:stripeImage(w,h,layer.effect,mask,layer.opacity/100,dx,dy)};stripeCache.set(layer,c);
 }
 ctx.drawImage(c.image,0,0);
}
function stripeThumb(p){
 if(!stripeThumbs.has(p))stripeThumbs.set(p,stripeImage(100,62,p).toDataURL());
 return stripeThumbs.get(p);
}
function applyStripe(preset,replace){
 let layer=active();
 const beam=isBeam(preset.params),mode=beam?'lighter':'clip';
 if(!replace||!isEffect(layer)||layer.locked){
  let index=board.layers.indexOf(layer);
  while(board.layers[index+1]?.mode==='clip')index++;
  layer=makeLayer(preset.name,'银盐黑白',mode);
  layer.mapped=layer.original.mapped=false;
  if(beam)board.layers.push(layer);else board.layers.splice(index+1,0,layer);
 }else claimLayerScope(layer);
 layer.kind=beam?'beam':'stripe';layer.mode=layer.original.mode=mode;
 if(customEffect(preset)){
  board.effectPresets??=[];
  if(!board.effectPresets.some(p=>p.id===preset.id))board.effectPresets.push(preset);
 }
 layer.effectUse=layer.effectDefaultUse=preset.use||'texture';
 layer.name=preset.name;layer.effect=layer.effectDefault={...preset.params};layer.effectId=preset.id;
 layer.visible=true;board.selected=layer.id;board.comparing=false;refresh();
}
function drawStripeFields(){
 const layer=active(),show=layer?.kind==='stripe';
 $('stripePanel').hidden=!show;
 if(!show)return;
 $('stripeUse').value=layer.effectUse||'texture';
 for(const [key,,,,,suffix] of stripeControls){
  $('stripe-'+key).value=layer.effect[key];$('stripe-out-'+key).value=layer.effect[key]+suffix;
 }
 $('stripeInvert').checked=layer.effect.invert;
}
for(const [key,label,min,max,step,suffix] of stripeControls){
 const row=document.createElement('label');row.className='stripe-row';
 const name=document.createElement('span');name.textContent=label;
 const input=document.createElement('input');input.type='range';input.id='stripe-'+key;
 Object.assign(input,{min,max,step});const out=document.createElement('output');out.id='stripe-out-'+key;
 row.append(name,input,out);$('stripeFields').append(row);
 input.oninput=()=>{
  const layer=active();if(layer?.kind!=='stripe')return;
  claimLayerScope(layer);
  layer.effect={...layer.effect,[key]:Number(input.value)};out.value=input.value+suffix;schedule();
 };
 input.onchange=()=>{renderLayers();saveLater(board)};
}
$('stripeInvert').onchange=e=>{const l=active();if(!l)return;claimLayerScope(l);l.effect={...l.effect,invert:e.target.checked};refresh()};
$('stripeUse').onchange=e=>{const l=active();if(!l)return;claimLayerScope(l);l.effectUse=e.target.value;refresh()};
function resetStripe(){const l=active();if(!l)return;claimLayerScope(l);l.effect={...l.effectDefault};l.effectUse=l.effectDefaultUse||'texture';refresh()}
$('stripeReset').onclick=resetStripe;
$('stripeSave').onclick=()=>{$('stripeName').value=active().name+' · 自定义';$('stripeDialog').showModal();$('stripeName').select()};
$('stripeCancel').onclick=()=>$('stripeDialog').close();
$('stripeForm').onsubmit=e=>{
 e.preventDefault();const name=$('stripeName').value.trim(),layer=active();if(!name||!isEffect(layer))return;
 const p={id:(layer.kind==='beam'?'user-beam-':'user-stripe-')+uid(),name,params:{...layer.effect}};
 if(layer.kind==='stripe')p.use=layer.effectUse||'texture';
 (board.effectPresets??=[]).push(p);localStripes.set(p.id,p);
 try{localStorage.setItem('chroma.stripe-presets',JSON.stringify([...localStripes.values()]))}catch{}
 $('stripeDialog').close();board.status='已保存效果预设「'+name+'」';refresh();
};

start().then(openSharedLink).catch(e=>{const b=board;if(b){b.status='启动失败：'+e.message;updateView()}else console.error(e)});


/* --- Global Ctrl+V Image Paste (v3) --- */
window.addEventListener('paste', (e) => {
  const el = document.activeElement;
  if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
  const cd = e.clipboardData;
  if (!cd) return;
  let file = null;
  if (cd.items) {
    for (const item of cd.items) {
      if (item.type && item.type.startsWith('image/')) { file = item.getAsFile(); break; }
    }
  }
  if (!file && cd.files) {
    for (const f of cd.files) {
      if (f.type && f.type.startsWith('image/')) { file = f; break; }
    }
  }
  if (!file) return;
  e.preventDefault();
  const pt = $('ptStudio');
  if (pt && pt.open) {
    pt.dispatchEvent(new CustomEvent('chroma-pt-paste', { detail: { file } }));
    return;
  }
  const openOther = document.querySelector('dialog[open]:not(#ptStudio)');
  if (openOther) return;
  importFile(file, targetFor());
});

/* --- Chroma Enhancement: beforeunload guard, Theme Toggle & PWA SW --- */
(() => {
  window.addEventListener('beforeunload', (e) => {
    try { for (const b of [...timers.keys()]) saveNow(b); } catch {}
    if (window.__chromaBusyExports > 0) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  const THEME_KEY = 'chroma-theme';
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (mode) => {
    const resolved = mode === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', resolved);
    if (metaTheme) metaTheme.setAttribute('content', resolved === 'dark' ? '#111012' : '#f2f2f4');
    for (const id of ['themeToggle', 'themeToggleBar']) {
      const btn = document.getElementById(id);
      if (!btn) continue;
      btn.setAttribute('aria-pressed', String(resolved === 'dark'));
      btn.title = resolved === 'dark' ? '切换到浅色工作台' : '切换到暗色工作台';
      btn.setAttribute('aria-label', btn.title);
      const label = btn.querySelector('[data-theme-label]');
      if (label) label.textContent = resolved === 'dark' ? '亮色' : '暗色';
    }
    const tsView = document.getElementById('textStudioView');
    if (tsView && tsView.contentDocument && tsView.contentDocument.documentElement) {
      try { tsView.contentDocument.documentElement.setAttribute('data-theme', resolved); } catch {}
    }
  };
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch {}
  if (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    savedTheme = 'dark';
  }
  applyTheme(savedTheme || 'light');

  const toggleTheme = () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    applyTheme(next);
  };
  for (const id of ['themeToggle', 'themeToggleBar']) {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', toggleTheme);
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
