import * as Icons from 'lucide-react';
import { LucideProps } from 'lucide-react';

export const Icon = ({ name, ...props }: { name: string } & LucideProps) => {
  const LucideIcon = (Icons as any)[name];
  if (!LucideIcon) return <Icons.HelpCircle {...props} />;
  return <LucideIcon {...props} />;
};
