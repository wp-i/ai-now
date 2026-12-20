const pendingLoads = new WeakMap();

export function registerPendingMediaLoad(player, controller) {
  pendingLoads.set(player, controller);
}

export function pauseOtherMedia(active) {
  for (const player of document.querySelectorAll("audio, video")) {
    if (player === active) continue;
    pendingLoads.get(player)?.abort();
    if (!player.paused) player.pause();
  }
}
