(function (root) {
  const STORAGE_KEY = "cardapio_mercado_v1";

  function defaultState() {
    const plan = {};
    root.CardapioPresets.DAYS.forEach((day) => {
      plan[day] = { lunch: "", dinner: "" };
    });
    plan.Seg.lunch = "arroz-feijao-frango";
    plan.Ter.lunch = "strogonoff-frango";

    return {
      meals: root.CardapioPresets.PRESET_MEALS.map((m) => ({
        id: m.id,
        name: m.name,
        ingredients: m.ingredients.map((i) => ({ ...i }))
      })),
      plan,
      extras: [],
      pantryChecked: {}
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.meals) || !parsed.plan) {
        return defaultState();
      }
      return {
        meals: parsed.meals,
        plan: parsed.plan,
        extras: Array.isArray(parsed.extras) ? parsed.extras : [],
        pantryChecked: parsed.pantryChecked && typeof parsed.pantryChecked === "object" ? parsed.pantryChecked : {}
      };
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  root.CardapioStorage = { defaultState, loadState, saveState };
})(window);
