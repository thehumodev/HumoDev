export interface PreloadProgress {
  loaded: number;
  total: number;
  percentage: number;
  currentAsset: string;
  isComplete: boolean;
  errors: string[];
}

export interface PreloadOptions {
  onProgress?: (progress: PreloadProgress) => void;
  onError?: (error: string, asset: string) => void;
  onComplete?: () => void;
  batchSize?: number; // Number of assets to load simultaneously
  timeout?: number; // Timeout per asset in milliseconds
}

export class AssetPreloader {
  private static readonly FIRST_FRAME = 59;
  private static readonly LAST_FRAME = 120;
  private static readonly VIDEO_PATH = "/assets/intro.webm";

  static async preloadAssets(
    options: PreloadOptions = {}
  ): Promise<PreloadProgress> {
    const {
      onProgress,
      onError,
      onComplete,
      batchSize = 5,
      timeout = 10000,
    } = options;

    const { video, frames } = this.getAssetPaths();
    const allAssets = [video, ...frames];

    const progress: PreloadProgress = {
      loaded: 0,
      total: allAssets.length,
      percentage: 0,
      currentAsset: "",
      isComplete: false,
      errors: [],
    };

    // Load video first (priority)
    try {
      progress.currentAsset = video;
      onProgress?.(progress);

      await this.preloadVideo(video, timeout);
      progress.loaded++;
      progress.percentage = Math.round(
        (progress.loaded / progress.total) * 100
      );
      onProgress?.(progress);
    } catch (error) {
      const errorMsg = `Failed to load video: ${error}`;
      progress.errors.push(errorMsg);
      onError?.(errorMsg, video);
    }

    // Load frames in batches
    for (let i = 0; i < frames.length; i += batchSize) {
      const batch = frames.slice(i, i + batchSize);
      const batchPromises = batch.map(async (framePath) => {
        try {
          progress.currentAsset = framePath;
          onProgress?.(progress);

          await this.preloadImage(framePath, timeout);
          progress.loaded++;
          progress.percentage = Math.round(
            (progress.loaded / progress.total) * 100
          );
          onProgress?.(progress);
        } catch (error) {
          const errorMsg = `Failed to load frame: ${framePath} - ${error}`;
          progress.errors.push(errorMsg);
          onError?.(errorMsg, framePath);
        }
      });

      // Wait for current batch to complete before starting next
      await Promise.allSettled(batchPromises);
    }

    progress.isComplete = true;
    progress.currentAsset = "";
    onComplete?.();

    return progress;
  }

  static async preloadCriticalAssets(
    options: PreloadOptions = {}
  ): Promise<boolean> {
    const { onProgress, onError } = options;

    try {
      await this.preloadVideo(this.VIDEO_PATH, 5000);

      const criticalFrames = [59, 60, 61, 118, 119, 120];
      let loaded = 1;

      for (const frameNum of criticalFrames) {
        const framePath = `/assets/frames/${String(frameNum).padStart(
          4,
          "0"
        )}.webp`;

        try {
          await this.preloadImage(framePath, 3000);
          loaded++;

          onProgress?.({
            loaded,
            total: criticalFrames.length + 1,
            percentage: Math.round(
              (loaded / (criticalFrames.length + 1)) * 100
            ),
            currentAsset: framePath,
            isComplete: false,
            errors: [],
          });
        } catch (error) {
          onError?.(`Critical frame failed: ${error}`, framePath);
        }
      }

      return true;
    } catch (error) {
      onError?.(`Critical video failed: ${error}`, this.VIDEO_PATH);
      return false;
    }
  }

  private static preloadVideo(
    videoPath: string,
    timeout: number
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");

      const timeoutId = setTimeout(() => {
        reject(new Error("Video preload timeout"));
      }, timeout);

      video.onloadeddata = () => {
        clearTimeout(timeoutId);
        resolve();
      };

      video.onerror = () => {
        clearTimeout(timeoutId);
        reject(new Error("Video preload failed"));
      };

      video.preload = "auto";
      video.src = videoPath;
    });
  }

  private static preloadImage(
    imagePath: string,
    timeout: number
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      const timeoutId = setTimeout(() => {
        reject(new Error("Image preload timeout"));
      }, timeout);

      img.onload = () => {
        clearTimeout(timeoutId);
        resolve();
      };

      img.onerror = () => {
        clearTimeout(timeoutId);
        reject(new Error("Image preload failed"));
      };

      img.src = imagePath;
    });
  }

  private static getAssetPaths(): { video: string; frames: string[] } {
    const frames: string[] = [];

    for (let i = this.FIRST_FRAME; i <= this.LAST_FRAME; i++) {
      frames.push(`/assets/frames/${String(i).padStart(4, "0")}.webp`);
    }

    return {
      video: this.VIDEO_PATH,
      frames,
    };
  }

  static clearPreloadedAssets(): void {
    console.log("Asset preloader: Cleanup requested");
  }
}
