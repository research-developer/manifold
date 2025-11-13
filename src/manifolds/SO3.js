import { ManifoldDefinition } from '../core/ManifoldDefinition.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * SO(3) - Rotation group visualization
 * Visualized by showing a rotating coordinate frame
 */
export class SO3 extends ManifoldDefinition {
    constructor() {
        super({
            id: 'so3',
            name: 'SO(3) (Rotations)',
            description: 'Special orthogonal group - 3D rotations visualized via Euler angles acting on a cube.',
            type: 'transformation',
            parameterDefs: [
                {
                    name: 'alpha',
                    displayName: 'α (roll)',
                    defaultNum: 1,
                    defaultDen: 4,
                    min: 0,
                    max: 2,
                    description: 'Roll angle as fraction of π'
                },
                {
                    name: 'beta',
                    displayName: 'β (pitch)',
                    defaultNum: 1,
                    defaultDen: 6,
                    min: 0,
                    max: 2,
                    description: 'Pitch angle as fraction of π'
                },
                {
                    name: 'gamma',
                    displayName: 'γ (yaw)',
                    defaultNum: 1,
                    defaultDen: 3,
                    min: 0,
                    max: 2,
                    description: 'Yaw angle as fraction of π'
                }
            ],
            domain: {},
            defaultResolution: {}
        });
    }

    computePoint(paramValues, coords) {
        // SO(3) doesn't compute points in the traditional sense
        // Instead, we'll generate points of a cube and rotate them
        const alpha = FractionUtils.toFloat(paramValues.alpha) * Math.PI;
        const beta = FractionUtils.toFloat(paramValues.beta) * Math.PI;
        const gamma = FractionUtils.toFloat(paramValues.gamma) * Math.PI;

        // Cube vertex from coords
        const size = 1;
        const x0 = coords.x || 0;
        const y0 = coords.y || 0;
        const z0 = coords.z || 0;

        // Apply Euler angle rotations (Z-Y-X convention)
        // Rotation matrices
        const ca = Math.cos(alpha);
        const sa = Math.sin(alpha);
        const cb = Math.cos(beta);
        const sb = Math.sin(beta);
        const cg = Math.cos(gamma);
        const sg = Math.sin(gamma);

        // Combined rotation matrix
        const x = x0 * (ca * cb) + y0 * (ca * sb * sg - sa * cg) + z0 * (ca * sb * cg + sa * sg);
        const y = x0 * (sa * cb) + y0 * (sa * sb * sg + ca * cg) + z0 * (sa * sb * cg - ca * sg);
        const z = x0 * (-sb) + y0 * (cb * sg) + z0 * (cb * cg);

        return { x, y, z };
    }

    generateSamplingCoordinates(resolution) {
        // Generate vertices of a cube
        const coords = [];
        const size = 1;

        for (let i = -1; i <= 1; i += 2) {
            for (let j = -1; j <= 1; j += 2) {
                for (let k = -1; k <= 1; k += 2) {
                    coords.push({
                        x: i * size,
                        y: j * size,
                        z: k * size,
                        index: coords.length
                    });
                }
            }
        }

        // Add some edges for visualization
        const edgePoints = [
            { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 },
            { x: -1, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }, { x: 0, y: 0, z: -1 }
        ];

        for (const point of edgePoints) {
            coords.push({
                ...point,
                index: coords.length
            });
        }

        return coords;
    }

    getFormulas() {
        return [
            {
                variable: 'rotation',
                formula: 'Euler angles (α, β, γ)',
                latex: 'R(\\alpha, \\beta, \\gamma)'
            }
        ];
    }
}
