"use client";

import {
    PageHeader,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { DefaultsPanel } from "@/features/ai-configuration/components/AiConfigurationPage/DefaultsPanel";
import { ModelsPanel } from "@/features/ai-configuration/components/AiConfigurationPage/ModelsPanel";
import { ProvidersPanel } from "@/features/ai-configuration/components/AiConfigurationPage/ProvidersPanel";

export function AiConfigurationPage() {
    return (
        <>
            <PageHeader
                title="Providers & models"
                description="Connect AI providers, pick the models your tenant may use and set the default configuration."
            />
            <Tabs defaultValue="providers" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="providers">Providers</TabsTrigger>
                    <TabsTrigger value="models">Models</TabsTrigger>
                    <TabsTrigger value="defaults">
                        Default configuration
                    </TabsTrigger>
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
