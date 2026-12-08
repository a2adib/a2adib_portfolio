"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Flame,
  Info,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { backendAct } from "@/lib/data";
import { useGame } from "@/components/game/GameContext";

type ArchNodeId = "gateway" | "fastapi" | "redis" | "postgres";

const ARCH_NODES: {
  id: ArchNodeId;
  label: string;
  role: string;
  metricSync: string;
  metricAsync: string;
  detail: string;
}[] = [
  {
    id: "gateway",
    label: "API Gateway",
    role: "Ingress + Rate Limit",
    metricSync: "12ms overhead",
    metricAsync: "8ms edge route",
    detail:
      "Terminates TLS, validates JWT scopes, and absorbs flash-sale traffic spikes before requests reach application workers.",
  },
  {
    id: "fastapi",
    label: "FastAPI Workers",
    role: "Async Event Loop",
    metricSync: "Sync blocking (58 req/s)",
    metricAsync: "Async non-blocking (185 req/s)",
    detail:
      "Refactored blocking SQLAlchemy sessions into AsyncSession pipelines with Python-side ledger aggregation — cutting multi-join reports by 35%.",
  },
  {
    id: "redis",
    label: "Redis Cache",
    role: "Hot Report Layer",
    metricSync: "Bypassed (cold miss)",
    metricAsync: "480ms warm HIT",
    detail:
      "Caches station financial summaries with deterministic invalidation keys so repeated dashboard loads never stall PostgreSQL.",
  },
  {
    id: "postgres",
    label: "PostgreSQL + Alembic",
    role: "ACID Ledger Store",
    metricSync: "N+1 fan-out (~800ms)",
    metricAsync: "Indexed + zero-drift",
    detail:
      "Eliminated N+1 queries with composite indexes and automated Alembic migrations for zero-downtime production rollouts.",
  },
];

export default function BackendSystems() {
  const [asyncActive, setAsyncActive] = useState(false);
  const [redisActive, setRedisActive] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ArchNodeId>("fastapi");
  const [burstCount, setBurstCount] = useState(0);
  const [bursting, setBursting] = useState(false);
  const { viewMode, triggerMission, playClick } = useGame();

  const handleDeployAsync = () => {
    playClick();
    setAsyncActive(true);
    setSelectedNode("fastapi");
    if (redisActive) {
      triggerMission(
        "legacy-overdrive",
        "MISSION PASSED: OVERDRIVE",
        "Async FastAPI + Redis Cache deployed at 480ms",
        "+250 RESPECT",
        "gold"
      );
    }
  };

  const handleEngageRedis = () => {
    playClick();
    setRedisActive(true);
    setSelectedNode("redis");
    triggerMission(
      "legacy-overdrive",
      "MISSION PASSED: OVERDRIVE",
      "Redis caching & Alembic migrations restored pipelines",
      "+250 RESPECT",
      "cyan"
    );
  };

  const handleFireTraffic = () => {
    playClick();
    setBurstCount((c) => c + 1);
    setBursting(true);
    const duration = redisActive ? 1100 : asyncActive ? 1500 : 2100;
    setTimeout(() => setBursting(false), duration);

    if (asyncActive && redisActive) {
      triggerMission(
        "stress-test-passed",
        "STRESS TEST CLEARED",
        "100 concurrent requests cleared at 480ms (3× throughput)",
        "+300 RESPECT",
        "gold"
      );
    }
  };

  const handleReset = () => {
    playClick();
    setAsyncActive(false);
    setRedisActive(false);
    setBursting(false);
  };

  const currentLatency = redisActive ? 480 : asyncActive ? 610 : 800;
  const latencyPercent = Math.round((currentLatency / 800) * 100);
  const throughput = redisActive ? 185 : asyncActive ? 120 : 58;
  const packetDuration = redisActive ? 0.55 : asyncActive ? 0.95 : 1.7;
  const activeNodeInfo = ARCH_NODES.find((n) => n.id === selectedNode) ?? ARCH_NODES[1];

  return (
    <section id="act1" className="relative border-b border-white/10 py-12 sm:py-14">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        {/* Mission Header */}
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-vice-pink">
              MISSION 01 // SERVER DOCKS
            </p>
            <h2 className="mt-2 font-display text-[clamp(42px,6vw,76px)] uppercase leading-[0.94] tracking-[0.03em] text-white">
              {backendAct.heading}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-vice-muted">
              {backendAct.body}
            </p>
          </div>

          {/* Interactive Mission Trigger Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDeployAsync}
              disabled={asyncActive}
              className={`clip-cut-sm inline-flex items-center gap-2 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] transition ${
                asyncActive
                  ? "border border-vice-green/40 bg-vice-green/15 text-vice-green"
                  : "bg-vice-pink text-white shadow-neon-pink hover:brightness-110"
              }`}
            >
              {asyncActive ? <CheckCircle2 className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{asyncActive ? "ASYNC DEPLOYED" : "1. DEPLOY ASYNC"}</span>
            </button>

            <button
              type="button"
              onClick={handleEngageRedis}
              disabled={redisActive}
              className={`clip-cut-sm inline-flex items-center gap-2 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] transition ${
                redisActive
                  ? "border border-vice-cyan/40 bg-vice-cyan/15 text-vice-cyan"
                  : "border border-vice-cyan/60 bg-vice-cyan/10 text-vice-cyan hover:bg-vice-cyan hover:text-vice-bg"
              }`}
            >
              {redisActive ? <CheckCircle2 className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
              <span>{redisActive ? "REDIS + ALEMBIC LIVE" : "2. ENGAGE REDIS"}</span>
            </button>

            <button
              type="button"
              onClick={handleFireTraffic}
              className="clip-cut-sm inline-flex items-center gap-2 border border-vice-gold/60 bg-vice-gold/15 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-vice-gold transition hover:bg-vice-gold hover:text-vice-bg"
            >
              <Flame className="h-4 w-4" />
              <span>FIRE 100 REQ/S</span>
            </button>

            {(asyncActive || redisActive) && (
              <button
                type="button"
                onClick={handleReset}
                title="Reset simulation"
                className="flex h-10 w-10 items-center justify-center border border-white/15 bg-white/5 text-vice-muted transition hover:border-white/40 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive Clickable Architecture Node Map + Live Traffic Visualizer */}
        <div className="mb-6 overflow-hidden border border-white/15 bg-vice-panel/90 p-5 shadow-hud-panel">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="flex items-center gap-2 text-vice-cyan">
              <Activity className="h-3.5 w-3.5" />
              INTERACTIVE ARCHITECTURE TOPOLOGY //{" "}
              <strong
                className={
                  redisActive ? "text-vice-green" : asyncActive ? "text-vice-gold" : "text-vice-red"
                }
              >
                {redisActive
                  ? "ASYNC + REDIS OVERDRIVE"
                  : asyncActive
                    ? "ASYNC WORKERS ACTIVE"
                    : "SYNC BLOCKING QUEUE"}
              </strong>
            </span>
            <span className="text-vice-muted">
              THROUGHPUT: <strong className="text-white">{throughput} REQ/S</strong> · LATENCY:{" "}
              <strong className={redisActive ? "text-vice-cyan" : "text-vice-pink"}>
                {currentLatency}MS
              </strong>
            </span>
          </div>

          {/* Clickable Architecture Nodes */}
          <div className="grid gap-3 md:grid-cols-4">
            {ARCH_NODES.map((node, idx) => {
              const isSelected = selectedNode === node.id;
              const isHot =
                (node.id === "fastapi" && asyncActive) ||
                (node.id === "redis" && redisActive) ||
                (node.id === "postgres" && redisActive);
              const Icon =
                node.id === "gateway"
                  ? ShieldCheck
                  : node.id === "fastapi"
                    ? Server
                    : node.id === "redis"
                      ? Zap
                      : Database;

              return (
                <div key={node.id} className="relative flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setSelectedNode(node.id);
                    }}
                    className={`w-full rounded-lg border p-3.5 text-left transition ${
                      isSelected
                        ? "border-vice-cyan bg-vice-elevated shadow-neon-cyan"
                        : isHot
                          ? "border-vice-green/40 bg-vice-bg/90 hover:border-vice-cyan/60"
                          : "border-white/10 bg-vice-bg/80 hover:border-white/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-mono text-xs font-bold text-white">
                        <Icon
                          className={`h-3.5 w-3.5 ${
                            isHot ? "text-vice-green" : isSelected ? "text-vice-cyan" : "text-vice-pink"
                          }`}
                        />
                        {node.label}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          node.id === "redis" && !redisActive
                            ? "bg-white/20"
                            : isHot
                              ? "animate-pulse bg-vice-green"
                              : "bg-vice-gold"
                        }`}
                      />
                    </div>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-vice-dim">
                      {node.role}
                    </p>
                    <p
                      className={`mt-2 font-mono text-[11px] font-semibold ${
                        isHot ? "text-vice-cyan" : "text-vice-muted"
                      }`}
                    >
                      {asyncActive || redisActive ? node.metricAsync : node.metricSync}
                    </p>
                  </button>

                  {idx < ARCH_NODES.length - 1 && (
                    <ArrowRight className="mx-1 hidden h-4 w-4 shrink-0 text-vice-dim md:block" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Node Trade-Off Inspector */}
          <div className="mt-3 flex items-start gap-2.5 border border-white/10 bg-black/40 px-4 py-3 text-xs text-vice-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-vice-cyan" />
            <div>
              <span className="font-mono font-bold uppercase tracking-[0.12em] text-white">
                {activeNodeInfo.label}:{" "}
              </span>
              <span>{activeNodeInfo.detail}</span>
            </div>
          </div>

          {/* Animated Request Packet Track (hidden in Recruiter View for zero distraction) */}
          {viewMode === "arcade" && (
            <div className="relative mt-4 h-10 overflow-hidden border border-white/10 bg-vice-bg/95">
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-mono text-[10px] uppercase tracking-[0.14em] text-vice-dim">
                CLIENT BURST →
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-[10px] uppercase tracking-[0.14em] text-vice-dim">
                {redisActive ? "→ REDIS HIT (480MS)" : "→ POSTGRES DB"}
              </div>

              {Array.from({ length: bursting ? 14 : 5 }).map((_, i) => (
                <motion.span
                  key={`${burstCount}-${i}-${redisActive}-${asyncActive}`}
                  initial={{ left: "12%", opacity: 0 }}
                  animate={{ left: "86%", opacity: [0, 1, 1, 0] }}
                  transition={{
                    duration: packetDuration,
                    delay: i * (bursting ? 0.06 : 0.35),
                    repeat: bursting ? 0 : Infinity,
                    ease: "linear",
                  }}
                  style={{ top: `${18 + (i % 3) * 26}%` }}
                  className={`absolute h-2 w-5 rounded-full ${
                    redisActive
                      ? "bg-vice-cyan shadow-neon-cyan"
                      : asyncActive
                        ? "bg-vice-gold"
                        : "bg-vice-red shadow-neon-pink"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Main Tactical Grid */}
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          {/* Live Interactive Code Terminal */}
          <div className="clip-cut overflow-hidden border border-white/15 bg-vice-panel shadow-hud-panel">
            <div className="flex items-center justify-between border-b border-white/10 bg-black/50 px-5 py-3">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-vice-pink" />
                <span className="h-2.5 w-2.5 rounded-full bg-vice-gold" />
                <span className="h-2.5 w-2.5 rounded-full bg-vice-cyan" />
                <span className="ml-2 font-mono text-xs text-vice-muted">
                  {backendAct.codeFile}
                </span>
              </div>
              <span
                className={`rounded px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${
                  asyncActive
                    ? "bg-vice-green/15 text-vice-green"
                    : "bg-vice-red/15 text-vice-red"
                }`}
              >
                {asyncActive ? "NON-BLOCKING ASYNC" : "LEGACY SYNC BLOCKING"}
              </span>
            </div>

            <pre className="overflow-x-auto p-6 font-mono text-xs leading-7 text-vice-text sm:text-[13px]">
              {asyncActive ? (
                <code>
                  <span className="text-vice-pink">async def</span>{" "}
                  <span className="text-vice-cyan">build_financial_report</span>(
                  session: AsyncSession, station_id: int):
                  {"\n"}    cache_key ={" "}
                  <span className="text-vice-gold">f&quot;report:station:&#123;station_id&#125;&quot;</span>
                  {"\n"}    <span className="text-vice-pink">if</span>{" "}
                  {redisActive ? (
                    <span className="text-vice-green">
                      cached := await redis.get(cache_key):  # 480ms HIT
                    </span>
                  ) : (
                    <span className="text-vice-muted">
                      False:  # Engage Redis to unlock 480ms cache hits
                    </span>
                  )}
                  {"\n"}        <span className="text-vice-pink">return</span>{" "}
                  ReportPayload.model_validate_json(cached)
                  {"\n"}
                  {"\n"}    rows = <span className="text-vice-pink">await</span>{" "}
                  session.execute(select(LedgerEntry).where(...))
                  {"\n"}    <span className="text-vice-dim"># Python-side aggregation: 35% faster multi-join reports</span>
                  {"\n"}    payload = aggregate_ledger_entries(rows.scalars().all())
                  {"\n"}    <span className="text-vice-pink">return</span> payload
                </code>
              ) : (
                <code>
                  <span className="text-vice-red">def</span>{" "}
                  <span className="text-vice-muted">build_financial_report</span>(
                  db: Session, station_id: int):
                  {"\n"}    <span className="text-vice-red"># WARNING: blocking I/O stalls worker pool (~800ms)</span>
                  {"\n"}    jobs = db.query(Job).filter_by(station_id=station_id).all()
                  {"\n"}    results = []
                  {"\n"}    <span className="text-vice-red">for</span> job{" "}
                  <span className="text-vice-red">in</span> jobs:
                  {"\n"}        <span className="text-vice-dim"># N+1 fan-out query bottleneck</span>
                  {"\n"}        results.append(db.query(PartyLedger).filter_by(job_id=job.id).all())
                  {"\n"}    <span className="text-vice-red">return</span> results
                </code>
              )}
            </pre>

            {/* Gear / Tech Chips */}
            <div className="flex flex-wrap gap-2 border-t border-white/10 bg-black/30 px-6 py-4">
              {backendAct.chips.map((chip) => (
                <span
                  key={chip}
                  className="border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-vice-cyan"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          {/* Right: Telemetry Cards (Latency & Schema Integrity) */}
          <div className="flex flex-col gap-6">
            {/* Response Time Telemetry */}
            <div className="border border-white/15 bg-vice-panel p-6 shadow-hud-panel">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-vice-gold">
                  <Cpu className="h-4 w-4" />
                  {backendAct.responseTime.label}
                </span>
                <span className="font-mono text-xs text-vice-dim">
                  TARGET: {backendAct.responseTime.after}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-3">
                <span
                  className={`font-display text-5xl tracking-[0.04em] ${
                    redisActive ? "text-vice-cyan" : "text-vice-pink"
                  }`}
                >
                  {currentLatency}MS
                </span>
                <span className="font-mono text-xs text-vice-muted">
                  (BASE: {backendAct.responseTime.before})
                </span>
              </div>

              <div className="mt-4 h-3 w-full overflow-hidden bg-white/10">
                <motion.div
                  animate={{ width: `${latencyPercent}%` }}
                  transition={{ duration: 0.45 }}
                  className={`h-full ${
                    redisActive
                      ? "bg-gradient-to-r from-vice-cyan to-vice-green"
                      : "bg-gradient-to-r from-vice-red to-vice-pink"
                  }`}
                />
              </div>

              <p className="mt-3 text-sm text-vice-muted">
                {backendAct.responseTime.caption}
              </p>
            </div>

            {/* Data Integrity Feed */}
            <div className="flex-1 border border-white/15 bg-vice-panel p-6 shadow-hud-panel">
              <div className="mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-vice-cyan">
                  <Database className="h-4 w-4" />
                  {backendAct.dataIntegrity.label}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-vice-dim">
                  ALEMBIC LOG
                </span>
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                {backendAct.dataIntegrity.lines.map((line, i) => {
                  const healed = redisActive || line.ok;
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-2.5 border px-3 py-2 transition ${
                        healed
                          ? "border-vice-green/30 bg-vice-green/10 text-vice-green"
                          : "border-vice-red/30 bg-vice-red/10 text-vice-red"
                      }`}
                    >
                      {healed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{healed && !line.ok ? "schema drift patched — verified" : line.text}</span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-sm text-vice-muted">
                {backendAct.dataIntegrity.caption}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
