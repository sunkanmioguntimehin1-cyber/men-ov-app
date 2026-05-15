import React, { useMemo } from "react";
import type { QuotaInfo } from "@/src/widgets/messageParser";

interface QuotaError {
  message: string;
  refillsAt: string;
}

export const useQuota = (chatfrozen?: string, chatResetAt?: string) => {
  const [quotaInfo, setQuotaInfo] = React.useState<QuotaInfo | null>(null);
  const [quotaError, setQuotaError] = React.useState<QuotaError | null>(null);

  const isQuotaReset = useMemo(() => {
    if (!quotaInfo?.resets) return false;
    const resetTime = new Date(quotaInfo.resets).getTime();
    const now = Date.now();
    return now >= resetTime;
  }, [quotaInfo?.resets]);

  const isQuotaExhausted = quotaInfo?.status === "exhausted" && !isQuotaReset;

  const clearQuotaError = () => setQuotaError(null);

  return {
    quotaInfo,
    quotaError,
    isQuotaExhausted,
    isQuotaReset,
    setQuotaInfo,
    setQuotaError,
    clearQuotaError,
    chatfrozen,
    chatResetAt,
  };
};
