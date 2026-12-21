"use client";

import {
  PageHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { DefaultsPanel } from "./components/defaults-panel";
import { ModelsPanel } from "./components/models-panel";
import { ProvidersPanel } from "./components/providers-panel";
import { useT } from "@/shared/i18n";

export function AiConfigurationPage() {
  const t = useT();
  return (
    <>
      <PageHeader
        title={t("pages.cfgTitle")}
        description={t("pages.cfgDescription")}
      />
      <Tabs defaultValue="providers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="providers">{t("pages.tabProviders")}</TabsTrigger>
          <TabsTrigger value="models">{t("pages.tabModels")}</TabsTrigger>
          <TabsTrigger value="defaults">{t("pages.tabDefaults")}</TabsTrigger>
        </TabsList>
        <TabsContent value="providers">
          <ProvidersPanel />
        </TabsContent>
        <TabsContent value="models">
          <ModelsPanel />
        </TabsContent>
        <TabsContent value="defaults">
          <DefaultsPanel />
        </TabsContent>
      </Tabs>
    </>
  );
}
