import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { elevatedShadow } from '@/lib/styles';

interface OnboardingCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function OnboardingCard({ icon, title, description, children }: OnboardingCardProps) {
  return (
    <View style={elevatedShadow} className="gap-4 rounded-3xl border border-border bg-card p-5">
      <View className="items-center gap-3">
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Icon as={icon} size={30} className="text-primary" />
        </View>
        <Text className="text-center text-xl font-bold text-foreground">{title}</Text>
        <Text className="text-center text-sm leading-5 text-muted-foreground">{description}</Text>
      </View>
      {children}
    </View>
  );
}
