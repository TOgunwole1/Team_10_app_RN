import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useCallback, useEffect, useRef } from "react";
import { AppState } from "react-native";
import { api } from "../../utils/api";

const STORAGE_KEY = "igm.fyp.impressionQueue.v1";
const FLUSH_INTERVAL_MS = 10_000;
const FLUSH_BATCH_SIZE = 10;

function uuid() {
  try {
    if (Crypto?.randomUUID) return Crypto.randomUUID();
  } catch {}
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Batched impression telemetry queue.
 *
 * Usage:
 *   const { onItemVisible, flush, sessionId } = useImpressionQueue({ surface: "fyp" });
 *
 * Call onItemVisible(item) whenever the visible trailer changes. The hook
 * stopwatches the previous item, constructs an event, persists it, and
 * flushes to /api/feed/impressions every 10s or every 10 events.
 */
export function useImpressionQueue({ surface = "fyp", muted = true } = {}) {
  const sessionIdRef = useRef(null);
  if (sessionIdRef.current == null) sessionIdRef.current = `s_${uuid()}`;

  const queueRef = useRef([]);
  const flushTimerRef = useRef(null);
  const pendingRef = useRef(null); // { item, shownAt, accumulatedMs, lastResumeAt }
  const mutedRef = useRef(muted);
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Load persisted queue on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!cancelled && raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) queueRef.current = parsed;
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(queueRef.current));
    } catch {
      // ignore
    }
  }, []);

  const flush = useCallback(async () => {
    if (queueRef.current.length === 0) return { accepted: 0, duplicates: 0 };
    const batch = queueRef.current.slice(0, 50);
    try {
      const res = await api.post("/api/feed/impressions", {
        sessionId: sessionIdRef.current,
        events: batch,
      });
      queueRef.current = queueRef.current.slice(batch.length);
      await persist();
      return res || { accepted: batch.length, duplicates: 0 };
    } catch (err) {
      // Leave the queue intact for the next flush attempt.
      console.warn("impression flush failed", err?.message || err);
      return null;
    }
  }, [persist]);

  const scheduleFlush = useCallback(() => {
    if (flushTimerRef.current) return;
    flushTimerRef.current = setInterval(() => {
      flush();
    }, FLUSH_INTERVAL_MS);
  }, [flush]);

  const clearFlushTimer = useCallback(() => {
    if (flushTimerRef.current) {
      clearInterval(flushTimerRef.current);
      flushTimerRef.current = null;
    }
  }, []);

  // Build an event from the pending stopwatch state and enqueue it.
  const finalizePending = useCallback(
    async (completed = false) => {
      const p = pendingRef.current;
      if (!p || !p.item) return;
      // Accumulate any time since last resume.
      let watchMs = p.accumulatedMs || 0;
      if (p.lastResumeAt != null) {
        watchMs += Date.now() - p.lastResumeAt;
      }
      const event = {
        idempotencyKey: uuid(),
        trailerId: p.item.id,
        surface,
        shownAt: new Date(p.shownAt).toISOString(),
        exitedAt: new Date().toISOString(),
        watchMs: Math.max(0, Math.round(watchMs)),
        completed: !!completed,
        muted: !!mutedRef.current,
      };
      queueRef.current.push(event);
      pendingRef.current = null;
      await persist();
      if (queueRef.current.length >= FLUSH_BATCH_SIZE) {
        flush();
      }
    },
    [surface, persist, flush]
  );

  const onItemVisible = useCallback(
    async (item) => {
      // Finalize the previous pending item (if any).
      if (pendingRef.current && pendingRef.current.item?.id !== item?.id) {
        await finalizePending(false);
      }
      if (!item) return;
      pendingRef.current = {
        item,
        shownAt: Date.now(),
        accumulatedMs: 0,
        lastResumeAt: appStateRef.current === "active" ? Date.now() : null,
      };
    },
    [finalizePending]
  );

  // AppState: pause/resume the stopwatch + flush on background.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      const prev = appStateRef.current;
      appStateRef.current = next;
      const p = pendingRef.current;
      if (prev === "active" && next !== "active") {
        // Going to background: accumulate, flush.
        if (p && p.lastResumeAt != null) {
          p.accumulatedMs = (p.accumulatedMs || 0) + (Date.now() - p.lastResumeAt);
          p.lastResumeAt = null;
        }
        persist();
        flush();
      } else if (prev !== "active" && next === "active") {
        if (p) p.lastResumeAt = Date.now();
      }
    });
    return () => sub.remove();
  }, [persist, flush]);

  // Start the periodic flush timer.
  useEffect(() => {
    scheduleFlush();
    return () => {
      clearFlushTimer();
    };
  }, [scheduleFlush, clearFlushTimer]);

  // Final flush on unmount (screen unfocus handled by caller via flush()).
  useEffect(() => {
    return () => {
      // Finalize any pending and flush.
      const p = pendingRef.current;
      if (p) {
        let watchMs = p.accumulatedMs || 0;
        if (p.lastResumeAt != null) watchMs += Date.now() - p.lastResumeAt;
        queueRef.current.push({
          idempotencyKey: uuid(),
          trailerId: p.item.id,
          surface,
          shownAt: new Date(p.shownAt).toISOString(),
          exitedAt: new Date().toISOString(),
          watchMs: Math.max(0, Math.round(watchMs)),
          completed: false,
          muted: !!mutedRef.current,
        });
        pendingRef.current = null;
      }
      persist();
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    sessionId: sessionIdRef.current,
    onItemVisible,
    flush,
  };
}
