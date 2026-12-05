// Домашняя работа 10. JSON и сохранение данных
console.log('Старт! Файл подключён');

// Ваш код — ниже.
const KEY = "guild-archive";
let members = [];

const jsonBox = document.querySelector("#json");
const list = document.querySelector("#list");
const result = document.querySelector("#result");

function makeMember(name, hp) {
  return {
    name: name,
    hp: hp,
    toJSON: function () {
      return { name: this.name, hp: this.hp };
    }
  };
}

function show(text, isError) {
  result.textContent = text;
  if (isError) {
    result.classList.add("error");
  } else {
    result.classList.remove("error");
  }
}

function parseMembers(text) {
  if (text.trim() === "") {
    throw new Error("Поле пустое");
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error("Это не корректный JSON");
  }

  if (!Array.isArray(data)) {
    throw new Error("Ожидался массив участников");
  }

  const newMembers = [];
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const number = i + 1;

    if (typeof item !== "object" || item === null) {
      throw new Error("Элемент " + number + " не объект");
    }
    if (typeof item.name !== "string" || item.name.trim() === "") {
      throw new Error("У элемента " + number + " нет имени (name)");
    }
    if (typeof item.hp !== "number" || item.hp < 0) {
      throw new Error("У элемента " + number + " hp должно быть числом от 0");
    }

    newMembers.push(makeMember(item.name.trim(), item.hp));
  }
  return newMembers;
}

function render() {
  list.innerHTML = "";

  if (members.length === 0) {
    list.innerHTML = "<p class='muted'>Список пуст</p>";
    return;
  }

  for (let i = 0; i < members.length; i++) {
    const card = document.createElement("div");
    card.className = "card";

    const text = document.createElement("span");
    text.textContent = members[i].name + " — HP: " + members[i].hp;

    const delButton = document.createElement("button");
    delButton.textContent = "Удалить";
    delButton.dataset.index = i;
    delButton.addEventListener("click", deleteMember);

    card.append(text);
    card.append(delButton);
    list.append(card);
  }
}

function deleteMember(event) {
  const index = event.target.dataset.index;
  const name = members[index].name;
  members.splice(index, 1);
  render();
  show("Удалён: " + name, false);
}

function loadClick() {
  try {
    members = parseMembers(jsonBox.value);
    render();
    show("Загружено участников: " + members.length, false);
  } catch (error) {
    show("Ошибка: " + error.message, true);
  }
}

function exportClick() {
  jsonBox.value = JSON.stringify(members, null, 2);
  show("JSON получен", false);
}

function saveClick() {
  localStorage.setItem(KEY, JSON.stringify(members));
  show("Сохранено участников: " + members.length, false);
}

function restoreClick() {
  const raw = localStorage.getItem(KEY);
  if (raw === null) {
    show("Сохранённых данных нет", true);
    return;
  }
  try {
    members = parseMembers(raw);
    render();
    show("Восстановлено участников: " + members.length, false);
  } catch (error) {
    show("Не удалось восстановить: " + error.message, true);
  }
}

function clearClick() {
  localStorage.removeItem(KEY);
  members = [];
  render();
  show("Архив очищен", false);
}

document.querySelector("#load").addEventListener("click", loadClick);
document.querySelector("#export").addEventListener("click", exportClick);
document.querySelector("#save").addEventListener("click", saveClick);
document.querySelector("#restore").addEventListener("click", restoreClick);
document.querySelector("#clear").addEventListener("click", clearClick);

render();