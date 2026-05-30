export interface NavItem {
  path: string;
  label: string;
  step: string;
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/finetuning', label: 'Finetuning', step: '1' },
  { path: '/distillation', label: 'Distillation', step: '2' },
  { path: '/inferencing', label: 'Inferencing', step: '3' },
];
