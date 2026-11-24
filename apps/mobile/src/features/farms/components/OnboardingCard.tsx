import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { Icon, Text } from '@/components/ui';

interface OnboardingCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
}

/** Onboarding adım çerçevesi — düz: form doğrudan arka plan üzerinde (kart/gölge yok). */
export function OnboardingCard({ icon, title, description, children }: OnboardingCardProps) {
  return (
    <View className="gap-4">
      <View className="items-center gap-3 pb-2">
        <View className="h-16 w-16 items-center justify-center rounded-lg bg-secondary">
          <Icon as={icon} size={30} className="text-foreground" />
        </View>
        <Text role="heading" className="text-center text-xl font-bold text-foreground">
          {title}
        </Text>
        <Text className="text-center text-sm leading-5 text-muted-foreground">{description}</Text>
      </View>
      {children}
    </View>
  );
}
