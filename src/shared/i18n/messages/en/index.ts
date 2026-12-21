import { suite } from "./suite";
import { market } from "./market";
import { aicfg } from "./aicfg";
import { pages } from "./pages";
import { overview } from "./overview";
import { playground } from "./playground";
import { contexts } from "./contexts";
import { ai } from "./ai";
import { common } from "./common";
import { knowledge } from "./knowledge";
import { routing } from "./routing";
import { shell } from "./shell";

export const en = {
  common,
  shell,
  ai,
  routing,
  knowledge,
  contexts,
  playground,
  overview,
  pages,
  aicfg,
  market,
  suite,
} as const;
