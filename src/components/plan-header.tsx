import type { ReactNode } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Badge, Heading, Row } from '@/components/ui';

export function PlanHeader({
  name,
  detail,
  right,
}: {
  name: string;
  detail: string;
  right?: ReactNode;
}) {
  return (
    <Row style={{ gap: 12, paddingVertical: 4 }}>
      <Badge filled letter={name} size={44} />
      <View style={{ flex: 1 }}>
        <Heading>{name}</Heading>
        {detail !== '' && (
          <ThemedText type="small" themeColor="muted">
            {detail}
          </ThemedText>
        )}
      </View>
      {right}
    </Row>
  );
}
