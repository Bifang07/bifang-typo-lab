import { useEffect } from 'react';
import { usePosterStore } from '../store/usePosterStore';
import { resolveBlockProps } from '../config/templates';

export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      const state = usePosterStore.getState();

      // Escape 退出就地编辑或取消选中
      if (e.key === 'Escape') {
        if (state.editingBlockId) {
          state.setEditingBlockId(null);
          return;
        }
        if (state.selectedBlockId) {
          state.setSelectedBlockId(null);
          return;
        }
      }

      // 撤销 / 重做（非文本输入框，或明确按 Ctrl/Meta+Z 时）
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (isTextInput) return;
        e.preventDefault();
        if (e.shiftKey) {
          state.redo();
        } else {
          state.undo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (isTextInput) return;
        e.preventDefault();
        state.redo();
        return;
      }

      if (isTextInput || state.editingBlockId) return;

      // G 切换网格
      if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        state.cycleGridOverlay();
        return;
      }

      // R 灵感抽卡（不拦截 Ctrl+R / Cmd+R 刷新页面）
      if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        state.randomizeLayout('all');
        return;
      }

      // 选中文字块后的微调与删除
      if (!state.selectedBlockId) return;
      const block = state.doc.blocks.find((b) => b.id === state.selectedBlockId);
      if (!block) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        state.deleteBlock(block.id);
        return;
      }

      if (block.locked) return;

      const step = e.shiftKey ? 10 : 1;
      const resolved = resolveBlockProps(block, state.doc);

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        state.updateBlockLayout(block.id, { x: resolved.layout.x - step });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        state.updateBlockLayout(block.id, { x: resolved.layout.x + step });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.updateBlockLayout(block.id, { y: resolved.layout.y - step });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.updateBlockLayout(block.id, { y: resolved.layout.y + step });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
