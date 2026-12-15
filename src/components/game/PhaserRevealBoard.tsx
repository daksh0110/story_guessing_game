import { useEffect, useRef } from "react";
import type { Stroke } from "@/types/drawing";

type Card = { name: string; caption?: string; strokes?: Stroke[] };
type Graphics = { clear():Graphics; fillStyle(color:number,alpha?:number):Graphics; fillRoundedRect(x:number,y:number,w:number,h:number,r:number):Graphics; lineStyle(w:number,color:number,alpha?:number):Graphics; beginPath():Graphics; moveTo(x:number,y:number):Graphics; lineTo(x:number,y:number):Graphics; strokePath():Graphics };
type Text = { setOrigin(x:number,y?:number):Text };
type Scene = { add:{graphics():Graphics;text(x:number,y:number,text:string,style:object):Text}; scale:{width:number;height:number;on(event:string,cb:()=>void):void} };
type Game = {destroy(removeCanvas:boolean):void};
type PhaserApi = {AUTO:number;Scale:{RESIZE:string;CENTER_BOTH:string};Scene:new(config:{key:string})=>Scene;Game:new(config:object)=>Game};
declare global {interface Window{Phaser?:PhaserApi}}
export default function PhaserRevealBoard({cards}:{cards:Card[]}){
 const mount=useRef<HTMLDivElement>(null);
 const data=useRef(cards);data.current=cards;
 useEffect(()=>{
  const Phaser=window.Phaser,parent=mount.current;if(!Phaser||!parent)return;
  class RevealScene extends Phaser.Scene{
   constructor(){super({key:"phaser-reveal-board"});}
   create(){
    const scene=this as unknown as Scene;const g=scene.add.graphics();
    const draw=()=>{
     g.clear();const w=scene.scale.width;const cols=w<620?1:2;const gap=14;const cardW=(w-gap*(cols+1))/cols;const cardH=190;
     data.current.forEach((card,index)=>{
      const col=index%cols,row=Math.floor(index/cols);const x=gap+col*(cardW+gap),y=gap+row*(cardH+gap);
      g.fillStyle(0x0a2c20,.25).fillRoundedRect(x,y+5,cardW,cardH,16);
      g.fillStyle(0xfff8e9,1).fillRoundedRect(x,y,cardW,cardH,16);
      g.fillStyle([0xe5f0e1,0xffedcf,0xf8dfd8][index%3],1).fillRoundedRect(x+9,y+9,cardW-18,cardH-58,11);
      const area={x:x+12,y:y+12,w:cardW-24,h:cardH-64};
      (card.strokes??[]).forEach(stroke=>{
       if(stroke.points.length<1)return;
       const color=stroke.tool==="eraser"?0xe5f0e1:Number.parseInt(stroke.color.replace("#",""),16);
       g.lineStyle(Math.max(1,stroke.size*area.w),color,1);
       g.beginPath();stroke.points.forEach(([px,py],i)=>{const xx=area.x+px*area.w,yy=area.y+py*area.w;if(i===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);});g.strokePath();
      });
     });
    };
    data.current.forEach((card,index)=>{
     const cols=scene.scale.width<620?1:2,gap=14,cardW=(scene.scale.width-gap*(cols+1))/cols,cardH=190;
     const col=index%cols,row=Math.floor(index/cols),x=gap+col*(cardW+gap),y=gap+row*(cardH+gap);
     scene.add.text(x+12,y+cardH-45,card.name,{fontFamily:"Fredoka,sans-serif",fontSize:"15px",fontStyle:"bold",color:"#123d2d"});
     scene.add.text(x+12,y+cardH-25,(card.caption??"Secret scene revealed").slice(0,Math.max(24,Math.floor(cardW/7))),{fontFamily:"Plus Jakarta Sans,sans-serif",fontSize:"9px",color:"#52685b"});
    });
    scene.scale.on("resize",draw);draw();
   }
  }
  const game=new Phaser.Game({type:Phaser.AUTO,parent,backgroundColor:"#123d2d",scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.CENTER_BOTH,width:900,height:410},scene:[RevealScene],render:{antialias:true,roundPixels:true},banner:false});
  return()=>game.destroy(true);
 },[]);
 return <div ref={mount} className="min-h-[220px] w-full overflow-hidden rounded-3xl bg-[#123d2d] p-2 [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" aria-label="Phaser-rendered comic reveal panels"/>;
}
