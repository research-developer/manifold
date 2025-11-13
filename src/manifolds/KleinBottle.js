import { ManifoldDefinition } from '../core/ManifoldDefinition.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * Klein Bottle manifold (immersed in 3D)
 */
export class KleinBottle extends ManifoldDefinition {
    constructor() {
        super({
            id: 'klein',
            name: 'Klein Bottle',
            description: 'A non-orientable surface embedded in 3D space (with self-intersection).',
            type: 'surface',
            parameterDefs: [
                {
                    name: 'a',
                    displayName: 'Scale (a)',
                    defaultNum: 2,
                    defaultDen: 1,
                    min: 0.5,
                    max: 5,
                    description: 'Scale factor for the Klein bottle'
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
        const a = FractionUtils.toFloat(paramValues.a);
        const u = coords.u;
        const v = coords.v;

        // Figure-8 immersion of Klein bottle
        const r = 4 * (1 - Math.cos(u) / 2);

        let x, y, z;

        if (u < Math.PI) {
            x = a * (6 * Math.cos(u) * (1 + Math.sin(u)) + r * Math.cos(v + Math.PI));
            y = a * (16 * Math.sin(u));
            z = a * (r * Math.sin(v));
        } else {
            x = a * (6 * Math.cos(u) * (1 + Math.sin(u)) + r * Math.cos(u) * Math.cos(v));
            y = a * (16 * Math.sin(u));
            z = a * (r * Math.sin(u) * Math.cos(v));
        }

        // Normalize scale
        const scale = 0.1;
        return {
            x: x * scale,
            y: y * scale,
            z: z * scale
        };
    }

    getFormulas() {
        return [
            {
                variable: 'x',
                formula: 'a * (6*cos(u)*(1+sin(u)) + r*cos(v+π)) [u < π]',
                latex: 'x = a(6\\cos(u)(1+\\sin(u)) + r\\cos(v+\\pi))'
            },
            {
                variable: 'y',
                formula: 'a * 16 * sin(u)',
                latex: 'y = 16a\\sin(u)'
            },
            {
                variable: 'z',
                formula: 'a * r * sin(v) [u < π]',
                latex: 'z = ar\\sin(v)'
            }
        ];
    }
}
