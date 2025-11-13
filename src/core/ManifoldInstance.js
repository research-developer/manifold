import Fraction from 'fraction.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * Represents an instance of a manifold with specific parameter values
 */
export class ManifoldInstance {
    constructor(definition, paramValues = null, resolution = null) {
        this.definition = definition;
        this.paramValues = paramValues || definition.getDefaultParameters();
        this.resolution = resolution || definition.defaultResolution;

        // Free-form deformation data
        this.deformations = new Map(); // Maps anchor index to displacement vector
        this.isFreeform = false;

        // Cached geometry data
        this.anchors = [];
        this.needsUpdate = true;
    }

    /**
     * Update parameter value
     */
    setParameter(name, fraction) {
        this.paramValues[name] = fraction instanceof Fraction ? fraction : new Fraction(fraction.num, fraction.den);
        this.needsUpdate = true;
    }

    /**
     * Get parameter value
     */
    getParameter(name) {
        return this.paramValues[name];
    }

    /**
     * Set resolution
     */
    setResolution(resolution) {
        this.resolution = { ...this.resolution, ...resolution };
        this.needsUpdate = true;
    }

    /**
     * Generate anchor points from current parameters
     */
    generateAnchors() {
        const samplingCoords = this.definition.generateSamplingCoordinates(this.resolution);
        this.anchors = samplingCoords.map((coords, index) => {
            const basePosition = this.definition.computePoint(this.paramValues, coords);

            // Apply free-form deformation if exists
            let position = { ...basePosition };
            if (this.isFreeform && this.deformations.has(index)) {
                const deformation = this.deformations.get(index);
                position.x += deformation.x;
                position.y += deformation.y;
                position.z += deformation.z;
            }

            return {
                index,
                coords,
                basePosition,
                position,
                selected: false
            };
        });

        this.needsUpdate = false;
        return this.anchors;
    }

    /**
     * Get or update anchors
     */
    getAnchors() {
        if (this.needsUpdate || this.anchors.length === 0) {
            this.generateAnchors();
        }
        return this.anchors;
    }

    /**
     * Apply free-form deformation to an anchor
     */
    applyDeformation(anchorIndex, displacement) {
        this.isFreeform = true;

        if (!this.deformations.has(anchorIndex)) {
            this.deformations.set(anchorIndex, { x: 0, y: 0, z: 0 });
        }

        const deformation = this.deformations.get(anchorIndex);
        deformation.x += displacement.x;
        deformation.y += displacement.y;
        deformation.z += displacement.z;

        // Update anchor position
        if (this.anchors[anchorIndex]) {
            this.anchors[anchorIndex].position.x = this.anchors[anchorIndex].basePosition.x + deformation.x;
            this.anchors[anchorIndex].position.y = this.anchors[anchorIndex].basePosition.y + deformation.y;
            this.anchors[anchorIndex].position.z = this.anchors[anchorIndex].basePosition.z + deformation.z;
        }
    }

    /**
     * Reset to parametric (remove free-form deformations)
     */
    resetToParametric() {
        this.isFreeform = false;
        this.deformations.clear();
        this.needsUpdate = true;
    }

    /**
     * Serialize for storage
     */
    serialize() {
        const serializedParams = {};
        for (const [name, fraction] of Object.entries(this.paramValues)) {
            serializedParams[name] = FractionUtils.serialize(fraction);
        }

        return {
            definitionId: this.definition.id,
            params: serializedParams,
            resolution: this.resolution,
            isFreeform: this.isFreeform
        };
    }

    /**
     * Deserialize from storage
     */
    static deserialize(data, definition) {
        const paramValues = {};
        for (const [name, serialized] of Object.entries(data.params)) {
            paramValues[name] = FractionUtils.deserialize(serialized);
        }

        const instance = new ManifoldInstance(definition, paramValues, data.resolution);
        instance.isFreeform = data.isFreeform || false;
        return instance;
    }

    /**
     * Clone this instance
     */
    clone() {
        const clonedParams = {};
        for (const [name, fraction] of Object.entries(this.paramValues)) {
            clonedParams[name] = new Fraction(fraction);
        }

        return new ManifoldInstance(this.definition, clonedParams, { ...this.resolution });
    }
}
