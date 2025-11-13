/**
 * UI component for resolution controls
 */
export class ResolutionPanel {
    constructor(containerElement, stateManager) {
        this.container = containerElement;
        this.stateManager = stateManager;

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.stateManager.on('manifoldChanged', () => this.render());
    }

    render() {
        this.container.innerHTML = '';

        const instance = this.stateManager.getCurrentInstance();
        if (!instance) return;

        const definition = instance.definition;

        if (definition.type === 'curve') {
            this.createResolutionControl('u', 'U Steps', instance.resolution.u || 64);
        } else if (definition.type === 'surface') {
            this.createResolutionControl('u', 'U Steps', instance.resolution.u || 32);
            this.createResolutionControl('v', 'V Steps', instance.resolution.v || 16);
        }
    }

    createResolutionControl(name, label, value) {
        const item = document.createElement('div');
        item.className = 'resolution-item';

        const labelElement = document.createElement('label');
        labelElement.textContent = label;
        labelElement.htmlFor = `resolution-${name}`;

        const input = document.createElement('input');
        input.type = 'number';
        input.id = `resolution-${name}`;
        input.min = '4';
        input.max = '128';
        input.value = value;
        input.addEventListener('change', () => {
            const newValue = parseInt(input.value) || 16;
            this.updateResolution(name, newValue);
        });

        item.appendChild(labelElement);
        item.appendChild(input);
        this.container.appendChild(item);
    }

    updateResolution(name, value) {
        const resolution = {};
        resolution[name] = value;
        this.stateManager.updateResolution(resolution);
        this.stateManager.emit('needsMorph', {});
    }
}
