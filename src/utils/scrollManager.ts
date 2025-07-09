export interface ScrollSection {
  id: string;
  startFrame: number;
  endFrame: number;
  scrollStart: number;
  scrollEnd: number;
}

export interface ScrollState {
  currentSection: "video" | "animation" | "final";
  currentFrame: number;
  scrollProgress: number;
  totalScroll: number;
  isScrollLocked: boolean;
}

export type ScrollCallback = (state: ScrollState) => void;

export interface PreloadOptions {
  onProgress?: (progress: any) => void;
  onError?: (error: string, asset: string) => void;
}

/**
 * ScrollManager handles virtual scrolling and frame-based animations
 * Supports desktop (wheel), mobile (touch), and keyboard navigation
 */
export class ScrollManager {
  private static instance: ScrollManager;
  private callbacks: Set<ScrollCallback> = new Set();
  private currentState: ScrollState;
  private isInitialized = false;
  private throttledScroll?: (...args: any[]) => void;
  private virtualScrollPosition = 0;
  private maxVirtualScroll = 0;
  private isAnimatingScroll = false;

  // Touch handling state
  private touchStartY = 0;
  private touchLastY = 0;
  private touchAccumulator = 0; // Accumulate touch movement
  private touchVelocity = 0;
  private touchStartTime = 0;
  private lastTouchTime = 0;
  private momentumAnimationId: number | null = null;

  private static readonly FIRST_FRAME = 59;
  private static readonly LAST_FRAME = 120;
  private static readonly ANIMATION_HEIGHT_VH = 400;
  private static readonly ANIMATION_SCROLL_PERCENTAGE = 0.8;

  private constructor() {
    this.currentState = {
      currentSection: "video",
      currentFrame: ScrollManager.FIRST_FRAME,
      scrollProgress: 0,
      totalScroll: 0,
      isScrollLocked: true,
    };
  }

  static getInstance(): ScrollManager {
    if (!ScrollManager.instance) {
      ScrollManager.instance = new ScrollManager();
    }
    return ScrollManager.instance;
  }

  initialize(): void {
    if (this.isInitialized) return;

    this.throttledScroll = this.throttle(
      this.handleVirtualScroll.bind(this),
      16
    );

    // Desktop events
    window.addEventListener("wheel", this.handleWheel, { passive: false });
    window.addEventListener("keydown", this.handleKeyDown, { passive: false });

    // Mobile touch events
    window.addEventListener("touchstart", this.handleTouchStart, {
      passive: false,
    });
    window.addEventListener("touchmove", this.handleTouchMove, {
      passive: false,
    });
    window.addEventListener("touchend", this.handleTouchEnd, {
      passive: false,
    });

    this.isInitialized = true;
  }

  subscribe(callback: ScrollCallback): () => void {
    this.callbacks.add(callback);
    callback(this.currentState);
    return () => {
      this.callbacks.delete(callback);
    };
  }

  /**
   * Lock/unlock scrolling and set up virtual scroll boundaries
   */
  setScrollLock(locked: boolean): void {
    this.currentState.isScrollLocked = locked;

    // Prevent native scrolling for custom scroll handling
    document.body.style.overflow = "hidden";
    document.body.style.height = "100vh";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    document.body.style.touchAction = "none"; // Disable native touch scrolling

    if (!locked) {
      this.currentState.currentSection = "animation";
      const windowHeight = window.innerHeight;
      this.maxVirtualScroll =
        (ScrollManager.ANIMATION_HEIGHT_VH / 100) * windowHeight;
      this.virtualScrollPosition = 0;
    }

    this.notifyCallbacks();
  }

  /**
   * Handle virtual scrolling with frame interpolation
   */
  private handleVirtualScroll(deltaY: number): void {
    if (this.currentState.isScrollLocked || this.isAnimatingScroll) return;

    const prevScroll = this.virtualScrollPosition;
    this.virtualScrollPosition += deltaY;
    this.virtualScrollPosition = Math.max(
      0,
      Math.min(this.maxVirtualScroll, this.virtualScrollPosition)
    );

    const scrollProgress =
      this.maxVirtualScroll > 0
        ? this.virtualScrollPosition / this.maxVirtualScroll
        : 0;

    const totalFrames =
      ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const animationProgress = (progress: number) =>
      Math.min(progress / ScrollManager.ANIMATION_SCROLL_PERCENTAGE, 1);

    const getFrameIndex = (progress: number) =>
      Math.round(animationProgress(progress) * (totalFrames - 1));

    const prevFrame = getFrameIndex(prevScroll / this.maxVirtualScroll);
    const newFrame = getFrameIndex(scrollProgress);

    if (prevFrame === newFrame) {
      this.updateStateFrame(
        ScrollManager.FIRST_FRAME + newFrame,
        scrollProgress
      );
      return;
    }

    this.animateFrames(prevFrame, newFrame, scrollProgress);
  }

  /**
   * Smooth frame transitions between scroll positions
   */
  private animateFrames(
    startIndex: number,
    endIndex: number,
    finalScrollProgress: number
  ): void {
    const step = startIndex < endIndex ? 1 : -1;
    const totalFrames = Math.abs(endIndex - startIndex);
    let currentIndex = startIndex;
    let progress = 0;

    this.isAnimatingScroll = true;

    const animate = () => {
      if (currentIndex !== endIndex) {
        currentIndex += step;
        const frame = ScrollManager.FIRST_FRAME + currentIndex;
        const progressStep = (progress += 1 / totalFrames);
        const interpolatedScrollProgress =
          this.currentState.scrollProgress * (1 - progressStep) +
          finalScrollProgress * progressStep;

        this.updateStateFrame(frame, interpolatedScrollProgress);
        requestAnimationFrame(animate);
      } else {
        const frame = ScrollManager.FIRST_FRAME + endIndex;
        this.updateStateFrame(frame, finalScrollProgress);
        this.isAnimatingScroll = false;
      }
    };

    requestAnimationFrame(animate);
  }

  private updateStateFrame(frame: number, scrollProgress: number) {
    this.currentState.currentFrame = Math.min(
      Math.max(frame, ScrollManager.FIRST_FRAME),
      ScrollManager.LAST_FRAME
    );

    this.currentState.scrollProgress = scrollProgress;
    this.currentState.totalScroll = this.virtualScrollPosition;

    this.updateCurrentSectionVirtual(scrollProgress);
    this.notifyCallbacks();
  }

  private updateCurrentSectionVirtual(scrollProgress: number): void {
    const shouldShowFinal =
      scrollProgress > ScrollManager.ANIMATION_SCROLL_PERCENTAGE;
    const frameAtEnd =
      this.currentState.currentFrame >= ScrollManager.LAST_FRAME;

    this.currentState.currentSection =
      shouldShowFinal || frameAtEnd ? "final" : "animation";
  }

  /**
   * Desktop wheel event handler
   */
  private handleWheel = (e: WheelEvent): void => {
    if (this.currentState.isScrollLocked) {
      e.preventDefault();
      return;
    }
    e.preventDefault();

    const totalFrames =
      ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const targetFramesPerTick = 6;
    const scrollTicksForFullAnimation = totalFrames / targetFramesPerTick;
    const virtualDeltaY =
      (this.maxVirtualScroll * ScrollManager.ANIMATION_SCROLL_PERCENTAGE) /
      scrollTicksForFullAnimation;

    const scaledDelta = Math.sign(e.deltaY) * virtualDeltaY;
    this.throttledScroll?.(scaledDelta);
  };

  /**
   * Touch start handler - initialize touch tracking
   */
  private handleTouchStart = (e: TouchEvent): void => {
    if (this.currentState.isScrollLocked) {
      e.preventDefault();
      return;
    }

    // Cancel any ongoing momentum
    if (this.momentumAnimationId) {
      cancelAnimationFrame(this.momentumAnimationId);
      this.momentumAnimationId = null;
    }

    this.touchStartY = e.touches[0].clientY;
    this.touchLastY = this.touchStartY;
    this.touchAccumulator = 0;
    this.touchVelocity = 0;
    this.touchStartTime = Date.now();
    this.lastTouchTime = this.touchStartTime;
  };

  /**
   * Touch move handler - 4px movement = 1 frame jump with smooth interpolation
   */
  private handleTouchMove = (e: TouchEvent): void => {
    if (this.currentState.isScrollLocked) {
      e.preventDefault();
      return;
    }
    e.preventDefault();

    const currentY = e.touches[0].clientY;
    const deltaY = this.touchLastY - currentY;
    const currentTime = Date.now();

    // Calculate velocity for momentum
    const timeDelta = currentTime - this.lastTouchTime;
    if (timeDelta > 0) {
      this.touchVelocity = deltaY / timeDelta; // pixels per ms
    }

    // Accumulate touch movement
    this.touchAccumulator += deltaY;

    // Trigger single frame jumps - 4px = 1 frame
    const touchPixelsPerFrame = 4;

    if (Math.abs(this.touchAccumulator) >= touchPixelsPerFrame) {
      // Calculate single frame delta
      const totalFrames =
        ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
      const oneFrameDelta =
        (this.maxVirtualScroll * ScrollManager.ANIMATION_SCROLL_PERCENTAGE) /
        totalFrames;

      // Calculate how many frame jumps to make
      const frameJumps = Math.floor(
        Math.abs(this.touchAccumulator) / touchPixelsPerFrame
      );
      const scaledDelta =
        Math.sign(this.touchAccumulator) * oneFrameDelta * frameJumps;

      // Apply the jump (this will trigger smooth interpolation via animateFrames)
      this.throttledScroll?.(scaledDelta);

      // Reduce accumulator by the amount we just processed
      this.touchAccumulator -=
        Math.sign(this.touchAccumulator) * (frameJumps * touchPixelsPerFrame);
    }

    this.touchLastY = currentY;
    this.lastTouchTime = currentTime;
  };

  /**
   * Touch end handler - apply momentum based on velocity
   */
  private handleTouchEnd = (e: TouchEvent): void => {
    if (this.currentState.isScrollLocked) {
      e.preventDefault();
      return;
    }
    e.preventDefault();

    // Apply momentum if velocity is significant
    const velocityThreshold = 0.5; // pixels per ms
    const momentumDuration = 800; // ms

    if (Math.abs(this.touchVelocity) > velocityThreshold) {
      this.startMomentumScroll(this.touchVelocity, momentumDuration);
    }

    // Reset touch state
    this.touchStartY = 0;
    this.touchLastY = 0;
    this.touchAccumulator = 0;
    this.touchVelocity = 0;
    this.touchStartTime = 0;
    this.lastTouchTime = 0;
  };

  /**
   * Apply momentum scrolling with exponential decay
   */
  private startMomentumScroll(initialVelocity: number, duration: number): void {
    const startTime = Date.now();
    const totalFrames =
      ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const oneFrameDelta =
      (this.maxVirtualScroll * ScrollManager.ANIMATION_SCROLL_PERCENTAGE) /
      totalFrames;

    const momentum = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Exponential decay for natural feel
      const decayFactor = Math.pow(1 - progress, 2);
      const currentVelocity = initialVelocity * decayFactor;

      // Convert velocity to frame delta (velocity is pixels/ms, convert to frames)
      const velocityToFrameRatio = 4; // 4px = 1 frame
      const frameDelta = (currentVelocity * 16) / velocityToFrameRatio; // 16ms per frame
      const scaledDelta = frameDelta * oneFrameDelta;

      if (Math.abs(scaledDelta) > 0.1 && progress < 1) {
        this.handleVirtualScroll(scaledDelta);
        this.momentumAnimationId = requestAnimationFrame(momentum);
      } else {
        this.momentumAnimationId = null;
      }
    };

    this.momentumAnimationId = requestAnimationFrame(momentum);
  }

  /**
   * Keyboard navigation handler
   */
  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.currentState.isScrollLocked) {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
        ].includes(e.key)
      ) {
        e.preventDefault();
      }
      return;
    }

    const totalFrames =
      ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const animationRange =
      this.maxVirtualScroll * ScrollManager.ANIMATION_SCROLL_PERCENTAGE;
    const oneFrameDelta = animationRange / totalFrames;

    let deltaY = 0;
    switch (e.key) {
      case "ArrowDown":
        deltaY = oneFrameDelta * 1;
        break;
      case "ArrowUp":
        deltaY = oneFrameDelta * -1;
        break;
      case "PageDown":
        deltaY = oneFrameDelta * 10;
        break;
      case "PageUp":
        deltaY = oneFrameDelta * -10;
        break;
      case " ":
        deltaY = oneFrameDelta * (e.shiftKey ? -5 : 5);
        break;
      case "Home":
        this.virtualScrollPosition = 0;
        this.handleVirtualScroll(0);
        e.preventDefault();
        return;
      case "End":
        this.virtualScrollPosition = this.maxVirtualScroll;
        this.handleVirtualScroll(0);
        e.preventDefault();
        return;
    }

    if (deltaY !== 0) {
      e.preventDefault();
      this.throttledScroll?.(deltaY);
    }
  };

  getScrollHeight(): number {
    return this.maxVirtualScroll;
  }

  getCurrentState(): ScrollState {
    return { ...this.currentState };
  }

  /**
   * Programmatically scroll to a specific frame
   */
  scrollToFrame(targetFrame: number): void {
    if (
      targetFrame < ScrollManager.FIRST_FRAME ||
      targetFrame > ScrollManager.LAST_FRAME
    )
      return;

    const totalFrames =
      ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const frameProgress =
      (targetFrame - ScrollManager.FIRST_FRAME) / (totalFrames - 1);

    this.virtualScrollPosition =
      frameProgress *
      this.maxVirtualScroll *
      ScrollManager.ANIMATION_SCROLL_PERCENTAGE;

    this.handleVirtualScroll(0);
  }

  private notifyCallbacks(): void {
    this.callbacks.forEach((callback) => {
      callback(this.currentState);
    });
  }

  /**
   * Throttle function calls for performance
   */
  private throttle(func: Function, limit: number): (...args: any[]) => void {
    let inThrottle = false;
    return (...args: any[]) => {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  /**
   * Clean up event listeners and reset styles
   */
  destroy(): void {
    if (!this.isInitialized) return;

    // Cancel momentum animation
    if (this.momentumAnimationId) {
      cancelAnimationFrame(this.momentumAnimationId);
      this.momentumAnimationId = null;
    }

    // Remove all event listeners
    window.removeEventListener("wheel", this.handleWheel);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("touchstart", this.handleTouchStart);
    window.removeEventListener("touchmove", this.handleTouchMove);
    window.removeEventListener("touchend", this.handleTouchEnd);

    // Reset body styles
    document.body.style.overflow = "auto";
    document.body.style.height = "auto";
    document.body.style.position = "static";
    document.body.style.width = "auto";
    document.body.style.touchAction = "auto";

    this.callbacks.clear();
    this.isInitialized = false;
  }
}
