const strokes={
 camera:'<path d="M3 7h4l2-3h6l2 3h4a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 21 20H3a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 3 7Z"/><circle cx="12" cy="13" r="4.2"/><path d="M18.8 10h.5"/>',
 panorama:'<path d="M2 5q10 3 20 0v14q-10-3-20 0ZM2 15l6-5 5 5 4-3 5 4"/><circle cx="15" cy="9.8" r="1.25"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zm12.5-.8a5.6 5.6 0 010 7.6M18.5 5a10 10 0 010 14"/>',
 silent:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m-5 0 5-5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/>',
 external:'<path d="M14 4h6v6m0-6L9 15m1-10H4v15h15v-6"/>',
 fit:'<path d="M2.5 6h19v12h-19zm3 6h13M8 9.5 5.5 12 8 14.5m8 0 2.5-2.5L16 9.5"/>',
 arrow:'<path d="M21 12H3m7-7-7 7 7 7"/>',
 clean:'<path d="M3 3l18 18M10 5Q17 4 22 12l-3 3M6 7Q4 9 2 12q7 10 15 5M9 10q-2 5 4 5"/>',
 search:'<circle cx="10.4" cy="10.4" r="6.7"/><path d="m15.55 15.55 5.35 5.35"/>',
 plus:'<path d="M4.5 12h15M12 4.5v15"/>',minus:'<path d="M4.5 12h15"/>',
 close:'<path d="m6 6 12 12 M6 18 18 6"/>',check:'<path d="m4.5 12 5 5 10-10"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M10.5 11H12v5.5M10 16.5h4"/><circle cx="12" cy="7.6" r=".52" fill="currentColor"/>',
 saved:'<path d="M6.5 3.5Q5 3.5 5 5v16l7-4.5 7 4.5V5q0-1.5-1.5-1.5Z"/>',
 marked:'<path fill="currentColor" d="M6.5 3.5Q5 3.5 5 5v16l7-4.5 7 4.5V5q0-1.5-1.5-1.5Z"/>',
 expand:'<path d="M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5"/>',
 collapse:'<path d="M3 8h5V3 M16 3v5h5 M21 16h-5v5 M8 21v-5H3"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.8" ry="9.5"/><path d="M3.5 8.6h17 M3.5 15.4h17"/>',
 moon:'<path d="M20.5 14.5A9 9 0 0 1 9.6 3.25a8.9 8.9 0 1 0 10.9 11.25Z"/><path d="M16 3v5m-2.5-2.5h5m.5 4.4h2m-1-1v2"/>',
 sun:'<circle cx="12" cy="12" r="4.7"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
 places:'<path d="m2.4 5.7 6.3-2.4 6.6 2.4 6.3-2.4v15l-6.3 2.4-6.6-2.4-6.3 2.4zM8.7 3.3v15M15.3 5.7v15"/>',
 houses:'<path d="M12 2.5C9 4 6 4.7 3.9 4.7 3.9 14 6 18.4 12 21.5c6-3.1 8.1-7.5 8.1-16.8C18 4.7 15 4 12 2.5Z"/><path d="m12 7 1.2 3.4 2.8.9-2.8 1.1L12 16l-1.2-3.6L8 11.3l2.8-.9Z" stroke-width="1.25"/>',
 journeys:'<circle cx="5" cy="18.4" r="2.45"/><circle cx="19" cy="5.6" r="2.45"/><path d="M7.6 18.4h8.8c4.2 0 4.3-6.4 0-6.4H7.6c-4.2 0-4.3-6.4 0-6.4h8.8" stroke-dasharray="2.4 2.8"/>',
 layers:'<path d="m12 2 10 5.3-10 5.2L2 7.3z M2.3 12 12 17.1l9.7-5.1M2.3 16.6l9.7 5 9.7-5"/>',
 measure:'<path d="m2.6 15.6 13-13 5.8 5.8-13 13z M6 12.2l2.4 2.4m.9-5.7 1.5 1.5m1.7-4.7 2.4 2.4"/>',
 pin:'<path d="M19.25 10C19.25 14.8 12 22 12 22s-7.25-7.2-7.25-12a7.25 7.25 0 1 1 14.5 0Z"/><circle cx="12" cy="9.8" r="2.5"/>',
 castle:'<path d="M2.5 21h19 M4 21V10L3 8V4h2v2h2V4h2v4l-1 2v2h8v-2l-1-2V4h2v2h2V4h2v4l-1 2v11M10.1 21v-4a1.9 1.9 0 1 1 3.8 0v4M6 13v2m12-2v2"/>',
 city:'<path d="M2 21h20M4 21V9l4-2v14m0-14 4-5 4 5v14m0-10h4v10M12 8v2m0 3v2"/>',
 mountain:'<path d="M2 19 9 5l4.3 8 3.2-6L23 19ZM6.4 10l2.4 1.8L11 9m2.3 4 1.9 3.7"/>',
 rose:'<circle cx="12" cy="12" r="9.5"/><path d="m15.7 7.7-2.2 5.8-5.8 2.2 2.2-5.8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2"/>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10"/>',
 target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
 link:'<path d="m9.5 14.5 5-5M8 10 6 12a4.35 4.35 0 0 0 6 6l2-2m-4-8 2-2a4.35 4.35 0 0 1 6 6l-2 2"/>',
 back:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>', down:'<path d="m6 10 6 6 6-6"/>',
 book:'<path d="M12 6Q7 3 2.5 4.6V19q5-1.5 9.5 1 4.5-2.5 9.5-1V4.6Q17 3 12 6v14"/>',
 play:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 prevStep:'<path d="M6 5v14M18 5 9 12l9 7Z" fill="currentColor"/>',nextStep:'<path d="M18 5v14M6 5l9 7-9 7Z" fill="currentColor"/>',
 undo:'<path d="M9 4 3 9l6 5M3 9h12a5.5 5.5 0 0 1 0 11H9"/>',
 water:'<path d="M2 7q2.5 2 5 0t5 0 5 0 5 0M2 12q2.5 2 5 0t5 0 5 0 5 0M2 17q2.5 2 5 0t5 0 5 0 5 0"/>',
 tree:'<path d="M12 2 6 10h2l-4 5h3l-3 4h16l-3-4h3l-4-5h2Zm0 17v3"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
 settings:'<path d="M3 6h7m4 0h7M3 12h12m4 0h2M3 18h2m4 0h12"/><circle cx="12" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="7" cy="18" r="2"/>',
 star:'<path d="m12 1 2.4 8.6L23 12l-8.6 2.4L12 23l-2.4-8.6L1 12l8.6-2.4z"/>'
};
export function icon(key,size=22,width=1.6){return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(strokes[key]||strokes.star)+'</svg>'}
export const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const nice=s=>escape(s).replaceAll("'","’");
export function tool(action,title,glyph=action,extra='',size=21){
 return '<button type="button" class="tool '+extra+'" data-do="'+escape(action)+'" aria-label="'+escape(title)+'" data-tip="'+escape(title)+'">'+icon(glyph,size)+'</button>'
}
export function compass(){
 let m='';
 for(let i=0;i<72;i++)m+='<path d="M0 -39v'+(i%9===0?'7':i%3===0?'4.6':'2.2')+'" stroke="#e1c08a" stroke-width="'+(i%9===0?1.2:.8)+'" transform="rotate('+i*5+')" />';
 for(let layer of [1,2,3]){
  const size=[0,23,35,45][layer],r=[0,3.7,5.3,6][layer];
  for(let i=0;i<(layer===1?8:4);i++){
   let rot=layer===1?i*45+22.5:i*90+(layer===2?45:0);
   let gold=layer===3&&i===0;
   m+='<g transform="rotate('+rot+')"><path d="M0 0 -'+r+' -'+r+' 0 -'+size+' '+r+' -'+r+'Z" fill="'+(gold?'#fcd895':layer===1?'#9f865d':'#ddbb7f')+'" stroke="#e1c18d" stroke-width=".74"/><path d="M0 0 0 -'+size+' '+r+' -'+r+'Z" fill="'+(gold?'#a16b36':'#142b39')+'" stroke="#dec18e" stroke-width=".6"/></g>'
  }
 }
 return '<svg viewBox="-61 -61 122 122" width="100%" height="100%" aria-hidden="true"><circle fill="#091e2b" opacity=".68" r="41.5"/><g stroke="#d2b179" fill="none"><circle r="41.6" stroke-width=".8"/><circle r="39.7" stroke-width=".49"/><circle r="32.3" stroke-width=".68"/><circle r="26.7" stroke-width=".43"/></g>'+m+'<circle r="6.6" fill="#112330" stroke="#f1d18d" stroke-width="1.3"/><circle r="3" fill="#ecc682"/><g text-anchor="middle" fill="#ffdfa3" font-size="13" font-family="Cinzel,Georgia" font-weight="600"><text y="-48">N</text><text y="57" font-size="10">S</text><text x="-53" y="3.5" font-size="10">W</text><text x="53" y="3.5" font-size="10">E</text></g></svg>'
}
