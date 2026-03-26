import { memo, useCallback } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

function CategoryScroll({ categories, selected, onSelect }) {
  const keyExtractor = useCallback((item) => item, []);
  const renderCategoryItem = useCallback(
    ({ item }) => {
      const isSelected = item === selected;
      return (
        <Pressable
          onPress={() => onSelect(item)}
          style={[
            styles.chip,
            isSelected ? styles.selectedChip : styles.defaultChip,
          ]}
        >
          <Text
            style={[
              styles.chipText,
              isSelected ? styles.selectedText : styles.defaultText,
            ]}
          >
            {item}
          </Text>
        </Pressable>
      );
    },
    [onSelect, selected],
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        horizontal
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.contentContainer}
        showsHorizontalScrollIndicator={false}
        renderItem={renderCategoryItem}
        initialNumToRender={6}
        maxToRenderPerBatch={7}
        windowSize={4}
      />
    </View>
  );
}
const MemoizedCategoryScroll = memo(CategoryScroll);
export default MemoizedCategoryScroll;

const styles = StyleSheet.create({
  chip: {
    borderRadius: 18,
    marginRight: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "800",
  },
  container: {
    marginBottom: 18,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  defaultChip: {
    backgroundColor: "#0f162a",
    borderColor: "#1f2740",
    borderWidth: 1,
  },
  defaultText: {
    color: "#a9b6cf",
  },
  selectedChip: {
    backgroundColor: "#1d2642",
    borderColor: "#6f8aff",
    borderWidth: 1,
  },
  selectedText: {
    color: "#e6ebff",
  },
});
