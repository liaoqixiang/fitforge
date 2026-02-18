"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/api-client";

export function useSubscription() {
  const [active, setActive] = useState(false);
  const [tier, setTier] = useState("Free");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getBillingStatus()
      .then((res) => {
        setActive(res.active);
        setTier(res.tier);
      })
      .catch(() => {
        setActive(false);
        setTier("Free");
      })
      .finally(() => setLoading(false));
  }, []);

  return { active, tier, loading };
}
