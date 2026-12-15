import { useEffect, useRef } from "react";

type Text = { setOrigin(x: number, y?: number): Text };
type Graphics = { fillStyle(color: number, alpha?: number): Graphics; fillRoundedRect(x: number, y: number, w: number, h: number, r: number): Graphics; fillCircle(x: number, y: number, r: number): Graphics; lineStyle(w: number, color: number, alpha?: number): Graphics; beginPath(): Graphics; moveTo(x: number,y: number): Graphics; lineTo(x:number,y:number): Graphics; strokePath(): Graphics };
type Scene = { add: { graphics(): Graphics; text(x:number,y:number,text:string,style:object):Text }; scale:{width:number;height:number;on(event:string,cb:()=>void):void}; cameras:{main:{setBackgroundColor(color:string):void}} };
type Game = { destroy(removeCanvas:boolean):void };
type PhaserApi = { AUTO:number; Scale:{RESIZE:string;CENTER_BOTH:string}; Scene:new(config:{key:string})=>Scene; Game:new(config:object)=>Game };
declare global { interface Window { Phaser?: PhaserApi } }

type Props = { variant:"create"|"join"|"lobby"|"reveal"|"gallery"|"leaderboard"|"profile"; title:string; subtitle:string; detail?:string; accent?:"gold"|"mint"|"coral" };
const themes = {
 create:{emoji:"🎨",tag:"BUILD YOUR PARTY",color:0xf5c45e,words:["PICK A DECK","SET THE PACE","CHOOSE YOUR ROLE"]},
 join:{emoji:"🎟️",tag:"YOUR INVITATION AWAITS",color:0xa8dfbf,words:["ENTER CODE","PICK A ROLE","JOIN THE FUN"]},
 lobby:{emoji:"🎉",tag:"THE PARTY IS GATHERING",color:0xf5c45e,words:["MEET YOUR TEAM","GET READY","START THE ROUND"]},
 reveal:{emoji:"📖",tag:"THE BIG REVEAL",color:0xe66b4e,words:["DRAWN IN SECRET","GUESSED TOGETHER","REVEALED AT LAST"]},
 gallery:{emoji:"🖼️",tag:"YOUR WOODLAND SKETCHBOOK",color:0xa8dfbf,words:["FAVORITE MOMENTS","BEST GUESSES","SHARED LAUGHS"]},
 leaderboard:{emoji:"🏆",tag:"WOODLAND CUP",color:0xf5c45e,words:["DRAW","GUESS","TAKE THE CROWN"]},
 profile:{emoji:"🦊",tag:"YOUR STORY SO FAR",color:0xa8dfbf,words:["YOUR GAMES","YOUR BADGES","YOUR SKETCHBOOK"]},
};

export default function PhaserSceneBanner({variant,title,subtitle,detail,accent}:Props){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const Phaser=window.Phaser,parent=host.current;if(!Phaser||!parent)return;
  const theme=themes[variant];
  class BannerScene extends Phaser.Scene{
   constructor(){super({key:"phaser-banner-"+variant});}
   create(){
    const scene=this as unknown as Scene;const g=scene.add.graphics();const w=scene.scale.width,h=scene.scale.height;
    scene.cameras.main.setBackgroundColor("#123d2d");
    g.fillStyle(0x123d2d,1).fillRoundedRect(0,0,w,h,24);
    g.fillStyle(theme.color,0.13).fillCircle(w-36,18,Math.min(h*.9,105));
    for(let i=0;i<18;i++){g.fillStyle([0xf5c45e,0xe66b4e,0xa8dfbf][i%3],.8).fillCircle((i*67+23)%(w-12)+6,(i*31+13)%(h-12)+6,i%4===0?3:1.5);}
    const fs=w<520?23:31;
    scene.add.text(24,18,theme.tag,{fontFamily:"Plus Jakarta Sans,sans-serif",fontSize:"9px",fontStyle:"bold",color:"#a8dfbf",letterSpacing:2});
    scene.add.text(24,40,title,{fontFamily:"Fredoka,sans-serif",fontSize:fs+"px",fontStyle:"bold",color:"#fff8e9",wordWrap:{width:w-120}});
    scene.add.text(24,Math.min(h-38,82),subtitle,{fontFamily:"Plus Jakarta Sans,sans-serif",fontSize:w<520?"10px":"12px",color:"#d8e8dc",wordWrap:{width:w-48}}).setOrigin(0,0);
    if(detail)scene.add.text(24,h-22,detail,{fontFamily:"Geist Mono,monospace",fontSize:"9px",color:"#f5c45e"});
    scene.add.text(w-62,h/2,theme.emoji,{fontSize:w<520?"38px":"52px"}).setOrigin(.5);
    const colors=accent==="coral"?0xe66b4e:accent==="mint"?0xa8dfbf:theme.color;
    const chipY=h-14;
    theme.words.forEach((word,i)=>{const x=24+i*(w-55)/3;g.fillStyle(colors,.95).fillRoundedRect(x,chipY-10,Math.min(120,(w-55)/3-6),18,8);});
   }
  }
  const game=new Phaser.Game({type:Phaser.AUTO,parent,backgroundColor:"#123d2d",scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.CENTER_BOTH,width:900,height:150},scene:[BannerScene],render:{antialias:true,roundPixels:true},banner:false});
  return()=>game.destroy(true);
 },[variant,title,subtitle,detail,accent]);
 return <div ref={host} className="h-[142px] w-full overflow-hidden rounded-3xl shadow-[0_5px_0_#061d16] sm:h-[156px] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" aria-label={title}/>;
}
