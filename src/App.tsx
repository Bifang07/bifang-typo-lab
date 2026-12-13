import { TopToolbar } from './components/TopToolbar';
import { LeftSidebar } from './components/LeftSidebar';
import { CanvasStage } from './components/CanvasStage';
import { RightInspector } from './components/RightInspector';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { usePosterStore } from './store/usePosterStore';

export function App() {
  useKeyboardShortcuts();
  const toastMessage = usePosterStore((s) => s.toastMessage);

  return (
    <div className="w-screen h-screen flex flex-col bg-[#0D0E11] text-[#E8EAEE] overflow-hidden">
      <TopToolbar />

      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        <LeftSidebar />
        <CanvasStage />
        <RightInspector />

        {toastMessage && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 bg-[#1A1C23]/92 backdrop-blur-md border border-white/15 text-[#F5F6F8] text-[12px] font-medium px-4 py-1.5 rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.55)] z-50 pointer-events-none flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
