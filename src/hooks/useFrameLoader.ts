import { useState, useEffect, useCallback } from "react";

interface UseFrameLoaderReturn {
  loadedImages: Map<number, HTMLImageElement>;
  imagesLoaded: boolean;
  currentCachedImage: HTMLImageElement | undefined;
  loadingProgress: {
    loaded: number;
    total: number;
    percentage: number;
  };
}

interface UseFrameLoaderProps {
  firstFrame: number;
  lastFrame: number;
  currentFrame: number;
  onFramesReady?: () => void;
  basePath?: string;
}

/**
 * Hook for preloading and caching frame images for smooth animation playback
 */
export const useFrameLoader = ({
  firstFrame,
  lastFrame,
  currentFrame,
  onFramesReady,
  basePath = "/assets/frames",
}: UseFrameLoaderProps): UseFrameLoaderReturn => {
  const [loadedImages, setLoadedImages] = useState<
    Map<number, HTMLImageElement>
  >(new Map());
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState({
    loaded: 0,
    total: lastFrame - firstFrame + 1,
    percentage: 0,
  });

  const loadImages = useCallback(async () => {
    const imagePromises = [];
    const tempImages = new Map<number, HTMLImageElement>();
    let loadedCount = 0;
    const totalFrames = lastFrame - firstFrame + 1;

    for (let i = firstFrame; i <= lastFrame; i++) {
      const promise = new Promise<void>((resolve) => {
        const img = new Image();

        img.onload = () => {
          tempImages.set(i, img);
          loadedCount++;

          const percentage = Math.round((loadedCount / totalFrames) * 100);
          setLoadingProgress({
            loaded: loadedCount,
            total: totalFrames,
            percentage,
          });

          resolve();
        };

        img.onerror = () => {
          loadedCount++;

          const percentage = Math.round((loadedCount / totalFrames) * 100);
          setLoadingProgress({
            loaded: loadedCount,
            total: totalFrames,
            percentage,
          });

          resolve();
        };

        img.crossOrigin = "anonymous";
        img.src = `${basePath}/${String(i).padStart(4, "0")}.webp`;
      });

      imagePromises.push(promise);
    }

    await Promise.all(imagePromises);

    setLoadedImages(tempImages);
    setImagesLoaded(true);

    if (onFramesReady) {
      onFramesReady();
    }
  }, [firstFrame, lastFrame, onFramesReady, basePath]);

  useEffect(() => {
    loadImages().catch((error) => {
      console.error("Frame loading error:", error);
    });
  }, [loadImages]);

  const currentCachedImage = loadedImages.get(currentFrame);

  return {
    loadedImages,
    imagesLoaded,
    currentCachedImage,
    loadingProgress,
  };
};
