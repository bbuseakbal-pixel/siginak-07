import { writeFileSync, mkdirSync } from "node:fs";
import { TIMELINE } from "../src/data/timeline";
mkdirSync("out", { recursive: true });
writeFileSync("out/.timeline.json", JSON.stringify(TIMELINE.map((s) => ({ id: s.id, startFrame: s.startFrame, durationInFrames: s.durationInFrames }))));
