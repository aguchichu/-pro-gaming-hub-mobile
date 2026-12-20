import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
const root=process.cwd(), output=path.join(root,"www");
const edition=(process.env.PGH_EDITION||"classic").toLowerCase();
if(!["classic","social","soldier","pre"].includes(edition)) throw new Error("Unknown PGH_EDITION: "+edition);
const excludedDirectories=new Set([".git",".github","node_modules","android","www","scripts","social","soldier"]);
const excludedFiles=new Set(["package.json","package-lock.json","capacitor.config.json",".gitignore","README.md","LICENSE"]);
await rm(output,{recursive:true,force:true}); await mkdir(output,{recursive:true});
async function copyDirectory(source,destination,rootLevel=false){
 for(const entry of await readdir(source,{withFileTypes:true})){
  if(rootLevel&&entry.isDirectory()&&excludedDirectories.has(entry.name)) continue;
  if(rootLevel&&entry.isFile()&&excludedFiles.has(entry.name)) continue;
  const from=path.join(source,entry.name),to=path.join(destination,entry.name);
  if(entry.isDirectory()){await mkdir(to,{recursive:true});await copyDirectory(from,to);}
  else if(entry.isFile()) await cp(from,to);
 }
}
await copyDirectory(root,output,true);
if(edition==="social"||edition==="soldier"){
 const source=path.join(root,edition);
 for(const name of await readdir(source)) await cp(path.join(source,name),path.join(output,name),{recursive:true});
 const p=path.join(output,"index.html");
 await writeFile(p,(await readFile(p,"utf8")).replaceAll("../","./"));
}
if(edition==="pre"){
 const p=path.join(output,"index.html");
 let html=await readFile(p,"utf8");
 html=html.replaceAll("PGHMcla","PGHPRE").replaceAll("CLASSIC","PREMIUM").replaceAll("Classic","Premium");
 html=html.replace("#0b0b0f","#171307").replace("#09090d","#100d05");
 html=html.replace("</head>",`<style>
:root{--bg:#100d05;--panel:#191508;--panel2:#241d0b;--line:#493a17;--red:#e6b83f;--muted:#b6a77d;--white:#fff8e6}
body{background:radial-gradient(ellipse at 85% 0%,#4a3710 0,transparent 38%),var(--bg)}
.brand b,.welcome h1 span,.eyebrow,.pgh-v2-hero h2 span{color:#e6b83f!important}
.brand-mark,.primary{background:linear-gradient(145deg,#f5d778,#a97916)!important;color:#171006!important}
.game-card,.stats article,.pgh-panel,.pgh-v2-hero{border-color:#493a17!important}
</style></head>`);
 await writeFile(p,html);
 const mp=path.join(output,"manifest.webmanifest");
 let manifest=await readFile(mp,"utf8");
 await writeFile(mp,manifest.replaceAll("PGHMcla","PGHPRE").replaceAll("Classic","Premium").replaceAll("#0b0b0f","#171307"));
 await writeFile(path.join(output,"icon.svg"),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#ffe18a"/><stop offset="1" stop-color="#9a6810"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="#171307"/><rect x="22" y="22" width="468" height="468" rx="94" fill="none" stroke="url(#g)" stroke-width="18"/><path d="M105 145h302v66H181v53h174v64H181v39h226v66H105z" fill="url(#g)"/><text x="256" y="444" text-anchor="middle" font-family="Arial,sans-serif" font-size="35" font-weight="bold" fill="#fff2c8">PREMIUM</text></svg>`);
}
console.log("PGHM "+edition.toUpperCase()+" web assets prepared in ./www");
