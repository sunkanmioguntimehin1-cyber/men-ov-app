import React from "react";
import { Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { formatUserMessageForDisplay } from "@/src/utils/formatUserMessageForDisplay";

interface UserBubbleProps {
  text: string;
  timestamp: string;
  bubbleMaxWidth: number;
}

export const UserBubble: React.FC<UserBubbleProps> = ({
  text,
  timestamp,
  bubbleMaxWidth,
}) => (
  <>
    <LinearGradient
      colors={["#6B5591", "#6E3F8C", "#853385", "#9F3E83"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderRadius: 16,
        borderTopRightRadius: 4,
        maxWidth: bubbleMaxWidth,
      }}
    >
      <Text className="text-base text-white font-[PoppinsRegular]">
        {formatUserMessageForDisplay(text)}
      </Text>
    </LinearGradient>
    <Text className="text-xs text-gray-400 mt-1 px-2 font-[PoppinsRegular]">
      {timestamp}
    </Text>
  </>
);
