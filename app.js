/**
 * Interactive Game Table - Main Application
 * Handles hotspot rendering, tooltip display, and user interactions
 */

// Set to true for production to hide the editor toggle button
const PRODUCTION_MODE = true;

class InteractiveImageMap {
    constructor() {
        // DOM elements
        this.container = document.getElementById('app-container');
        this.imageContainer = document.getElementById('image-container');
        this.imageWrapper = document.getElementById('image-wrapper');
        this.image = document.getElementById('game-image');
        this.overlay = document.getElementById('hotspot-overlay');
        this.tooltip = document.getElementById('tooltip');
        this.tooltipTitle = this.tooltip.querySelector('.tooltip-title');
        this.tooltipDescription = this.tooltip.querySelector('.tooltip-description');
        this.zoomIndicator = document.getElementById('zoom-indicator');

        // State
        this.config = null;
        this.lockedHotspot = null;
        this.isEditorMode = false;

        // Zoom state
        this.zoom = 1;
        this.minZoom = 1;
        this.maxZoom = 5;
        this.zoomStep = 0.15;
        this.panX = 0;
        this.panY = 0;
        this.isPanning = false;
        this.lastPanX = 0;
        this.lastPanY = 0;
        this.zoomIndicatorTimeout = null;

        // Bind methods
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleResize = this.handleResize.bind(this);
        this.handleDocumentClick = this.handleDocumentClick.bind(this);
        this.handleWheel = this.handleWheel.bind(this);
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
        this.handlePan = this.handlePan.bind(this);

        // Initialize
        this.init();
    }

    async init() {
        try {
            await this.loadConfig();
            this.updatePageTitle();
            this.setupEventListeners();
            this.renderHotspots();
            this.updateOverlaySize();
        } catch (error) {
            console.error('Failed to initialize Interactive Image Map:', error);
        }
    }

    updatePageTitle() {
        // Set page title from config
        if (this.config && this.config.tableInfo && this.config.tableInfo.title) {
            const title = this.config.tableInfo.title;

            // Update h1 header
            const pageTitle = document.getElementById('page-title');
            if (pageTitle) {
                pageTitle.textContent = title;
            }

            // Update browser tab title
            document.title = title;
        }
    }

    async loadConfig() {
        try {
            console.log('Loading config...');
            const response = await fetch('config.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            this.config = await response.json();
            console.log('Config loaded successfully:', this.config);
        } catch (error) {
            console.error('Failed to load config:', error);
            // Create empty config if load fails
            this.config = { tableInfo: {}, tooltips: {}, hotspots: [] };
        }
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', this.handleResize);

        // Image load
        this.image.addEventListener('load', () => {
            this.updateOverlaySize();
            this.renderHotspots();
        });

        // Mouse move for tooltip positioning
        document.addEventListener('mousemove', this.handleMouseMove);

        // Document click for unlocking tooltip
        document.addEventListener('click', this.handleDocumentClick);

        // Touch events for mobile
        document.addEventListener('touchstart', this.handleDocumentClick, { passive: true });

        // Zoom with scroll wheel
        this.imageContainer.addEventListener('wheel', this.handleWheel, { passive: false });

        // Pan when zoomed in
        this.imageContainer.addEventListener('mousedown', this.handleMouseDown);
        document.addEventListener('mouseup', this.handleMouseUp);
        document.addEventListener('mousemove', this.handlePan);

        // Reset zoom on double-click
        this.imageContainer.addEventListener('dblclick', () => {
            this.resetZoom();
        });
    }

    handleResize() {
        this.updateOverlaySize();
        this.renderHotspots();
    }

    updateOverlaySize() {
        // Match SVG viewBox to image natural dimensions
        const naturalWidth = this.image.naturalWidth || 1920;
        const naturalHeight = this.image.naturalHeight || 1080;
        this.overlay.setAttribute('viewBox', `0 0 ${naturalWidth} ${naturalHeight}`);
    }

    renderHotspots() {
        if (!this.config || !this.config.hotspots) return;

        // Clear existing hotspots
        const existingPolygons = this.overlay.querySelectorAll('polygon, path');
        existingPolygons.forEach(el => el.remove());

        const naturalWidth = this.image.naturalWidth || 1920;
        const naturalHeight = this.image.naturalHeight || 1080;

        this.config.hotspots.forEach(hotspot => {
            const polygon = this.createPolygon(hotspot, naturalWidth, naturalHeight);
            this.overlay.appendChild(polygon);
        });
    }

    createPolygon(hotspot, imageWidth, imageHeight) {
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');

        // Convert percentage coordinates to absolute pixels
        const points = hotspot.polygon.map(([xPercent, yPercent]) => {
            const x = (xPercent / 100) * imageWidth;
            const y = (yPercent / 100) * imageHeight;
            return `${x},${y}`;
        }).join(' ');

        polygon.setAttribute('points', points);
        polygon.setAttribute('data-hotspot-id', hotspot.id);
        polygon.setAttribute('data-tooltip-id', hotspot.tooltipId);

        // Event listeners
        polygon.addEventListener('mouseenter', (e) => this.handleHotspotEnter(e, hotspot));
        polygon.addEventListener('mouseleave', (e) => this.handleHotspotLeave(e, hotspot));
        polygon.addEventListener('click', (e) => this.handleHotspotClick(e, hotspot));
        polygon.addEventListener('touchend', (e) => this.handleHotspotClick(e, hotspot));

        return polygon;
    }

    handleHotspotEnter(event, hotspot) {
        if (this.isEditorMode) return;
        if (this.lockedHotspot) return; // Don't change tooltip if one is locked

        const polygon = event.target;
        polygon.classList.add('active');

        this.showTooltip(hotspot);
    }

    handleHotspotLeave(event, hotspot) {
        if (this.isEditorMode) return;

        const polygon = event.target;
        polygon.classList.remove('active');

        if (!this.lockedHotspot) {
            this.hideTooltip();
        }
    }

    handleHotspotClick(event, hotspot) {
        if (this.isEditorMode) return;

        event.preventDefault();
        event.stopPropagation();

        const polygon = event.target;
        const isCurrentlyLocked = this.lockedHotspot === hotspot.id;

        // Clear any existing lock
        this.clearLockedState();

        if (isCurrentlyLocked) {
            // Clicking same hotspot again - unlock
            this.hideTooltip();
        } else {
            // Lock to this hotspot
            this.lockedHotspot = hotspot.id;
            polygon.classList.add('locked');
            this.tooltip.classList.add('locked');
            this.showTooltip(hotspot);
        }
    }

    handleDocumentClick(event) {
        // If clicking outside any hotspot, unlock
        if (this.lockedHotspot && !event.target.closest('polygon, path')) {
            this.clearLockedState();
            this.hideTooltip();
        }
    }

    handleMouseMove(event) {
        if (this.tooltip.classList.contains('visible')) {
            this.positionTooltip(event.clientX, event.clientY);
        }
    }

    clearLockedState() {
        if (this.lockedHotspot) {
            const lockedPolygon = this.overlay.querySelector(`[data-hotspot-id="${this.lockedHotspot}"]`);
            if (lockedPolygon) {
                lockedPolygon.classList.remove('locked');
            }
            this.lockedHotspot = null;
            this.tooltip.classList.remove('locked');
        }
    }

    showTooltip(hotspot) {
        const tooltipData = this.config.tooltips[hotspot.tooltipId];
        if (!tooltipData) {
            console.warn(`Tooltip not found for ID: ${hotspot.tooltipId}`);
            return;
        }

        this.tooltipTitle.textContent = tooltipData.title;
        this.tooltipDescription.textContent = tooltipData.description;

        this.tooltip.classList.remove('hidden');
        // Small delay to trigger CSS transition
        requestAnimationFrame(() => {
            this.tooltip.classList.add('visible');
        });
    }

    hideTooltip() {
        this.tooltip.classList.remove('visible');
        setTimeout(() => {
            if (!this.tooltip.classList.contains('visible')) {
                this.tooltip.classList.add('hidden');
            }
        }, 200);
    }

    positionTooltip(mouseX, mouseY) {
        const tooltipRect = this.tooltip.getBoundingClientRect();
        const padding = 15;
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;

        let x = mouseX + padding;
        let y = mouseY + padding;

        // Adjust if tooltip would go off right edge
        if (x + tooltipRect.width > windowWidth - padding) {
            x = mouseX - tooltipRect.width - padding;
        }

        // Adjust if tooltip would go off bottom edge
        if (y + tooltipRect.height > windowHeight - padding) {
            y = mouseY - tooltipRect.height - padding;
        }

        // Ensure tooltip doesn't go off left or top edge
        x = Math.max(padding, x);
        y = Math.max(padding, y);

        this.tooltip.style.left = `${x}px`;
        this.tooltip.style.top = `${y}px`;
    }

    // Zoom handling
    handleWheel(event) {
        event.preventDefault();

        // Get mouse position relative to image container
        const rect = this.imageContainer.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        // Calculate zoom
        const delta = event.deltaY > 0 ? -this.zoomStep : this.zoomStep;
        const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom + delta));

        if (newZoom !== this.zoom) {
            // Calculate the point under the mouse in image coordinates
            const imageX = (mouseX - this.panX) / this.zoom;
            const imageY = (mouseY - this.panY) / this.zoom;

            // Update zoom
            this.zoom = newZoom;

            // Adjust pan to keep the point under the mouse
            this.panX = mouseX - imageX * this.zoom;
            this.panY = mouseY - imageY * this.zoom;

            // Constrain pan
            this.constrainPan();

            // Apply transform
            this.applyTransform();

            // Show zoom indicator
            this.showZoomIndicator();
        }
    }

    handleMouseDown(event) {
        // Only enable panning when zoomed in and not clicking on a hotspot
        if (this.zoom > 1 && !event.target.closest('polygon, path')) {
            this.isPanning = true;
            this.lastPanX = event.clientX;
            this.lastPanY = event.clientY;
            this.imageContainer.style.cursor = 'grabbing';
            event.preventDefault();
        }
    }

    handleMouseUp() {
        if (this.isPanning) {
            this.isPanning = false;
            this.imageContainer.style.cursor = this.zoom > 1 ? 'grab' : 'default';
        }
    }

    handlePan(event) {
        if (!this.isPanning) return;

        const deltaX = event.clientX - this.lastPanX;
        const deltaY = event.clientY - this.lastPanY;

        this.panX += deltaX;
        this.panY += deltaY;

        this.lastPanX = event.clientX;
        this.lastPanY = event.clientY;

        // Constrain pan
        this.constrainPan();

        // Apply transform
        this.applyTransform();
    }

    constrainPan() {
        if (this.zoom <= 1) {
            this.panX = 0;
            this.panY = 0;
            return;
        }

        const rect = this.imageContainer.getBoundingClientRect();
        const wrapperWidth = this.imageWrapper.offsetWidth * this.zoom;
        const wrapperHeight = this.imageWrapper.offsetHeight * this.zoom;

        // Calculate max pan amounts
        const maxPanX = Math.max(0, (wrapperWidth - rect.width) / 2);
        const maxPanY = Math.max(0, (wrapperHeight - rect.height) / 2);

        // Constrain
        this.panX = Math.max(-maxPanX, Math.min(maxPanX, this.panX));
        this.panY = Math.max(-maxPanY, Math.min(maxPanY, this.panY));
    }

    applyTransform() {
        this.imageWrapper.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoom})`;
        this.imageContainer.style.cursor = this.zoom > 1 ? 'grab' : 'default';
    }

    resetZoom() {
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
        this.applyTransform();
        this.showZoomIndicator();
    }

    showZoomIndicator() {
        const percentage = Math.round(this.zoom * 100);
        this.zoomIndicator.textContent = `${percentage}%`;
        this.zoomIndicator.classList.add('visible');

        // Clear existing timeout
        if (this.zoomIndicatorTimeout) {
            clearTimeout(this.zoomIndicatorTimeout);
        }

        // Hide after delay
        this.zoomIndicatorTimeout = setTimeout(() => {
            this.zoomIndicator.classList.remove('visible');
        }, 1500);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new InteractiveImageMap();
    console.log('Main app initialized');
});

// Export for external access
window.InteractiveImageMap = InteractiveImageMap;
