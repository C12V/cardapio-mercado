(function (root) {
  const DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const AISLES = ["Hortifruti", "Açougue", "Laticínios", "Mercearia", "Padaria", "Limpeza"];

  const PRESET_MEALS = [
    {
      id: "arroz-feijao-frango",
      name: "Arroz, feijão e frango grelhado",
      ingredients: [
        { name: "frango", qty: 300, unit: "g", aisle: "Açougue" },
        { name: "arroz", qty: 150, unit: "g", aisle: "Mercearia" },
        { name: "feijão carioca", qty: 120, unit: "g", aisle: "Mercearia" },
        { name: "alface", qty: 1, unit: "un", aisle: "Hortifruti" }
      ]
    },
    {
      id: "strogonoff-frango",
      name: "Strogonoff de frango",
      ingredients: [
        { name: "frango", qty: 200, unit: "g", aisle: "Açougue" },
        { name: "creme de leite", qty: 1, unit: "un", aisle: "Laticínios" },
        { name: "molho de tomate", qty: 150, unit: "g", aisle: "Mercearia" },
        { name: "arroz", qty: 150, unit: "g", aisle: "Mercearia" }
      ]
    },
    {
      id: "macarrao-bolonhesa",
      name: "Macarrão à bolonhesa",
      ingredients: [
        { name: "macarrão espaguete", qty: 250, unit: "g", aisle: "Mercearia" },
        { name: "carne moída", qty: 300, unit: "g", aisle: "Açougue" },
        { name: "molho de tomate", qty: 200, unit: "g", aisle: "Mercearia" },
        { name: "queijo parmesão", qty: 50, unit: "g", aisle: "Laticínios" }
      ]
    },
    {
      id: "escondidinho-carne",
      name: "Escondidinho de carne moída",
      ingredients: [
        { name: "carne moída", qty: 250, unit: "g", aisle: "Açougue" },
        { name: "batata", qty: 500, unit: "g", aisle: "Hortifruti" },
        { name: "manteiga", qty: 30, unit: "g", aisle: "Laticínios" },
        { name: "queijo mussarela", qty: 100, unit: "g", aisle: "Laticínios" }
      ]
    },
    {
      id: "bife-acebolado",
      name: "Bife acebolado com arroz e salada",
      ingredients: [
        { name: "bife de patinho", qty: 350, unit: "g", aisle: "Açougue" },
        { name: "cebola", qty: 2, unit: "un", aisle: "Hortifruti" },
        { name: "tomate", qty: 2, unit: "un", aisle: "Hortifruti" },
        { name: "arroz", qty: 150, unit: "g", aisle: "Mercearia" }
      ]
    },
    {
      id: "omelete-queijo",
      name: "Omelete de queijo e tomate",
      ingredients: [
        { name: "ovo", qty: 4, unit: "un", aisle: "Mercearia" },
        { name: "queijo mussarela", qty: 80, unit: "g", aisle: "Laticínios" },
        { name: "tomate", qty: 1, unit: "un", aisle: "Hortifruti" },
        { name: "pão francês", qty: 2, unit: "un", aisle: "Padaria" }
      ]
    },
    {
      id: "sopa-legumes",
      name: "Sopa de legumes com frango",
      ingredients: [
        { name: "frango", qty: 250, unit: "g", aisle: "Açougue" },
        { name: "cenoura", qty: 2, unit: "un", aisle: "Hortifruti" },
        { name: "batata", qty: 300, unit: "g", aisle: "Hortifruti" },
        { name: "chuchu", qty: 1, unit: "un", aisle: "Hortifruti" }
      ]
    },
    {
      id: "peixe-grelhado",
      name: "Filé de tilápia com purê",
      ingredients: [
        { name: "filé de tilápia", qty: 350, unit: "g", aisle: "Açougue" },
        { name: "batata", qty: 400, unit: "g", aisle: "Hortifruti" },
        { name: "limão", qty: 2, unit: "un", aisle: "Hortifruti" },
        { name: "leite", qty: 100, unit: "ml", aisle: "Laticínios" }
      ]
    },
    {
      id: "feijoada-simples",
      name: "Feijoada leve da casa",
      ingredients: [
        { name: "feijão preto", qty: 250, unit: "g", aisle: "Mercearia" },
        { name: "linguiça calabresa", qty: 200, unit: "g", aisle: "Açougue" },
        { name: "couve", qty: 1, unit: "un", aisle: "Hortifruti" },
        { name: "laranja", qty: 2, unit: "un", aisle: "Hortifruti" }
      ]
    },
    {
      id: "tapioca-frango",
      name: "Tapioca recheada de frango",
      ingredients: [
        { name: "goma de tapioca", qty: 200, unit: "g", aisle: "Mercearia" },
        { name: "frango", qty: 200, unit: "g", aisle: "Açougue" },
        { name: "requeijão", qty: 60, unit: "g", aisle: "Laticínios" }
      ]
    },
    {
      id: "sanduiche-natural",
      name: "Sanduíche natural no pão integral",
      ingredients: [
        { name: "pão de forma integral", qty: 1, unit: "pct", aisle: "Padaria" },
        { name: "frango", qty: 180, unit: "g", aisle: "Açougue" },
        { name: "cenoura", qty: 1, unit: "un", aisle: "Hortifruti" },
        { name: "alface", qty: 1, unit: "un", aisle: "Hortifruti" }
      ]
    },
    {
      id: "lasanha-rapida",
      name: "Lasanha de carne prática",
      ingredients: [
        { name: "massa de lasanha", qty: 250, unit: "g", aisle: "Mercearia" },
        { name: "carne moída", qty: 300, unit: "g", aisle: "Açougue" },
        { name: "molho de tomate", qty: 250, unit: "g", aisle: "Mercearia" },
        { name: "queijo mussarela", qty: 200, unit: "g", aisle: "Laticínios" }
      ]
    }
  ];

  root.CardapioPresets = { DAYS, AISLES, PRESET_MEALS };
})(window);
