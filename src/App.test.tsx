import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import HoldButton from './HoldButton';

const toolsHandle = () => screen.getByLabelText('Show painting tools');
const coloursHandle = () => screen.getByLabelText('Show paint colours');
const openTools = () => fireEvent.click(toolsHandle());
const openColours = () => fireEvent.click(coloursHandle());

describe('child controls', () => {
  it('opens ready to paint and exits eraser by choosing a colour', async () => {
    render(<App/>); await waitFor(()=>expect(screen.getByLabelText('Drawing canvas')).toBeInTheDocument());
    openTools();
    expect(screen.getByLabelText('Paint brush')).toHaveAttribute('aria-pressed','true');
    fireEvent.click(screen.getByLabelText('Eraser'));expect(screen.getByLabelText('Eraser')).toHaveAttribute('aria-pressed','true');
    openColours();
    fireEvent.click(screen.getByLabelText('Red'));expect(screen.getByLabelText('Eraser')).toHaveAttribute('aria-pressed','false');
  });
  it('chooses a sticker and returns to the canvas with a placement hint', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    openTools();
    fireEvent.click(screen.getByLabelText('Choose a sticker'));fireEvent.click(screen.getByLabelText('Alien spaceship'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();expect(screen.getByText('Tap the paper!')).toBeInTheDocument();
  });
  it('includes the imported image assets in the sticker choices', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    openTools();
    fireEvent.click(screen.getByLabelText('Choose a sticker'));
    expect(screen.getByLabelText('Alien spaceship').querySelector('img')).toBeInTheDocument();
    expect(screen.getByLabelText('Train').querySelector('img')).toBeInTheDocument();
  });
  it('includes all ten imported coloring pictures', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    fireEvent.click(screen.getByLabelText('Choose a picture'));
    expect(screen.getByLabelText('Car coloring picture').querySelector('img')).toBeInTheDocument();
    expect(screen.getByLabelText('Spaceship coloring picture').querySelector('img')).toBeInTheDocument();
    expect(screen.getAllByRole('button').filter(button=>button.getAttribute('aria-label')?.endsWith('coloring picture'))).toHaveLength(10);
  });
  it('switches brushes and remembers the choice after using the eraser', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    openTools();
    fireEvent.click(screen.getByLabelText('Paint brush'));
    expect(screen.getByRole('dialog',{name:'Choose a brush'})).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Soft'));
    fireEvent.click(screen.getByLabelText('Eraser'));
    fireEvent.click(screen.getByLabelText('Paint brush'));
    expect(screen.getByLabelText('Soft')).toHaveAttribute('aria-pressed','true');
  });
  it('shows the package version with the local build fallback', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    expect(screen.getByText('v1.0.0 · build dev')).toBeInTheDocument();
  });
  it('offers a clear canvas action in the painting tool rail', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    openTools();
    const clear=screen.getByLabelText('Clear canvas');
    expect(clear).toBeInTheDocument();
    fireEvent.click(clear);
    expect(screen.getByLabelText('Undo last action')).not.toBeDisabled();
  });
});

describe('sliding docks', () => {
  it('starts with both docks collapsed so the canvas has the whole screen', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    expect(toolsHandle()).toHaveAttribute('aria-expanded','false');
    expect(coloursHandle()).toHaveAttribute('aria-expanded','false');
    expect(screen.getByLabelText('Painting tools')).toHaveAttribute('inert');
    expect(screen.getByLabelText('Paint colours')).toHaveAttribute('inert');
  });
  it('opens and closes a dock from its handle', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    openTools();
    expect(toolsHandle()).toHaveAttribute('aria-expanded','true');
    expect(screen.getByLabelText('Painting tools')).not.toHaveAttribute('inert');
    openTools();
    expect(toolsHandle()).toHaveAttribute('aria-expanded','false');
    expect(screen.getByLabelText('Painting tools')).toHaveAttribute('inert');
  });
  it('keeps only one dock open so the tray never covers the tool rail', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    openTools();openColours();
    expect(coloursHandle()).toHaveAttribute('aria-expanded','true');
    expect(toolsHandle()).toHaveAttribute('aria-expanded','false');
    openTools();
    expect(toolsHandle()).toHaveAttribute('aria-expanded','true');
    expect(coloursHandle()).toHaveAttribute('aria-expanded','false');
  });
  it('shows the active tool and colour on the collapsed handles', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    expect(toolsHandle()).toHaveTextContent('🖌️');
    expect(coloursHandle().style.getPropertyValue('--swatch')).toBe('#2878e8');
    openTools();fireEvent.click(screen.getByLabelText('Eraser'));
    expect(toolsHandle()).toHaveTextContent('🧽');
    openColours();fireEvent.click(screen.getByLabelText('Red'));
    expect(coloursHandle().style.getPropertyValue('--swatch')).toBe('#ef4b4b');
  });
  it('slides the open dock away as soon as a stroke starts on the paper', async () => {
    render(<App/>);await waitFor(()=>screen.getByLabelText('Drawing canvas'));
    const canvas=screen.getByLabelText('Drawing canvas');
    openTools();
    fireEvent.pointerDown(canvas,{pointerId:1,isPrimary:true,clientX:40,clientY:40});
    expect(toolsHandle()).toHaveAttribute('aria-expanded','false');
    fireEvent.pointerUp(canvas,{pointerId:1,isPrimary:true,clientX:40,clientY:40});
    openColours();
    fireEvent.pointerDown(canvas,{pointerId:2,isPrimary:true,clientX:60,clientY:60});
    expect(coloursHandle()).toHaveAttribute('aria-expanded','false');
  });
});

describe('parent gate', () => {
  it('requires the full hold and cancels early release', () => {
    vi.useFakeTimers();const complete=vi.fn();render(<HoldButton onComplete={complete}/>);const button=screen.getByRole('button');
    fireEvent.pointerDown(button);act(()=>vi.advanceTimersByTime(1500));fireEvent.pointerUp(button);act(()=>vi.advanceTimersByTime(2000));expect(complete).not.toHaveBeenCalled();
    fireEvent.pointerDown(button);act(()=>vi.advanceTimersByTime(3000));expect(complete).toHaveBeenCalledOnce();vi.useRealTimers();
  });
});
