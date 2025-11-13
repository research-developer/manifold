import { ManifoldInstance } from './ManifoldInstance.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * Manages global application state and persistence
 */
export class StateManager {
    constructor() {
        this.manifoldDefinitions = new Map();
        this.manifoldInstances = new Map();
        this.currentManifoldId = null;
        this.interactionMode = 'parametric'; // 'parametric' or 'freeform'
        this.autoUpdate = true;
        this.listeners = new Map();
    }

    /**
     * Register a manifold definition
     */
    registerManifold(definition) {
        this.manifoldDefinitions.set(definition.id, definition);
    }

    /**
     * Get all registered manifold definitions
     */
    getManifoldDefinitions() {
        return Array.from(this.manifoldDefinitions.values());
    }

    /**
     * Get or create instance for a manifold
     */
    getInstance(manifoldId) {
        if (!this.manifoldInstances.has(manifoldId)) {
            const definition = this.manifoldDefinitions.get(manifoldId);
            if (!definition) {
                throw new Error(`Manifold definition not found: ${manifoldId}`);
            }
            this.manifoldInstances.set(manifoldId, new ManifoldInstance(definition));
        }
        return this.manifoldInstances.get(manifoldId);
    }

    /**
     * Get current manifold instance
     */
    getCurrentInstance() {
        if (!this.currentManifoldId) {
            return null;
        }
        return this.getInstance(this.currentManifoldId);
    }

    /**
     * Set current manifold
     */
    setCurrentManifold(manifoldId) {
        if (!this.manifoldDefinitions.has(manifoldId)) {
            throw new Error(`Manifold definition not found: ${manifoldId}`);
        }
        this.currentManifoldId = manifoldId;
        this.emit('manifoldChanged', { manifoldId });
        this.save();
    }

    /**
     * Update parameter for current manifold
     */
    updateParameter(paramName, fraction) {
        const instance = this.getCurrentInstance();
        if (instance) {
            instance.setParameter(paramName, fraction);
            this.emit('parametersChanged', { paramName, fraction });
            if (this.autoUpdate) {
                this.emit('needsMorph', {});
            }
            this.save();
        }
    }

    /**
     * Update resolution for current manifold
     */
    updateResolution(resolution) {
        const instance = this.getCurrentInstance();
        if (instance) {
            instance.setResolution(resolution);
            this.emit('resolutionChanged', { resolution });
            this.save();
        }
    }

    /**
     * Set interaction mode
     */
    setInteractionMode(mode) {
        this.interactionMode = mode;
        this.emit('interactionModeChanged', { mode });
        this.save();
    }

    /**
     * Set auto-update
     */
    setAutoUpdate(enabled) {
        this.autoUpdate = enabled;
        this.emit('autoUpdateChanged', { enabled });
        this.save();
    }

    /**
     * Reset current manifold to parametric
     */
    resetToParametric() {
        const instance = this.getCurrentInstance();
        if (instance) {
            instance.resetToParametric();
            this.emit('geometryReset', {});
        }
    }

    /**
     * Event system
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            for (const callback of this.listeners.get(event)) {
                callback(data);
            }
        }
    }

    /**
     * Save state to localStorage
     */
    save() {
        const state = {
            currentManifoldId: this.currentManifoldId,
            interactionMode: this.interactionMode,
            autoUpdate: this.autoUpdate,
            manifolds: {}
        };

        for (const [id, instance] of this.manifoldInstances.entries()) {
            state.manifolds[id] = instance.serialize();
        }

        try {
            localStorage.setItem('manifold-visualizer-state', JSON.stringify(state));
        } catch (e) {
            console.error('Failed to save state:', e);
        }
    }

    /**
     * Load state from localStorage
     */
    load() {
        try {
            const stored = localStorage.getItem('manifold-visualizer-state');
            if (!stored) {
                return false;
            }

            const state = JSON.parse(stored);

            // Restore manifold instances
            if (state.manifolds) {
                for (const [id, serialized] of Object.entries(state.manifolds)) {
                    const definition = this.manifoldDefinitions.get(id);
                    if (definition) {
                        const instance = ManifoldInstance.deserialize(serialized, definition);
                        this.manifoldInstances.set(id, instance);
                    }
                }
            }

            // Restore settings
            this.currentManifoldId = state.currentManifoldId || Array.from(this.manifoldDefinitions.keys())[0];
            this.interactionMode = state.interactionMode || 'parametric';
            this.autoUpdate = state.autoUpdate !== undefined ? state.autoUpdate : true;

            return true;
        } catch (e) {
            console.error('Failed to load state:', e);
            return false;
        }
    }

    /**
     * Initialize with defaults if no saved state
     */
    initializeDefaults() {
        if (this.manifoldDefinitions.size > 0 && !this.currentManifoldId) {
            this.currentManifoldId = Array.from(this.manifoldDefinitions.keys())[0];
        }
    }
}
