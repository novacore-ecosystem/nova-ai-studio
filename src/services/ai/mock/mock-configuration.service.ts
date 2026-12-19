import type { AiConfigurationService } from "@/services/ai/ai.service";
import type { ProviderInfo } from "@/services/ai/ai.types";
import { clone, delay, MockError, nowIso } from "@/services/mock/helpers";
import { getDb, mutateDb, nextId } from "@/services/mock/mock-db";
import { logActivity } from "@/services/mock/mock-log";

function findProvider(providers: ProviderInfo[], key: string): ProviderInfo {
    const provider = providers.find(p => p.key === key);
    if (!provider) throw new MockError("NotFound", "Provider not found");
    return provider;
}

export const mockConfigurationService: AiConfigurationService = {
    async listProviders() {
        await delay();
        return clone(getDb().providers);
    },

    async setProviderEnabled(key, enabled) {
        await delay(80, 180);
        return mutateDb(db => {
            const provider = findProvider(db.providers, key);
            provider.enabled = enabled;
            logActivity(
                db,
                "Configuration",
                enabled ? "Enabled provider" : "Disabled provider",
                provider.name,
                "");
            return clone(provider);
        });
    },

    async saveCredential(request) {
        await delay(200, 420);
        return mutateDb(db => {
            const provider = findProvider(db.providers, request.provider);
            const secret = request.secret.trim();
            if (secret.length < 8)
                throw new MockError("InvalidSecret", "The key looks too short");
            // Only a hint is kept; the secret is dropped on purpose
            provider.credential = {
                status: "Configured",
                hint: secret.slice(-4),
                baseUrl: request.baseUrl.trim(),
                verification: "Unverified",
                verifiedAt: null,
                updatedAt: nowIso(),
            };
            logActivity(
                db,
                "Credential",
                "Saved provider key",
                provider.name,
                `Hint ending ${provider.credential.hint}`);
            return clone(provider);
        });
    },

    async removeCredential(key) {
        await delay();
        return mutateDb(db => {
            const provider = findProvider(db.providers, key);
            provider.credential = {
                status: "NotConfigured",
                hint: "",
                baseUrl: "",
                verification: "Unverified",
                verifiedAt: null,
                updatedAt: nowIso(),
            };
            logActivity(
                db,
                "Credential",
                "Removed provider key",
                provider.name,
                "");
            return clone(provider);
        });
    },

    async verifyCredential(key) {
        await delay(700, 1400);
        return mutateDb(db => {
            const provider = findProvider(db.providers, key);
            if (provider.credential.status !== "Configured")
                throw new MockError("NotConfigured", "Save a key first");
            // Simulation only: keys ending with 0000 fail, nothing is sent to a provider
            const ok = provider.credential.hint !== "0000";
            provider.credential.verification = ok
                ? "SimulatedOk"
                : "SimulatedFailed";
            provider.credential.verifiedAt = nowIso();
            logActivity(
                db,
                "Credential",
                "Simulated key check",
                provider.name,
                ok ? "Passed (simulated)" : "Failed (simulated)");
            return clone(provider);
        });
    },

    async listModels() {
        await delay();
        return clone(getDb().models);
    },

    async setModelEnabled(provider, model, enabled) {
        await delay(80, 180);
        return mutateDb(db => {
            const found = db.models.find(
                m => m.provider === provider && m.model === model,
            );
            if (!found) throw new MockError("NotFound", "Model not found");
            found.enabled = enabled;
            logActivity(
                db,
                "Configuration",
                enabled ? "Enabled model" : "Disabled model",
                found.displayName,
                "");
            return clone(found);
        });
    },

    async getDefaults() {
        await delay();
        return clone(getDb().defaults);
    },

    async saveDefaults(value) {
        await delay(150, 320);
        return mutateDb(db => {
            db.defaults = { ...clone(value), updatedAt: nowIso() };
            logActivity(
                db,
                "Configuration",
                "Changed tenant default",
                "Default model",
                `${value.selection.model ?? "platform"} via ${value.selection.credentialSource}`);
            return clone(db.defaults);
        });
    },

    async getRouting() {
        await delay();
        const db = getDb();
        return clone({
            applications: db.applications,
            profiles: db.profiles,
            overrides: db.overrides,
        });
    },

    async saveOverride(request) {
        await delay(150, 320);
        return mutateDb(db => {
            const existing = db.overrides.find(
                o =>
                    o.application === request.application &&
                    o.feature === request.feature,
            );
            const target = existing ?? {
                id: nextId(db, "ovr"),
                application: request.application,
                feature: request.feature,
                selection: request.selection,
                updatedAt: nowIso(),
            };
            target.selection = clone(request.selection);
            target.updatedAt = nowIso();
            if (!existing) db.overrides.push(target);
            logActivity(
                db,
                "Configuration",
                "Changed routing override",
                `${request.application} / ${request.feature}`,
                `${request.selection.model ?? "tier default"} via ${request.selection.credentialSource}`);
            return clone(target);
        });
    },

    async removeOverride(id) {
        await delay();
        mutateDb(db => {
            const found = db.overrides.find(o => o.id === id);
            db.overrides = db.overrides.filter(o => o.id !== id);
            if (found)
                logActivity(
                    db,
                    "Configuration",
                    "Removed routing override",
                    `${found.application} / ${found.feature}`,
                    "Now inherits");
        });
    },
};
