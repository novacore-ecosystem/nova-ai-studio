import type { ContextConfigurationService } from "@/services/ai/ai.service";
import type { ContextConfiguration } from "@/services/ai/ai.types";
import { composeContext } from "@/services/mock/composer";
import { clone, delay, MockError, nowIso } from "@/services/mock/helpers";
import { getDb, mutateDb, nextId, type MockDb } from "@/services/mock/mock-db";
import { logActivity } from "@/services/mock/mock-log";

function find(db: MockDb, id: string): ContextConfiguration {
    const config = db.configurations.find(c => c.id === id);
    if (!config)
        throw new MockError("NotFound", "Context configuration not found");
    return config;
}

function cleanName(
    db: MockDb,
    name: string,
    exceptId?: string): string {
    const trimmed = name.trim();
    if (!trimmed) throw new MockError("NameEmpty", "Name cannot be empty");
    const clash = db.configurations.some(
        c =>
            c.id !== exceptId && c.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (clash)
        throw new MockError("NameConflict", `"${trimmed}" already exists`);
    return trimmed;
}

export const mockContextService: ContextConfigurationService = {
    async list() {
        await delay();
        return clone(getDb().configurations);
    },

    async get(id) {
        await delay(60, 160);
        return clone(find(getDb(), id));
    },

    async create(request) {
        await delay(150, 300);
        return mutateDb(db => {
            const now = nowIso();
            // New configurations stay unassigned: nothing is active until a feature is linked
            const config: ContextConfiguration = {
                id: nextId(db, "ctx"),
                name: cleanName(db, request.name),
                description: request.description,
                instructions: request.instructions,
                selectors: clone(request.selectors),
                maxTokens: request.maxTokens,
                version: 1,
                archived: false,
                sourcePackage: "",
                createdAt: now,
                updatedAt: now,
            };
            db.configurations.unshift(config);
            logActivity(
                db,
                "Context",
                "Created configuration",
                config.name,
                "Not assigned to any feature");
            return clone(config);
        });
    },

    async update(id, request) {
        await delay(150, 300);
        return mutateDb(db => {
            const config = find(db, id);
            config.name = cleanName(db, request.name, id);
            config.description = request.description;
            config.instructions = request.instructions;
            config.selectors = clone(request.selectors);
            config.maxTokens = request.maxTokens;
            config.version += 1;
            config.updatedAt = nowIso();
            logActivity(
                db,
                "Context",
                "Updated configuration",
                config.name,
                `Version ${config.version}, ${config.selectors.length} selectors`);
            return clone(config);
        });
    },

    async rename(id, name) {
        await delay(80, 180);
        return mutateDb(db => {
            const config = find(db, id);
            const previous = config.name;
            config.name = cleanName(db, name, id);
            config.updatedAt = nowIso();
            logActivity(
                db,
                "Context",
                "Renamed configuration",
                previous,
                `Now ${config.name}`);
            return clone(config);
        });
    },

    async duplicate(id) {
        await delay(150, 300);
        return mutateDb(db => {
            const source = find(db, id);
            let name = `${source.name} (copy)`;
            for (
                let i = 2;
                db.configurations.some(c => c.name === name);
                i += 1
            )
                name = `${source.name} (copy ${i})`;
            const now = nowIso();
            const copy: ContextConfiguration = {
                ...clone(source),
                id: nextId(db, "ctx"),
                name,
                version: 1,
                archived: false,
                createdAt: now,
                updatedAt: now,
                selectors: source.selectors.map(s => ({
                    ...s,
                    id: nextId(db, "sel"),
                })),
            };
            db.configurations.unshift(copy);
            logActivity(
                db,
                "Context",
                "Duplicated configuration",
                source.name,
                `Created ${name}`);
            return clone(copy);
        });
    },

    async setArchived(id, archived) {
        await delay(80, 200);
        return mutateDb(db => {
            const config = find(db, id);
            config.archived = archived;
            config.updatedAt = nowIso();
            if (archived)
                for (const a of db.assignments)
                    if (a.configurationId === id) a.isActive = false;
            logActivity(
                db,
                "Context",
                archived ? "Archived configuration" : "Restored configuration",
                config.name,
                archived ? "Assignments switched off" : "");
            return clone(config);
        });
    },

    async compose(input) {
        await delay(120, 260);
        return composeContext(
            getDb(),
            input.instructions,
            input.selectors,
            input.maxTokens);
    },

    async listAssignments() {
        await delay();
        return clone(getDb().assignments);
    },

    async saveAssignment(request) {
        await delay(120, 260);
        return mutateDb(db => {
            const config = find(db, request.configurationId);
            if (config.archived && request.isActive)
                throw new MockError(
                    "Archived",
                    "Archived configurations cannot be activated");
            const existing = db.assignments.find(
                a =>
                    a.application === request.application &&
                    a.feature === request.feature,
            );
            const target = existing ?? {
                id: nextId(db, "asg"),
                ...request,
                updatedAt: nowIso(),
            };
            Object.assign(
                target,
                request,
                { updatedAt: nowIso() });
            if (!existing) db.assignments.push(target);
            logActivity(
                db,
                "Context",
                "Assigned configuration",
                `${request.application} / ${request.feature}`,
                `${config.name}, ${request.isActive ? "active" : "inactive"}`);
            return clone(target);
        });
    },

    async setAssignmentActive(id, isActive) {
        await delay(80, 180);
        return mutateDb(db => {
            const assignment = db.assignments.find(a => a.id === id);
            if (!assignment)
                throw new MockError("NotFound", "Assignment not found");
            const config = find(db, assignment.configurationId);
            if (config.archived && isActive)
                throw new MockError(
                    "Archived",
                    "Archived configurations cannot be activated");
            assignment.isActive = isActive;
            assignment.updatedAt = nowIso();
            logActivity(
                db,
                "Context",
                isActive ? "Activated assignment" : "Deactivated assignment",
                `${assignment.application} / ${assignment.feature}`,
                config.name);
            return clone(assignment);
        });
    },

    async removeAssignment(id) {
        await delay(80, 180);
        mutateDb(db => {
            const found = db.assignments.find(a => a.id === id);
            db.assignments = db.assignments.filter(a => a.id !== id);
            if (found)
                logActivity(
                    db,
                    "Context",
                    "Removed assignment",
                    `${found.application} / ${found.feature}`,
                    "");
        });
    },

    async listApplications() {
        await delay(40, 100);
        return clone(getDb().applications);
    },
};
