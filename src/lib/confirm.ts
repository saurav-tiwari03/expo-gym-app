import { useSyncExternalStore } from 'react';
import { Keyboard } from 'react-native';

export type Confirmation = {
  title: string;
  message: string;
  /** The button that goes ahead. */
  action: string;
  onConfirm: () => void;
};

let current: Confirmation | null = null;
const listeners = new Set<() => void>();

function show(next: Confirmation | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The question on screen, for the card in the root layout. */
export const useConfirmation = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => null
  );

/** Asks in a card at the bottom of the screen. */
export function confirm(confirmation: Confirmation) {
  Keyboard.dismiss();
  show(confirmation);
}

/** Runs once the card is off screen. A second tap on a button does nothing. */
export function answer(confirmation: Confirmation, confirmed: boolean) {
  if (current !== confirmation) return;
  show(null);
  if (confirmed) confirmation.onConfirm();
}

export function confirmDelete(
  what: string,
  onDelete: () => void,
  kind: 'entry' | 'plan' | 'workout' = 'entry'
) {
  confirm({
    title: `Delete this ${kind}?`,
    message: what,
    action: 'Delete',
    onConfirm: onDelete,
  });
}
