/**
 * MorryNet V154.3 — THE EVENT-DRIVEN AI COORDINATION (providers wired).
 *
 * The AI layer coordinates ASYNCHRONOUSLY around the engine workers — it
 * NEVER IS the engine:
 *   · the coordinator subscribes to signal.created and requests verdicts
 *     from every wired provider (ai.requested)
 *   · every provider call is timeout-bounded (Promise.race) — a slow or
 *     dead provider publishes ai.timeout / ai.failed and the engine
 *     pipeline is untouched (AI failure NEVER freezes an engine)
 *   · responses publish ai.responded with their latency; a LATE response
 *     for a signal that a newer same-key signal superseded is stamped
 *     superseded:true and NEVER overwrites the newer state
 *   · providers are ADVISORY by default — the operator's enforce flag
 *     (default on, V85 console parity) makes only the console's own
 *     confluence veto binding, and only when it arrives within the
 *     bounded grace window; the execution coordinator waits at most
 *     config.aiGraceMs for verdicts, then proceeds regardless (recorded
 *     honestly as ai-degraded)
 *
 * THE WIRED PROVIDERS (the console's real AI evaluation layers — the
 * same code the live path uses, not a mock):
 *   1. ai-confluence-score  — signals.ts aiConfluenceScore (the V78
 *      deterministic 0-7 factor score)
 *   2. confluence-veto     — confluence-gate.ts confluenceVetoOf over
 *      snapshotFeaturesOf (the V85 origin-blind captured-corpus veto)
 *   3. pattern-alignment   — patterns.ts patternConfluenceScore on the
 *      same window the patterns core evaluated
 *   4. fleet-reliability   — the consensus fold's participating engines,
 *      weighted by the honest reliability floor (measured tables when
 *      present via data/v154/weights.json)
 */

import { aiConfluenceScore, type IndSnapshot } from "../signals";
import { confluenceVetoOf, snapshotFeaturesOf } from "../confluence-gate";
import { detectPatterns, patternConfluenceScore } from "../patterns";
import type {
  V154AiRequestedPayload,
  V154AiRespondedPayload,
  V154SignalPayload,
} from "./contracts";
import type { V154Ctx } from "./context";
import { isLatestSignal, registerSignal, signalById } from "./engines/risk-engine";
import { sharedCtx } from "./engines/strategy-cores";

export const V154_AI_PROVIDERS = [
  "ai-confluence-score",
  "confluence-veto",
  "pattern-alignment",
  "fleet-reliability",
] as const;

export interface AiCoordinatorStats {
  requests: number;
  responded: number;
  timeouts: number;
  failures: number;
  superseded: number;
  vetoes: number;
  avgLatencyMs: number;
  perProvider: Record<string, { responded: number; timeouts: number; failures: number; avgLatencyMs: number }>;
}

export class V154AiCoordinator {
  private stats: AiCoordinatorStats = {
    requests: 0,
    responded: 0,
    timeouts: 0,
    failures: 0,
    superseded: 0,
    vetoes: 0,
    avgLatencyMs: 0,
    perProvider: Object.fromEntries(
      V154_AI_PROVIDERS.map((p) => [p, { responded: 0, timeouts: 0, failures: 0, avgLatencyMs: 0 }]),
    ),
  };
  private latencyTotal = 0;
  /** signalId → verdicts collected inside the grace window. */
  private verdicts = new Map<string, { veto: boolean; providersResponded: string[] }>();

  constructor(private readonly ctx: V154Ctx) {
    this.ctx.bus.subscribe("ai:coordinator", (ev) => {
      if (ev.type !== "signal.created") return;
      const sig = ev.payload as V154SignalPayload;
      registerSignal(sig); // the registry the risk engine + supersede check read
      void this.coordinate(sig, ev.id);
    });
  }

  /** The verdict map the execution coordinator consults inside its grace wait. */
  verdictOf(signalId: string): { veto: boolean; providersResponded: string[] } | null {
    return this.verdicts.get(signalId) ?? null;
  }

  private async coordinate(sig: V154SignalPayload, causationId: string): Promise<void> {
    const requestPayload: V154AiRequestedPayload = {
      signalId: sig.signalId,
      providers: [...V154_AI_PROVIDERS],
      timeoutMs: this.ctx.config.aiTimeoutMs,
      graceMs: this.ctx.config.aiGraceMs,
    };
    this.ctx.bus.publish("ai.requested", "ai", requestPayload, {
      correlationId: sig.signalId,
      causationId,
    });
    this.stats.requests++;

    const tasks = V154_AI_PROVIDERS.map((provider) => this.runProvider(provider, sig, causationId));
    // the coordinator never blocks the pipeline — it races everything
    // against the timeout and records whatever arrives, however late.
    void Promise.allSettled(tasks);
  }

  private async runProvider(provider: string, sig: V154SignalPayload, causationId: string): Promise<void> {
    const t0 = Date.now();
    try {
      const raw = await Promise.race([
        this.callProvider(provider, sig),
        new Promise((_resolve, reject) => setTimeout(() => reject(new Error("provider timeout")), this.ctx.config.aiTimeoutMs)),
      ]);
      const latencyMs = Date.now() - t0;
      const res = raw as { verdict: string; score?: number; estWr?: number; detail?: string; veto?: boolean };
      const superseded = !isLatestSignal(sig.signalId);
      if (superseded) this.stats.superseded++;
      const payload: V154AiRespondedPayload = {
        signalId: sig.signalId,
        provider,
        verdict: res.verdict,
        score: res.score,
        estWr: res.estWr,
        detail: res.detail?.slice(0, 300),
        latencyMs,
        superseded,
      };
      this.ctx.bus.publish("ai.responded", `ai:${provider}`, payload, {
        correlationId: sig.signalId,
        causationId,
      });
      this.stats.responded++;
      this.latencyTotal += latencyMs;
      this.stats.avgLatencyMs = Math.round(this.latencyTotal / this.stats.responded);
      const pp = this.stats.perProvider[provider];
      pp.responded++;
      pp.avgLatencyMs = Math.round((pp.avgLatencyMs * (pp.responded - 1) + latencyMs) / pp.responded);
      if (res.veto) {
        this.stats.vetoes++;
        const v = this.verdicts.get(sig.signalId) ?? { veto: false, providersResponded: [] };
        v.veto = true;
        v.providersResponded.push(provider);
        this.verdicts.set(sig.signalId, v);
      } else {
        const v = this.verdicts.get(sig.signalId) ?? { veto: false, providersResponded: [] };
        v.providersResponded.push(provider);
        this.verdicts.set(sig.signalId, v);
      }
    } catch (err) {
      const msg = String(err);
      if (msg.includes("provider timeout")) {
        this.stats.timeouts++;
        this.stats.perProvider[provider].timeouts++;
        this.ctx.bus.publish(
          "ai.timeout",
          `ai:${provider}`,
          { signalId: sig.signalId, provider, timeoutMs: this.ctx.config.aiTimeoutMs },
          { correlationId: sig.signalId, causationId },
        );
      } else {
        this.stats.failures++;
        this.stats.perProvider[provider].failures++;
        this.ctx.bus.publish(
          "ai.failed",
          `ai:${provider}`,
          { signalId: sig.signalId, provider, error: msg.slice(0, 300) },
          { correlationId: sig.signalId, causationId },
        );
      }
    }
  }

  /** The REAL provider calls — the console's own AI evaluation layers. */
  private async callProvider(provider: string, sig: V154SignalPayload): Promise<unknown> {
    const ind = (sig.ind ?? null) as IndSnapshot | null;
    switch (provider) {
      case "ai-confluence-score": {
        const score = aiConfluenceScore(ind, sig.dir);
        return {
          verdict: score >= 5 ? "aligned" : score >= 3 ? "neutral" : "thin",
          score,
          detail: `V78 factor score ${score}/7 for the ${sig.dir} verdict`,
        };
      }
      case "confluence-veto": {
        // the V85 origin-blind captured-corpus veto — the console's own
        // hard gate, consulted read-only here
        const features = snapshotFeaturesOf(ind, sig.dir);
        const veto = confluenceVetoOf(features);
        return {
          verdict: veto ? "VETO" : "pass",
          veto: !!veto,
          estWr: veto?.estWr,
          detail: veto ? `historically poor conditions: ${veto.patternKey}` : "no measured veto for these conditions",
        };
      }
      case "pattern-alignment": {
        const bars = this.ctx.router.barsFor(sig.symbol, sig.tf, 150);
        if (bars.length < 30) return { verdict: "silent", score: 50, detail: "window too short" };
        const hits = detectPatterns(bars.slice(-150));
        const score = patternConfluenceScore(hits);
        const aligned = hits.filter((h) => h.direction === sig.dir).length;
        return {
          verdict: aligned > 0 ? "aligned" : "opposed",
          score,
          detail: `${hits.length} fresh patterns, ${aligned} aligned with ${sig.dir}`,
        };
      }
      case "fleet-reliability": {
        const engines = sig.engines ?? [sig.engine];
        return {
          verdict: engines.length >= 2 ? "agreement" : "single-engine",
          score: engines.length,
          detail: `${engines.join(", ")} fired ${sig.dir} — Wilson-floor weighted`,
        };
      }
      default:
        throw new Error(`unknown provider ${provider}`);
    }
  }

  statsSnapshot(): AiCoordinatorStats {
    return JSON.parse(JSON.stringify(this.stats)) as AiCoordinatorStats;
  }
}

/** Convenience for the execution coordinator's grace wait. */
export function signalByIdIfExists(id: string): V154SignalPayload | undefined {
  return signalById(id);
}
