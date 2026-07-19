type DemoScenarioState = {
  active: boolean;
  triggeredAt: string | null;
};

type Listener = () => void;

const DEMO_STORAGE_KEY = "medisafe-demo-scenario";
const listeners = new Set<Listener>();

let state: DemoScenarioState = loadInitialState();

function loadInitialState(): DemoScenarioState {
  if (typeof window === "undefined") {
    return { active: false, triggeredAt: null };
  }

  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return { active: false, triggeredAt: null };
    }

    const parsed = JSON.parse(raw) as DemoScenarioState;
    return {
      active: Boolean(parsed.active),
      triggeredAt: parsed.triggeredAt ?? null,
    };
  } catch {
    return { active: false, triggeredAt: null };
  }
}

function persistState() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function getDemoScenarioState() {
  return state;
}

export function simulateEmergencyReading() {
  state = {
    active: true,
    triggeredAt: new Date().toISOString(),
  };
  persistState();
  emit();
}

export function resetDemoScenario() {
  state = {
    active: false,
    triggeredAt: null,
  };
  persistState();
  emit();
}

export function subscribeToDemoScenario(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
