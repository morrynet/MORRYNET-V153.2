/**
 * MorryNet V154.0 — the runtime context handed to every component.
 *
 * Engines communicate ONLY through the bus (events); this context is the
 * wiring surface (bus · router · config) plus a tiny service registry the
 * runtime injects (equity source · live order sink) so components never
 * reach into each other's privates and probes can inject mocks.
 */

import type { V154Bus } from "./bus";
import type { MarketDataRouter } from "./market-data";
import type { V154Config } from "./contracts";

export interface V154BridgeOrderAck {
  ok: boolean;
  retcode?: number;
  message?: string;
  ticket?: number;
  fillPrice?: number;
  /** no-ack outcome — held for reconcile (never resent blind). */
  resolution?: "reconciled" | "unknown-held";
  frame?: unknown;
}

export interface V154Services {
  /** THE sizing-truth equity source (bridge account > console bridge > nominal). */
  equity(): { balance: number; source: "bridge-account" | "console-bridge" | "nominal" };
  /** Live order sink — only present when a REAL bridge link is up. */
  sendOrder?(msg: Record<string, unknown>): Promise<V154BridgeOrderAck>;
  /** Live modify sink (SL trail). */
  sendModify?(msg: Record<string, unknown>): Promise<V154BridgeOrderAck>;
  /** Live close sink. */
  sendClose?(msg: Record<string, unknown>): Promise<V154BridgeOrderAck>;
  /** Positions book (reconcile-before-resend). */
  positions?(): { list: Record<string, unknown>[]; ts: number } | null;
}

export interface V154Ctx {
  bus: V154Bus;
  router: MarketDataRouter;
  config: V154Config;
  services: V154Services;
}

/** Default services: nominal equity, no live sinks (paper runtime). */
export function makeNominalServices(): V154Services {
  return {
    equity: () => ({ balance: 10_000, source: "nominal" }),
  };
}
