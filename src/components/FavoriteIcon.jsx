import { MaterialIcons } from "@expo/vector-icons";
import { SymbolView } from "expo-symbols";
import { Platform } from "react-native";

const isIos = Platform.OS === "ios";

function FavoriteIcon({ filled = false, size = 18, color = "#ff6b6b" }) {
  const symbolName = filled ? "heart.fill" : "heart";
  const materialName = filled ? "favorite" : "favorite-outline";

  if (isIos) {
    return (
      <SymbolView
        name={symbolName}
        size={size}
        tintColor={color}
        fallback={
          <MaterialIcons name={materialName} size={size} color={color} />
        }
      />
    );
  }

  return <MaterialIcons name={materialName} size={size} color={color} />;
}

export default FavoriteIcon;
