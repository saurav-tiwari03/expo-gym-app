import type { IconName } from '@/components/ui';

export type HeaderMenuAction = {
  label: string;
  icon: IconName;
  onPress: () => void;
  disabled?: boolean;
  /** Shown in red. */
  destructive?: boolean;
};

export type HeaderMenuProps = {
  /** What VoiceOver calls the ••• button. */
  label: string;
  actions: HeaderMenuAction[];
};
