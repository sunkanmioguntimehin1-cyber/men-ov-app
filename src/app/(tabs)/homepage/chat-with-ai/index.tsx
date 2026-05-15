import { useGetAllChatAiHistory } from "@/src/api_services/chatApi/chatQuery";
import { useGetUser } from "@/src/api_services/userApi/userQuery";
import QuotaBanner from "@/src/components/QuotaBanner";
import { AiAvatar } from "@/src/components/tabs/chatWithAI/AiAvatar";
import { AiBubble } from "@/src/components/tabs/chatWithAI/AiBubble";
import { ChatHeader } from "@/src/components/tabs/chatWithAI/ChatHeader";
import { ChatInput } from "@/src/components/tabs/chatWithAI/ChatInput";
import { DateSeparator } from "@/src/components/tabs/chatWithAI/DateSeparator";
import { QuotaErrorBubble } from "@/src/components/tabs/chatWithAI/QuotaErrorBubble";
import { ScrollToBottomButton } from "@/src/components/tabs/chatWithAI/ScrollToBottomButton";
import { StreamingBubble } from "@/src/components/tabs/chatWithAI/StreamingBubble";
import { UserBubble } from "@/src/components/tabs/chatWithAI/UserBubble";
import Duration from "@/src/components/tabs/home-modal/CycleTracking/logCycleBottomSheet/Duration";
import StartDateBottomSheet from "@/src/components/tabs/home-modal/CycleTracking/logCycleBottomSheet/StartDateBottomSheet";
import BottomSheetScreen from "@/src/custom-components/BottomSheetScreen";
import Screen from "@/src/layout/Screen";
import useChatStore from "@/src/store/chatStore";
import {
  CyclePayload,
  extractQuota,
  extractSelection,
  parseWidgetSelection,
  SymptomPayload,
} from "@/src/widgets/messageParser";
import { MaterialIcons } from "@expo/vector-icons";
import BottomSheet from "@gorhom/bottom-sheet";
import { useQueryClient } from "@tanstack/react-query";
import { formatDateHeader } from "@/src/utils/formatDateHeader";
import { shouldShowDateSeparator } from "@/src/utils/shouldShowDateSeparator";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useChatActions } from "@/src/hooks/useChatActions";
import { useChatStream } from "@/src/hooks/useChatStream";
import { useQuota } from "@/src/hooks/useQuota";
import { useScrollManager } from "@/src/hooks/useScrollManager";

const ChatWithAi = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [message, setMessage] = useState("");
  const [chatMessage, setChatMessage] = useState("");
  const lastChatMessageRef = useRef("");
  const appState = useRef(AppState.currentState);

  const getUserData = useGetUser();
  const getAllChatAiHistory = useGetAllChatAiHistory();
  const chatfrozen = getUserData?.data?.chatConfig?.frozenAt;
  const chatResetAt = getUserData?.data?.chatConfig?.resetAt;

  const {
    quotaInfo,
    quotaError,
    setQuotaInfo,
    setQuotaError,
    clearQuotaError,
  } = useQuota(chatfrozen, chatResetAt);

  const {
    scrollViewRef,
    showScrollButton,
    scrollButtonOpacity,
    scrollToBottom,
    handleScroll,
    setIsNearBottom,
  } = useScrollManager();

  const { isStreaming, streamingText, setMessageDatail, resetFetchFlag } =
    useChatStream({ setQuotaInfo, onQuotaExceeded: setQuotaError });

  const messages = useChatStore((s) => s.messages);
  const { handleActionPress, handleDateSubmit, handleCycleSubmit, handleSymptomSubmit, handleWidgetSubmit } =
    useChatActions(scrollViewRef, messages, setMessageDatail, resetFetchFlag, setIsNearBottom);

  const [hasLoadedInitially, setHasLoadedInitially] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [durationData, setDurationData] = useState("");
  const [selectedSymptomDate, setSelectedSymptomDate] = useState(null);

  const lastInteractiveMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].isAi) return messages[i].id;
    }
    return null;
  }, [messages]);

  const containerMaxWidth = Math.min(width, 900);
  const horizontalPadding = width >= 1024 ? 32 : width >= 768 ? 24 : 16;
  const contentWidth = containerMaxWidth - horizontalPadding * 2;
  const bubbleMaxWidth = Math.min(640, contentWidth * 0.9);

  // AppState tracking
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        console.log("App has come to the foreground - preventing auto-fetch");
      }
      appState.current = nextAppState;
    });
    return () => subscription.remove();
  }, []);

  // Track chatMessage changes
  useEffect(() => {
    if (chatMessage && chatMessage !== lastChatMessageRef.current) {
      lastChatMessageRef.current = chatMessage;
    }
  }, [chatMessage]);

  // Refetch user data when frozen state changes
  useEffect(() => {
    if (!chatfrozen) getUserData.refetch();
  }, [chatfrozen, chatResetAt, getUserData]);

  // Transform server data to messages
  useEffect(() => {
    let isMounted = true;
    useChatStore.getState().clearMessages();

    if (
      getAllChatAiHistory.data?.messages &&
      Array.isArray(getAllChatAiHistory.data.messages)
    ) {
      const serverMessages = getAllChatAiHistory.data.messages;

      const transformedMessages = serverMessages.map((msg: any) => {
        const fullDate = new Date(msg.created_at);
        const timestamp = fullDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const date = formatDateHeader(fullDate);
        const selectedAction = extractSelection(msg.content);

        const rawSelection = extractSelection(msg.content);
        let selectedDate: string | undefined;
        let selectedCycle: string | undefined;
        let selectedSymptom: string | undefined;
        let initialDate: string | undefined;
        let initialCycle: CyclePayload | undefined;
        let initialSymptom: SymptomPayload | undefined;

        if (rawSelection) {
          const parsed = parseWidgetSelection(rawSelection);
          if (parsed) {
            switch (parsed.widgetType) {
              case "date_picker":
                initialDate = parsed.payload as string;
                selectedDate = parsed.payload as string;
                break;
              case "cycle_form":
                initialCycle = parsed.payload as CyclePayload;
                selectedCycle = rawSelection;
                break;
              case "symptom_form":
                initialSymptom = parsed.payload as SymptomPayload;
                selectedSymptom = rawSelection;
                break;
            }
          }
        }

        return {
          id: msg.id,
          text: msg.content,
          isAi: msg.role === "assistant",
          timestamp,
          date,
          fullDate,
          selectedAction,
          selectedDate,
          selectedCycle,
          selectedSymptom,
          initialDate,
          initialCycle,
          initialSymptom,
        };
      });

      const quotaMessages = serverMessages.filter(
        (msg: any) =>
          msg.role === "assistant" && msg.content?.includes("<<QUOTA:"),
      );
      const quotaMsg = quotaMessages.length ? quotaMessages[0] : undefined;
      if (quotaMsg) {
        const q = extractQuota(quotaMsg.content);
        if (q) setQuotaInfo(q);
      }

      transformedMessages.sort(
        (a: any, b: any) => a.fullDate.getTime() - b.fullDate.getTime(),
      );

      useChatStore.getState().setMessages(transformedMessages);

      if (isMounted && transformedMessages.length > 0 && !hasLoadedInitially) {
        setHasLoadedInitially(true);
        requestAnimationFrame(() => {
          setTimeout(() => {
            if (isMounted && scrollViewRef.current) {
              scrollViewRef.current.scrollToEnd({ animated: false });
              setIsNearBottom(true);
            }
          }, 150);
        });
      }
    }

    return () => {
      isMounted = false;
    };
  }, [getAllChatAiHistory.data]);

  const handleSend = async () => {
    clearQuotaError();
    if (message.trim() && !isStreaming) {
      const userMessageText = message.trim();
      const fullDate = new Date();
      const timestamp = fullDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = formatDateHeader(fullDate);

      useChatStore.getState().addMessage({
        id: `temp-${Date.now()}`,
        text: userMessageText,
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

      setMessage("");
      resetFetchFlag();

      setMessageDatail({
        messages: [{ role: "user", content: userMessageText }],
      });

      requestAnimationFrame(() => {
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
          setIsNearBottom(true);
        }, 100);
      });

      setChatMessage(userMessageText);
    }
  };

  // Bottom sheet handlers
  const snapPoints = useMemo(() => ["30%", "50%"], []);

  const datebottomSheetRef = React.useRef<BottomSheet>(null);
  const handleDateBottomSheetOpen = () => datebottomSheetRef.current?.expand();
  const handleDateBottomSheetClose = () =>
    datebottomSheetRef.current?.close();

  const dateSymptomBottomSheetRef = React.useRef<BottomSheet>(null);
  const handleDateSymptomBottomSheetOpen = () =>
    dateSymptomBottomSheetRef.current?.expand();
  const handleDateSymptomBottomSheetClose = () =>
    dateSymptomBottomSheetRef.current?.close();

  const durationBottomSheetRef = React.useRef<BottomSheet>(null);
  const handleDurationBottomSheetOpen = () =>
    durationBottomSheetRef.current?.expand();
  const handleDurationBottomSheetClose = () =>
    durationBottomSheetRef.current?.close();

  const isLoadingHistory = getAllChatAiHistory.isLoading;
  const isErrorHistory = getAllChatAiHistory.isError;

  const insetsBottomPadding =
    Platform.OS === "ios" ? insets.bottom + 8 : insets.bottom + 6;

  return (
    <Screen className="bg-white">
      <ImageBackground
        source={require("@/assets/images/AI.png")}
        style={{ height: "100%", width: "100%" }}
        resizeMode="cover"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
        >
          <View
            style={{
              flex: 1,
              alignSelf: "center",
              width: "100%",
              maxWidth: containerMaxWidth,
            }}
          >
            <ChatHeader
              onBack={() => router.back()}
              horizontalPadding={horizontalPadding}
            />
            <AiAvatar />

            {isLoadingHistory && (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" color="#000" />
                <Text className="mt-2 text-gray-500 font-[PoppinsRegular]">
                  Loading chat history...
                </Text>
              </View>
            )}

            {isErrorHistory && !isLoadingHistory && (
              <View className="flex-1 items-center justify-center px-6">
                <MaterialIcons
                  name="error-outline"
                  size={48}
                  color="#EF4444"
                />
                <Text className="mt-2 text-gray-700 font-[PoppinsSemiBold] text-center">
                  Failed to load chat history
                </Text>
                <Text className="mt-1 text-gray-500 font-[PoppinsRegular] text-center">
                  Please try again later
                </Text>
              </View>
            )}

            {!isLoadingHistory && !isErrorHistory && (
              <View style={{ flex: 1, position: "relative" }}>
                <ScrollView
                  ref={scrollViewRef}
                  contentContainerStyle={{
                    paddingVertical: 16,
                    paddingHorizontal: horizontalPadding,
                    flexGrow: 1,
                  }}
                  style={{ flex: 1 }}
                  showsVerticalScrollIndicator={false}
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                >
                  {messages.length === 0 && !isStreaming ? (
                    <View className="flex-1 items-center justify-center">
                      <MaterialIcons
                        name="chat-bubble-outline"
                        size={64}
                        color="#D1D5DB"
                      />
                      <Text className="mt-4 text-gray-500 font-[PoppinsRegular] text-center">
                        No messages yet. Start a conversation!
                      </Text>
                    </View>
                  ) : (
                    <>
                      {messages.map((item, index) => {
                        const prevMessage =
                          index > 0 ? messages[index - 1] : null;
                        const showDateSeparatorFlag = shouldShowDateSeparator(
                          item,
                          prevMessage,
                        );

                        return (
                          <View key={item.id}>
                            {showDateSeparatorFlag && (
                              <DateSeparator date={item.date} />
                            )}
                            <View
                              className={`mb-4 ${item.isAi ? "items-start" : "items-end"}`}
                            >
                              {item.isAi ? (
                                <AiBubble
                                  message={item}
                                  bubbleMaxWidth={bubbleMaxWidth}
                                  selectedDate={selectedDate}
                                  durationData={durationData}
                                  lastInteractiveMessageId={
                                    lastInteractiveMessageId
                                  }
                                  isQuotaExhausted={
                                    quotaInfo?.status === "exhausted"
                                  }
                                  handleDateBottomSheetOpen={
                                    handleDateBottomSheetOpen
                                  }
                                  handleDurationBottomSheetOpen={
                                    handleDurationBottomSheetOpen
                                  }
                                  onActionPress={handleActionPress}
                                  onDateSubmit={handleDateSubmit}
                                  onCycleSubmit={handleCycleSubmit}
                                  onSymptomSubmit={handleSymptomSubmit}
                                  onWidgetSubmit={handleWidgetSubmit}
                                />
                              ) : (
                                <UserBubble
                                  text={item.text}
                                  timestamp={item.timestamp}
                                  bubbleMaxWidth={bubbleMaxWidth}
                                />
                              )}
                            </View>
                          </View>
                        );
                      })}

                      {isStreaming && streamingText && (
                        <StreamingBubble
                          streamingText={streamingText}
                          timestamp={new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          bubbleMaxWidth={bubbleMaxWidth}
                        />
                      )}

                      {quotaError && (
                        <QuotaErrorBubble
                          quotaError={quotaError}
                          bubbleMaxWidth={bubbleMaxWidth}
                        />
                      )}
                    </>
                  )}
                </ScrollView>

                {showScrollButton && (
                  <ScrollToBottomButton
                    opacity={scrollButtonOpacity}
                    onPress={() => {
                      scrollToBottom(true);
                      setIsNearBottom(true);
                    }}
                  />
                )}
              </View>
            )}

            {chatfrozen && (
              <View
                style={{
                  paddingHorizontal: horizontalPadding,
                  paddingBottom: 4,
                }}
              >
                <QuotaBanner info={chatResetAt} />
              </View>
            )}

            <ChatInput
              value={message}
              onChangeText={setMessage}
              onSend={handleSend}
              disabled={isLoadingHistory || isStreaming || !!chatfrozen}
              isStreaming={isStreaming}
              horizontalPadding={horizontalPadding}
              paddingBottom={insetsBottomPadding}
            />
          </View>
        </KeyboardAvoidingView>
      </ImageBackground>

      <BottomSheetScreen
        snapPoints={snapPoints}
        ref={datebottomSheetRef}
        isBackdropComponent={true}
        enablePanDownToClose={true}
        index={-1}
        message={
          <StartDateBottomSheet
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            handleDateBottomSheetClose={handleDateBottomSheetClose}
          />
        }
      />

      <BottomSheetScreen
        snapPoints={snapPoints}
        ref={durationBottomSheetRef}
        isBackdropComponent={true}
        enablePanDownToClose={true}
        index={-1}
        message={
          <Duration
            handleDurationBottomSheetClose={handleDurationBottomSheetClose}
            durationData={durationData}
            setDurationData={setDurationData}
          />
        }
      />
    </Screen>
  );
};

export default ChatWithAi;
