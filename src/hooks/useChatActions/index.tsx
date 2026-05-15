import { useCallback } from "react";
import type { ScrollView } from "react-native";
import { formatDateHeader } from "@/src/utils/formatDateHeader";
import useChatStore, { Message } from "@/src/store/chatStore";

export const useChatActions = (
  scrollViewRef: React.RefObject<ScrollView | null>,
  messages: Message[],
  setMessageDatail: (detail: any) => void,
  resetFetchFlag: () => void,
  setIsNearBottom: (val: boolean) => void,
) => {
  const scrollToEnd = useCallback(() => {
    setTimeout(() => {
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollToEnd({ animated: true });
        setIsNearBottom(true);
      }
    }, 100);
  }, [scrollViewRef, setIsNearBottom]);

  const sendUserMessage = useCallback(
    (text: string) => {
      const fullDate = new Date();
      const timestamp = fullDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = formatDateHeader(fullDate);

      useChatStore.getState().addMessage({
        id: `user-${Date.now()}`,
        text,
        isAi: false,
        timestamp,
        date,
        fullDate,
      });

      useChatStore.getState().addMessage({
        id: "typing-indicator",
        text: "...",
        isAi: true,
        timestamp,
        date,
        fullDate,
      });

      scrollToEnd();
      resetFetchFlag();
    },
    [scrollToEnd, resetFetchFlag],
  );

  const buildChatHistory = useCallback(
    async (newContent: string) => {
      const chatHistory = messages.map((msg) => ({
        role: msg.isAi ? "assistant" : "user",
        content: msg.text,
      }));

      setMessageDatail({
        messages: [
          ...chatHistory,
          {
            role: "user",
            content: newContent,
          },
        ],
      });
    },
    [messages, setMessageDatail],
  );

  const handleActionPress = useCallback(
    async (messageId: string, action: string) => {
      useChatStore.getState().updateMessageSelectedAction(messageId, action);
      sendUserMessage(action);
      await buildChatHistory(action);
    },
    [sendUserMessage, buildChatHistory],
  );

  const handleDateSubmit = useCallback(
    async (messageId: string, payload: { date: string }) => {
      useChatStore.getState().updateMessageSelectedDate(messageId, payload.date);
      sendUserMessage(payload.date);
      await buildChatHistory(payload.date);
    },
    [sendUserMessage, buildChatHistory],
  );

  const handleCycleSubmit = useCallback(
    async (messageId: string, payload: { cycleData: string }) => {
      useChatStore
        .getState()
        .updateMessageSelectedCycle(messageId, payload.cycleData);
      sendUserMessage(payload.cycleData);
      await buildChatHistory(payload.cycleData);
    },
    [sendUserMessage, buildChatHistory],
  );

  const handleSymptomSubmit = useCallback(
    async (messageId: string, payload: { symptomData: string }) => {
      useChatStore
        .getState()
        .updateMessageSelectedSymptom(messageId, payload.symptomData);
      sendUserMessage(payload.symptomData);
      await buildChatHistory(payload.symptomData);
    },
    [sendUserMessage, buildChatHistory],
  );

  const handleWidgetSubmit = useCallback(
    (messageId: string) => (payload: any) => {
      const fullDate = new Date();
      const timestamp = fullDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = formatDateHeader(fullDate);

      useChatStore.getState().addMessage({
        id: `user-${Date.now()}`,
        text: JSON.stringify(payload),
        isAi: false,
        timestamp,
        date,
        fullDate,
      });

      setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd({ animated: true });
          setIsNearBottom(true);
        }
      }, 100);
    },
    [scrollViewRef, setIsNearBottom],
  );

  return {
    handleActionPress,
    handleDateSubmit,
    handleCycleSubmit,
    handleSymptomSubmit,
    handleWidgetSubmit,
    sendUserMessage,
    buildChatHistory,
  };
};
