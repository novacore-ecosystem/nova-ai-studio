import { suite } from "@/shared/i18n/messages/vi/suite";
import { market } from "@/shared/i18n/messages/vi/market";
import { aicfg } from "@/shared/i18n/messages/vi/aicfg";
import { pages } from "@/shared/i18n/messages/vi/pages";
import { overview } from "@/shared/i18n/messages/vi/overview";
import { playground } from "@/shared/i18n/messages/vi/playground";
import { contexts } from "@/shared/i18n/messages/vi/contexts";
import type { en } from "@/shared/i18n/messages/en";
import { ai } from "@/shared/i18n/messages/vi/ai";
import { common } from "@/shared/i18n/messages/vi/common";
import { knowledge } from "@/shared/i18n/messages/vi/knowledge";
import { routing } from "@/shared/i18n/messages/vi/routing";
import { shell } from "@/shared/i18n/messages/vi/shell";
import type { Messages } from "@/shared/i18n/messages/types";

export const vi: Messages<typeof en> = {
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
};
