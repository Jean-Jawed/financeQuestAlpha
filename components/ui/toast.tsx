/**
 * PASTFOLIO - UI COMPONENT: ToastContainer
 * Notifications empilées : la dernière devant, les précédentes en retrait derrière
 * elle (plusieurs séances closes d'affilée ne remplissent plus l'écran).
 * Survol, focus ou toucher : la pile se déplie pour tout relire.
 */

'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useToastStore } from '@/hooks/use-toast';
import { cn } from '@/lib/utils/cn';
import { useI18n } from '@/lib/i18n/client';

// ==========================================
// COMPONENT
// ==========================================

/** Cartes visibles derrière la première quand la pile est repliée */
const PEEK = 2;
/** Décalage de chaque carte en retrait (px) et écart une fois dépliée */
const PEEK_OFFSET = 10;
const GAP = 8;

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();
  const [expanded, setExpanded] = useState(false);
  const heights = useRef(new Map<string, number>());
  const [, forceRender] = useState(0);

  // La plus récente devant
  const stack = [...toasts].reverse();

  const measure = useCallback((id: string, el: HTMLDivElement | null) => {
    if (!el) return;
    const h = el.offsetHeight;
    if (heights.current.get(id) !== h) {
      heights.current.set(id, h);
      forceRender((n) => n + 1);
    }
  }, []);

  // Oublie les hauteurs des notifications parties ; replie la pile quand il en reste une
  useLayoutEffect(() => {
    const ids = new Set(toasts.map((t) => t.id));
    for (const id of heights.current.keys()) if (!ids.has(id)) heights.current.delete(id);
    if (toasts.length <= 1) setExpanded(false);
  }, [toasts]);

  const heightOf = (id: string) => heights.current.get(id) ?? 64;
  const frontHeight = stack.length ? heightOf(stack[0].id) : 0;
  const open = expanded && stack.length > 1;

  let offset = 0;
  const layout = stack.map((toast, index) => {
    const y = open ? offset : index * PEEK_OFFSET;
    offset += heightOf(toast.id) + GAP;
    return { toast, index, y };
  });
  const stackHeight = open
    ? offset - GAP
    : frontHeight + Math.min(stack.length - 1, PEEK) * PEEK_OFFSET;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100]" role="status" aria-live="polite">
      <div
        className={cn('relative w-[min(400px,calc(100vw-2rem))] transition-[height] duration-300', stack.length && 'pointer-events-auto')}
        style={{ height: stackHeight }}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        onFocus={() => setExpanded(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setExpanded(false);
        }}
        // Téléphone : un toucher sur la pile la déplie
        onClick={() => stack.length > 1 && setExpanded(true)}
      >
        {layout.map(({ toast, index, y }) => {
          const hidden = !open && index > PEEK;
          const behind = !open && index > 0;
          return (
            <div
              key={toast.id}
              ref={(el) => measure(toast.id, el)}
              className={cn(
                'absolute inset-x-0 top-0 origin-top transition-[transform,opacity] duration-300 ease-out',
                hidden && 'pointer-events-none'
              )}
              style={{
                transform: `translateY(${y}px) scale(${behind ? 1 - index * 0.05 : 1})`,
                opacity: hidden ? 0 : 1,
                zIndex: stack.length - index,
              }}
              aria-hidden={behind || undefined}
            >
              <Toast
                toast={toast}
                onClose={() => removeToast(toast.id)}
                // En retrait : même hauteur que la première, texte masqué (pas de chevauchement illisible)
                collapsedHeight={behind ? frontHeight : undefined}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// TOAST COMPONENT
// ==========================================

interface ToastProps {
  toast: {
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
  };
  onClose: () => void;
  /** Carte en retrait dans la pile : hauteur imposée, contenu masqué */
  collapsedHeight?: number;
}

function Toast({ toast, onClose, collapsedHeight }: ToastProps) {
  const { m } = useI18n();
  // Colors
  const colors = {
    success: 'border-l-gain',
    error: 'border-l-loss',
    info: 'border-l-paper-dim',
    warning: 'border-l-brass',
  };

  const iconColors = {
    success: 'text-gain',
    error: 'text-loss',
    info: 'text-paper-dim',
    warning: 'text-brass',
  };

  // Icons
  const icons = {
    success: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        />
      </svg>
    ),
    error: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
          clipRule="evenodd"
        />
      </svg>
    ),
    info: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
          clipRule="evenodd"
        />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
    ),
  };

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded border border-line border-l-4 bg-ink-3 p-4 shadow-lift',
        'pointer-events-auto animate-rise overflow-hidden',
        'w-full',
        colors[toast.type]
      )}
      style={collapsedHeight ? { height: collapsedHeight } : undefined}
    >
      <div className={cn('flex flex-1 items-center gap-3 transition-opacity duration-200', collapsedHeight && 'opacity-0')}>
      {/* Icon */}
      <div className={cn('flex-shrink-0', iconColors[toast.type])}>{icons[toast.type]}</div>

      {/* Message */}
      <p className="flex-1 text-sm font-medium text-paper">{toast.message}</p>

      {/* Close button */}
      <button
        onClick={onClose}
        className="flex-shrink-0 text-paper-dim transition-colors hover:text-paper"
        aria-label={m.common.closeNotification}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
      </div>
    </div>
  );
}
