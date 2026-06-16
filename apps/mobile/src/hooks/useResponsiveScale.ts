// apps/mobile/src/hooks/useResponsiveScale.ts
import { useMemo } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

/**
 * Hook to compute a responsive scaling factor based on the device width.
 * Base design width is 412dp (typical 6.5" Android device).
 * Returns helper functions for spacing, fontSize, iconSize, etc.
 */
export const useResponsiveScale = () => {
  const { width, height } = Dimensions.get('window');

  // Scale factor relative to base width 412dp
  const scaleFactor = width / 412;

  const scale = (value: number) => Math.round(value * scaleFactor);

  // Provide scaled spacing, font size, icon size, etc.
  const spacing = (value: number) => scale(value);
  const fontSize = (size: number) => scale(size);
  const iconSize = (size: number) => scale(size);
  const radius = (size: number) => scale(size);

  // Memoize to avoid re-creating functions on each render
  return useMemo(
    () => ({
      scaleFactor,
      scale,
      spacing,
      fontSize,
      iconSize,
      radius,
    }),
    [scaleFactor]
  );
};
