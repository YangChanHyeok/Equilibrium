"use strict";

const nations = [
  {
    id: "arcadia",
    name: "아르카디아 연방",
    symbol: "A",
    description: "균형 잡힌 산업과 안정적인 정치 체제를 가진 연방 국가입니다.",
    traits: ["균형형", "높은 안정도", "정책 비용 감소"],
    resources: { treasury: 100, industry: 70, diplomacy: 65, military: 55, technology: 60 },
    stability: 76
  },
  {
    id: "novara",
    name: "노바라 공화국",
    symbol: "N",
    description: "기술 혁신과 무역을 기반으로 성장한 개방형 경제 국가입니다.",
    traits: ["기술 특화", "무역 강국", "낮은 군사력"],
    resources: { treasury: 110, industry: 62, diplomacy: 78, military: 42, technology: 84 },
    stability: 68
  },
  {
    id: "valkren",
    name: "발크렌 제국",
    symbol: "V",
    description: "강력한 군사력과 자원 동원 능력을 보유한 중앙집권 국가입니다.",
    traits: ["군사 특화", "자원 동원", "외교 불리"],
    resources: { treasury: 82, industry: 76, diplomacy: 40, military: 88, technology: 52 },
    stability: 72
  }
];

const resourceLabels = {
  treasury: "재정",
  industry: "산업",
  diplomacy: "외교",
  military: "군사",
  technology: "기술"
};

const policies = [
  {
    id: "industrial-investment",
    category: "경제",
    name: "국가 산업 투자",
    description: "정부 재정을 투입해 생산 기반과 핵심 산업의 경쟁력을 강화합니다.",
    effects: { treasury: -15, industry: 12, stability: 2 }
  },
  {
    id: "technology-program",
    category: "기술",
    name: "국가 연구개발 계획",
    description: "대학과 기업의 공동 연구를 지원해 장기 기술력을 확보합니다.",
    effects: { treasury: -12, technology: 14, industry: 3 }
  },
  {
    id: "defense-expansion",
    category: "군사",
    name: "국방력 증강",
    description: "군 장비와 병참 체계를 개선해 억지력을 높입니다.",
    effects: { treasury: -14, military: 13, diplomacy: -3 }
  },
  {
    id: "diplomatic-summit",
    category: "외교",
    name: "다자 정상회의",
    description: "주변국과의 협력 채널을 확대하고 국제적 신뢰를 높입니다.",
    effects: { treasury: -7, diplomacy: 13, stability: 1 }
  },
  {
    id: "welfare-package",
    category: "사회",
    name: "민생 안정 대책",
    description: "생활비 부담을 완화해 국민의 지지와 사회 안정도를 높입니다.",
    effects: { treasury: -11, stability: 10 }
  },
  {
    id: "emergency-tax",
    category: "재정",
    name: "긴급 재정 확보",
    description: "한시적 세입 확대를 통해 국고를 확충하지만 국민 불만이 증가합니다.",
    effects: { treasury: 18, stability: -7 }
  }
];

const worldEvents = [
  {
    title: "에너지 가격 상승",
    description: "국제 에너지 가격 상승으로 재정과 산업이 압박받았습니다.",
    effects: { treasury: -5, industry: -3 }
  },
  {
    title: "세계 교역 회복",
    description: "세계 교역량이 증가하면서 산업과 외교 환경이 개선되었습니다.",
    effects: { industry: 5, diplomacy: 3 }
  },
  {
    title: "군사적 긴장 고조",
    description: "인접 지역의 긴장으로 군사적 대비 필요성이 커졌습니다.",
    effects: { military: -3, stability: -2 }
  },
  {
    title: "혁신 기술 확산",
    description: "새로운 범용 기술이 확산되면서 연구 환경이 개선되었습니다.",
    effects: { technology: 5, treasury: -2 }
  }
];

const state = {
  selectedNationId: null,
  turn: 1,
  actionPoints: 3,
  nation: null,
  history: []
};

const screens = {
  start: document.querySelector("#startScreen"),
  setup: document.querySelector("#setupScreen"),
  game: document.querySelector("#gameScreen")
};

const panels = {
  overview: document.querySelector("#overviewPanel"),
  policy: document.querySelector("#policyPanel"),
  diplomacy: document.querySelector("#diplomacyPanel"),
  history: document.querySelector("#historyPanel")
};

const nationGrid = document.querySelector("#nationGrid");
const resourceGrid = document.querySelector("#resourceGrid");
const policyGrid = document.querySelector("#policyGrid");
const enterGameButton = document.querySelector("#enterGameButton");
const toast = document.querySelector("#toast");
let toastTimer;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function showScreen(screenName) {
  Object.values(screens).forEach((screen) => screen.classList.remove("active"));
  screens[screenName].classList.add("active");
  document.querySelector("#topbarStatus").hidden = screenName !== "game";
}

function renderNationCards() {
  nationGrid.innerHTML = nations
    .map(
      (nation) => `
        <button class="nation-card ${state.selectedNationId === nation.id ? "selected" : ""}"
                type="button"
                data-nation-id="${nation.id}">
          <div class="nation-card-header">
            <div class="nation-symbol">${nation.symbol}</div>
            <div>
              <h3>${nation.name}</h3>
              <small>${nation.traits[0]}</small>
            </div>
          </div>
          <p>${nation.description}</p>
          <div class="trait-list">
            ${nation.traits.map((trait) => `<span class="trait">${trait}</span>`).join("")}
          </div>
        </button>
      `
    )
    .join("");

  nationGrid.querySelectorAll(".nation-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedNationId = card.dataset.nationId;
      enterGameButton.disabled = false;
      renderNationCards();
    });
  });
}

function startGame() {
  const selectedNation = nations.find((nation) => nation.id === state.selectedNationId);
  if (!selectedNation) return;

  state.turn = 1;
  state.actionPoints = 3;
  state.nation = clone(selectedNation);
  state.history = [
    {
      turn: 1,
      title: `${selectedNation.name}의 지도자가 되었습니다.`,
      detail: "첫 정책 결정을 준비하고 있습니다."
    }
  ];

  document.querySelector("#selectedNationName").textContent = state.nation.name;
  document.querySelector("#selectedNationSymbol").textContent = state.nation.symbol;

  showScreen("game");
  switchPanel("overview");
  renderGame();
  showToast(`${state.nation.name}으로 게임을 시작했습니다.`);
}

function renderGame() {
  document.querySelector("#turnNumber").textContent = state.turn;
  document.querySelector("#actionPoints").textContent = state.actionPoints;
  renderResources();
  renderStability();
  renderPolicies();
  renderHistory();
}

function renderResources() {
  resourceGrid.innerHTML = Object.entries(state.nation.resources)
    .map(
      ([key, value]) => `
        <article class="resource-card">
          <small>${resourceLabels[key]}</small>
          <strong>${value}</strong>
          <span class="resource-change" id="change-${key}"></span>
        </article>
      `
    )
    .join("");
}

function renderStability() {
  const stability = Math.max(0, Math.min(100, state.nation.stability));
  const value = document.querySelector("#stabilityValue");
  const bar = document.querySelector("#stabilityBar");
  const badge = document.querySelector("#stabilityBadge");
  const description = document.querySelector("#stabilityDescription");

  value.textContent = `${stability}%`;
  bar.style.width = `${stability}%`;

  if (stability >= 70) {
    badge.textContent = "안정";
    badge.className = "badge positive";
    description.textContent = "국민의 신뢰와 국가 기관의 통제력이 안정적으로 유지되고 있습니다.";
  } else if (stability >= 40) {
    badge.textContent = "주의";
    badge.className = "badge warning";
    description.textContent = "사회적 불만이 증가하고 있습니다. 안정도 관리가 필요합니다.";
  } else {
    badge.textContent = "위기";
    badge.className = "badge";
    description.textContent = "국가적 위기 상황입니다. 즉각적인 안정화 정책이 필요합니다.";
  }
}

function renderPolicies() {
  policyGrid.innerHTML = policies
    .map((policy) => {
      const effectTags = Object.entries(policy.effects)
        .map(([key, value]) => {
          const label = key === "stability" ? "안정도" : resourceLabels[key];
          const sign = value > 0 ? "+" : "";
          return `<span class="effect ${value >= 0 ? "positive" : "negative"}">${label} ${sign}${value}</span>`;
        })
        .join("");

      return `
        <article class="policy-card">
          <span class="eyebrow">${policy.category}</span>
          <h4>${policy.name}</h4>
          <p>${policy.description}</p>
          <div class="policy-effects">${effectTags}</div>
          <button class="button secondary policy-button"
                  type="button"
                  data-policy-id="${policy.id}"
                  ${state.actionPoints <= 0 ? "disabled" : ""}>
            정책 실행 · 행동력 1
          </button>
        </article>
      `;
    })
    .join("");

  policyGrid.querySelectorAll(".policy-button").forEach((button) => {
    button.addEventListener("click", () => executePolicy(button.dataset.policyId));
  });
}

function executePolicy(policyId) {
  if (state.actionPoints <= 0) {
    showToast("남은 행동력이 없습니다. 턴을 종료하세요.");
    return;
  }

  const policy = policies.find((item) => item.id === policyId);
  if (!policy) return;

  applyEffects(policy.effects);
  state.actionPoints -= 1;

  addActivity(
    policy.name,
    formatEffects(policy.effects)
  );

  state.history.push({
    turn: state.turn,
    title: policy.name,
    detail: formatEffects(policy.effects)
  });

  renderGame();
  showToast(`${policy.name} 정책을 실행했습니다.`);
}

function applyEffects(effects) {
  Object.entries(effects).forEach(([key, value]) => {
    if (key === "stability") {
      state.nation.stability = clamp(state.nation.stability + value);
    } else {
      state.nation.resources[key] = clamp(state.nation.resources[key] + value, 0, 999);
    }
  });
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function formatEffects(effects) {
  return Object.entries(effects)
    .map(([key, value]) => {
      const label = key === "stability" ? "안정도" : resourceLabels[key];
      return `${label} ${value > 0 ? "+" : ""}${value}`;
    })
    .join(" · ");
}

function endTurn() {
  const event = worldEvents[(state.turn - 1) % worldEvents.length];
  applyEffects(event.effects);

  state.history.push({
    turn: state.turn,
    title: `세계 이벤트: ${event.title}`,
    detail: formatEffects(event.effects)
  });

  state.turn += 1;
  state.actionPoints = 3;

  document.querySelector("#worldEventTitle").textContent = event.title;
  document.querySelector("#worldEventDescription").textContent = event.description;

  addActivity(`턴 ${state.turn - 1} 종료`, `${event.title} · ${formatEffects(event.effects)}`);
  renderGame();
  switchPanel("overview");
  showToast(`턴 ${state.turn}이 시작되었습니다.`);
}

function addActivity(title, detail) {
  const list = document.querySelector("#recentActivity");
  const item = document.createElement("li");
  item.innerHTML = `
    <span class="activity-icon">●</span>
    <div>
      <strong>${title}</strong>
      <small>${detail}</small>
    </div>
  `;
  list.prepend(item);

  while (list.children.length > 5) {
    list.removeChild(list.lastElementChild);
  }
}

function renderHistory() {
  const historyList = document.querySelector("#historyList");
  historyList.innerHTML = state.history
    .slice()
    .reverse()
    .map(
      (record) => `
        <li>
          <strong>${record.title}</strong>
          <small>턴 ${record.turn} · ${record.detail}</small>
        </li>
      `
    )
    .join("");
}

function switchPanel(panelName) {
  Object.values(panels).forEach((panel) => panel.classList.remove("active"));
  panels[panelName].classList.add("active");

  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.panel === panelName);
  });

  const titles = {
    overview: "국가 현황",
    policy: "정책 결정",
    diplomacy: "외교 관계",
    history: "턴 기록"
  };

  document.querySelector("#panelTitle").textContent = titles[panelName];
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("visible");

  toastTimer = setTimeout(() => {
    toast.classList.remove("visible");
  }, 2200);
}

document.querySelector("#newGameButton").addEventListener("click", () => {
  state.selectedNationId = null;
  enterGameButton.disabled = true;
  renderNationCards();
  showScreen("setup");
});

document.querySelector("#setupBackButton").addEventListener("click", () => showScreen("start"));
document.querySelector("#enterGameButton").addEventListener("click", startGame);
document.querySelector("#endTurnButton").addEventListener("click", endTurn);
document.querySelector("#brandButton").addEventListener("click", () => showScreen("start"));

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => switchPanel(item.dataset.panel));
});

const rulesDialog = document.querySelector("#rulesDialog");
document.querySelector("#rulesButton").addEventListener("click", () => rulesDialog.showModal());
document.querySelector("#closeRulesButton").addEventListener("click", () => rulesDialog.close());

rulesDialog.addEventListener("click", (event) => {
  if (event.target === rulesDialog) rulesDialog.close();
});

renderNationCards();
