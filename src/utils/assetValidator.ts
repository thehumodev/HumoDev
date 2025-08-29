export interface AssetValidationResult {
  isValid: boolean;
  missingAssets: string[];
  loadedAssets: string[];
  totalAssets: number;
  errorDetails: Array<{
    asset: string;
    error: string;
  }>;
}

export class AssetValidator {
  private static readonly FIRST_FRAME = 59;
  private static readonly LAST_FRAME = 120;
  private static readonly VIDEO_PATH = "/assets/0000-0110.webm";

  static async validateAssets(): Promise<AssetValidationResult> {
    const result: AssetValidationResult = {
      isValid: true,
      missingAssets: [],
      loadedAssets: [],
      totalAssets: 0,
      errorDetails: [],
    };

    const totalFrames = this.LAST_FRAME - this.FIRST_FRAME + 1;
    result.totalAssets = 1 + totalFrames;

    // Validate video file
    try {
      await this.validateVideo();
      result.loadedAssets.push(this.VIDEO_PATH);
    } catch (error) {
      result.missingAssets.push(this.VIDEO_PATH);
      result.errorDetails.push({
        asset: this.VIDEO_PATH,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }

    // Validate frame images
    for (let i = this.FIRST_FRAME; i <= this.LAST_FRAME; i++) {
      const framePath = `/assets/frames/${String(i).padStart(4, "0")}.webp`;

      try {
        await this.validateImage(framePath);
        result.loadedAssets.push(framePath);
      } catch (error) {
        result.missingAssets.push(framePath);
        result.errorDetails.push({
          asset: framePath,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    result.isValid = result.missingAssets.length === 0;

    return result;
  }

  private static validateVideo(): Promise<void> {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");

      video.onloadedmetadata = () => {
        resolve();
      };

      video.onerror = () => {
        reject(new Error("Video failed to load"));
      };

      setTimeout(() => {
        reject(new Error("Video validation timeout"));
      }, 5000);

      video.src = this.VIDEO_PATH;
    });
  }

  private static validateImage(imagePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => {
        resolve();
      };

      img.onerror = () => {
        reject(new Error("Image failed to load"));
      };

      setTimeout(() => {
        reject(new Error("Image validation timeout"));
      }, 3000);

      img.src = imagePath;
    });
  }

  static async validateCriticalAssets(): Promise<boolean> {
    try {
      await this.validateVideo();

      const criticalFrames = [59, 60, 61, 119, 120];
      for (const frameNum of criticalFrames) {
        const framePath = `/assets/frames/${String(frameNum).padStart(
          4,
          "0"
        )}.webp`;
        await this.validateImage(framePath);
      }

      return true;
    } catch (error) {
      console.warn("Critical asset validation failed:", error);
      return false;
    }
  }
  static getAssetPaths(): { video: string; frames: string[] } {
    const frames: string[] = [];

    for (let i = this.FIRST_FRAME; i <= this.LAST_FRAME; i++) {
      frames.push(`/assets/frames/${String(i).padStart(4, "0")}.webp`);
    }

    return {
      video: this.VIDEO_PATH,
      frames,
    };
  }
}
