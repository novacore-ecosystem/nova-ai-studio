import type {
  AiConfigurationService,
  ContextConfigurationService,
  InsightsService,
  MarketplaceService,
  PlaygroundService,
} from "./ai/ai.service";
import { mockConfigurationService } from "./ai/mock/mock-configuration.service";
import { mockContextService } from "./ai/mock/mock-context.service";
import { mockInsightsService } from "./ai/mock/mock-insights.service";
import { mockMarketplaceService } from "./ai/mock/mock-marketplace.service";
import { mockPlaygroundService } from "./ai/mock/mock-playground.service";
import type { ContextResourceService } from "./storage/storage.service";
import { mockStorageService } from "./storage/mock/mock-storage.service";

export interface Services {
  aiConfiguration: AiConfigurationService;
  contexts: ContextConfigurationService;
  marketplace: MarketplaceService;
  insights: InsightsService;
  playground: PlaygroundService;
  resources: ContextResourceService;
}

/**
 * Single switch between transports. Only the mock set exists today; a real
 * set replaces entries one by one without touching features
 */
const services: Services = {
  aiConfiguration: mockConfigurationService,
  contexts: mockContextService,
  marketplace: mockMarketplaceService,
  insights: mockInsightsService,
  playground: mockPlaygroundService,
  resources: mockStorageService,
};

export function getServices(): Services {
  return services;
}

export const DATA_MODE = "mock" as const;
