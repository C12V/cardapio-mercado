(function (root) {
  function normalizeName(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function normalizeUnit(unit) {
    const u = String(unit || "un").trim().toLowerCase();
    if (u === "l") return "L";
    return u;
  }

  function aggregateIngredients(state) {
    const mealMap = new Map(state.meals.map((m) => [m.id, m]));
    const bucket = new Map();

    const addItem = (item) => {
      const nameNorm = normalizeName(item.name);
      const unitNorm = normalizeUnit(item.unit);
      const aisle = item.aisle || "Mercearia";
      const key = `${aisle}|${nameNorm}|${unitNorm}`;
      const qty = Number(item.qty) || 0;
      if (!nameNorm || qty <= 0) return;

      if (bucket.has(key)) {
        bucket.get(key).qty += qty;
      } else {
        bucket.set(key, {
          key,
          name: String(item.name).trim(),
          qty,
          unit: unitNorm,
          aisle
        });
      }
    };

    Object.values(state.plan || {}).forEach((slot) => {
      if (!slot) return;
      [slot.lunch, slot.dinner].forEach((mealId) => {
        const meal = mealMap.get(mealId);
        if (meal && Array.isArray(meal.ingredients)) {
          meal.ingredients.forEach(addItem);
        }
      });
    });

    (state.extras || []).forEach(addItem);

    const grouped = new Map();
    root.CardapioPresets.AISLES.forEach((a) => grouped.set(a, []));

    bucket.forEach((entry) => {
      const qtyRounded = Math.round(entry.qty * 100) / 100;
      const list = grouped.get(entry.aisle) || grouped.get("Mercearia");
      list.push({
        key: entry.key,
        name: entry.name,
        qty: qtyRounded,
        unit: entry.unit,
        aisle: entry.aisle
      });
    });

    return grouped;
  }

  function formatWhatsAppText(grouped, pantryChecked) {
    const lines = ["*Lista de Mercado*"];
    grouped.forEach((items, aisle) => {
      const pending = items.filter((item) => !pantryChecked[item.key]);
      if (pending.length === 0) return;
      lines.push("", `*${aisle}*`);
      pending.forEach((item) => {
        lines.push(`- ${item.qty}${item.unit} ${item.name}`);
      });
    });
    return lines.join("\n");
  }

  root.CardapioAggregator = {
    normalizeName,
    normalizeUnit,
    aggregateIngredients,
    formatWhatsAppText
  };
})(window);
