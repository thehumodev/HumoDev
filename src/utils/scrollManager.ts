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

export class ScrollManager {
  private static instance: ScrollManager;
  private callbacks: Set<ScrollCallback> = new Set();
  private currentState: ScrollState;
  private isInitialized = false;
  private throttledScroll?: (...args: any[]) => void;
  private virtualScrollPosition = 0;
  private maxVirtualScroll = 0;
  private isAnimatingScroll = false;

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

    window.addEventListener("wheel", this.handleWheel, { passive: false });
    window.addEventListener("touchmove", this.handleTouchMove, { passive: false });
    window.addEventListener("keydown", this.handleKeyDown, { passive: false });

    this.isInitialized = true;
    console.log("🎯 ScrollManager initialized with virtual scrolling");
  }

  subscribe(callback: ScrollCallback): () => void {
    this.callbacks.add(callback);
    callback(this.currentState);
    return () => {
      this.callbacks.delete(callback);
    };
  }

  setScrollLock(locked: boolean): void {
    this.currentState.isScrollLocked = locked;

    document.body.style.overflow = "hidden";
    document.body.style.height = "100vh";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";

    if (!locked) {
      this.currentState.currentSection = "animation";
      const windowHeight = window.innerHeight;
      this.maxVirtualScroll = (ScrollManager.ANIMATION_HEIGHT_VH / 100) * windowHeight;
      this.virtualScrollPosition = 0;
      console.log(`🎯 Virtual scroll enabled, max range: ${this.maxVirtualScroll}px`);
    }

    this.notifyCallbacks();
  }

  private handleVirtualScroll(deltaY: number): void {
    if (this.currentState.isScrollLocked || this.isAnimatingScroll) return;

    const prevScroll = this.virtualScrollPosition;
    this.virtualScrollPosition += deltaY;
    this.virtualScrollPosition = Math.max(
      0,
      Math.min(this.maxVirtualScroll, this.virtualScrollPosition)
    );

    const scrollProgress =
      this.maxVirtualScroll > 0 ? this.virtualScrollPosition / this.maxVirtualScroll : 0;

    const totalFrames = ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const animationProgress = (progress: number) =>
      Math.min(progress / ScrollManager.ANIMATION_SCROLL_PERCENTAGE, 1);

    const getFrameIndex = (progress: number) =>
      Math.round(animationProgress(progress) * (totalFrames - 1));

    const prevFrame = getFrameIndex(prevScroll / this.maxVirtualScroll);
    const newFrame = getFrameIndex(scrollProgress);

    if (prevFrame === newFrame) {
      this.updateStateFrame(ScrollManager.FIRST_FRAME + newFrame, scrollProgress);
      return;
    }

    this.animateFrames(prevFrame, newFrame, scrollProgress);
  }

  private animateFrames(startIndex: number, endIndex: number, finalScrollProgress: number): void {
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
    const shouldShowFinal = scrollProgress > ScrollManager.ANIMATION_SCROLL_PERCENTAGE;
    const frameAtEnd = this.currentState.currentFrame >= ScrollManager.LAST_FRAME;

    this.currentState.currentSection =
      shouldShowFinal || frameAtEnd ? "final" : "animation";
  }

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

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.currentState.isScrollLocked) {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
        e.preventDefault();
      }
      return;
    }

    const totalFrames =
      ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const animationRange = this.maxVirtualScroll * ScrollManager.ANIMATION_SCROLL_PERCENTAGE;
    const oneFrameDelta = animationRange / totalFrames;

    let deltaY = 0;
    switch (e.key) {
      case "ArrowDown": deltaY = oneFrameDelta * 1; break;
      case "ArrowUp": deltaY = oneFrameDelta * -1; break;
      case "PageDown": deltaY = oneFrameDelta * 10; break;
      case "PageUp": deltaY = oneFrameDelta * -10; break;
      case " ": deltaY = oneFrameDelta * (e.shiftKey ? -5 : 5); break;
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

  private handleTouchMove = (e: TouchEvent): void => {
    if (this.currentState.isScrollLocked) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
  };

  getScrollHeight(): number {
    return this.maxVirtualScroll;
  }

  getCurrentState(): ScrollState {
    return { ...this.currentState };
  }

  scrollToFrame(targetFrame: number): void {
    if (
      targetFrame < ScrollManager.FIRST_FRAME ||
      targetFrame > ScrollManager.LAST_FRAME
    ) return;

    const totalFrames = ScrollManager.LAST_FRAME - ScrollManager.FIRST_FRAME + 1;
    const frameProgress = (targetFrame - ScrollManager.FIRST_FRAME) / (totalFrames - 1);

    this.virtualScrollPosition =
      frameProgress * this.maxVirtualScroll * ScrollManager.ANIMATION_SCROLL_PERCENTAGE;

    this.handleVirtualScroll(0);
  }

  private notifyCallbacks(): void {
    this.callbacks.forEach((callback) => {
      callback(this.currentState);
    });
  }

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

  destroy(): void {
    if (!this.isInitialized) return;

    window.removeEventListener("wheel", this.handleWheel);
    window.removeEventListener("touchmove", this.handleTouchMove);
    window.removeEventListener("keydown", this.handleKeyDown);

    document.body.style.overflow = "auto";
    document.body.style.height = "auto";
    document.body.style.position = "static";
    document.body.style.width = "auto";

    this.callbacks.clear();
    this.isInitialized = false;
    console.log("🧹 ScrollManager destroyed");
  }
}
