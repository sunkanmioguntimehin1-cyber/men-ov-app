import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Animated, TouchableOpacity } from "react-native";

interface ScrollToBottomButtonProps {
  opacity: Animated.Value;
  onPress: () => void;
}

export const ScrollToBottomButton: React.FC<ScrollToBottomButtonProps> = ({
  opacity,
  onPress,
}) => (
  <Animated.View
    style={{
      position: "absolute",
      bottom: 16,
      right: 16,
      opacity,
    }}
  >
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-full shadow-lg p-3 border border-gray-200"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      }}
    >
      <MaterialIcons
        name="keyboard-arrow-down"
        size={28}
        color="#6B5591"
      />
    </TouchableOpacity>
  </Animated.View>
);
