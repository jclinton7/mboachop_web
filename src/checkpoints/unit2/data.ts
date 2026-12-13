// Read a seed file of public/data as unknown JSON (Unit 2 checkpoints).
import { readProjectFile } from "../helpers.ts";

export const readData = (name: string): unknown =>
  JSON.parse(readProjectFile(`public/data/${name}`));
