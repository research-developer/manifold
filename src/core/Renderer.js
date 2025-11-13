import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MathUtils } from '../utils/MathUtils.js';

/**
 * Handles all Three.js rendering and 3D interaction
 */
export class Renderer {
    constructor(canvas, stateManager) {
        this.canvas = canvas;
        this.stateManager = stateManager;

        // Three.js components
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        // Geometry objects
        this.surfaceMesh = null;
        this.anchorPoints = [];
        this.anchorGroup = new THREE.Group();
        this.selectedAnchor = null;
        this.handles = new THREE.Group();

        // Morphing state
        this.isMorphing = false;
        this.morphStartTime = 0;
        this.morphDuration = 500; // milliseconds
        this.morphFromAnchors = [];
        this.morphToAnchors = [];

        // Interaction state
        this.isDragging = false;
        this.draggedAnchor = null;
        this.dragPlane = new THREE.Plane();
        this.dragOffset = new THREE.Vector3();

        this.init();
        this.setupEventListeners();
    }

    /**
     * Initialize Three.js scene
     */
    init() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);

        // Camera
        const aspect = this.canvas.clientWidth / this.canvas.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
        this.camera.position.set(5, 5, 5);
        this.camera.lookAt(0, 0, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true
        });
        this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Controls
        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight1.position.set(5, 5, 5);
        this.scene.add(directionalLight1);

        const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
        directionalLight2.position.set(-5, -5, -5);
        this.scene.add(directionalLight2);

        // Add anchor group to scene
        this.scene.add(this.anchorGroup);
        this.scene.add(this.handles);

        // Axes helper
        const axesHelper = new THREE.AxesHelper(5);
        this.scene.add(axesHelper);

        // Grid helper
        const gridHelper = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
        this.scene.add(gridHelper);

        // Start render loop
        this.animate();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
        this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));

        // Window resize
        window.addEventListener('resize', this.onWindowResize.bind(this));

        // State manager events
        this.stateManager.on('manifoldChanged', () => this.updateGeometry());
        this.stateManager.on('parametersChanged', () => {
            if (this.stateManager.autoUpdate) {
                this.startMorph();
            }
        });
        this.stateManager.on('resolutionChanged', () => this.updateGeometry());
        this.stateManager.on('needsMorph', () => this.startMorph());
        this.stateManager.on('geometryReset', () => this.updateGeometry());
    }

    /**
     * Update geometry from current manifold instance
     */
    updateGeometry(skipMorph = false) {
        const instance = this.stateManager.getCurrentInstance();
        if (!instance) return;

        const anchors = instance.getAnchors();

        if (skipMorph || !this.surfaceMesh) {
            // Direct update without morphing
            this.rebuildGeometry(anchors);
        } else {
            // Setup for morphing
            this.morphFromAnchors = this.getCurrentAnchorPositions();
            this.morphToAnchors = anchors;
            this.startMorph();
        }
    }

    /**
     * Rebuild surface and anchor geometry
     */
    rebuildGeometry(anchors) {
        // Remove old geometry
        if (this.surfaceMesh) {
            this.scene.remove(this.surfaceMesh);
            this.surfaceMesh.geometry.dispose();
            this.surfaceMesh.material.dispose();
        }

        // Clear anchor points
        for (const point of this.anchorPoints) {
            this.anchorGroup.remove(point.mesh);
            point.geometry.dispose();
            point.material.dispose();
        }
        this.anchorPoints = [];

        const instance = this.stateManager.getCurrentInstance();
        if (!instance) return;

        const definition = instance.definition;

        // Create surface mesh
        if (definition.type === 'surface') {
            this.createSurfaceMesh(anchors, instance.resolution);
        } else if (definition.type === 'curve') {
            this.createCurveMesh(anchors);
        }

        // Create anchor points
        this.createAnchorPoints(anchors);
    }

    /**
     * Create surface mesh from anchors
     */
    createSurfaceMesh(anchors, resolution) {
        const uSteps = resolution.u || 32;
        const vSteps = resolution.v || 16;

        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const indices = [];
        const normals = [];

        // Vertices
        for (const anchor of anchors) {
            vertices.push(anchor.position.x, anchor.position.y, anchor.position.z);
        }

        // Indices for triangles
        for (let i = 0; i < uSteps - 1; i++) {
            for (let j = 0; j < vSteps - 1; j++) {
                const a = i * vSteps + j;
                const b = (i + 1) * vSteps + j;
                const c = (i + 1) * vSteps + (j + 1);
                const d = i * vSteps + (j + 1);

                indices.push(a, b, d);
                indices.push(b, c, d);
            }
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();

        const material = new THREE.MeshPhongMaterial({
            color: 0x4a9eff,
            side: THREE.DoubleSide,
            flatShading: false,
            transparent: true,
            opacity: 0.8
        });

        this.surfaceMesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.surfaceMesh);
    }

    /**
     * Create curve mesh from anchors
     */
    createCurveMesh(anchors) {
        const points = anchors.map(a => new THREE.Vector3(a.position.x, a.position.y, a.position.z));
        const geometry = new THREE.BufferGeometry().setFromPoints(points);

        const material = new THREE.LineBasicMaterial({
            color: 0x4a9eff,
            linewidth: 3
        });

        this.surfaceMesh = new THREE.Line(geometry, material);
        this.scene.add(this.surfaceMesh);
    }

    /**
     * Create anchor point meshes
     */
    createAnchorPoints(anchors) {
        for (const anchor of anchors) {
            const geometry = new THREE.SphereGeometry(0.05, 8, 8);
            const material = new THREE.MeshBasicMaterial({
                color: 0xffff00
            });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(anchor.position.x, anchor.position.y, anchor.position.z);
            mesh.userData.anchorIndex = anchor.index;

            this.anchorGroup.add(mesh);
            this.anchorPoints.push({
                mesh,
                geometry,
                material,
                anchor
            });
        }
    }

    /**
     * Start morphing animation
     */
    startMorph() {
        if (!this.surfaceMesh) {
            this.updateGeometry(true);
            return;
        }

        const instance = this.stateManager.getCurrentInstance();
        if (!instance) return;

        this.morphFromAnchors = this.getCurrentAnchorPositions();
        this.morphToAnchors = instance.getAnchors();
        this.isMorphing = true;
        this.morphStartTime = performance.now();
    }

    /**
     * Get current anchor positions
     */
    getCurrentAnchorPositions() {
        return this.anchorPoints.map(ap => ({
            ...ap.anchor,
            position: { ...ap.anchor.position }
        }));
    }

    /**
     * Update morphing
     */
    updateMorph() {
        if (!this.isMorphing) return;

        const elapsed = performance.now() - this.morphStartTime;
        const t = Math.min(elapsed / this.morphDuration, 1);
        const easedT = MathUtils.easeInOutCubic(t);

        // Interpolate positions
        for (let i = 0; i < this.anchorPoints.length; i++) {
            const from = this.morphFromAnchors[i];
            const to = this.morphToAnchors[i];
            const point = this.anchorPoints[i];

            if (from && to && point) {
                const x = MathUtils.lerp(from.position.x, to.position.x, easedT);
                const y = MathUtils.lerp(from.position.y, to.position.y, easedT);
                const z = MathUtils.lerp(from.position.z, to.position.z, easedT);

                point.mesh.position.set(x, y, z);
                point.anchor.position = { x, y, z };
            }
        }

        // Update surface mesh
        if (this.surfaceMesh) {
            const positions = this.surfaceMesh.geometry.attributes.position;
            for (let i = 0; i < this.anchorPoints.length; i++) {
                const point = this.anchorPoints[i];
                positions.setXYZ(i, point.mesh.position.x, point.mesh.position.y, point.mesh.position.z);
            }
            positions.needsUpdate = true;
            this.surfaceMesh.geometry.computeVertexNormals();
        }

        if (t >= 1) {
            this.isMorphing = false;
        }
    }

    /**
     * Mouse move handler
     */
    onMouseMove(event) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        if (this.isDragging && this.draggedAnchor) {
            this.handleDrag();
        } else {
            this.handleHover();
        }
    }

    /**
     * Mouse down handler
     */
    onMouseDown(event) {
        if (event.button !== 0) return;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.anchorGroup.children);

        if (intersects.length > 0) {
            event.preventDefault();
            this.controls.enabled = false;

            const anchorMesh = intersects[0].object;
            const anchorIndex = anchorMesh.userData.anchorIndex;

            this.isDragging = true;
            this.draggedAnchor = this.anchorPoints[anchorIndex];

            // Setup drag plane (perpendicular to camera)
            const cameraDirection = new THREE.Vector3();
            this.camera.getWorldDirection(cameraDirection);
            this.dragPlane.setFromNormalAndCoplanarPoint(
                cameraDirection,
                anchorMesh.position
            );

            // Select anchor
            this.selectAnchor(anchorIndex);
        }
    }

    /**
     * Mouse up handler
     */
    onMouseUp(event) {
        if (this.isDragging) {
            this.isDragging = false;
            this.draggedAnchor = null;
            this.controls.enabled = true;
        }
    }

    /**
     * Handle dragging
     */
    handleDrag() {
        if (!this.draggedAnchor) return;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersectPoint = new THREE.Vector3();

        if (this.raycaster.ray.intersectPlane(this.dragPlane, intersectPoint)) {
            const instance = this.stateManager.getCurrentInstance();
            const mode = this.stateManager.interactionMode;

            if (mode === 'freeform') {
                // Free-form: directly move anchor
                const oldPos = this.draggedAnchor.anchor.position;
                const displacement = {
                    x: intersectPoint.x - oldPos.x,
                    y: intersectPoint.y - oldPos.y,
                    z: intersectPoint.z - oldPos.z
                };

                instance.applyDeformation(this.draggedAnchor.anchor.index, displacement);

                this.draggedAnchor.mesh.position.copy(intersectPoint);
                this.draggedAnchor.anchor.position = {
                    x: intersectPoint.x,
                    y: intersectPoint.y,
                    z: intersectPoint.z
                };

                // Update surface mesh
                this.updateSurfaceMeshPositions();
            } else if (mode === 'parametric') {
                // Parametric: solve for parameters (simplified for MVP)
                // For now, just show where it would move
                this.draggedAnchor.mesh.position.copy(intersectPoint);
            }
        }
    }

    /**
     * Handle hover highlighting
     */
    handleHover() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.anchorGroup.children);

        // Reset all colors except selected
        for (const point of this.anchorPoints) {
            if (point.anchor.selected) {
                point.material.color.set(0xff0000);
            } else {
                point.material.color.set(0xffff00);
            }
        }

        // Highlight hovered
        if (intersects.length > 0) {
            const anchorMesh = intersects[0].object;
            const anchorIndex = anchorMesh.userData.anchorIndex;
            const point = this.anchorPoints[anchorIndex];

            if (!point.anchor.selected) {
                point.material.color.set(0xffaa00);
            }

            this.canvas.style.cursor = 'pointer';
        } else {
            this.canvas.style.cursor = 'default';
        }
    }

    /**
     * Select an anchor
     */
    selectAnchor(index) {
        // Deselect previous
        if (this.selectedAnchor !== null) {
            const prevPoint = this.anchorPoints[this.selectedAnchor];
            if (prevPoint) {
                prevPoint.anchor.selected = false;
                prevPoint.material.color.set(0xffff00);
            }
        }

        // Select new
        this.selectedAnchor = index;
        const point = this.anchorPoints[index];
        if (point) {
            point.anchor.selected = true;
            point.material.color.set(0xff0000);

            // Emit event
            this.stateManager.emit('anchorSelected', {
                anchor: point.anchor,
                instance: this.stateManager.getCurrentInstance()
            });
        }
    }

    /**
     * Update surface mesh vertex positions
     */
    updateSurfaceMeshPositions() {
        if (!this.surfaceMesh) return;

        const positions = this.surfaceMesh.geometry.attributes.position;
        for (let i = 0; i < this.anchorPoints.length; i++) {
            const point = this.anchorPoints[i];
            positions.setXYZ(i, point.mesh.position.x, point.mesh.position.y, point.mesh.position.z);
        }
        positions.needsUpdate = true;
        this.surfaceMesh.geometry.computeVertexNormals();
    }

    /**
     * Window resize handler
     */
    onWindowResize() {
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    }

    /**
     * Animation loop
     */
    animate() {
        requestAnimationFrame(this.animate.bind(this));

        this.controls.update();

        if (this.isMorphing) {
            this.updateMorph();
        }

        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Clean up
     */
    dispose() {
        this.renderer.dispose();
        this.controls.dispose();
        // Clean up geometries and materials...
    }
}
