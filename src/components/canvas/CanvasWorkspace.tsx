"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { BlockKind, PlacedBlock } from "@/engine/types";
import { getSimulationSnapshot } from "@/engine/simulation";
import { simulateTraffic } from "@/engine/capacity";
import { loadLevelData } from "@/content/levels";
import { useGameStore } from "@/store/gameStore";
import {
  loadProgress,
  recordLevelCompletion,
  saveActiveSession,
} from "@/store/progress";
import { BlockPalette } from "@/components/game/BlockPalette";
import { MissionPanel } from "@/components/game/MissionPanel";
import { CodeDrawer } from "@/components/game/CodeDrawer";
import { FirstTimeTutorial } from "@/components/game/FirstTimeTutorial";
import { MascotBuddy, type MascotEmotion } from "@/components/game/MascotBuddy";
import { GameCanvas } from "./GameCanvas";

interface CanvasWorkspaceProps {
  track: string;
  levelId: string;
  stack?: string;
}

export function CanvasWorkspace({
  track,
  levelId,
  stack = "express",
}: CanvasWorkspaceProps) {
  const {
    level,
    stepIndex,
    blocks,
    connections,
    attempts,
    hintUsed,
    hintsUsed,
    score,
    completed,
    lastFeedback,
    loadLevel,
    hydrateSession,
    submit,
    useHint: revealHint,
    reset,
  } = useGameStore();

  const [selectedPaletteBlock, setSelectedPaletteBlock] = useState<BlockKind | null>(null);
  const [correctNodeId, setCorrectNodeId] = useState<string | null>(null);
  const [errorNodeId, setErrorNodeId] = useState<string | null>(null);
  const [hintText, setHintText] = useState<string | null>(null);
  const [inspectBlockKind, setInspectBlockKind] = useState<BlockKind | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("");
  const [hopIndex, setHopIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [trafficRps, setTrafficRps] = useState<number | null>(null);

  const loadedLevel = useMemo(() => loadLevelData(track, levelId), [track, levelId]);
  const effectiveTrafficRps =
    trafficRps ?? level?.traffic?.defaultRps ?? 0;
  const trafficResult = useMemo(
    () => (level?.traffic ? simulateTraffic(blocks, effectiveTrafficRps) : null),
    [blocks, effectiveTrafficRps, level?.traffic]
  );
  const scenarios = useMemo(() => level?.scenarios ?? [], [level?.scenarios]);
  const effectiveScenarioId = selectedScenarioId || scenarios[0]?.id || "";
  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === effectiveScenarioId) ?? scenarios[0] ?? null,
    [effectiveScenarioId, scenarios]
  );
  const simSnapshot = useMemo(
    () => getSimulationSnapshot(activeScenario, hopIndex),
    [activeScenario, hopIndex]
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isPlaying || !activeScenario) return;
    const timer = window.setInterval(() => {
      setHopIndex((prev) => {
        const next = prev + 1;
        if (next >= activeScenario.hops.length - 1) {
          setIsPlaying(false);
          return activeScenario.hops.length - 1;
        }
        return next;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [activeScenario, isPlaying]);

  const levelKey = `${track}/${levelId}`;
  const hydratedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!loadedLevel) return;
    if (hydratedKeyRef.current === levelKey) return;
    hydratedKeyRef.current = levelKey;

    const saved = loadProgress().activeSessions[levelKey];
    if (saved) {
      hydrateSession(loadedLevel, saved);
    } else {
      loadLevel(loadedLevel);
    }
  }, [hydrateSession, levelKey, loadLevel, loadedLevel]);

  useEffect(() => {
    if (!level || hydratedKeyRef.current !== levelKey) return;
    if (`${level.track}/${level.id}` !== levelKey) return;

    saveActiveSession(levelKey, {
      stepIndex,
      blocks,
      connections,
      attempts,
      hintUsed,
      hintsUsed,
      score,
      completed,
      stack,
    });

    if (completed) {
      recordLevelCompletion(levelKey, {
        score,
        stack,
        concepts: level.concepts,
      });
    }
  }, [
    attempts,
    blocks,
    completed,
    connections,
    hintUsed,
    hintsUsed,
    level,
    levelKey,
    score,
    stack,
    stepIndex,
  ]);

  const unlockedBlocks = useMemo<BlockKind[]>(() => {
    if (!level) return [];
    const kinds = new Set<BlockKind>();
    for (const step of level.steps) {
      if (step.type === "place") kinds.add(step.block);
    }
    return Array.from(kinds);
  }, [level]);

  const currentStep = level && !completed ? level.steps[stepIndex] : null;

  const flashNode = useCallback((nodeId: string, state: "correct" | "error") => {
    if (state === "correct") {
      setCorrectNodeId(nodeId);
      setTimeout(() => setCorrectNodeId((cur) => (cur === nodeId ? null : cur)), 900);
    } else {
      setErrorNodeId(nodeId);
      setTimeout(() => setErrorNodeId((cur) => (cur === nodeId ? null : cur)), 900);
    }
  }, []);

  const handlePlaceBlock = useCallback(
    (kind: BlockKind) => {
      const result = submit({ type: "place", block: kind });
      setSelectedPaletteBlock(null);
      if (result.correct) {
        setHintText(null);
        const added = result.adds.find((c) => c.type === "addBlock");
        if (added && added.type === "addBlock") {
          flashNode(added.id, "correct");
        }
      }
    },
    [flashNode, submit]
  );

  const handleConnectBlocks = useCallback(
    (from: BlockKind, to: BlockKind) => {
      const result = submit({ type: "connect", from, to });
      if (result.correct) {
        setHintText(null);
      }
      const targetBlock = blocks.find((b) => b.kind === to);
      if (targetBlock) {
        flashNode(targetBlock.id, result.correct ? "correct" : "error");
      }
    },
    [blocks, flashNode, submit]
  );

  const handleChooseOption = useCallback(
    (optionId: string) => {
      const result = submit({ type: "choose", optionId });
      if (result.correct) {
        setHintText(null);
        const added = result.adds.find((c) => c.type === "addBlock");
        if (added && added.type === "addBlock") {
          flashNode(added.id, "correct");
        }
      }
    },
    [flashNode, submit]
  );

  const handleRunRequest = useCallback(() => {
    const result = submit({ type: "run" });
    if (result.correct) {
      setHintText(null);
    }
  }, [submit]);

  const handleUseHint = useCallback(() => {
    const text = revealHint();
    if (text) setHintText(text);
  }, [revealHint]);

  const handleSelectScenario = useCallback((id: string) => {
    setSelectedScenarioId(id);
    setHopIndex(-1);
    setIsPlaying(false);
  }, []);

  const handlePlaySim = useCallback(() => {
    if (!activeScenario) return;
    if (hopIndex >= activeScenario.hops.length - 1 || hopIndex < 0) {
      setHopIndex(0);
    }
    setIsPlaying(true);
  }, [activeScenario, hopIndex]);

  const handlePauseSim = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleStepSim = useCallback(() => {
    if (!activeScenario) return;
    setIsPlaying(false);
    setHopIndex((prev) => Math.min(prev + 1, activeScenario.hops.length - 1));
  }, [activeScenario]);

  const handleReplaySim = useCallback(() => {
    if (!activeScenario) return;
    setHopIndex(0);
    setIsPlaying(true);
  }, [activeScenario]);

  const handleReset = useCallback(() => {
    reset();
    setSelectedPaletteBlock(null);
    setHintText(null);
    setInspectBlockKind(null);
    setHopIndex(-1);
    setIsPlaying(false);
  }, [reset]);

  const handleSelectPlacedBlock = useCallback((block: PlacedBlock) => {
    setInspectBlockKind(block.kind);
  }, []);

  if (!loadedLevel) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Level not available yet
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Only the Backend Authentication level is open in Phase 4.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            Back to tracks
          </Link>
        </div>
      </main>
    );
  }

  const lastHop = simSnapshot.logs[simSnapshot.logs.length - 1];
  let mascotEmotion: MascotEmotion = "idle";
  let mascotMessage: string | undefined = currentStep?.instruction;

  if (completed) {
    mascotEmotion = "completed";
    mascotMessage = "Awesome job! You finished the level!";
  } else if (trafficResult && !trafficResult.healthy) {
    mascotEmotion = "overloaded";
    mascotMessage =
      currentStep?.instruction ?? "Whoa! Traffic is too high — add capacity!";
  } else if (lastHop?.result === "rejected") {
    mascotEmotion = "rejected";
    mascotMessage = lastHop.log;
  } else if (lastFeedback && !lastFeedback.correct) {
    mascotEmotion = "error";
    mascotMessage = lastFeedback.message;
  } else if (lastFeedback && lastFeedback.correct) {
    mascotEmotion = "correct";
    mascotMessage = currentStep?.instruction ?? lastFeedback.message;
  } else if (hintText) {
    mascotEmotion = "hint";
    mascotMessage = hintText;
  }

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[240px_1fr_340px] grid-rows-[auto_1fr_auto] lg:grid-rows-1 relative">
      <BlockPalette
        unlockedBlocks={unlockedBlocks}
        selectedBlock={selectedPaletteBlock}
        onSelectBlock={setSelectedPaletteBlock}
        onQuickPlace={handlePlaceBlock}
      />

      <main className="min-h-[300px] lg:min-h-0 min-w-0 relative flex flex-col">
        {level ? (
          <div className="shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-4 py-2.5">
            <div className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>
                {completed
                  ? `Completed · ${level.steps.length} of ${level.steps.length}`
                  : `Step ${stepIndex + 1} of ${level.steps.length}`}
              </span>
              <span className="truncate text-slate-500 dark:text-slate-400">
                {level.title}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#22c55e] via-[#10b981] to-[#3b82f6] transition-all duration-300"
                style={{
                  width: `${
                    completed
                      ? 100
                      : Math.round(((stepIndex + 1) / Math.max(1, level.steps.length)) * 100)
                  }%`,
                }}
              />
            </div>
          </div>
        ) : null}
        {level?.traffic && trafficResult ? (
          <div className="shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 py-2.5 flex flex-wrap items-center gap-3 text-xs">
            <label
              htmlFor="traffic-slider"
              className="font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              Traffic: {effectiveTrafficRps} RPS
            </label>
            <input
              id="traffic-slider"
              type="range"
              min={level.traffic.minRps}
              max={level.traffic.maxRps}
              step={10}
              value={effectiveTrafficRps}
              onChange={(e) => setTrafficRps(Number(e.target.value))}
              className="w-40 accent-indigo-600 cursor-pointer"
            />
            <span
              className={`rounded-full px-2 py-0.5 font-semibold ${
                trafficResult.healthy
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
              }`}
            >
              {trafficResult.healthy
                ? "Healthy"
                : `Overloaded (${trafficResult.overloadedIds.length})`}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Target: {level.traffic.targetRps} RPS
            </span>
            <span className="w-full text-[11px] text-slate-500 dark:text-slate-400">
              <strong>Trade-off:</strong> {level.traffic.tradeoff}
            </span>
          </div>
        ) : null}
        <div className="flex-1 min-h-0 relative">
          <GameCanvas
            blocks={blocks}
            connections={connections}
            selectedPaletteBlock={selectedPaletteBlock}
            correctNodeId={correctNodeId}
            errorNodeId={errorNodeId}
            overloadedNodeIds={trafficResult?.overloadedIds ?? []}
            activeHop={simSnapshot.activeHop}
            activeHopKey={`${effectiveScenarioId}-${simSnapshot.hopIndex}`}
            reducedMotion={reducedMotion}
            onPlaceBlock={handlePlaceBlock}
            onConnectBlocks={handleConnectBlocks}
            onSelectPlacedBlock={handleSelectPlacedBlock}
          />
          <div className="pointer-events-none absolute right-3 bottom-3 z-20">
            <div className="pointer-events-auto">
              <MascotBuddy
                emotion={mascotEmotion}
                message={mascotMessage}
                width={176}
                height={176}
                layout="stacked"
                typewriter
                hoverGiggle
              />
            </div>
          </div>
        </div>
      </main>

      {level ? (
        <MissionPanel
          level={level}
          stepIndex={stepIndex}
          currentStep={currentStep}
          score={score}
          completed={completed}
          hintText={hintText}
          hintUsed={hintUsed}
          lastFeedback={lastFeedback}
          simulation={{
            scenarios,
            selectedScenarioId: effectiveScenarioId,
            isPlaying,
            hopIndex: simSnapshot.hopIndex,
            logs: simSnapshot.logs,
            done: simSnapshot.done,
            onSelectScenario: handleSelectScenario,
            onPlay: handlePlaySim,
            onPause: handlePauseSim,
            onStep: handleStepSim,
            onReplay: handleReplaySim,
          }}
          onChooseOption={handleChooseOption}
          onRunRequest={handleRunRequest}
          onUseHint={handleUseHint}
          onReset={handleReset}
        />
      ) : null}

      <CodeDrawer
        open={inspectBlockKind !== null}
        blockKind={inspectBlockKind}
        stack={stack}
        onClose={() => setInspectBlockKind(null)}
      />

      <FirstTimeTutorial />
    </div>
  );
}
