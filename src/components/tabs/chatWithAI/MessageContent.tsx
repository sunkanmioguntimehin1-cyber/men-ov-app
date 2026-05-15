import React from "react";
import { View } from "react-native";
import { ActionPills } from "@/src/components/ActionPills";
import { InlineWidget } from "@/src/components/InlineWidget";
import { RenderFormattedText } from "@/src/components/renderFormattedText";
import type { Message } from "@/src/store/chatStore";
import { parseMessage } from "@/src/widgets/messageParser";

interface MessageContentProps {
  message: Message;
  selectedDate: string | null;
  durationData: string;
  lastInteractiveMessageId: string | null;
  isQuotaExhausted: boolean;
  handleDateBottomSheetOpen?: () => void;
  handleDurationBottomSheetOpen?: () => void;
  onActionPress: (messageId: string, action: string) => void;
  onDateSubmit: (messageId: string, payload: { date: string }) => void;
  onCycleSubmit: (messageId: string, payload: { cycleData: string }) => void;
  onSymptomSubmit: (
    messageId: string,
    payload: { symptomData: string },
  ) => void;
  onWidgetSubmit: (messageId: string) => (payload: any) => void;
}

export const MessageContent: React.FC<MessageContentProps> = ({
  message,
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
}) => {
  const segments = parseMessage(message.text);

  if (segments.length === 0) {
    return (
      <>{RenderFormattedText(message.text, { textColor: "black", linkColor: "#0e48c7" })}</>
    );
  }

  return (
    <>
      {segments.map((segment, index) => {
        switch (segment.type) {
          case "text":
            return segment.content ? (
              <View className="pb-2" key={index}>
                {RenderFormattedText(segment.content, {
                  textColor: "black",
                  linkColor: "#0e48c7",
                })}
              </View>
            ) : null;
          case "actions":
            return (
              <View
                className="overflow-hidden py-4"
                key={index}
                style={{ marginTop: 12 }}
              >
                <ActionPills
                  actions={segment.options}
                  messageId={message.id}
                  selectedButton={message.selectedAction}
                  onPress={(action) => onActionPress(message.id, action)}
                  disabled={
                    isQuotaExhausted ||
                    message.id !== lastInteractiveMessageId ||
                    !!message.selectedAction
                  }
                />
              </View>
            );
          case "widget":
            return (
              <View
                className="overflow-hidden py-4"
                key={index}
                style={{ marginTop: 12, paddingVertical: 8 }}
              >
                <InlineWidget
                  type={segment.name}
                  messageId={message.id}
                  selectedDate={selectedDate ?? undefined}
                  durationData={durationData}
                  initialDate={message.initialDate}
                  initialCycle={message.initialCycle}
                  initialSymptom={message.initialSymptom}
                  handleDurationBottomSheetOpen={
                    message.id !== lastInteractiveMessageId
                      ? undefined
                      : handleDurationBottomSheetOpen
                  }
                  handleDateBottomSheetOpen={
                    message.id !== lastInteractiveMessageId
                      ? undefined
                      : handleDateBottomSheetOpen
                  }
                  onSubmit={
                    segment.name === "date_picker"
                      ? (payload) => onDateSubmit(message.id, payload)
                      : segment.name === "cycle_form"
                        ? (payload) => onCycleSubmit(message.id, payload)
                        : segment.name === "symptom_form"
                          ? (payload) => onSymptomSubmit(message.id, payload)
                          : onWidgetSubmit(message.id)
                  }
                  submitted={
                    message.id !== lastInteractiveMessageId ||
                    !!message.selectedDate ||
                    !!message.selectedCycle ||
                    !!message.selectedSymptom
                  }
                  disabled={
                    isQuotaExhausted ||
                    message.id !== lastInteractiveMessageId ||
                    !!message.selectedDate ||
                    !!message.selectedCycle ||
                    !!message.selectedSymptom
                  }
                />
              </View>
            );
          default:
            return null;
        }
      })}

      {message.widget && !segments.some((s) => s.type === "widget") && (
        <View style={{ marginTop: 12 }}>
          <InlineWidget
            type={message.widget}
            messageId={message.id}
            selectedDate={selectedDate ?? undefined}
            durationData={durationData}
            initialDate={message.initialDate}
            initialCycle={message.initialCycle}
            initialSymptom={message.initialSymptom}
            handleDurationBottomSheetOpen={
              message.id !== lastInteractiveMessageId
                ? undefined
                : handleDurationBottomSheetOpen
            }
            handleDateBottomSheetOpen={
              message.id !== lastInteractiveMessageId
                ? undefined
                : handleDateBottomSheetOpen
            }
            onSubmit={
              message.widget === "date_picker"
                ? (payload) => onDateSubmit(message.id, payload)
                : message.widget === "cycle_form"
                  ? (payload) => onCycleSubmit(message.id, payload)
                  : message.widget === "symptom_form"
                    ? (payload) => onSymptomSubmit(message.id, payload)
                    : onWidgetSubmit(message.id)
            }
            submitted={
              isQuotaExhausted ||
              message.id !== lastInteractiveMessageId ||
              !!message.selectedDate ||
              !!message.selectedCycle ||
              !!message.selectedSymptom
            }
            disabled={
              isQuotaExhausted ||
              message.id !== lastInteractiveMessageId ||
              !!message.selectedDate ||
              !!message.selectedCycle ||
              !!message.selectedSymptom
            }
          />
        </View>
      )}
    </>
  );
};
