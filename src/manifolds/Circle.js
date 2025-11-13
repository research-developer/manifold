import { ManifoldDefinition } from '../core/ManifoldDefinition.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * S¹ - Circle manifold
 */
export class Circle extends ManifoldDefinition {
    constructor() {
        super({
            id: 'circle',
            name: 'S¹ (Circle)',
            description: 'A circle embedded in 3D space. Parameters control the radius.',
            type: 'curve',
            parameterDefs: [
                {
                    name: 'R',
                    displayName: 'Radius (R)',
                    defaultNum: 2,
                    defaultDen: 1,
                    min: 0.1,
                    max: 10,
                    description: 'Radius of the circle'
                }
            ],
            domain: {
                u: { min: 0, max: 2 * Math.PI }
            },
            defaultResolution: {
                u: 64
            }
        });
    }

    computePoint(paramValues, coords) {
        const R = FractionUtils.toFloat(paramValues.R);
        const u = coords.u;

        return {
            x: R * Math.cos(u),
            y: R * Math.sin(u),
            z: 0
        };
    }

    computeTangent(paramValues, coords, direction) {
        if (direction !== 'u') return { x: 0, y: 0, z: 0 };

        const R = FractionUtils.toFloat(paramValues.R);
        const u = coords.u;

        return {
            x: -R * Math.sin(u),
            y: R * Math.cos(u),
            z: 0
        };
    }

    getFormulas() {
        return [
            {
                variable: 'x',
                formula: 'R * cos(u)',
                latex: 'x = R \\cos(u)'
            },
            {
                variable: 'y',
                formula: 'R * sin(u)',
                latex: 'y = R \\sin(u)'
            },
            {
                variable: 'z',
                formula: '0',
                latex: 'z = 0'
            }
        ];
    }
}
