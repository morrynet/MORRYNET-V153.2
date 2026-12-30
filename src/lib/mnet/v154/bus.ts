/**
 * MorryNet V154.0 — the persistent event bus (layer B's spine).
 *
 * Every layer communicates ONLY through this bus: engines publish results,
 * the AI coordinator publishes verdicts, the execution coordinator publishes
 * the order pipeline, the console reads the ring buffer. Publishing:
 *   1. builds the stamped envelope (unique id · UTC ts · journal seq ·
 *      config revision · optional correlation/causation ids)
 *   2. appends it to the durable journal (except the unjournaled types)
 *   3. dispatches synchronously to every subscriber — each subscriber is
 *      ERROR-ISOLATED (a throwing handler publishes an audit note and
 *      never breaks the others)
 *
 * Dispatch is synchronous in registration order, so wiring order is the
 * evaluation order (strategy cores → consensus → risk → execution → AI).
 * Nested publishes (a handler publishing) are safe on the single thread.
 */

import {
  V154_UNJOURNALED_TYPES,
  type V154Event,
  type V154EventType,
} from "./contracts";
import { makeEvent, type V154Journal } from "./journal";

export type V154Handler = (ev: V154Event) => void | Promise<void>;

interface Subscriber {
  id: string;
  types: V154EventType[] | null;
  handler: V154Handler;
}

export interface BusStats {
  published: number;
  dispatched: number;
  handlerErrors: number;
  subscribers: number;
  byType: Record<string, number>;
}

export class V154Bus {
  private subs: Subscriber[] = [];
  private ring: V154Event[] = [];
  private readonly ringCap = 500;
  private stats_: BusStats = { published: 0, dispatched: 0, handlerErrors: 0, subscribers: 0, byType: {} };

  constructor(private readonly journal: V154Journal) {}

  subscribe(id: string, handler: V154Handler, types?: V154EventType[]): void {
    this.subs.push({ id, types: types && types.length ? types : null, handler });
    this.stats_.subscribers = this.subs.length;
  }

  unsubscribe(id: string): void {
    this.subs = this.subs.filter((s) => s.id !== id);
    this.stats_.subscribers = this.subs.length;
  }

  /**
   * Publish — journal + dispatch. Returns the built event.
   * `journal: false` overrides only for unjournaled types; chatty types in
   * V154_UNJOURNALED_TYPES never persist regardless.
   */
  publish<P>(
    type: V154EventType,
    source: string,
    payload: P,
    opts?: { correlationId?: string; causationId?: string; paper?: boolean; journal?: boolean },
  ): V154Event<P> {
    const ev = makeEvent<P>(type, source, payload, this.journal.nextSeq(), opts);
    const wantJournal = opts?.journal !== false && !V154_UNJOURNALED_TYPES.has(type);
    if (wantJournal) this.journal.append(ev);

    this.ring.push(ev as V154Event);
    if (this.ring.length > this.ringCap) this.ring.shift();

    this.stats_.published++;
    this.stats_.byType[type] = (this.stats_.byType[type] ?? 0) + 1;

    for (const sub of this.subs) {
      if (sub.types && !sub.types.includes(type)) continue;
      try {
        sub.handler(ev as V154Event);
        this.stats_.dispatched++;
      } catch (err) {
        // ERROR ISOLATION — the throwing subscriber is quarantined, the
        // event still reached everyone else. Publish an audit note (it is
        // journal-persisted and visible in the event viewer) without
        // re-entering the throwing subscriber (audit notes are isolated
        // from the failing path by the same try/catch).
        this.stats_.handlerErrors++;
        const note = `bus subscriber "${sub.id}" threw on ${type}: ${String(err).slice(0, 300)}`;
        // eslint-disable-next-line no-console
        console.error(`[v154-bus] ${note}`);
        try {
          const noteEv = makeEvent<Record<string, unknown>>(
            "audit.note",
            "bus",
            { note, quarantined: sub.id, eventType: type },
            this.journal.nextSeq(),
            { journal: true },
          );
         .journal.append(noteEv);
          this.ring.push(noteEv as V154Event);
          if (this.ring.length > this.ringCap) this.ring.shift();
        } catch {
          /* never let the isolation path itself throw */
        }
      }
    }
    return ev;
  }

  /** Recent events (ring buffer first, journal-backed depth on demand). */
  recent(query?: { types?: V154EventType[]; since?: number; limit?: number; sourcePrefix?: string }): V154Event[] {
    const limit = query?.limit ?? 100;
    let evs = this.ring;
    if (query?.types?.length) evs = evs.filter((e) => query.types!.includes(e.type));
    if (query?.since) evs = evs.filter((e) => e.ts >= query.since!);
    if (query?.sourcePrefix) evs = evs.filter((e) => e.source.startsWith(query.sourcePrefix!));
    const out = evs.slice(-limit);
    if (out.length >= limit) return out;
    // fall through to the journal for deeper history
    const deep = this.journal.tail(limit, { types: query?.types, since: query?.since, sourcePrefix: query?.sourcePrefix });
    return deep.length > out.length ? deep.slice(-limit) : out;
  }

  stats(): BusStats {
    return { ...this.stats_, byType: { ...this.stats_.byType }, subscribers: this.subs.length };
  }
}
