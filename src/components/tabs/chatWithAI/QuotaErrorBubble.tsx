import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface QuotaErrorBubbleProps {
  quotaError: {
    message: string;
    refillsAt: string;
  };
  bubbleMaxWidth: number;
}

export const QuotaErrorBubble: React.FC<QuotaErrorBubbleProps> = ({
  quotaError,
  bubbleMaxWidth,
}) => {
  const router = useRouter();

  const now = new Date();
  const timestamp = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View className="mb-4 items-start">
      <View
        style={{
          maxWidth: bubbleMaxWidth,
          backgroundColor: "#FFF7ED",
          borderRadius: 16,
          borderTopLeftRadius: 4,
          borderWidth: 1,
          borderColor: "#FED7AA",
          padding: 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 18, marginRight: 8 }}>⏳</Text>
          <Text
            style={{
              fontFamily: "PoppinsSemiBold",
              fontSize: 14,
              color: "#C2410C",
            }}
          >
            Daily limit reached
          </Text>
        </View>

        <Text
          style={{
            fontFamily: "PoppinsRegular",
            fontSize: 13,
            color: "#9A3412",
            lineHeight: 20,
            marginBottom: 10,
          }}
        >
          {`You've used all your messages for today. Your quota refreshes at `}
          <Text style={{ fontFamily: "PoppinsSemiBold" }}>
            {quotaError.refillsAt}
          </Text>
          .
        </Text>

        <TouchableOpacity
          onPress={() =>
            router.push(
              "/(tabs)/homepage/profilepage/paywall-screen" as any,
            )
          }
          style={{
            backgroundColor: "#EA580C",
            borderRadius: 10,
            paddingVertical: 9,
            paddingHorizontal: 16,
            alignSelf: "flex-start",
          }}
        >
          <Text
            style={{
              fontFamily: "PoppinsSemiBold",
              fontSize: 13,
              color: "#fff",
            }}
          >
            Upgrade for unlimited access →
          </Text>
        </TouchableOpacity>
      </View>

      <Text
        style={{
          fontSize: 11,
          color: "#9ca3af",
          marginTop: 4,
          paddingHorizontal: 8,
          fontFamily: "PoppinsRegular",
        }}
      >
        {timestamp}
      </Text>
    </View>
  );
};
