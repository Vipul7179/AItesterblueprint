export type AvatarAnimationName = "Idle" | "Walk" | "Run" | "Wave" | "Jump";

export interface AvatarEventDetail {
  animation: AvatarAnimationName;
  durationMs?: number;
  tipTitle?: string;
  tipMessage?: string;
}

const AVATAR_EVENT_NAME = "jobfit:avatar-animation";

export function triggerAvatarAnimation(
  animation: AvatarAnimationName,
  options?: Omit<AvatarEventDetail, "animation">
): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AvatarEventDetail>(AVATAR_EVENT_NAME, {
      detail: {
        animation,
        ...options,
      },
    })
  );
}

export function subscribeAvatarEvents(
  handler: (detail: AvatarEventDetail) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => {
    const customEvent = event as CustomEvent<AvatarEventDetail>;
    if (customEvent.detail?.animation) {
      handler(customEvent.detail);
    }
  };
  window.addEventListener(AVATAR_EVENT_NAME, listener);
  return () => window.removeEventListener(AVATAR_EVENT_NAME, listener);
}
