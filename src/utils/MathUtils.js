/**
 * Mathematical utilities for manifold computations
 */
export class MathUtils {
    /**
     * Easing function for smooth animations
     */
    static easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    /**
     * Linear interpolation
     */
    static lerp(a, b, t) {
        return a + (b - a) * t;
    }

    /**
     * Clamp value between min and max
     */
    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    /**
     * Convert degrees to radians
     */
    static degToRad(degrees) {
        return degrees * Math.PI / 180;
    }

    /**
     * Convert radians to degrees
     */
    static radToDeg(radians) {
        return radians * 180 / Math.PI;
    }

    /**
     * Compute distance between two 3D points
     */
    static distance3D(p1, p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dz = p2.z - p1.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    /**
     * Compute numerical derivative (for tangent approximation)
     */
    static numericalDerivative(func, x, h = 0.001) {
        return (func(x + h) - func(x - h)) / (2 * h);
    }

    /**
     * Simple gradient descent for parameter optimization
     */
    static gradientDescent(costFunc, initialParams, options = {}) {
        const {
            learningRate = 0.01,
            maxIterations = 100,
            tolerance = 1e-6,
            h = 0.001
        } = options;

        let params = [...initialParams];
        let prevCost = costFunc(params);

        for (let i = 0; i < maxIterations; i++) {
            const gradient = [];

            // Compute gradient for each parameter
            for (let j = 0; j < params.length; j++) {
                const paramsCopy = [...params];
                paramsCopy[j] += h;
                const costPlus = costFunc(paramsCopy);
                paramsCopy[j] = params[j] - h;
                const costMinus = costFunc(paramsCopy);
                gradient[j] = (costPlus - costMinus) / (2 * h);
            }

            // Update parameters
            for (let j = 0; j < params.length; j++) {
                params[j] -= learningRate * gradient[j];
            }

            // Check convergence
            const cost = costFunc(params);
            if (Math.abs(prevCost - cost) < tolerance) {
                break;
            }
            prevCost = cost;
        }

        return params;
    }

    /**
     * Falloff function for free-form deformation
     * Returns weight based on distance (0 = far, 1 = at center)
     */
    static falloff(distance, radius) {
        if (distance >= radius) return 0;
        const t = distance / radius;
        // Smooth falloff using cubic
        return 1 - (3 * t * t - 2 * t * t * t);
    }
}
