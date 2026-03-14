// Simple registry and router for scenes.
// Each scene registers itself with { id, draw, enter?, exit?, keyPressed? }.

window.SceneManager = {
  scenes: {},

  register(scene) {
    if (!scene || typeof scene.id !== 'number') {
      console.error('Scene must have a numeric id', scene);
      return;
    }
    this.scenes[scene.id] = scene;
  },

  setView(id) {
    const currentId = AppState.viewMode;
    const current = this.scenes[currentId];
    if (current && typeof current.exit === 'function') {
      current.exit(AppState);
    }

    // Clear the canvas when changing scenes so visuals don't overlap.
    // Uses the existing resetView helper if available, otherwise falls back
    // to a plain background clear.
    if (typeof window.resetView === 'function') {
      resetView();
    } else if (typeof window.background === 'function') {
      const bg = AppConfig.BACKGROUND_COLOR || [0, 0, 10];
      background(...bg);
    }

    AppState.previousViewMode = currentId;
    AppState.viewMode = id;

    const next = this.scenes[id];
    if (next && typeof next.enter === 'function') {
      next.enter(AppState);
    }
  },

  draw() {
    const scene = this.scenes[AppState.viewMode];
    if (scene && typeof scene.draw === 'function') {
      scene.draw(AppState);
    }
  },

  keyPressed(key) {
    const scene = this.scenes[AppState.viewMode];
    if (scene && typeof scene.keyPressed === 'function') {
      scene.keyPressed(AppState, key);
    }
  },
};

