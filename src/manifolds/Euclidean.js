import { ManifoldDefinition } from '../core/ManifoldDefinition.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * ℝⁿ - Euclidean space (n = 1, 2, 3)
 */
export class Euclidean extends ManifoldDefinition {
    constructor() {
        super({
            id: 'euclidean',
            name: 'ℝⁿ (Euclidean Space)',
            description: 'Euclidean space visualized as a grid. Configure dimension (1, 2, or 3) and bounds.',
            type: 'surface',
            parameterDefs: [
                {
                    name: 'dim',
                    displayName: 'Dimension (n)',
                    defaultNum: 2,
                    defaultDen: 1,
                    min: 1,
                    max: 3,
                    description: 'Dimension of the space (1, 2, or 3)'
                },
                {
                    name: 'size',
                    displayName: 'Grid Size',
                    defaultNum: 4,
                    defaultDen: 1,
                    min: 1,
                    max: 10,
                    description: 'Size of the bounding box'
                }
            ],
            domain: {
                u: { min: -1, max: 1 },
                v: { min: -1, max: 1 }
            },
            defaultResolution: {
                u: 16,
                v: 16
            }
        });
    }

    computePoint(paramValues, coords) {
        const dim = Math.round(FractionUtils.toFloat(paramValues.dim));
        const size = FractionUtils.toFloat(paramValues.size);
        const u = coords.u * size;
        const v = coords.v * size;

        if (dim === 1) {
            // ℝ¹ - line
            return { x: u, y: 0, z: 0 };
        } else if (dim === 2) {
            // ℝ² - plane
            return { x: u, y: v, z: 0 };
        } else {
            // ℝ³ - 3D grid (visualize as a plane for now, could be extended)
            return { x: u, y: v, z: 0 };
        }
    }

    generateSamplingCoordinates(resolution) {
        const coords = [];
        const uSteps = resolution.u || 16;
        const vSteps = resolution.v || 16;
        const uMin = this.domain.u.min;
        const uMax = this.domain.u.max;
        const vMin = this.domain.v.min;
        const vMax = this.domain.v.max;

        for (let i = 0; i < uSteps; i++) {
            for (let j = 0; j < vSteps; j++) {
                const u = uMin + (uMax - uMin) * i / (uSteps - 1);
                const v = vMin + (vMax - vMin) * j / (vSteps - 1);
                coords.push({ u, v, indexU: i, indexV: j });
            }
        }

        return coords;
    }

    getFormulas() {
        return [
            {
                variable: 'ℝ¹',
                formula: 'x = u, y = 0, z = 0',
                latex: 'x = u, y = 0, z = 0'
            },
            {
                variable: 'ℝ²',
                formula: 'x = u, y = v, z = 0',
                latex: 'x = u, y = v, z = 0'
            },
            {
                variable: 'ℝ³',
                formula: '(x, y, z) ∈ ℝ³',
                latex: '(x, y, z) \\in \\mathbb{R}^3'
            }
        ];
    }
}
