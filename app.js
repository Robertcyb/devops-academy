'use strict';

async function checkPersistence() {
  if (typeof navigator.storage?.persisted !== 'function') {
    persistedStatus.textContent = '持久存储：当前浏览器不支持检测';
    return;
  }
  try {
    const persisted = await navigator.storage.persisted();
    persistedStatus.textContent = persisted ? '持久存储：浏览器已授予' : '持久存储：浏览器未授予';
  } catch {
    persistedStatus.textContent = '持久存储：检测失败';
  }
}

async function prepareOffline() {
  if (!('serviceWorker' in navigator)) {
    offlineStatus.textContent = '离线准备：当前环境不支持 Service Worker';
    return;
  }

  const workers = navigator.serviceWorker;
  const expectedScript = new URL('./sw.js', location.href).href;
  let checkId = 0;
  let responseTimer;
  let installTimer;
  let watchedWorker;

  function checkCache() {
    const controller = workers.controller;
    if (controller?.scriptURL !== expectedScript) return;

    clearTimeout(installTimer);
    clearTimeout(responseTimer);
    const id = ++checkId;
    const channel = new MessageChannel();
    responseTimer = setTimeout(() => {
      channel.port1.close();
      offlineStatus.textContent = '离线准备：缓存检查超时，请联网重开页面';
    }, 5000);
    channel.port1.onmessage = event => {
      channel.port1.close();
      if (id !== checkId) return;
      clearTimeout(responseTimer);
      offlineStatus.textContent = event.data === true
        ? '离线准备：已就绪'
        : '离线准备：缓存不完整，请联网重开页面';
    };
    controller.postMessage('check-offline-cache', [channel.port2]);
  }

  workers.addEventListener('controllerchange', checkCache);
  installTimer = setTimeout(() => {
    offlineStatus.textContent = '离线准备：尚未就绪，请联网重开页面';
  }, 12000);

  try {
    const registration = await workers.register('./sw.js', { updateViaCache: 'none' });
    if (workers.controller?.scriptURL === expectedScript) {
      checkCache();
      return;
    }

    watchedWorker = registration.installing ?? registration.waiting ?? registration.active;
    watchedWorker?.addEventListener('statechange', () => {
      if (watchedWorker.state === 'redundant' && !workers.controller) {
        clearTimeout(installTimer);
        offlineStatus.textContent = '离线准备：安装失败，请联网重开页面';
      }
    });
    if (watchedWorker?.state === 'redundant' && !workers.controller) {
      clearTimeout(installTimer);
      offlineStatus.textContent = '离线准备：安装失败，请联网重开页面';
    }
  } catch {
    clearTimeout(installTimer);
    offlineStatus.textContent = '离线准备：Service Worker 注册失败';
  }
}

const answers = ['A', 'B', 'C', 'D'];
const recordPrefix = 'devops-academy-v1:attempt:';
const dateTime = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short' });
const get = id => document.getElementById(id);
const offlineStatus = get('offline');
const persistedStatus = get('persisted');
const storageStatus = get('storage-status');
const form = get('quiz');
const submit = get('submit');
const redo = get('redo');
const result = get('result');
const previous = get('previous');
const next = get('next');
const questionHeading = get('question');
const temporaryRecords = new Map();
const questionById = new Map(questions.map(question => [question.id, question]));

function showStorageIssue(message) {
  storageStatus.hidden = false;
  storageStatus.textContent = message;
}

function readRecords() {
  const records = new Map(temporaryRecords);
  let readFailed = false;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(recordPrefix)) continue;

      try {
        const record = JSON.parse(localStorage.getItem(key));
        if (record && questionById.has(record.questionId) && answers.includes(record.answer) &&
            typeof record.time === 'number' && Number.isFinite(new Date(record.time).getTime())) {
          records.set(key, record);
        }
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
      }
    }
  } catch {
    readFailed = true;
  }

  storageStatus.hidden = true;
  if (readFailed) showStorageIssue('无法读取本机记录。');
  if (temporaryRecords.size) showStorageIssue('部分答题记录保存失败，仅在当前窗口保留。');
  return Array.from(records.values()).sort((a, b) => b.time - a.time);
}

let records = readRecords();
let activeIndex = Math.max(0, questions.findIndex(question => question.id === records[0]?.questionId));
let redoing = false;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function points(question, answer) {
  return answer === question.answer ? '正确（1/1 分）' : '错误（0/1 分）';
}

function renderHistory() {
  const list = get('history');
  list.replaceChildren();
  get('empty').hidden = records.length > 0;
  for (const record of records) {
    const question = questionById.get(record.questionId);
    const entry = document.createElement('li');
    entry.append(
      element('strong', question.topic),
      element('span', '选择 ' + record.answer + ' · ' + points(question, record.answer)),
      element('time', dateTime.format(record.time)),
    );
    entry.lastElementChild.dateTime = new Date(record.time).toISOString();
    list.append(entry);
  }
}

const topicButtons = questions.map((question, index) => {
  const button = element('button', question.topic);
  button.type = 'button';
  button.className = 'topic';
  button.addEventListener('click', () => openQuestion(index));
  return button;
});
get('topics').replaceChildren(...topicButtons);

function updateProgress() {
  const completed = new Set(records.map(record => record.questionId)).size;
  get('progress').textContent = '已作答 ' + completed + '/' + questions.length + ' 题';
}

function renderResult(question, record) {
  result.hidden = !record;
  redo.hidden = !record;
  submit.hidden = Boolean(record);
  if (!record) return;

  get('score').textContent = '你的答案 ' + record.answer + ' · ' + points(question, record.answer);
  get('correct-answer').replaceChildren(
    element('strong', '正确答案 ' + question.answer + '。'),
    document.createTextNode(question.options[answers.indexOf(question.answer)]),
  );
  get('explanation').textContent = question.explanation;
  get('steps').replaceChildren(...question.steps.map(({ command, detail }) => {
    const step = element('li', detail);
    step.append(element('code', command));
    return step;
  }));
}

function renderQuestion() {
  const question = questions[activeIndex];
  const latest = redoing ? undefined : records.find(record => record.questionId === question.id);
  topicButtons.forEach((button, index) => {
    if (index === activeIndex) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  questionHeading.textContent = question.title;
  get('scenario').textContent = question.scenario;
  get('evidence').replaceChildren(...question.evidence.map(line => element('li', line)));
  get('prompt').textContent = question.prompt;
  get('options').replaceChildren(...question.options.map((text, index) => {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const letter = answers[index];
    radio.type = 'radio';
    radio.name = 'answer';
    radio.value = letter;
    radio.required = true;
    radio.checked = latest?.answer === letter;
    radio.disabled = Boolean(latest);
    label.append(radio, element('span', letter + '. ' + text));
    return label;
  }));
  submit.disabled = true;
  previous.disabled = activeIndex === 0;
  next.disabled = activeIndex === questions.length - 1;
  renderResult(question, latest);
}

function openQuestion(index) {
  if (!questions[index] || index === activeIndex) return;
  activeIndex = index;
  redoing = false;
  renderQuestion();
  questionHeading.focus();
}

previous.addEventListener('click', () => openQuestion(activeIndex - 1));
next.addEventListener('click', () => openQuestion(activeIndex + 1));
redo.addEventListener('click', () => {
  redoing = true;
  renderQuestion();
  form.querySelector('input').focus();
});
form.addEventListener('change', () => {
  submit.disabled = !form.elements.answer.value;
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const answer = new FormData(form).get('answer');
  if (!answers.includes(answer)) return;

  const time = Date.now();
  const id = Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
  const key = recordPrefix + time + '-' + id;
  const record = { questionId: questions[activeIndex].id, answer, time };
  try {
    localStorage.setItem(key, JSON.stringify(record));
  } catch {
    temporaryRecords.set(key, record);
  }
  records = readRecords();
  renderHistory();
  updateProgress();
  redoing = false;
  renderQuestion();
  get('result-title').focus();
});

window.addEventListener('storage', event => {
  if (event.key !== null && !event.key.startsWith(recordPrefix)) return;
  records = readRecords();
  renderHistory();
  updateProgress();
});
window.addEventListener('pageshow', checkPersistence);

renderQuestion();
renderHistory();
updateProgress();
prepareOffline();
