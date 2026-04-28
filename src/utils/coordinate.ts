export interface Point {
  x: number;
  y: number;
}

export function screenToRelative(
  screenX: number,
  screenY: number,
  screenWidth: number,
  screenHeight: number,
): Point {
  return {
    x: screenX / screenWidth,
    y: screenY / screenHeight,
  };
}

export function relativeToScreen(
  relativeX: number,
  relativeY: number,
  screenWidth: number,
  screenHeight: number,
): Point {
  return {
    x: relativeX * screenWidth,
    y: relativeY * screenHeight,
  };
}

export function calculateDistance(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}
