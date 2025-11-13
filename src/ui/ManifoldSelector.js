/**
 * UI component for manifold selection
 */
export class ManifoldSelector {
    constructor(selectElement, descriptionElement, stateManager) {
        this.select = selectElement;
        this.description = descriptionElement;
        this.stateManager = stateManager;

        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        this.select.addEventListener('change', (e) => {
            const manifoldId = e.target.value;
            this.stateManager.setCurrentManifold(manifoldId);
        });

        this.stateManager.on('manifoldChanged', (data) => {
            this.updateDescription(data.manifoldId);
        });
    }

    render() {
        this.select.innerHTML = '';

        const definitions = this.stateManager.getManifoldDefinitions();

        for (const definition of definitions) {
            const option = document.createElement('option');
            option.value = definition.id;
            option.textContent = definition.name;

            if (definition.id === this.stateManager.currentManifoldId) {
                option.selected = true;
            }

            this.select.appendChild(option);
        }

        if (this.stateManager.currentManifoldId) {
            this.updateDescription(this.stateManager.currentManifoldId);
        }
    }

    updateDescription(manifoldId) {
        const definition = this.stateManager.manifoldDefinitions.get(manifoldId);
        if (definition) {
            this.description.textContent = definition.description;
        }
    }
}
