"use client";

import { ServerErrorView } from "@/components/errors/ServerErrorView";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ServerErrorView error={error} reset={reset} />;
}
