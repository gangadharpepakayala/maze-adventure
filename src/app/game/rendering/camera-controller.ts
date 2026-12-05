import { Container } from 'pixi.js';
import gsap from 'gsap';

export interface CameraBounds {
  worldWidth: number;
  worldHeight: number;
}

export class CameraController {
  private targetContainer: Container;
  private canvasElement: HTMLCanvasElement;
  private bounds: CameraBounds;

  public zoom: number = 1;
  public minZoom: number = 0.55;
  public maxZoom: number = 2.8;

  private isDragging: boolean = false;
  private lastDragPos = { x: 0, y: 0 };
  private lastPinchDist: number | null = null;

  constructor(targetContainer: Container, canvasElement: HTMLCanvasElement, bounds: CameraBounds) {
    this.targetContainer = targetContainer;
    this.canvasElement = canvasElement;
    this.bounds = bounds;
    this.initInteraction();
  }

  public isMobileDevice(): boolean {
    const rect = this.canvasElement.getBoundingClientRect();
    return (
      rect.width <= 768 ||
      (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) ||
      (typeof navigator !== 'undefined' && (navigator.maxTouchPoints > 0 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)))
    );
  }

  public reclampCurrentView(): void {
    const clamped = this.clampPosition(this.targetContainer.x, this.targetContainer.y, this.zoom);
    this.targetContainer.x = clamped.x;
    this.targetContainer.y = clamped.y;
  }

  private clampPosition(x: number, y: number, currentZoom: number): { x: number; y: number } {
    const rect = this.canvasElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x, y };

    const scaledW = this.bounds.worldWidth * currentZoom;
    const scaledH = this.bounds.worldHeight * currentZoom;

    let clampedX: number;
    if (scaledW >= rect.width) {
      // World is wider than screen: clamp so no empty space on left or right
      clampedX = Math.max(rect.width - scaledW, Math.min(0, x));
    } else {
      // Center horizontally
      clampedX = (rect.width - scaledW) / 2;
    }

    let clampedY: number;
    if (scaledH >= rect.height) {
      clampedY = Math.max(rect.height - scaledH, Math.min(0, y));
    } else {
      clampedY = (rect.height - scaledH) / 2;
    }

    return { x: clampedX, y: clampedY };
  }

  private initInteraction(): void {
    const el = this.canvasElement;
    el.style.touchAction = 'none';

    // Pointer Drag (single pointer)
    el.addEventListener('pointerdown', (e) => {
      if (this.lastPinchDist !== null) return;
      this.isDragging = true;
      this.lastDragPos = { x: e.clientX, y: e.clientY };
      el.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging || this.lastPinchDist !== null) return;
      const dx = e.clientX - this.lastDragPos.x;
      const dy = e.clientY - this.lastDragPos.y;
      this.lastDragPos = { x: e.clientX, y: e.clientY };

      const nextX = this.targetContainer.x + dx;
      const nextY = this.targetContainer.y + dy;
      const clamped = this.clampPosition(nextX, nextY, this.zoom);
      this.targetContainer.x = clamped.x;
      this.targetContainer.y = clamped.y;
    });

    window.addEventListener('pointerup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        el.style.cursor = 'grab';
      }
    });

    // Two-Finger Pinch Zoom for Mobile
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        this.isDragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        this.lastPinchDist = Math.hypot(dx, dy);
      }
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && this.lastPinchDist !== null) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        if (this.lastPinchDist > 0) {
          const rect = el.getBoundingClientRect();
          const midX = (t0.clientX + t1.clientX) / 2 - rect.left;
          const midY = (t0.clientY + t1.clientY) / 2 - rect.top;
          const factor = dist / this.lastPinchDist;
          this.zoomAtPoint(midX, midY, factor);
        }
        this.lastPinchDist = dist;
      }
    }, { passive: false });

    el.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) {
        this.lastPinchDist = null;
      }
    });

    // Wheel Zoom
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
      this.zoomAtPoint(mouseX, mouseY, zoomFactor);
    }, { passive: false });
  }

  public zoomAtPoint(screenX: number, screenY: number, factor: number): void {
    const prevZoom = this.zoom;
    const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, prevZoom * factor));
    if (newZoom === prevZoom) return;

    // Calculate world position under cursor
    const worldX = (screenX - this.targetContainer.x) / prevZoom;
    const worldY = (screenY - this.targetContainer.y) / prevZoom;

    this.zoom = newZoom;
    this.targetContainer.scale.set(this.zoom);

    // Adjust container position so mouse point remains stationary in world
    const rawX = screenX - worldX * this.zoom;
    const rawY = screenY - worldY * this.zoom;
    const clamped = this.clampPosition(rawX, rawY, this.zoom);
    this.targetContainer.x = clamped.x;
    this.targetContainer.y = clamped.y;
  }

  public zoomIn(): void {
    const rect = this.canvasElement.getBoundingClientRect();
    this.zoomAtPoint(rect.width / 2, rect.height / 2, 1.25);
  }

  public zoomOut(): void {
    const rect = this.canvasElement.getBoundingClientRect();
    this.zoomAtPoint(rect.width / 2, rect.height / 2, 0.8);
  }

  public fitToScreen(animate: boolean = true): void {
    const rect = this.canvasElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Fit width so the road spans comfortably across the view
    const targetScale = Math.max(this.minZoom, Math.min(this.maxZoom, rect.width / this.bounds.worldWidth));
    const targetX = (rect.width - this.bounds.worldWidth * targetScale) / 2;
    // Show the bottom section (Step 1 basecamp) initially
    const targetY = rect.height - this.bounds.worldHeight * targetScale;

    this.zoom = targetScale;

    if (animate) {
      gsap.to(this.targetContainer.scale, {
        x: targetScale,
        y: targetScale,
        duration: 0.6,
        ease: 'power2.out'
      });
      gsap.to(this.targetContainer, {
        x: targetX,
        y: targetY,
        duration: 0.6,
        ease: 'power2.out'
      });
    } else {
      this.targetContainer.scale.set(targetScale);
      this.targetContainer.x = targetX;
      this.targetContainer.y = targetY;
    }
  }

  public focusOnWorldPoint(worldX: number, worldY: number, targetZoom?: number, animate: boolean = true): void {
    const rect = this.canvasElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Optimal zoom: closer on mobile devices so pawns & tiles are easy to read
    const optimalZoom = this.isMobileDevice() ? 1.55 : rect.width / this.bounds.worldWidth;
    const useZoom = targetZoom ? Math.max(this.minZoom, Math.min(this.maxZoom, targetZoom)) : optimalZoom;
    const screenCenterX = rect.width / 2;
    // Downward offset (+35px) ensures top turn banner and top UI never cover the active road tracks
    const screenCenterY = rect.height / 2 + 35;

    const rawContainerX = screenCenterX - worldX * useZoom;
    const rawContainerY = screenCenterY - worldY * useZoom;
    const clamped = this.clampPosition(rawContainerX, rawContainerY, useZoom);

    this.zoom = useZoom;

    if (animate) {
      gsap.to(this.targetContainer.scale, {
        x: useZoom,
        y: useZoom,
        duration: 0.6,
        ease: 'power2.out'
      });
      gsap.to(this.targetContainer, {
        x: clamped.x,
        y: clamped.y,
        duration: 0.6,
        ease: 'power2.out'
      });
    } else {
      this.targetContainer.scale.set(useZoom);
      this.targetContainer.x = clamped.x;
      this.targetContainer.y = clamped.y;
    }
  }
}
