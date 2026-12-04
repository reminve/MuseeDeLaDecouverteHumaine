import React, { useEffect, useRef } from 'react';
import '../index';
import type { LithaCoffeeComponentElement } from '../core/LithaCoffeeComponent';

export interface LithaCoffeeComponentProps {
  isLoading: boolean;
  progress?: number | null;
  modal?: boolean;
  label?: string;
  onComplete?: () => void;
}

export const LithaCoffeeComponent: React.FC<LithaCoffeeComponentProps> = ({
  isLoading,
  progress = null,
  modal = false,
  label = 'PRÉPARATION EN COURS',
  onComplete,
}) => {
  const ref = useRef<LithaCoffeeComponentElement | null>(null);
  const progressRef = useRef<number | null>(progress);
  const labelRef = useRef<string>(label);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    labelRef.current = label;
    const el = ref.current;
    if (!el) return;
    el.setLabel(label);
  }, [label]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (isLoading) {
      el.start({ modal, label: labelRef.current, progress: progressRef.current });
    } else {
      el.stop();
    }
  }, [isLoading, modal]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isLoading) return;
    el.setProgress(progress ?? null);
  }, [progress, isLoading]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !onComplete) return;
    const handler = () => onComplete();
    el.addEventListener('litha:complete', handler);
    return () => el.removeEventListener('litha:complete', handler);
  }, [onComplete]);

  return React.createElement('litha-coffee-component', { ref });
};
