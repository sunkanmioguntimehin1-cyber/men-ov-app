import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ChatHeaderProps {
  onBack: () => void;
  horizontalPadding?: number;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  onBack,
  horizontalPadding = 16,
}) => (
  <View
    className="flex-row items-center justify-between py-4"
    style={{ paddingHorizontal: horizontalPadding }}
  >
    <TouchableOpacity
      onPress={onBack}
      className="w-10 h-10 items-center justify-center"
    >
      <MaterialIcons name="arrow-back-ios" size={24} color="black" />
    </TouchableOpacity>
    <Text className="text-lg font-[PoppinsSemiBold] text-black">
      Chat with Ziena™
    </Text>
    <View className="w-10" />
  </View>
);
