"use client";

import {
  fetchDailyRewardStatus,
  updateRewards,
  type DailyRewardStatus,
  type DashboardProfile,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function DailyRewards() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);
  const {
    data: rewardStatus,
    isError: isRewardStatusError,
    isFetching: isRewardStatusFetching,
    isLoading: isRewardStatusLoading,
    refetch: refetchRewardStatus,
  } = useQuery({
    queryKey: ["dailyReward"],
    queryFn: fetchDailyRewardStatus,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!rewardStatus) return;

    const delay = Date.parse(rewardStatus.nextClaimAt) - Date.now();
    if (!Number.isFinite(delay) || delay <= 0) return;

    const timeout = window.setTimeout(() => {
      setMessage(null);
      void refetchRewardStatus();
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [refetchRewardStatus, rewardStatus]);

  const { mutate, isPending } = useMutation({
    mutationFn: () => updateRewards(),
    onSuccess: (data) => {
      setMessage(data.message);
      queryClient.setQueryData<DailyRewardStatus>(
        ["dailyReward"],
        (status) => status && { ...status, claimed: true }
      );
      if (data.reward > 0) {
        queryClient.setQueryData<DashboardProfile | undefined>(
          ["profile"],
          (profile) =>
            profile ? { ...profile, coins: profile.coins + data.reward } : profile
        );
      }
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["badges", "all"] });
      queryClient.invalidateQueries({ queryKey: ["dailyReward"] });
    },
    onError: () => {
      setMessage("Unable to claim reward right now.");
    },
  });

  const isButtonDisabled =
    isPending ||
    isRewardStatusLoading ||
    isRewardStatusFetching ||
    isRewardStatusError ||
    rewardStatus?.claimed !== false;
  const buttonLabel = isPending
    ? "Claiming..."
    : isRewardStatusError
      ? "Status unavailable"
      : isRewardStatusFetching
        ? "Checking..."
        : rewardStatus?.claimed
          ? "Claimed Today"
          : "Claim Daily Reward";

  return (
    <div className="p-4 shadow-md rounded-lg border border-border bg-card">
      <h3 className="text-xl font-semibold mb-2">Daily Reward</h3>
      <p className="text-sm text-muted-foreground mb-4">
        Claim bonus coins based on your login streak.
      </p>
      <Button onClick={() => mutate()} disabled={isButtonDisabled} className="cursor-pointer">
        {buttonLabel}
      </Button>
      {message && <p className="mt-3 text-sm text-green-600">{message}</p>}
      {isRewardStatusError && (
        <p className="mt-3 text-sm text-red-600">
          Unable to check today&apos;s reward status.
        </p>
      )}
    </div>
  );
}
