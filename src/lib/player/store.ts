"use client";

// The app's one and only player. The <audio> element lives here, outside React, so moving between
// pages never interrupts it; components read the state and call the actions below.

import { useSyncExternalStore } from "react";
import { isResumable } from "@/lib/episodes/clock";
import { nextRate, parseLastPlayed, parseRate, type Track } from "./track";

export const BACK = 15;
export const FORWARD = 30;

interface PlayerState {
  track: Track | null;
  playing: boolean; // what the listener asked for; sound may still be loading, see `buffering`
  buffering: boolean;
  failed: boolean;
  time: number;
  duration: number | null;
  rate: number;
}

const INITIAL: PlayerState = {
  track: null,
  playing: false,
  buffering: false,
  failed: false,
  time: 0,
  duration: null,
  rate: 1,
};

let state = INITIAL;
const listeners = new Set<() => void>();

function set(patch: Partial<PlayerState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // positions saved by other tabs
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Read one value from the player. The selector must return a primitive or a stable object. */
export function usePlayer<T>(selector: (s: PlayerState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(INITIAL),
  );
}

/** Where this episode was left off, or null. The server renders "nothing saved", so hydration matches. */
export function useSavedPosition(src: string): number | null {
  return useSyncExternalStore(
    subscribe,
    () => readPosition(src),
    () => null,
  );
}

// ── Kept on this device only (localStorage), no login ────────────────────────────────────────────

const LAST = "podcastpulse:last";
const RATE = "podcastpulse:rate";
const positionKey = (src: string) => `podcastpulse:position:${src}`;

function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked (private mode, settings)
  }
}

function save(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // the player still works, it just won't remember
  }
}

function readPosition(src: string): number | null {
  const value = Number(load(positionKey(src)));
  return isResumable(value) ? value : null;
}

function rememberPosition() {
  const { track, time, duration } = state;
  if (!track) return;
  save(positionKey(track.src), isResumable(time, duration ?? undefined) ? String(Math.floor(time)) : null);
  save(LAST, JSON.stringify({ track, duration }));
}

// ── The audio element ────────────────────────────────────────────────────────────────────────────

let audio: HTMLAudioElement | null = null;
let startAt: number | null = null; // where to begin once the file's length is known
let lastSaved = 0;

function getAudio(): HTMLAudioElement {
  if (audio) return audio;
  const el = new Audio();
  el.preload = "none";
  audio = el;

  el.addEventListener("play", () => {
    set({ playing: true, failed: false });
    claimMediaSession();
  });
  // Again once sound actually starts: browsers may reset the session while the first bytes load
  el.addEventListener("playing", () => {
    set({ buffering: false });
    claimMediaSession();
  });
  el.addEventListener("waiting", () => set({ buffering: true }));
  el.addEventListener("loadedmetadata", () => {
    if (startAt !== null && startAt < el.duration) el.currentTime = startAt;
    startAt = null;
    set({ duration: Number.isFinite(el.duration) ? el.duration : null });
  });
  el.addEventListener("timeupdate", () => {
    if (startAt !== null) return; // still at 0:00, about to jump to the remembered place
    set({ time: el.currentTime });
    updateLockScreenPosition(el);
    if (Math.abs(el.currentTime - lastSaved) >= 5) {
      lastSaved = el.currentTime;
      rememberPosition();
    }
  });
  el.addEventListener("pause", () => {
    set({ playing: false, buffering: false });
    if (!el.ended) rememberPosition();
  });
  el.addEventListener("ended", () => {
    if (state.track) save(positionKey(state.track.src), null); // next time starts from the top
    save(LAST, null);
    set({ playing: false, time: 0 });
  });
  el.addEventListener("error", () => {
    if (el.getAttribute("src")) set({ playing: false, buffering: false, failed: true });
  });
  return el;
}

// ── Actions ──────────────────────────────────────────────────────────────────────────────────────

/** Play this episode, or pause it if it is the one playing. Call from a click: browsers insist. */
export function toggle(track: Track) {
  const el = getAudio();
  const same = state.track?.src === track.src;
  if (same && !el.paused) return el.pause();

  if (!same) {
    rememberPosition(); // of the previous episode, now: its events would arrive after the switch
    startAt = readPosition(track.src);
    set({ track, time: startAt ?? 0, duration: null, failed: false });
  }
  if (el.getAttribute("src") !== track.src || state.failed) {
    // New episode, one restored from the last visit, or another go after an error
    startAt ??= state.time || null;
    el.src = track.src;
    el.defaultPlaybackRate = state.rate; // loading resets the speed to the default one
    el.playbackRate = state.rate;
  }
  set({ playing: true, buffering: el.readyState < 3, failed: false });
  el.play().catch((e: DOMException) => {
    // AbortError: paused or switched before the sound began, nothing went wrong
    if (e.name !== "AbortError") set({ playing: false, buffering: false, failed: true });
  });
}

export function seekTo(seconds: number) {
  const time = Math.min(state.duration ?? Infinity, Math.max(0, seconds));
  if (audio && audio.readyState > 0) audio.currentTime = time;
  else startAt = time; // not loaded yet: begin there
  set({ time });
  rememberPosition();
}

export function skip(delta: number) {
  seekTo(state.time + delta);
}

export function changeRate() {
  const rate = nextRate(state.rate);
  if (audio) {
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
  }
  save(RATE, String(rate));
  set({ rate });
}

/** Put the player away. The position stays remembered for the next time this episode is played. */
export function close() {
  rememberPosition();
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load(); // stops the download
  }
  startAt = null;
  save(LAST, null);
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = null;
  set({ track: null, playing: false, buffering: false, failed: false, time: 0, duration: null });
}

/** On a new visit, bring back the last unfinished episode: paused, ready to continue. */
export function restore() {
  if (state.track) return;
  const rate = parseRate(load(RATE));
  const last = parseLastPlayed(load(LAST));
  if (last) set({ rate, track: last.track, duration: last.duration, time: readPosition(last.track.src) ?? 0 });
  else if (rate !== state.rate) set({ rate });
}

// ── Lock screen / headphones / car (Media Session API) ───────────────────────────────────────────

function claimMediaSession() {
  const { track } = state;
  if (!track || !("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.podcast,
    artwork: track.artwork ? [{ src: track.artwork, sizes: "600x600", type: "image/jpeg" }] : [],
  });
  const handlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
    ["play", () => void getAudio().play()],
    ["pause", () => getAudio().pause()],
    ["seekbackward", (d) => skip(-(d.seekOffset ?? BACK))],
    ["seekforward", (d) => skip(d.seekOffset ?? FORWARD)],
    ["seekto", (d) => d.seekTime !== undefined && seekTo(d.seekTime)],
    // Without these the lock screen shows seeking instead of track skipping
    ["previoustrack", null],
    ["nexttrack", null],
  ];
  for (const [action, handler] of handlers) {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {
      // action not supported by this browser
    }
  }
}

function updateLockScreenPosition(el: HTMLAudioElement) {
  if (!("mediaSession" in navigator) || !Number.isFinite(el.duration)) return;
  try {
    navigator.mediaSession.setPositionState({
      duration: el.duration,
      position: Math.min(el.currentTime, el.duration),
      playbackRate: el.playbackRate,
    });
  } catch {
    // some browsers reject the state mid-seek
  }
}
