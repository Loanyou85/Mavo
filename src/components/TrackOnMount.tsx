"use client";

import { useEffect } from "react";
import { trackOnce, type EventName } from "@/lib/track";

export function TrackOnMount({ name, step }: { name: EventName; step?: number }) {
  useEffect(() => {
    trackOnce(name, step);
  }, [name, step]);
  return null;
}
