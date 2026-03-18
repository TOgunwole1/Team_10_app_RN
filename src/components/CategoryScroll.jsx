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
          style={[styles.chip, isSelected ? styles.selectedChip : styles.defaultChip]}
        >
          <Text style={[styles.chipText, isSelected ? styles.selectedText : styles.defaultText]}>
            {item}
          </Text>
        </Pressable>
      );
    },
    [onSelect, selected]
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
    borderRadius: 16,
    marginRight: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
  },
  container: {
    marginBottom: 14,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  defaultChip: {
    backgroundColor: "#1a1f2b",
    borderColor: "#242c3c",
    borderWidth: 1,
  },
  defaultText: {
    color: "#9da9bf",
  },
  selectedChip: {
    backgroundColor: "#23324a",
    borderColor: "#4a6ea8",
    borderWidth: 1,
  },
  selectedText: {
    color: "#dceaff",
  },
});
