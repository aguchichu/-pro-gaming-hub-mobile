import { writeFile } from "node:fs/promises";
const appId=process.env.PGH_APP_ID;
const appName=process.env.PGH_APP_NAME;
if(!appId||!appName) throw new Error("PGH_APP_ID and PGH_APP_NAME are required");
const config={appId,appName,webDir:"www",server:{androidScheme:"https"}};
await writeFile("capacitor.config.json",JSON.stringify(config,null,2)+"\n");
console.log("Configured "+appName+" ("+appId+")");
