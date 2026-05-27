/**
 * Soft vibration function mimicking premium Android haptic feedback
 */
export function triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light') {
  if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
    try {
      switch (type) {
        case 'light':
          window.navigator.vibrate(10);
          break;
        case 'medium':
          window.navigator.vibrate(25);
          break;
        case 'heavy':
          window.navigator.vibrate(50);
          break;
        case 'success':
          window.navigator.vibrate([15, 30, 15]);
          break;
        case 'warning':
          window.navigator.vibrate([40, 40, 40]);
          break;
        case 'error':
          window.navigator.vibrate([60, 100, 60]);
          break;
        default:
          window.navigator.vibrate(15);
      }
    } catch {
      // Ignore security errors or environment limitations
    }
  }
}
