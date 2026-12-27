(function () {
  const state = window.CardapioStorage.loadState();

  const el = {
    weekTbody: document.getElementById("week-tbody"),
    catalogList: document.getElementById("catalog-list"),
    catalogCount: document.getElementById("catalog-count"),
    shoppingList: document.getElementById("shopping-list"),
    listSummary: document.getElementById("list-summary"),
    formExtra: document.getElementById("form-extra-item"),
    dialogMeal: document.getElementById("dialog-meal"),
    formMeal: document.getElementById("form-meal"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  function persist() {
    window.CardapioStorage.saveState(state);
  }

  function buildMealSelect(day, slotKey) {
    const select = document.createElement("select");
    select.setAttribute("aria-label", `${day} - ${slotKey === "lunch" ? "Almoço" : "Jantar"}`);

    const emptyOpt = document.createElement("option");
    emptyOpt.value = "";
    emptyOpt.textContent = "— Selecionar —";
    select.appendChild(emptyOpt);

    state.meals.forEach((meal) => {
      const opt = document.createElement("option");
      opt.value = meal.id;
      opt.textContent = meal.name;
      select.appendChild(opt);
    });

    select.value = (state.plan[day] && state.plan[day][slotKey]) || "";
    select.addEventListener("change", () => {
      if (!state.plan[day]) state.plan[day] = { lunch: "", dinner: "" };
      state.plan[day][slotKey] = select.value;
      persist();
      renderShoppingList();
    });
    return select;
  }

  function renderWeek() {
    const rows = window.CardapioPresets.DAYS.map((day) => {
      const tr = document.createElement("tr");
      const tdDay = document.createElement("td");
      tdDay.textContent = day;
      const tdLunch = document.createElement("td");
      tdLunch.appendChild(buildMealSelect(day, "lunch"));
      const tdDinner = document.createElement("td");
      tdDinner.appendChild(buildMealSelect(day, "dinner"));
      tr.append(tdDay, tdLunch, tdDinner);
      return tr;
    });
    el.weekTbody.replaceChildren(...rows);
  }

  function openMealModal(meal) {
    document.getElementById("meal-modal-title").textContent = meal ? "Editar prato" : "Novo prato";
    document.getElementById("meal-id").value = meal ? meal.id : "";
    document.getElementById("meal-name").value = meal ? meal.name : "";
    document.getElementById("meal-ingredients").value = meal
      ? meal.ingredients.map((i) => `${i.qty} ${i.unit} ${i.name} | ${i.aisle}`).join("\n")
      : "";
    el.dialogMeal.showModal();
  }

  function renderCatalog() {
    el.catalogCount.textContent = `${state.meals.length} pratos`;
    const cards = state.meals.map((meal) => {
      const card = document.createElement("article");
      card.className = "meal-card";

      const title = document.createElement("h3");
      title.textContent = meal.name;

      const summary = document.createElement("p");
      summary.textContent = meal.ingredients.map((i) => i.name).join(", ");

      const actions = document.createElement("div");
      actions.className = "meal-card-actions";

      const btnEdit = document.createElement("button");
      btnEdit.type = "button";
      btnEdit.className = "btn";
      btnEdit.textContent = "Editar";
      btnEdit.addEventListener("click", () => openMealModal(meal));

      const btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "btn btn-danger";
      btnDel.textContent = "Remover";
      btnDel.addEventListener("click", () => {
        state.meals = state.meals.filter((m) => m.id !== meal.id);
        Object.values(state.plan).forEach((slot) => {
          if (slot.lunch === meal.id) slot.lunch = "";
          if (slot.dinner === meal.id) slot.dinner = "";
        });
        persist();
        renderCatalog();
        renderWeek();
        renderShoppingList();
      });

      actions.append(btnEdit, btnDel);
      card.append(title, summary, actions);
      return card;
    });
    el.catalogList.replaceChildren(...cards);
  }

  function renderShoppingList() {
    const grouped = window.CardapioAggregator.aggregateIngredients(state);
    const sections = [];
    let totalCount = 0;

    grouped.forEach((items, aisle) => {
      if (items.length === 0) return;
      totalCount += items.length;

      const section = document.createElement("section");
      section.className = "aisle-group";

      const heading = document.createElement("h3");
      heading.textContent = aisle;

      const ul = document.createElement("ul");
      ul.className = "aisle-items";

      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = state.pantryChecked[item.key] ? "shop-item checked" : "shop-item";

        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(state.pantryChecked[item.key]);
        checkbox.addEventListener("change", () => {
          state.pantryChecked[item.key] = checkbox.checked;
          li.classList.toggle("checked", checkbox.checked);
          persist();
        });

        const text = document.createElement("span");
        text.textContent = `${item.qty}${item.unit} ${item.name}`;

        label.append(checkbox, text);
        li.appendChild(label);
        ul.appendChild(li);
      });

      section.append(heading, ul);
      sections.push(section);
    });

    if (sections.length === 0) {
      const empty = document.createElement("p");
      empty.className = "subtitle";
      empty.textContent = "Selecione pratos no cardápio ou adicione itens avulsos.";
      sections.push(empty);
    }

    el.listSummary.textContent = `${totalCount} ${totalCount === 1 ? "item" : "itens"}`;
    el.shoppingList.replaceChildren(...sections);
  }

  function parseIngredientsText(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const parsed = [];
    for (const line of lines) {
      const [left, aisleRaw] = line.split("|").map((s) => s.trim());
      const match = left.match(/^(\d+(?:[.,]\d+)?)\s*([a-zA-Z]+)\s+(.+)$/);
      if (!match) continue;
      const qty = parseFloat(match[1].replace(",", "."));
      const unit = window.CardapioAggregator.normalizeUnit(match[2]);
      const name = match[3].trim();
      const aisle = window.CardapioPresets.AISLES.includes(aisleRaw) ? aisleRaw : "Mercearia";
      if (qty > 0 && name) parsed.push({ name, qty, unit, aisle });
    }
    return parsed;
  }

  document.getElementById("btn-new-meal").addEventListener("click", () => openMealModal(null));
  document.getElementById("cancel-meal").addEventListener("click", () => el.dialogMeal.close());
  el.formMeal.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("meal-id").value;
    const name = document.getElementById("meal-name").value.trim();
    const ingredients = parseIngredientsText(document.getElementById("meal-ingredients").value);
    if (!name || ingredients.length === 0) {
      showToast("Informe o nome e ao menos um ingrediente válido.");
      return;
    }
    if (id) {
      const existing = state.meals.find((m) => m.id === id);
      if (existing) Object.assign(existing, { name, ingredients });
    } else {
      state.meals.push({ id: `meal_${Date.now().toString(36)}`, name, ingredients });
    }
    persist();
    el.dialogMeal.close();
    renderCatalog();
    renderWeek();
    renderShoppingList();
  });

  el.formExtra.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("extra-name").value.trim();
    const qty = parseFloat(document.getElementById("extra-qty").value);
    const unit = document.getElementById("extra-unit").value;
    const aisle = document.getElementById("extra-aisle").value;
    if (!name || !qty || qty <= 0) return;
    state.extras.push({ name, qty, unit, aisle });
    el.formExtra.reset();
    document.getElementById("extra-qty").value = "1";
    persist();
    renderShoppingList();
  });

  document.getElementById("btn-copy-whatsapp").addEventListener("click", () => {
    const grouped = window.CardapioAggregator.aggregateIngredients(state);
    const text = window.CardapioAggregator.formatWhatsAppText(grouped, state.pantryChecked);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("Lista copiada para a área de transferência."));
    } else {
      showToast("Copie manualmente usando Ctrl+P ou o navegador.");
    }
  });

  document.getElementById("btn-print").addEventListener("click", () => window.print());
  document.getElementById("btn-clear-week").addEventListener("click", () => {
    window.CardapioPresets.DAYS.forEach((day) => {
      state.plan[day] = { lunch: "", dinner: "" };
    });
    state.extras = [];
    state.pantryChecked = {};
    persist();
    renderWeek();
    renderShoppingList();
    showToast("Semana limpa.");
  });

  renderWeek();
  renderCatalog();
  renderShoppingList();
})();
