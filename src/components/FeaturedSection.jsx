import { memo, useCallback, useMemo, useRef } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import GameCard from "./GameCard";

const ITEM_WIDTH = 304; // featured card width (~290) + spacing

function FeaturedSection({
  data,
  onPressGame,
  title = "Featured Today",
  subtitle,
  rightAccessory,
}) {
  const keyExtractor = useCallback((item) => item.id, []);
  const renderFeaturedItem = useCallback(
    ({ item }) => (
      <GameCard
        game={item}
        onPress={() => onPressGame(item.id)}
        variant="featured"
      />
    ),
    [onPressGame],
  );

  const listRef = useRef(null);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {rightAccessory ? <View>{rightAccessory}</View> : null}
      </View>
      <FlatList
        ref={listRef}
        data={data}
        horizontal
        keyExtractor={keyExtractor}
        renderItem={renderFeaturedItem}
        showsHorizontalScrollIndicator={false}
        initialNumToRender={3}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews
        getItemLayout={(_, index) => ({
          length: ITEM_WIDTH,
          offset: ITEM_WIDTH * index,
          index,
        })}
      />
    </View>
  );
}
const MemoizedFeaturedSection = memo(FeaturedSection);
export default MemoizedFeaturedSection;

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },
  headerRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  title: {
    color: "#f0f4ff",
    fontSize: 18,
    fontWeight: "800",
  },
  subtitle: {
    color: "#9fb0d0",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
});
