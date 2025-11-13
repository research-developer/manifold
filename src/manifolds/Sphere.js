import { ManifoldDefinition } from '../core/ManifoldDefinition.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * S² - Sphere manifold
 */
export class Sphere extends ManifoldDefinition {
    constructor() {
        super({
            id: 'sphere',
            name: 'S² (Sphere)',
            description: 'A 2-sphere (standard sphere surface) embedded in 3D space.',
            type: 'surface',
            parameterDefs: [
                {
                    name: 'R',
                    displayName: 'Radius (R)',
                    defaultNum: 2,
                    defaultDen: 1,
                    min: 0.1,
                    max: 10,
                    description: 'Radius of the sphere'
                }
            ],
            domain: {
                u: { min: 0, max: 2 * Math.PI },
                v: { min: 0, max: Math.PI }
            },
            defaultResolution: {
                u: 32,
                v: 16
            }
        });
    }

    computePoint(paramValues, coords) {
        const R = FractionUtils.toFloat(paramValues.R);
        const u = coords.u;
        const v = coords.v;

        return {
            x: R * Math.sin(v) * Math.cos(u),
            y: R * Math.sin(v) * Math.sin(u),
            z: R * Math.cos(v)
        };
    }

    computeTangent(paramValues, coords, direction) {
        const R = FractionUtils.toFloat(paramValues.R);
        const u = coords.u;
        const v = coords.v;

        if (direction === 'u') {
            return {
                x: -R * Math.sin(v) * Math.sin(u),
                y: R * Math.sin(v) * Math.cos(u),
                z: 0
            };
        } else if (direction === 'v') {
            return {
                x: R * Math.cos(v) * Math.cos(u),
                y: R * Math.cos(v) * Math.sin(u),
                z: -R * Math.sin(v)
            };
        }

        return { x: 0, y: 0, z: 0 };
    }

    getFormulas() {
        return [
            {
                variable: 'x',
                formula: 'R * sin(v) * cos(u)',
                latex: 'x = R \\sin(v) \\cos(u)'
            },
            {
                variable: 'y',
                formula: 'R * sin(v) * sin(u)',
                latex: 'y = R \\sin(v) \\sin(u)'
            },
            {
                variable: 'z',
                formula: 'R * cos(v)',
                latex: 'z = R \\cos(v)'
            }
        ];
    }
}
