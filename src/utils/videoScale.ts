import { VIDEO_DIMENSIONS } from "@/types/storage";

export interface VideoScaleData {
  scale: number;
  videoWidth: number;
  videoHeight: number;
}

export const calculateVideoScale = (
  viewportWidth: number,
  viewportHeight: number
): VideoScaleData => {
  const scaleX = viewportWidth / VIDEO_DIMENSIONS.NATURAL_WIDTH;
  const scaleY = viewportHeight / VIDEO_DIMENSIONS.NATURAL_HEIGHT;
  const scale = Math.max(scaleX, scaleY);

  return {
    scale,
    videoWidth: VIDEO_DIMENSIONS.NATURAL_WIDTH * scale,
    videoHeight: VIDEO_DIMENSIONS.NATURAL_HEIGHT * scale,
  };
};
