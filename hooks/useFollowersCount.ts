// hooks/useFollowersCount.ts
import { countFollowers, countFollowing } from "@/lib/supabaseAPIS/Auth";
import { LangType } from "@/types/authTypes";
import { useEffect, useState } from "react";

export const useFollowersCount = (
  userId: string | undefined,
  lang: LangType
) => {
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const fetchCounts = async () => {
      const { data: f1 } = await countFollowers(userId, lang);
      const { data: f2 } = await countFollowing(userId, lang);
      setFollowers(f1 ?? 0);
      setFollowing(f2 ?? 0);
    };

    fetchCounts();
  }, [userId, lang]);

  return { followers, following };
};
