import Fraction from 'fraction.js';

/**
 * Utilities for working with fractions in the manifold system
 */
export class FractionUtils {
    /**
     * Create a Fraction from numerator and denominator
     */
    static create(num, den = 1) {
        return new Fraction(num, den);
    }

    /**
     * Convert fraction to float for rendering
     */
    static toFloat(fraction) {
        if (fraction instanceof Fraction) {
            return fraction.valueOf();
        }
        if (typeof fraction === 'object' && 'num' in fraction && 'den' in fraction) {
            return fraction.num / fraction.den;
        }
        return parseFloat(fraction);
    }

    /**
     * Serialize fraction for storage
     */
    static serialize(fraction) {
        if (fraction instanceof Fraction) {
            return { num: fraction.s * fraction.n, den: fraction.d };
        }
        return fraction;
    }

    /**
     * Deserialize fraction from storage
     */
    static deserialize(obj) {
        if (obj && typeof obj === 'object' && 'num' in obj && 'den' in obj) {
            return new Fraction(obj.num, obj.den);
        }
        return new Fraction(obj);
    }

    /**
     * Format fraction as string (e.g., "3/4" or "5" if denominator is 1)
     */
    static toString(fraction) {
        const frac = fraction instanceof Fraction ? fraction : new Fraction(fraction.num, fraction.den);
        if (frac.d === 1) {
            return `${frac.s * frac.n}`;
        }
        return `${frac.s * frac.n}/${frac.d}`;
    }

    /**
     * Format fraction as decimal string
     */
    static toDecimal(fraction, precision = 6) {
        const value = FractionUtils.toFloat(fraction);
        return value.toFixed(precision);
    }

    /**
     * Interpolate between two fractions
     */
    static interpolate(frac1, frac2, t) {
        const v1 = FractionUtils.toFloat(frac1);
        const v2 = FractionUtils.toFloat(frac2);
        return v1 + (v2 - v1) * t;
    }

    /**
     * Validate fraction (ensure denominator is not zero)
     */
    static isValid(fraction) {
        if (fraction instanceof Fraction) {
            return fraction.d !== 0;
        }
        if (typeof fraction === 'object' && 'den' in fraction) {
            return fraction.den !== 0;
        }
        return true;
    }
}
