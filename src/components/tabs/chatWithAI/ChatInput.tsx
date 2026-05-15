import { GradientMaterialIcon } from "@/src/custom-components/GradientIcon";
import CustomInput from "@/src/custom-components/CustomInput";
import React from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";

interface ChatInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  disabled: boolean;
  isStreaming: boolean;
  horizontalPadding?: number;
  paddingBottom?: number;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChangeText,
  onSend,
  disabled,
  isStreaming,
  horizontalPadding = 16,
  paddingBottom = 8,
}) => (
  <View
    className="border-t border-[#EAEAEA] bg-white"
    style={{
      paddingTop: 8,
      paddingHorizontal: horizontalPadding,
      paddingBottom,
    }}
  >
    <View className="flex-row items-center space-x-2">
      <View className="flex-1 mx-2">
        <CustomInput
          placeholder="Ask Ziena™..."
          value={value}
          onChangeText={(text) => text !== undefined && onChangeText(text)}
          primary
          returnKeyType="send"
          onSubmitEditing={onSend}
          autoCapitalize="sentences"
          editable={!disabled}
        />
      </View>
      <TouchableOpacity
        onPress={onSend}
        disabled={!value.trim() || disabled}
        className={`w-12 h-12 rounded-full items-center justify-center ${
          value.trim() && !disabled ? "bg-primaryLight" : "bg-[#F4EBFF]"
        }`}
      >
        {isStreaming ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <GradientMaterialIcon
            name="send"
            size={20}
            gradientColors={[
              "#6B5591",
              "#6E3F8C",
              "#853385",
              "#9F3E83",
            ]}
          />
        )}
      </TouchableOpacity>
    </View>
  </View>
);
