import Fraction from 'fraction.js';
import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * UI component for parameter controls
 */
export class ParameterPanel {
    constructor(containerElement, stateManager) {
        this.container = containerElement;
        this.stateManager = stateManager;
        this.parameterElements = new Map();

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.stateManager.on('manifoldChanged', () => this.render());
        this.stateManager.on('parametersChanged', () => this.updateDisplay());
    }

    render() {
        this.container.innerHTML = '';
        this.parameterElements.clear();

        const instance = this.stateManager.getCurrentInstance();
        if (!instance) return;

        const definition = instance.definition;

        for (const paramDef of definition.parameterDefs) {
            const paramValue = instance.getParameter(paramDef.name);
            const paramElement = this.createParameterElement(paramDef, paramValue);
            this.container.appendChild(paramElement);
            this.parameterElements.set(paramDef.name, paramElement);
        }
    }

    createParameterElement(paramDef, paramValue) {
        const item = document.createElement('div');
        item.className = 'parameter-item';
        item.dataset.paramName = paramDef.name;

        // Label
        const label = document.createElement('div');
        label.className = 'parameter-label';
        label.textContent = paramDef.displayName || paramDef.name;
        item.appendChild(label);

        // Fraction inputs
        const fractionDiv = document.createElement('div');
        fractionDiv.className = 'parameter-fraction';

        const numInput = document.createElement('input');
        numInput.type = 'number';
        numInput.value = paramValue.s * paramValue.n;
        numInput.dataset.type = 'numerator';
        numInput.addEventListener('change', (e) => this.handleParameterChange(paramDef.name, e));

        const divider = document.createElement('div');
        divider.className = 'parameter-fraction-divider';
        divider.textContent = '/';

        const denInput = document.createElement('input');
        denInput.type = 'number';
        denInput.value = paramValue.d;
        denInput.min = '1';
        denInput.dataset.type = 'denominator';
        denInput.addEventListener('change', (e) => this.handleParameterChange(paramDef.name, e));

        fractionDiv.appendChild(numInput);
        fractionDiv.appendChild(divider);
        fractionDiv.appendChild(denInput);
        item.appendChild(fractionDiv);

        // Decimal display
        const decimal = document.createElement('div');
        decimal.className = 'parameter-decimal';
        decimal.textContent = `≈ ${FractionUtils.toDecimal(paramValue, 4)}`;
        item.appendChild(decimal);

        // Controls
        const controls = document.createElement('div');
        controls.className = 'parameter-controls';

        const incNumBtn = document.createElement('button');
        incNumBtn.textContent = 'Num +';
        incNumBtn.addEventListener('click', () => this.incrementParameter(paramDef.name, 'numerator', 1));

        const decNumBtn = document.createElement('button');
        decNumBtn.textContent = 'Num -';
        decNumBtn.addEventListener('click', () => this.incrementParameter(paramDef.name, 'numerator', -1));

        const incDenBtn = document.createElement('button');
        incDenBtn.textContent = 'Den +';
        incDenBtn.addEventListener('click', () => this.incrementParameter(paramDef.name, 'denominator', 1));

        const decDenBtn = document.createElement('button');
        decDenBtn.textContent = 'Den -';
        decDenBtn.addEventListener('click', () => this.incrementParameter(paramDef.name, 'denominator', -1));

        controls.appendChild(incNumBtn);
        controls.appendChild(decNumBtn);
        controls.appendChild(incDenBtn);
        controls.appendChild(decDenBtn);
        item.appendChild(controls);

        return item;
    }

    handleParameterChange(paramName, event) {
        const item = this.parameterElements.get(paramName);
        if (!item) return;

        const numInput = item.querySelector('input[data-type="numerator"]');
        const denInput = item.querySelector('input[data-type="denominator"]');

        const num = parseInt(numInput.value) || 0;
        const den = parseInt(denInput.value) || 1;

        if (den === 0) {
            alert('Denominator cannot be zero');
            denInput.value = 1;
            return;
        }

        const fraction = new Fraction(num, den);
        this.stateManager.updateParameter(paramName, fraction);

        // Update decimal display
        const decimal = item.querySelector('.parameter-decimal');
        decimal.textContent = `≈ ${FractionUtils.toDecimal(fraction, 4)}`;
    }

    incrementParameter(paramName, type, delta) {
        const instance = this.stateManager.getCurrentInstance();
        if (!instance) return;

        const currentValue = instance.getParameter(paramName);
        let num = currentValue.s * currentValue.n;
        let den = currentValue.d;

        if (type === 'numerator') {
            num += delta;
        } else if (type === 'denominator') {
            den += delta;
            if (den < 1) den = 1;
        }

        const fraction = new Fraction(num, den);
        this.stateManager.updateParameter(paramName, fraction);

        // Update inputs
        const item = this.parameterElements.get(paramName);
        if (item) {
            const numInput = item.querySelector('input[data-type="numerator"]');
            const denInput = item.querySelector('input[data-type="denominator"]');
            numInput.value = fraction.s * fraction.n;
            denInput.value = fraction.d;

            const decimal = item.querySelector('.parameter-decimal');
            decimal.textContent = `≈ ${FractionUtils.toDecimal(fraction, 4)}`;
        }
    }

    updateDisplay() {
        const instance = this.stateManager.getCurrentInstance();
        if (!instance) return;

        for (const [paramName, item] of this.parameterElements.entries()) {
            const paramValue = instance.getParameter(paramName);
            if (!paramValue) continue;

            const numInput = item.querySelector('input[data-type="numerator"]');
            const denInput = item.querySelector('input[data-type="denominator"]');
            const decimal = item.querySelector('.parameter-decimal');

            if (numInput) numInput.value = paramValue.s * paramValue.n;
            if (denInput) denInput.value = paramValue.d;
            if (decimal) decimal.textContent = `≈ ${FractionUtils.toDecimal(paramValue, 4)}`;
        }
    }
}
