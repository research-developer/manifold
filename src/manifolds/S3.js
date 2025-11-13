import { ManifoldDefinition } from '../core/ManifoldDefinition.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * S³ - 3-sphere (unit quaternions) with stereographic projection to 3D
 */
export class S3 extends ManifoldDefinition {
    constructor() {
        super({
            id: 's3',
            name: 'S³ (3-Sphere)',
            description: 'A 3-sphere (unit quaternions) visualized via stereographic projection to 3D.',
            type: 'surface',
            parameterDefs: [
                {
                    name: 'scale',
                    displayName: 'Projection Scale',
                    defaultNum: 2,
                    defaultDen: 1,
                    min: 0.5,
                    max: 5,
                    description: 'Scale factor for stereographic projection'
                }
            ],
            domain: {
                u: { min: 0, max: 2 * Math.PI },
                v: { min: 0, max: Math.PI }
            },
            defaultResolution: {
                u: 24,
                v: 12
            }
        });
    }

    computePoint(paramValues, coords) {
        const scale = FractionUtils.toFloat(paramValues.scale);
        const u = coords.u;
        const v = coords.v;

        // Parameterize S³ as nested spheres
        // w = 0.5 for a particular slice (we could parameterize this further)
        const w = 0.5;

        // Compute point on S³
        const x4 = Math.sin(v) * Math.cos(u);
        const y4 = Math.sin(v) * Math.sin(u);
        const z4 = Math.cos(v) * Math.cos(w);
        const w4 = Math.cos(v) * Math.sin(w);

        // Stereographic projection from (0, 0, 0, -1) to 3D
        const denom = 1 - w4;

        if (Math.abs(denom) < 0.001) {
            // Near the projection point
            return { x: 0, y: 0, z: 0 };
        }

        return {
            x: scale * x4 / denom,
            y: scale * y4 / denom,
            z: scale * z4 / denom
        };
    }

    getFormulas() {
        return [
            {
                variable: 'S³',
                formula: '(x, y, z, w) with x² + y² + z² + w² = 1',
                latex: 'x^2 + y^2 + z^2 + w^2 = 1'
            },
            {
                variable: 'projection',
                formula: 'Stereographic: (x, y, z) = scale * (x₄, y₄, z₄) / (1 - w₄)',
                latex: '(x,y,z) = \\frac{s(x_4, y_4, z_4)}{1-w_4}'
            }
        ];
    }
}
