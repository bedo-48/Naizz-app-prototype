import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radius, spacing, type, shadow } from '@/theme';
import { LiveDot } from './LiveDot';
import { Facepile, type Face } from './Facepile';
import type { RoomSummary } from '@/lib/types';

// Rich "live now" card for the deep-teal audio world. Host + a facepile of
// listeners + a live count makes a room feel populated and worth joining.
export function RoomCard({ room, onPress, width = 264 }: { room: RoomSummary; onPress: () => void; width?: number }) {
  const faces: Face[] = [
    { seed: room.hostUsername, name: room.hostDisplayName },
    ...Array.from({ length: Math.min(3, Math.max(0, room.listeners)) }, (_, i) => ({ seed: `${room.id}-l-${i}` })),
  ].slice(0, 4);
  const extra = Math.max(0, room.listeners - 3);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Join live room ${room.title}`}
      style={({ pressed }) => ({
        width,
        backgroundColor: colors.deep,
        borderRadius: radius.xl,
        padding: spacing.lg,
        gap: spacing.md,
        transform: [{ scale: pressed ? 0.98 : 1 }],
        ...shadow.md,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.live, borderRadius: radius.pill, paddingLeft: 8, paddingRight: 10, paddingVertical: 4 }}>
          <LiveDot size={6} color={colors.white} />
          <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 0.6, color: colors.white }}>LIVE</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Feather name="headphones" size={13} color={colors.onDeepSoft} style={{ marginRight: 5 }} />
        <Text style={[type.caption, { color: colors.onDeepSoft }]}>{room.listeners}</Text>
      </View>

      <Text numberOfLines={2} style={[type.title3, { color: colors.onDeep, minHeight: 44 }]}>
        {room.title || 'Live room'}
      </Text>

      <Facepile faces={faces} extra={extra} size={24} label={`@${room.hostUsername}`} labelColor={colors.onDeepSoft} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 10, marginTop: spacing.xs }}>
        <Feather name="radio" size={15} color={colors.white} />
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.white }}>Join room</Text>
      </View>
    </Pressable>
  );
}
