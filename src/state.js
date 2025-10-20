export function createStore(initial) {
  let state = { ...initial };
  const listeners = new Set();

  function set(patch) {
    state = { ...state, ...patch };
    for (const l of listeners) l(state);
  }

  function get() { return state; }

  function subscribe(fn) {
    listeners.add(fn);
    fn(state);
    return () => listeners.delete(fn);
  }

  return { set, get, subscribe };
}
