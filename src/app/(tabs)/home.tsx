import { useCallback, useState } from 'react';
import { View, Text, FlatList, ScrollView, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { VoiceCard } from '@/components/VoiceCard';
import { RoomCard } from '@/components/RoomCard';
import { EmptyState } from '@/components/EmptyState';
import { FeedSkeleton } from '@/components/Skeleton';
import { SectionLabel } from '@/components/SectionLabel';
import { colors, radius, spacing, type, shadow } from '@/theme';
import { fetchFeed } from '@/lib/api';
import { listLiveRooms } from '@/lib/rooms';
import type { FeedPost, RoomSummary } from '@/lib/types';

function LiveNow({ rooms, onOpen }: { rooms: RoomSummary[]; onOpen: (id: string) => void }) {
  const total = rooms.reduce((n, r) => n + r.listeners, 0);
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.gutter }}>
        <SectionLabel>Live now</SectionLabel>
        <View style={{ flex: 1 }} />
        <Text style={[type.caption, { color: colors.textMuted }]}>{total} listening</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md, paddingHorizontal: spacing.gutter }}>
        {rooms.map((r) => (
          <RoomCard key={r.id} room={r} onPress={() => onOpen(r.id)} />
        ))}
      </ScrollView>
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([fetchFeed('latest'), listLiveRooms()]);
      setPosts(p);
      setRooms(r);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const header = (
    <View style={{ gap: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.xs }}>
      {rooms.length > 0 ? <LiveNow rooms={rooms} onOpen={(id) => router.push({ pathname: '/room', params: { id } })} /> : null}
      <View style={{ marginHorizontal: spacing.gutter, backgroundColor: colors.cream, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.md, ...shadow.xs }}>
        <View style={{ gap: spacing.xs }}>
          <Text style={[type.title3, { color: colors.ink }]}>Got something to say?</Text>
          <Text style={[type.subhead, { color: colors.textSec }]}>
            Start a room — even two friends counts. No stage fright here.
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button label="Start a room" icon="radio" onPress={() => router.push('/create-room')} style={{ flex: 1 }} fill height={46} />
          <Button label="Voice note" variant="secondary" icon="mic" onPress={() => router.push('/record')} style={{ flex: 1 }} fill height={46} />
        </View>
      </View>
    </View>
  );

  return (
    <Screen>
      <View style={{ height: 56, paddingHorizontal: spacing.gutter, flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, fontSize: 26, fontWeight: '800', color: colors.primary, letterSpacing: -0.5 }}>Naizz</Text>
        <IconButton name="search" accessibilityLabel="Search" />
        <IconButton name="message-circle" accessibilityLabel="Messages" onPress={() => router.push('/messages')} />
      </View>
      {loading ? (
        <FeedSkeleton />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: spacing.gutter }}>
              <VoiceCard post={item} showReplies onChanged={load} />
            </View>
          )}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingBottom: spacing.xxl, gap: spacing.lg }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListEmptyComponent={
            <EmptyState
              icon="mic"
              title="No voices yet"
              subtitle="Be the first to speak up. Tap the mic and post a voice — it only takes a few seconds."
              actionLabel="Record a voice"
              onAction={() => router.push('/record')}
            />
          }
        />
      )}
    </Screen>
  );
}
