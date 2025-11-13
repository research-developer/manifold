import { StateManager } from './core/StateManager.js';
import { Renderer } from './core/Renderer.js';
import { ManifoldSelector } from './ui/ManifoldSelector.js';
import { ParameterPanel } from './ui/ParameterPanel.js';
import { ResolutionPanel } from './ui/ResolutionPanel.js';
import { AnchorDetailPanel } from './ui/AnchorDetailPanel.js';

// Import manifold definitions
import { Circle } from './manifolds/Circle.js';
import { Sphere } from './manifolds/Sphere.js';
import { Torus } from './manifolds/Torus.js';
import { KleinBottle } from './manifolds/KleinBottle.js';
import { SO3 } from './manifolds/SO3.js';
import { S3 } from './manifolds/S3.js';
import { Euclidean } from './manifolds/Euclidean.js';

/**
 * Main application entry point
 */
class ManifoldVisualizerApp {
    constructor() {
        this.stateManager = new StateManager();
        this.renderer = null;
        this.ui = {};

        this.init();
    }

    init() {
        // Register all manifold definitions
        this.registerManifolds();

        // Load saved state or initialize defaults
        const loaded = this.stateManager.load();
        if (!loaded) {
            this.stateManager.initializeDefaults();
        }

        // Initialize renderer
        const canvas = document.getElementById('canvas');
        this.renderer = new Renderer(canvas, this.stateManager);

        // Initialize UI components
        this.initUI();

        // Set up global controls
        this.setupControls();

        // Initial render
        this.renderer.updateGeometry(true);
    }

    registerManifolds() {
        const manifolds = [
            new Circle(),
            new Sphere(),
            new Torus(),
            new KleinBottle(),
            new SO3(),
            new S3(),
            new Euclidean()
        ];

        for (const manifold of manifolds) {
            this.stateManager.registerManifold(manifold);
        }
    }

    initUI() {
        // Manifold selector
        const selectElement = document.getElementById('manifold-select');
        const descriptionElement = document.getElementById('manifold-description');
        this.ui.manifoldSelector = new ManifoldSelector(
            selectElement,
            descriptionElement,
            this.stateManager
        );

        // Parameter panel
        const parametersContainer = document.getElementById('parameters-list');
        this.ui.parameterPanel = new ParameterPanel(
            parametersContainer,
            this.stateManager
        );

        // Resolution panel
        const resolutionContainer = document.getElementById('resolution-controls');
        this.ui.resolutionPanel = new ResolutionPanel(
            resolutionContainer,
            this.stateManager
        );

        // Anchor detail panel
        const anchorDetailsContainer = document.getElementById('anchor-details');
        this.ui.anchorDetailPanel = new AnchorDetailPanel(
            anchorDetailsContainer,
            this.stateManager
        );

        // Initial render of UI
        this.ui.parameterPanel.render();
        this.ui.resolutionPanel.render();
    }

    setupControls() {
        // Interaction mode radio buttons
        const modeRadios = document.querySelectorAll('input[name="mode"]');
        for (const radio of modeRadios) {
            radio.addEventListener('change', (e) => {
                this.stateManager.setInteractionMode(e.target.value);
            });

            if (radio.value === this.stateManager.interactionMode) {
                radio.checked = true;
            }
        }

        // Auto-update checkbox
        const autoUpdateCheckbox = document.getElementById('auto-update');
        autoUpdateCheckbox.checked = this.stateManager.autoUpdate;
        autoUpdateCheckbox.addEventListener('change', (e) => {
            this.stateManager.setAutoUpdate(e.target.checked);
        });

        // Morph button
        const morphBtn = document.getElementById('morph-btn');
        morphBtn.addEventListener('click', () => {
            this.stateManager.emit('needsMorph', {});
        });

        // Reset button
        const resetBtn = document.getElementById('reset-btn');
        resetBtn.addEventListener('click', () => {
            if (confirm('Reset geometry to parametric form? This will discard any free-form deformations.')) {
                this.stateManager.resetToParametric();
                this.renderer.updateGeometry(true);
            }
        });
    }
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.manifoldApp = new ManifoldVisualizerApp();
    });
} else {
    window.manifoldApp = new ManifoldVisualizerApp();
}
