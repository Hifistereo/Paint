import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import HoldButton from './HoldButton';

describe('child controls', () => {
  it('opens ready to paint and exits eraser by choosing a colour', async () => {
    render(<App/>); await waitFor(()=>expect(screen.getByLabelText('Drawing canvas')).toBeInTheDocument());
    expect(screen.getByLabelText('Paint brush')).toHaveAttribute('aria-pressed','true');
    fireEvent.click(screen.getByLabelText('Eraser'));expect(screen.getByLabelText('Eraser')).toHaveAttribute('aria-pressed','true');
    fireEvent.click(screen.getByLabelText('Red'));expect(screen.getByLabelText('Eraser')).toHaveAttribute('aria-pressed','false');
  });
  it('chooses a sticker and returns to the canvas with a placement hint', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    fireEvent.click(screen.getByLabelText('Choose a sticker'));fireEvent.click(screen.getByLabelText('Star'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();expect(screen.getByText('Tap the paper!')).toBeInTheDocument();
  });
});

describe('parent gate', () => {
  it('requires the full hold and cancels early release', () => {
    vi.useFakeTimers();const complete=vi.fn();render(<HoldButton onComplete={complete}/>);const button=screen.getByRole('button');
    fireEvent.pointerDown(button);act(()=>vi.advanceTimersByTime(1500));fireEvent.pointerUp(button);act(()=>vi.advanceTimersByTime(2000));expect(complete).not.toHaveBeenCalled();
    fireEvent.pointerDown(button);act(()=>vi.advanceTimersByTime(3000));expect(complete).toHaveBeenCalledOnce();vi.useRealTimers();
  });
});
