import { MeshConnection } from "./meshConnection";

export interface IntentParams {
  deposit?: number;
  withdraw?: number;
  auditRef?: string;
}

export interface ToolExecutionOutput<T = unknown> {
  tool: string;
  success: boolean;
  source: "live" | "fallback";
  result?: T;
  error?: string;
}

export interface AppTool<TInput, TOutput> {
  name: string;
  description: string;
  execute: (input: TInput) => Promise<ToolExecutionOutput<TOutput>>;
}

export function createMeshTools(connection: MeshConnection) {
  const executeIntent: AppTool<IntentParams, { receiptId: string; netDelta: number; auditRef: string | null }> = {
    name: "execute_mesh_intent",
    description: "Validates and dispatches deposit, withdrawal, and audit intent instructions.",
    async execute(input) {
      const deposit = Number(input.deposit ?? 0);
      const withdraw = Number(input.withdraw ?? 0);

      if (Number.isNaN(deposit) || Number.isNaN(withdraw) || deposit < 0 || withdraw < 0) {
        return {
          tool: "execute_mesh_intent",
          success: false,
          source: "fallback",
          error: "deposit and withdraw must be non-negative numbers",
        };
      }

      const fallback = {
        receiptId: `rcpt_${Date.now()}`,
        netDelta: deposit - withdraw,
        auditRef: input.auditRef ?? null,
      };

      const res = await connection.request<typeof fallback>(
        "/intents/execute",
        {
          method: "POST",
          body: JSON.stringify({ deposit, withdraw, auditRef: input.auditRef ?? null }),
        },
        fallback
      );

      return {
        tool: "execute_mesh_intent",
        success: res.ok,
        source: res.source,
        result: res.data,
        error: res.error,
      };
    },
  };

  const checkNodeTelemetry: AppTool<{ nodeCode?: string }, { nodesOnline: number; filter: string }> = {
    name: "check_mesh_telemetry",
    description: "Fetches institutional mesh node telemetry or a specific routing/short code.",
    async execute(input) {
      const filter = input.nodeCode?.trim() || "ALL";
      const fallback = { nodesOnline: 23, filter };

      const res = await connection.request<typeof fallback>(
        `/telemetry?node=${encodeURIComponent(filter)}`,
        { method: "GET" },
        fallback
      );

      return {
        tool: "check_mesh_telemetry",
        success: res.ok,
        source: res.source,
        result: res.data,
        error: res.error,
      };
    },
  };

  return {
    executeIntent,
    checkNodeTelemetry,
  };
}
