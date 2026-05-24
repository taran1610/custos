import { randomBytes } from "crypto";
import { createSeedState } from "./seed";
import type { CustosState } from "./types";

let state: CustosState | null = null;

export function getInitialSeed(): CustosState {
  return structuredClone(createSeedState());
}

export function getState(): CustosState {
  if (!state) {
    state = getInitialSeed();
  }
  return JSON.parse(JSON.stringify(state)) as CustosState;
}

export function resetState(): void {
  state = getInitialSeed();
}

export function mutateState(updater: (draft: CustosState) => void): CustosState {
  if (!state) {
    state = getInitialSeed();
  }
  const draft = JSON.parse(JSON.stringify(state)) as CustosState;
  updater(draft);
  state = draft;
  return getState();
}

export function newId(prefix: string): string {
  return `${prefix}_${randomBytes(4).toString("hex")}`;
}
