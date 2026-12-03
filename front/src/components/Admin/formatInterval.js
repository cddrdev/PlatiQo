export function formatInterval(interval) {
  if (!interval || typeof interval !== "object") return interval || "";

  const { hours, minutes, seconds } = interval;
  return [hours || 0, minutes || 0, Math.floor(seconds || 0)]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}
