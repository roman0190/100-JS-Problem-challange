let activeComponent = null;

export function setActiveComponent(component) {
  activeComponent = component;
}

function getHookSlot(kind) {
  if (!activeComponent) {
    throw new Error(`ReachLite ${kind}() can only be called while a function component is rendering.`);
  }

  const { instance } = activeComponent;
  const index = instance.hookIndex++;
  let hook = instance.hooks[index];

  if (!hook) {
    hook = { kind };
    instance.hooks[index] = hook;
  } else if (hook.kind !== kind) {
    throw new Error("ReachLite hooks must be called in the same order on every render.");
  }

  return { hook, index, ...activeComponent };
}

export function useState(initialValue) {
  const { hook, root } = getHookSlot("state");

  if (!Object.hasOwn(hook, "value")) {
    hook.value = typeof initialValue === "function" ? initialValue() : initialValue;
    hook.setValue = (nextValue) => {
      const value = typeof nextValue === "function" ? nextValue(hook.value) : nextValue;
      if (Object.is(value, hook.value)) return;
      hook.value = value;
      root.schedule();
    };
  }

  return [hook.value, hook.setValue];
}

export function useRef(initialValue) {
  const { hook } = getHookSlot("ref");
  if (!Object.hasOwn(hook, "current")) hook.current = initialValue;
  return hook;
}

export function useMemo(factory, dependencies) {
  const { hook } = getHookSlot("memo");
  if (!Object.hasOwn(hook, "value") || dependenciesChanged(hook.dependencies, dependencies)) {
    hook.value = factory();
    hook.dependencies = dependencies;
  }
  return hook.value;
}

export function useEffect(effect, dependencies) {
  const { hook, root, instance, index } = getHookSlot("effect");
  if (!hook.initialized || dependenciesChanged(hook.dependencies, dependencies)) {
    root.pendingEffects.push({ hook, instance, index, effect, dependencies });
    hook.initialized = true;
    hook.dependencies = dependencies;
  }
}

function dependenciesChanged(previous, next) {
  if (previous === undefined || next === undefined) return true;
  if (!previous || previous.length !== next.length) return true;
  return next.some((value, index) => !Object.is(value, previous[index]));
}
