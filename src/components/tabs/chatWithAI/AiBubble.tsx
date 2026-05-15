import React from "react";
import { Text, View } from "react-native";
import { TypingDots } from "@/src/custom-components/TypingDots";
import { MessageContent } from "./MessageContent";
import type { Message } from "@/src/store/chatStore";

interface AiBubbleProps {
  message: Message;
  bubbleMaxWidth: number;
  selectedDate: string | null;
  durationData: string;
  lastInteractiveMessageId: string | null;
  isQuotaExhausted: boolean;
  handleDateBottomSheetOpen?: () => void;
  handleDurationBottomSheetOpen?: () => void;
  onActionPress: (messageId: string, action: string) => void;
  onDateSubmit: (messageId: string, payload: { date: string }) => void;
  onCycleSubmit: (messageId: string, payload: { cycleData: string }) => void;
  onSymptomSubmit: (messageId: string, payload: { symptomData: string }) => void;
  onWidgetSubmit: (messageId: string) => (payload: any) => void;
}

export const AiBubble: React.FC<AiBubbleProps> = ({
  message,
  bubbleMaxWidth,
  selectedDate,
  durationData,
  lastInteractiveMessageId,
  isQuotaExhausted,
  handleDateBottomSheetOpen,
  handleDurationBottomSheetOpen,
  onActionPress,
  onDateSubmit,
  onCycleSubmit,
  onSymptomSubmit,
  onWidgetSubmit,
}) => (
  <>
    <View
      className="rounded-2xl rounded-tl-none overflow-hidden"
      style={{ maxWidth: bubbleMaxWidth }}
    >
      {message.id === "typing-indicator" ? (
        <View className="flex-row space-x-1 py-1 items-center">
          <TypingDots />
        </View>
      ) : (
        <View
          className="p-4 rounded-2xl bg-secondary border border-[#FBC3F8]"
          style={{ maxWidth: bubbleMaxWidth }}
        >
          <Text className="text-base font-[PoppinsRegular]">
            <MessageContent
              message={message}
              selectedDate={selectedDate}
              durationData={durationData}
              lastInteractiveMessageId={lastInteractiveMessageId}
              isQuotaExhausted={isQuotaExhausted}
              handleDateBottomSheetOpen={handleDateBottomSheetOpen}
              handleDurationBottomSheetOpen={handleDurationBottomSheetOpen}
              onActionPress={onActionPress}
              onDateSubmit={onDateSubmit}
              onCycleSubmit={onCycleSubmit}
              onSymptomSubmit={onSymptomSubmit}
              onWidgetSubmit={onWidgetSubmit}
            />
          </Text>
        </View>
      )}
    </View>
    <Text className="text-xs text-gray-400 mt-1 px-2 font-[PoppinsRegular]">
      {message.timestamp}
    </Text>
  </>
);
