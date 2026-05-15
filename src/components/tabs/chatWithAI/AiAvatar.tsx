import { Image } from "expo-image";
import React from "react";
import { View } from "react-native";

export const AiAvatar: React.FC = () => (
  <View className="items-center px-6">
    <View className="w-32 h-32 border border-[#EAEAEA] rounded-full overflow-hidden">
      <Image
        source={require("@/assets/images/ziena-ai.png")}
        style={{ width: "100%", height: "100%", borderRadius: 100 }}
        contentFit="contain"
      />
    </View>
  </View>
);
