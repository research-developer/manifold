import { FractionUtils } from '../utils/FractionUtils.js';

/**
 * UI component for displaying anchor details
 */
export class AnchorDetailPanel {
    constructor(containerElement, stateManager) {
        this.container = containerElement;
        this.stateManager = stateManager;

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.stateManager.on('anchorSelected', (data) => {
            this.displayAnchor(data.anchor, data.instance);
        });

        this.stateManager.on('manifoldChanged', () => {
            this.clear();
        });
    }

    clear() {
        this.container.innerHTML = '<p>Select an anchor point to view details</p>';
    }

    displayAnchor(anchor, instance) {
        this.container.innerHTML = '';

        const definition = instance.definition;

        // Anchor index
        this.addInfoItem('Anchor Index', anchor.index.toString());

        // Parametric coordinates
        if (anchor.coords.u !== undefined) {
            this.addInfoItem('u coordinate', anchor.coords.u.toFixed(4));
        }
        if (anchor.coords.v !== undefined) {
            this.addInfoItem('v coordinate', anchor.coords.v.toFixed(4));
        }

        // 3D position
        this.addInfoItem('Position',
            `(${anchor.position.x.toFixed(3)}, ${anchor.position.y.toFixed(3)}, ${anchor.position.z.toFixed(3)})`
        );

        // Formulas section
        const formulasSection = document.createElement('div');
        formulasSection.className = 'formula-section';

        const formulasTitle = document.createElement('h3');
        formulasTitle.textContent = 'Formulas';
        formulasSection.appendChild(formulasTitle);

        const formulas = definition.getFormulas();
        for (const formula of formulas) {
            const formulaItem = document.createElement('div');
            formulaItem.className = 'formula-item';

            const symbolic = document.createElement('div');
            symbolic.className = 'formula-symbolic';
            symbolic.textContent = formula.formula;

            formulaItem.appendChild(symbolic);
            formulasSection.appendChild(formulaItem);
        }

        this.container.appendChild(formulasSection);

        // Parameters section
        const paramsSection = document.createElement('div');
        paramsSection.className = 'formula-section';

        const paramsTitle = document.createElement('h3');
        paramsTitle.textContent = 'Current Parameters';
        paramsSection.appendChild(paramsTitle);

        for (const paramDef of definition.parameterDefs) {
            const paramValue = instance.getParameter(paramDef.name);
            const paramItem = document.createElement('div');
            paramItem.className = 'formula-item';

            const paramText = document.createElement('div');
            paramText.className = 'formula-numeric';
            paramText.textContent = `${paramDef.name} = ${FractionUtils.toString(paramValue)} ≈ ${FractionUtils.toDecimal(paramValue, 4)}`;

            paramItem.appendChild(paramText);
            paramsSection.appendChild(paramItem);
        }

        this.container.appendChild(paramsSection);

        // Numeric substitution
        const numericSection = document.createElement('div');
        numericSection.className = 'formula-section';

        const numericTitle = document.createElement('h3');
        numericTitle.textContent = 'Computed Position';
        numericSection.appendChild(numericTitle);

        const numericItem = document.createElement('div');
        numericItem.className = 'formula-item formula-numeric';
        numericItem.textContent = `x = ${anchor.position.x.toFixed(4)}\ny = ${anchor.position.y.toFixed(4)}\nz = ${anchor.position.z.toFixed(4)}`;

        numericSection.appendChild(numericItem);
        this.container.appendChild(numericSection);

        // Actions
        const actions = document.createElement('div');
        actions.className = 'anchor-actions';

        const editParamsBtn = document.createElement('button');
        editParamsBtn.textContent = 'Edit Parameters';
        editParamsBtn.addEventListener('click', () => {
            // Scroll to parameters panel
            document.getElementById('parameters-container').scrollIntoView({ behavior: 'smooth' });
        });

        const recomputeBtn = document.createElement('button');
        recomputeBtn.textContent = 'Recompute';
        recomputeBtn.addEventListener('click', () => {
            this.stateManager.emit('needsMorph', {});
        });

        actions.appendChild(editParamsBtn);
        actions.appendChild(recomputeBtn);
        this.container.appendChild(actions);
    }

    addInfoItem(label, value) {
        const item = document.createElement('div');
        item.className = 'anchor-info-item';

        const labelElement = document.createElement('div');
        labelElement.className = 'anchor-info-label';
        labelElement.textContent = label;

        const valueElement = document.createElement('div');
        valueElement.className = 'anchor-info-value';
        valueElement.textContent = value;

        item.appendChild(labelElement);
        item.appendChild(valueElement);
        this.container.appendChild(item);
    }
}
