import { ManifoldDefinition } from '../core/ManifoldDefinition.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * T² - Torus manifold
 */
export class Torus extends ManifoldDefinition {
    constructor() {
        super({
            id: 'torus',
            name: 'T² (Torus)',
            description: 'A torus (donut shape) with major radius R and minor radius r.',
            type: 'surface',
            parameterDefs: [
                {
                    name: 'R',
                    displayName: 'Major Radius (R)',
                    defaultNum: 3,
                    defaultDen: 1,
                    min: 0.5,
                    max: 10,
                    description: 'Distance from center to tube center'
                },
                {
                    name: 'r',
                    displayName: 'Minor Radius (r)',
                    defaultNum: 1,
                    defaultDen: 1,
                    min: 0.1,
                    max: 5,
                    description: 'Radius of the tube'
                }
            ],
            domain: {
                u: { min: 0, max: 2 * Math.PI },
                v: { min: 0, max: 2 * Math.PI }
            },
            defaultResolution: {
                u: 32,
                v: 16
            }
        });
    }

    computePoint(paramValues, coords) {
        const R = FractionUtils.toFloat(paramValues.R);
        const r = FractionUtils.toFloat(paramValues.r);
        const u = coords.u;
        const v = coords.v;

        return {
            x: (R + r * Math.cos(v)) * Math.cos(u),
            y: (R + r * Math.cos(v)) * Math.sin(u),
            z: r * Math.sin(v)
        };
    }

    computeTangent(paramValues, coords, direction) {
        const R = FractionUtils.toFloat(paramValues.R);
        const r = FractionUtils.toFloat(paramValues.r);
        const u = coords.u;
        const v = coords.v;

        if (direction === 'u') {
            return {
                x: -(R + r * Math.cos(v)) * Math.sin(u),
                y: (R + r * Math.cos(v)) * Math.cos(u),
                z: 0
            };
        } else if (direction === 'v') {
            return {
                x: -r * Math.sin(v) * Math.cos(u),
                y: -r * Math.sin(v) * Math.sin(u),
                z: r * Math.cos(v)
            };
        }

        return { x: 0, y: 0, z: 0 };
    }

    getFormulas() {
        return [
            {
                variable: 'x',
                formula: '(R + r * cos(v)) * cos(u)',
                latex: 'x = (R + r \\cos(v)) \\cos(u)'
            },
            {
                variable: 'y',
                formula: '(R + r * cos(v)) * sin(u)',
                latex: 'y = (R + r \\cos(v)) \\sin(u)'
            },
            {
                variable: 'z',
                formula: 'r * sin(v)',
                latex: 'z = r \\sin(v)'
            }
        ];
    }

    validateParameters(paramValues) {
        const result = super.validateParameters(paramValues);

        // Additional constraint: R should be greater than r for proper torus
        const R = FractionUtils.toFloat(paramValues.R);
        const r = FractionUtils.toFloat(paramValues.r);

        if (R <= r) {
            result.errors.push('Major radius R must be greater than minor radius r');
            result.valid = false;
        }

        return result;
    }
}
