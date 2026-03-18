import { memo, useCallback } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import GameCard from "./GameCard";

function FeaturedSection({ data, onPressGame }) {
  const keyExtractor = useCallback((item) => item.id, []);
  const renderFeaturedItem = useCallback(
    ({ item }) => (
      <GameCard game={item} onPress={() => onPressGame(item)} variant="featured" />
    ),
    [onPressGame]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Featured Today</Text>
      <FlatList
        data={data}
        horizontal
        keyExtractor={keyExtractor}
        renderItem={renderFeaturedItem}
        showsHorizontalScrollIndicator={false}
        initialNumToRender={3}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews
      />
    </View>
  );
}
const MemoizedFeaturedSection = memo(FeaturedSection);
export default MemoizedFeaturedSection;

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    color: "#f0f4ff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    paddingHorizontal: 20,
  },
});
