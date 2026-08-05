import { stitch } from "@google/stitch-sdk";
import fs from "fs/promises";
import path from "path";

async function fetchStitchUI() {
  const apiKey = process.env.STITCH_API_KEY || "YOUR_API_KEY_HERE";
  const projectId = "9568636255820079573";
  process.env.STITCH_API_KEY = apiKey;
  
  const project = stitch.project(projectId);
  const screens = await project.screens();
  
  console.log(`Found ${screens.length} screens.`);
  
  // We'll map the known IDs to page names, or just download them by ID
  const pageMapping = {
    "04de3b8f4f334b8eb98ee23d6a6061ad": "profile",
    "20eb3ab2c83549a9b1c72d55c690e974": "onboarding",
    "4258d895c2f04abc9d0b7a9497c2e993": "auth",
    "8c8e91cbe2634f8a8892379e689500e6": "compare",
    "a8c9ae9fe9764000b9c8f96987436f21": "home",
    "cd3360a41f784905b654307dd2660bad": "admin",
    "dac08b7b9ac24b91aa6253dc858e2385": "splash",
    "e0f80ee2bd0746f19aa74027d43dfd7e": "cart",
    "e687e1abf07249c58146c1639faa4824": "checkout",
    "eb7dd7bfc10c47f083183a71e6797cf4": "tracking",
    "f4d88a710e2b4b28b6b865a4c8c549b8": "inventory",
    "fd9bbd712f88496fae906aca8dd34898": "detail",
  };
  
  // Design system asset stub
  // 7e949963d43c4243ae9bfe7753c6da10-1779267194248 -> design system

  const dir = path.join(process.cwd(), "src", "stitch_screens");
  await fs.mkdir(dir, { recursive: true });

  for (const screen of screens) {
    const name = pageMapping[screen.id] || screen.id;
    console.log(`Downloading screen: ${name}`);
    
    try {
      const htmlUrl = await screen.getHtml();
      const res = await fetch(htmlUrl);
      const htmlText = await res.text();
      
      await fs.writeFile(path.join(dir, `${name}.html`), htmlText);
      console.log(`Saved ${name}.html`);
    } catch (err) {
      console.error(`Failed to download ${name}:`, err.message);
    }
  }
  console.log("Done fetching Stitch UI!");
}

fetchStitchUI();
