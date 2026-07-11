import '@testing-library/jest-dom/vitest';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverMock as typeof ResizeObserver;

const context = {
  save: vi.fn(), restore: vi.fn(), clearRect: vi.fn(), fillRect: vi.fn(), beginPath: vi.fn(),
  rect: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), closePath: vi.fn(), fill: vi.fn(), stroke: vi.fn(),
  strokeRect: vi.fn(), arc: vi.fn(), ellipse: vi.fn(), quadraticCurveTo: vi.fn(), fillText: vi.fn(),
  setLineDash: vi.fn(), drawImage: vi.fn(),
};
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: vi.fn(() => context) });
Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', { value: vi.fn(() => 'data:image/png;base64,test') });
Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', { value: vi.fn() });
Object.defineProperty(HTMLElement.prototype, 'releasePointerCapture', { value: vi.fn() });
