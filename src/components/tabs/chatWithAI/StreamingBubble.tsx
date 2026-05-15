import React from "react";
import { Text, View } from "react-native";
import { RenderFormattedText } from "@/src/components/renderFormattedText";

interface StreamingBubbleProps {
  streamingText: string;
  timestamp: string;
  bubbleMaxWidth: number;
}

export const StreamingBubble: React.FC<StreamingBubbleProps> = ({
  streamingText,
  timestamp,
  bubbleMaxWidth,
}) => (
  <View className="mb-4 items-start">
    <View
      className="rounded-2xl p-4 rounded-tl-none overflow-hidden bg-secondary border border-[#FBC3F8]"
      style={{ maxWidth: bubbleMaxWidth }}
    >
      {RenderFormattedText(streamingText, {
        textColor: "black",
        linkColor: "#0e48c7",
      })}
      <Text style={{ color: "black", fontSize: 16 }}>▌</Text>
    </View>
    <Text className="text-xs text-gray-400 mt-1 px-2 font-[PoppinsRegular]">
      {timestamp}
    </Text>
  </View>
);
