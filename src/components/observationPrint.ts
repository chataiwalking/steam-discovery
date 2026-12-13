import { getLesson } from '../content/lessons';

interface Frame {frame:string; caption:string}

function decode(photo:Frame) {
  const img=new Image();
  img.src=photo.frame;
  return img.decode().then(()=>img);
}

/** Assemble the learner's local snapshots, never the catalogue thumbnails. */
export async function saveObservation(id:string,photos:Frame[],question:string) {
  const title=getLesson(id)?.title || '我的小实验';
  const images=await Promise.all(photos.map(decode));
  const paper=document.createElement('canvas');
  paper.width=1600; paper.height=1100;
  const ctx=paper.getContext('2d');
  if(!ctx)throw Error('Cannot create an observation sheet');
  const navy='#183653',pink='#bd2c57',teal='#156d67';
  const type='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  const text=(str:string,x:number,y:number,size:number,max:number,color=navy,weight=600)=>{
    ctx.font=weight+' '+size+'px '+type;
    ctx.fillStyle=color;
    ctx.fillText(str,x,y,max);
  };
  function box(x:number,y:number,w:number,h:number,r:number,color:string) {
    ctx!.fillStyle=color;
    ctx!.beginPath();
    ctx!.roundRect(x,y,w,h,r);
    ctx!.fill();
  }
  box(0,0,1600,1100,0,'#daefe9');
  box(25,25,1550,1050,40,'#fffdf7');
  text('AI搭子',78,121,50,177);
  text('✦',246,116,44,60,'#f2a326');
  text('科学观察单',325,119,38,280,teal);
  ctx.textAlign='right';text(title,1518,124,56,905,navy,800);ctx.textAlign='left';
  images.forEach((img,i)=>{
    const x=76+i*740, y=185;
    const width=708,height=442;
    ctx.save();
    box(x,y,width,height,26,'#e6eff1');
    ctx.clip();
    const k=Math.min(width/img.naturalWidth,height/img.naturalHeight);
    const w=k*img.naturalWidth,h=k*img.naturalHeight;
    ctx.drawImage(img,x+(width-w)/2,y+(height-h)/2,w,h);
    ctx.restore();
    box(x,y+height+24,56,56,28,i?'#d5eee9':'#ffe1e8');
    ctx.textAlign='center';text(String(i+1),x+28,y+height+63,34,55,i?teal:pink,800);ctx.textAlign='left';
    text(photos[i].caption,x+76,y+height+64,31,width-86);
  });
  box(75,757,1450,145,24,'#fff1cc');
  const letters=Array.from(question);
  const lines=letters.length>37?[letters.slice(0,33),letters.slice(33)]:[letters];
  lines.forEach((line,n)=>text(line.join(''),115,lines.length===1?842:816+51*n,36,1370));
  text('我的发现',79,997,36,240,teal,800);
  ctx.strokeStyle='#8eaaa8';
  ctx.lineWidth=3;ctx.setLineDash([8,8]);
  ctx.beginPath();ctx.moveTo(280,1006);ctx.lineTo(1518,1006);ctx.stroke();
  const blob=await new Promise<Blob|null>(resolve=>paper.toBlob(resolve,'image/png'));
  if(!blob)throw Error('Cannot save the observation sheet');
  const link=document.createElement('a');
  link.download='科学观察单-'+title+'.png';
  link.href=URL.createObjectURL(blob);
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
