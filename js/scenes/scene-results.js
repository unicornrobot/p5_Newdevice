// Results / Becky mode scene.

(function() {
  const VIEW = AppConfig.VIEW;
  let drawn = false;

  const ResultsScene = {
    id: VIEW.RESULTS,

    enter(state) {
      drawn = false;
      state.isCapturing = false;
      computeAverages(state);
    },

    draw(state) {
      if (state.button1 === 3) {
        SceneManager.setView(state.startScreen);
        return;
      }
      if (!drawn) {
        background(...AppConfig.BACKGROUND_COLOR);
        drawDashboard();
        drawn = true;
      }
    },
  };

  function computeAverages(state) {
    if (state.capturedData.length === 0) return;
    state.averages = state.sensors.map((_, i) => {
      const col = state.capturedData.map(row => row[i]);
      return col.reduce((sum, v) => sum + v, 0) / col.length;
    });
  }

  SceneManager.register(ResultsScene);
})();

