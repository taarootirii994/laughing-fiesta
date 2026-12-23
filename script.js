
// ========================================
// ToDoリストの動き
// ========================================

const todoPage = document.getElementById("todo-page");
const addPage = document.getElementById("add-page");
const calendarPage = document.getElementById("calendar-page");

const todoList = document.getElementById("todo-list");
const todoCount = document.getElementById("todo-count");
const emptyMessage = document.getElementById("empty-message");

const todoInput = document.getElementById("todo-input");
const todoDate = document.getElementById("todo-date");
const todoTime = document.getElementById("todo-time");

const routineCheckbox = document.getElementById("routine-checkbox");
const weekdayArea = document.getElementById("weekday-area");

const calendarTitle = document.getElementById("calendar-title");
const calendarDays = document.getElementById("calendar-days");
const selectedDateTitle = document.getElementById("selected-date-title");
const scheduleList = document.getElementById("schedule-list");
const scheduleEmpty = document.getElementById("schedule-empty");

// ゲーム画面の要素
const buildingIcon = document.getElementById("building-icon");
const buildingTitle = document.getElementById("building-title");
const buildingCountry = document.getElementById("building-country");
const progressNumber = document.getElementById("progress-number");
const progressFill = document.getElementById("progress-fill");
const gameMessage = document.getElementById("game-message");
const globeMarkers = document.getElementById("globe-markers");
const completedCount = document.getElementById("completed-count");
const completedList = document.getElementById("completed-list");

const weekdayNames = ["日", "月", "火", "水", "木", "金", "土"];

let todos = [];
let currentMonth = new Date();
let selectedDate = getToday();

// ========================================
// 世界建築ゲームのデータ
// ========================================

const buildings = [
  { country: "日本", name: "東京タワー", icon: "🗼", left: 53, top: 35 },
  { country: "フランス", name: "エッフェル塔", icon: "🗼", left: 28, top: 36 },
  { country: "アメリカ", name: "自由の女神", icon: "🗽", left: 24, top: 29 },
  { country: "エジプト", name: "ギザのピラミッド", icon: "🔺", left: 55, top: 49 },
  { country: "インド", name: "タージ・マハル", icon: "🏛️", left: 65, top: 49 },
  { country: "中国", name: "万里の長城", icon: "🏯", left: 70, top: 35 },
  { country: "イタリア", name: "コロッセオ", icon: "🏟️", left: 43, top: 39 },
  { country: "ブラジル", name: "キリスト像", icon: "🗿", left: 37, top: 72 },
  { country: "オーストラリア", name: "シドニー・オペラハウス", icon: "🎭", left: 78, top: 76 },
  { country: "イギリス", name: "ビッグ・ベン", icon: "🕰️", left: 35, top: 27 }
];

let gameState = {
  buildingIndex: 0,
  progress: 0,
  completedBuildings: []
};

// ========================================
// 日付関係の処理
// ========================================

function getToday() {
  return formatDate(new Date());
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatJapaneseDate(dateString) {
  const date = parseDate(dateString);

  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

// ========================================
// データの保存・読み込み
// ========================================

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadTodos() {
  try {
    const savedTodos = localStorage.getItem("myTodos");

    if (savedTodos) {
      todos = JSON.parse(savedTodos);

      todos = todos.map(todo => ({
        id: todo.id || createId(),
        text: todo.text || "",
        date: todo.date || getToday(),
        time: todo.time || "",
        isRoutine: Boolean(todo.isRoutine),
        weekdays: Array.isArray(todo.weekdays) ? todo.weekdays : [],
        completed: Boolean(todo.completed),
        completedDates: Array.isArray(todo.completedDates)
          ? todo.completedDates
          : [],
        creditedDates: Array.isArray(todo.creditedDates)
          ? todo.creditedDates
          : []
      }));
    }
  } catch (error) {
    todos = [];
    console.error("予定データを読み込めませんでした。", error);
  }
}

function saveTodos() {
  localStorage.setItem("myTodos", JSON.stringify(todos));
}

function loadGame() {
  try {
    const savedGame = localStorage.getItem("worldBuildingGame");

    if (savedGame) {
      const data = JSON.parse(savedGame);

      gameState = {
        buildingIndex: Math.min(
          Math.max(Number(data.buildingIndex) || 0, 0),
          buildings.length
        ),
        progress: Math.min(
          Math.max(Number(data.progress) || 0, 0),
          99
        ),
        completedBuildings: Array.isArray(data.completedBuildings)
          ? data.completedBuildings.filter(
              index => Number.isInteger(index) &&
              index >= 0 &&
              index < buildings.length
            )
          : []
      };
    }
  } catch (error) {
    console.error("ゲームデータを読み込めませんでした。", error);
  }
}

function saveGame() {
  localStorage.setItem("worldBuildingGame", JSON.stringify(gameState));
}

// ========================================
// ページ切り替え
// ========================================

function showPage(page) {
  todoPage.hidden = page !== "todo";
  addPage.hidden = page !== "add";
  calendarPage.hidden = page !== "calendar";
}

// ========================================
// 予定追加ページ
// ========================================

document.getElementById("open-add-button").addEventListener("click", () => {
  resetInputForm();
  showPage("add");
  todoInput.focus();
});

document.getElementById("add-back-button").addEventListener("click", () => {
  showPage("todo");
});

function resetInputForm() {
  todoInput.value = "";
  todoDate.value = getToday();
  todoTime.value = "";
  routineCheckbox.checked = false;
  weekdayArea.hidden = true;

  document.querySelectorAll(".weekday-check").forEach(check => {
    check.checked = false;
  });
}

routineCheckbox.addEventListener("change", () => {
  weekdayArea.hidden = !routineCheckbox.checked;
});

function getSelectedWeekdays() {
  return Array.from(document.querySelectorAll(".weekday-check:checked"))
    .map(check => Number(check.value));
}

// ========================================
// 予定の追加
// ========================================

function addTodo() {
  const text = todoInput.value.trim();
  const date = todoDate.value;
  const time = todoTime.value;
  const isRoutine = routineCheckbox.checked;

  if (text === "") {
    alert("予定の内容を入力してください。");
    todoInput.focus();
    return;
  }

  if (!date) {
    alert("日付を選択してください。");
    return;
  }

  let weekdays = [];

  if (isRoutine) {
    weekdays = getSelectedWeekdays();

    if (weekdays.length === 0) {
      alert("ルーティーンにする曜日を1つ以上選択してください。");
      return;
    }
  }

  todos.push({
    id: createId(),
    text,
    date,
    time,
    isRoutine,
    weekdays,
    completed: false,
    completedDates: [],
    creditedDates: []
  });

  saveTodos();
  displayTodos();
  resetInputForm();
  showPage("todo");
}

document.getElementById("save-button").addEventListener("click", addTodo);

todoInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    addTodo();
  }
});

// ========================================
// 世界建築ゲーム
// ========================================

// 今日のタスクを完了したときだけ建設を進める
function awardBuildingProgress(todo, dateString) {
  // 今日以外の日付ではポイントを加算しない
  if (dateString !== getToday()) {
    return;
  }

  if (!todo.creditedDates) {
    todo.creditedDates = [];
  }

  // 同じタスクで同じ日に2回加算しない
  if (todo.creditedDates.includes(dateString)) {
    return;
  }

  todo.creditedDates.push(dateString);

  if (gameState.buildingIndex >= buildings.length) {
    saveTodos();
    return;
  }

  gameState.progress += 1;

  // 100％になったら完成
  if (gameState.progress >= 100) {
    const finishedIndex = gameState.buildingIndex;

    if (!gameState.completedBuildings.includes(finishedIndex)) {
      gameState.completedBuildings.push(finishedIndex);
    }

    gameState.buildingIndex += 1;
    gameState.progress = 0;

    const finishedBuilding = buildings[finishedIndex];

    alert(
      `🎉 おめでとう！\n${finishedBuilding.country}の${finishedBuilding.name}が完成しました！`
    );
  }

  saveTodos();
  saveGame();
  displayGame();
}

// ゲーム画面の表示を更新
function displayGame() {
  const isFinished = gameState.buildingIndex >= buildings.length;

  // 地球儀の建造物マーカーを更新
  globeMarkers.innerHTML = "";

  gameState.completedBuildings.forEach(index => {
    const building = buildings[index];

    if (!building) return;

    const marker = document.createElement("span");
    marker.className = "globe-marker";
    marker.textContent = building.icon;
    marker.title = `${building.country}：${building.name}`;
    marker.style.left = `${building.left}%`;
    marker.style.top = `${building.top}%`;

    globeMarkers.appendChild(marker);
  });

  // 完成した建造物の一覧
  completedList.innerHTML = "";

  completedCount.textContent =
    `${gameState.completedBuildings.length} / ${buildings.length} 完成`;

  if (gameState.completedBuildings.length === 0) {
    completedList.textContent = "まだ建造物は完成していません。";
  } else {
    gameState.completedBuildings.forEach(index => {
      const building = buildings[index];

      if (!building) return;

      const item = document.createElement("span");
      item.className = "completed-item";
      item.textContent = `${building.icon} ${building.name}`;

      completedList.appendChild(item);
    });
  }

  // 全建造物が完成した場合
  if (isFinished) {
    buildingIcon.textContent = "🌎";
    buildingTitle.textContent = "世界完成！";
    buildingCountry.textContent = "すべての建造物を建設しました";
    progressNumber.textContent = "100%";
    progressFill.style.width = "100%";
    gameMessage.textContent =
      "おめでとう！世界中の建造物が完成しました！";

    return;
  }

  // 現在建設中の建造物
  const building = buildings[gameState.buildingIndex];

  buildingIcon.textContent = building.icon;
  buildingTitle.textContent = building.name;
  buildingCountry.textContent = building.country;

  progressNumber.textContent = `${gameState.progress}%`;
  progressFill.style.width = `${gameState.progress}%`;

  gameMessage.textContent =
    `あと ${100 - gameState.progress} 個のタスクをクリアすると完成します！`;
}

// ========================================
// 予定の完了・削除
// ========================================

function isTodoCompleted(todo, dateString) {
  if (todo.isRoutine) {
    return todo.completedDates.includes(dateString);
  }

  return todo.completed;
}

function toggleTodoCompleted(todoId, dateString) {
  const todo = todos.find(item => item.id === todoId);

  if (!todo) return;

  const wasCompleted = isTodoCompleted(todo, dateString);

  if (todo.isRoutine) {
    if (wasCompleted) {
      todo.completedDates = todo.completedDates.filter(
        date => date !== dateString
      );
    } else {
      todo.completedDates.push(dateString);
    }
  } else {
    todo.completed = !todo.completed;
  }

  const isNowCompleted = isTodoCompleted(todo, dateString);

  // 未完了から完了になったときだけゲームを進める
  if (!wasCompleted && isNowCompleted) {
    awardBuildingProgress(todo, dateString);
  }

  saveTodos();
  displayTodos();

  if (!calendarPage.hidden) {
    displayCalendar();
    displaySchedule(dateString);
  }
}

function deleteTodo(todoId) {
  const result = confirm("この予定を削除しますか？");

  if (!result) return;

  todos = todos.filter(todo => todo.id !== todoId);

  saveTodos();
  displayTodos();

  if (!calendarPage.hidden) {
    displayCalendar();
    displaySchedule(selectedDate);
  }
}

// ========================================
// 予定表示用の部品
// ========================================

function createTodoElement(todo, dateString) {
  const li = document.createElement("li");
  li.className = "todo-item";

  const completed = isTodoCompleted(todo, dateString);

  if (completed) {
    li.classList.add("completed");
  }

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = completed;
  checkbox.setAttribute("aria-label", `${todo.text}を完了にする`);

  checkbox.addEventListener("change", () => {
    toggleTodoCompleted(todo.id, dateString);
  });

  const content = document.createElement("div");
  content.className = "todo-content";

  const text = document.createElement("span");
  text.className = "todo-text";
  text.textContent = todo.text;

  content.appendChild(text);

  const details = [];

  if (todo.time) {
    details.push(todo.time);
  }

  if (todo.isRoutine) {
    const days = todo.weekdays
      .slice()
      .sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
      .map(day => weekdayNames[day])
      .join("・");

    details.push(`ルーティーン：${days}`);
  }

  if (details.length > 0) {
    const detailText = document.createElement("span");
    detailText.className = "todo-time";
    detailText.textContent = details.join(" ／ ");
    content.appendChild(detailText);
  }

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.textContent = "削除";

  deleteButton.addEventListener("click", () => {
    deleteTodo(todo.id);
  });

  li.appendChild(checkbox);
  li.appendChild(content);
  li.appendChild(deleteButton);

  return li;
}

// ========================================
// 指定した日付の予定を取得
// ========================================

function getTodosForDate(dateString) {
  const date = parseDate(dateString);
  const dayOfWeek = date.getDay();

  return todos.filter(todo => {
    if (todo.isRoutine) {
      return todo.weekdays.includes(dayOfWeek);
    }

    return todo.date === dateString;
  });
}

// ========================================
// 今日の予定を表示
// ========================================

function displayTodos() {
  todoList.innerHTML = "";

  const today = getToday();
  const todaysTodos = getTodosForDate(today);

  const remainingCount = todaysTodos.filter(
    todo => !isTodoCompleted(todo, today)
  ).length;

  todoCount.textContent =
    `残り ${remainingCount} 件 ／ 全 ${todaysTodos.length} 件`;

  emptyMessage.hidden = todaysTodos.length !== 0;

  todaysTodos.forEach(todo => {
    todoList.appendChild(createTodoElement(todo, today));
  });

  // 予定一覧の更新時にゲームも更新
  displayGame();
}

// ========================================
// カレンダー画面
// ========================================

document.getElementById("calendar-button").addEventListener("click", () => {
  currentMonth = parseDate(selectedDate);
  showPage("calendar");
  displayCalendar();
  displaySchedule(selectedDate);
});

document.getElementById("back-button").addEventListener("click", () => {
  showPage("todo");
  displayTodos();
});

document.getElementById("prev-month").addEventListener("click", () => {
  currentMonth.setMonth(currentMonth.getMonth() - 1);
  displayCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
  currentMonth.setMonth(currentMonth.getMonth() + 1);
  displayCalendar();
});

// ========================================
// カレンダーを表示
// ========================================

function displayCalendar() {
  calendarDays.innerHTML = "";

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  calendarTitle.textContent = `${year}年${month + 1}月`;

  const firstDay = new Date(year, month, 1);
  const startDay = (firstDay.getDay() + 6) % 7;
  const lastDate = new Date(year, month + 1, 0).getDate();

  // 最初の空白
  for (let i = 0; i < startDay; i++) {
    const empty = document.createElement("button");
    empty.disabled = true;
    calendarDays.appendChild(empty);
  }

  // 日付を作成
  for (let day = 1; day <= lastDate; day++) {
    const dateString = formatDate(new Date(year, month, day));

    const button = document.createElement("button");
    button.textContent = day;

    if (dateString === getToday()) {
      button.classList.add("today");
    }

    if (dateString === selectedDate) {
      button.classList.add("selected");
    }

    const dayTodos = getTodosForDate(dateString);

    if (dayTodos.length > 0) {
      button.classList.add("has-schedule");
    }

    button.addEventListener("click", () => {
      selectedDate = dateString;
      displayCalendar();
      displaySchedule(dateString);
    });

    calendarDays.appendChild(button);
  }
}

// ========================================
// 選択した日の予定を表示
// ========================================

function displaySchedule(dateString) {
  selectedDateTitle.textContent =
    formatJapaneseDate(dateString) + "の予定";

  scheduleList.innerHTML = "";

  const dayTodos = getTodosForDate(dateString);

  scheduleEmpty.hidden = dayTodos.length !== 0;

  dayTodos.forEach(todo => {
    scheduleList.appendChild(createTodoElement(todo, dateString));
  });
}

// ========================================
// 最初の画面を表示
// ========================================

loadTodos();
loadGame();

todoDate.value = getToday();

displayTodos();
displayGame();
showPage("todo");
