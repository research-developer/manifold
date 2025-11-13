import Fraction from 'fraction.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * Base class for defining a manifold's structure and parametric equations
 */
export class ManifoldDefinition {
    constructor(config) {
        this.id = config.id;
        this.name = config.name;
        this.description = config.description;
        this.type = config.type; // 'surface', 'curve', 'transformation', 'space'

        // Parameter definitions: { name, defaultNum, defaultDen, min, max, description }
        this.parameterDefs = config.parameterDefs || [];

        // Domain definition for parametric coordinates
        this.domain = config.domain || {};

        // Default resolution
        this.defaultResolution = config.defaultResolution || {};
    }

    /**
     * Compute a point on the manifold given parameter values and coordinates
     * @param {Object} paramValues - Object mapping parameter names to Fraction instances
     * @param {Object} coords - Parametric coordinates (e.g., {u, v})
     * @returns {Object} - {x, y, z} position
     */
    computePoint(paramValues, coords) {
        throw new Error('computePoint must be implemented by subclass');
    }

    /**
     * Compute tangent vector at a point (optional, for handles)
     * @param {Object} paramValues
     * @param {Object} coords
     * @param {string} direction - 'u' or 'v'
     * @returns {Object} - {x, y, z} tangent vector
     */
    computeTangent(paramValues, coords, direction) {
        // Default: numerical derivative
        const h = 0.001;
        const coordsCopy = { ...coords };

        coordsCopy[direction] = coords[direction] + h;
        const p1 = this.computePoint(paramValues, coordsCopy);

        coordsCopy[direction] = coords[direction] - h;
        const p2 = this.computePoint(paramValues, coordsCopy);

        return {
            x: (p1.x - p2.x) / (2 * h),
            y: (p1.y - p2.y) / (2 * h),
            z: (p1.z - p2.z) / (2 * h)
        };
    }

    /**
     * Get symbolic formula strings for display
     * @returns {Array} - Array of formula objects: {variable, formula}
     */
    getFormulas() {
        return [];
    }

    /**
     * Get default parameter values as Fractions
     */
    getDefaultParameters() {
        const params = {};
        for (const def of this.parameterDefs) {
            params[def.name] = new Fraction(def.defaultNum, def.defaultDen);
        }
        return params;
    }

    /**
     * Validate parameter values
     * @returns {Object} - {valid: boolean, errors: string[]}
     */
    validateParameters(paramValues) {
        const errors = [];

        for (const def of this.parameterDefs) {
            const value = paramValues[def.name];
            if (!FractionUtils.isValid(value)) {
                errors.push(`${def.name}: Invalid fraction`);
                continue;
            }

            const floatValue = FractionUtils.toFloat(value);
            if (def.min !== undefined && floatValue < def.min) {
                errors.push(`${def.name}: Value ${floatValue} below minimum ${def.min}`);
            }
            if (def.max !== undefined && floatValue > def.max) {
                errors.push(`${def.name}: Value ${floatValue} above maximum ${def.max}`);
            }
        }

        return {
            valid: errors.length === 0,
            errors
        };
    }

    /**
     * Generate sampling coordinates for the manifold
     * @param {Object} resolution - e.g., {u: 32, v: 16}
     * @returns {Array} - Array of coordinate objects
     */
    generateSamplingCoordinates(resolution) {
        const coords = [];

        if (this.type === 'curve') {
            const uSteps = resolution.u || 64;
            const uMin = this.domain.u?.min || 0;
            const uMax = this.domain.u?.max || 2 * Math.PI;

            for (let i = 0; i < uSteps; i++) {
                const u = uMin + (uMax - uMin) * i / uSteps;
                coords.push({ u, index: i });
            }
        } else if (this.type === 'surface') {
            const uSteps = resolution.u || 32;
            const vSteps = resolution.v || 16;
            const uMin = this.domain.u?.min || 0;
            const uMax = this.domain.u?.max || 2 * Math.PI;
            const vMin = this.domain.v?.min || 0;
            const vMax = this.domain.v?.max || Math.PI;

            for (let i = 0; i < uSteps; i++) {
                for (let j = 0; j < vSteps; j++) {
                    const u = uMin + (uMax - uMin) * i / uSteps;
                    const v = vMin + (vMax - vMin) * j / vSteps;
                    coords.push({ u, v, indexU: i, indexV: j });
                }
            }
        }

        return coords;
    }
}
