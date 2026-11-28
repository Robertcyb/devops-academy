import { letters, questions, topics } from "../questions.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/devops-academy/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// ../../../../../@vite-plugin-pwa/virtual:pwa-register
var autoUpdateMode = "false";
var selfDestroying = "false";
var auto = autoUpdateMode === "true";
var autoDestroy = selfDestroying === "true";
function registerSW(options = {}) {
	const { immediate = false, onNeedReload, onNeedRefresh, onOfflineReady, onRegistered, onRegisteredSW, onRegisterError } = options;
	let wb;
	let registerPromise;
	let sendSkipWaitingMessage;
	const updateServiceWorker = async (_reloadPage = true) => {
		await registerPromise;
		if (!auto) sendSkipWaitingMessage?.();
	};
	async function register() {
		if ("serviceWorker" in navigator) {
			wb = await __vitePreload(async () => {
				const { Workbox } = await import("./workbox-window.prod.es5-CzJxx9q2.js");
				return { Workbox };
			}, []).then(({ Workbox }) => {
				return new Workbox("/devops-academy/sw.js", {
					scope: "/devops-academy/",
					type: "classic"
				});
			}).catch((e) => {
				onRegisterError?.(e);
			});
			if (!wb) return;
			sendSkipWaitingMessage = () => {
				wb?.messageSkipWaiting();
			};
			if (!autoDestroy) {
				if (auto) {
					wb.addEventListener("activated", (event) => {
						if (event.isUpdate || event.isExternal) {
							if (onNeedReload) onNeedReload();
							else window.location.reload();
						}
					});
					wb.addEventListener("installed", (event) => {
						if (!event.isUpdate) onOfflineReady?.();
					});
				} else {
					let onNeedRefreshCalled = false;
					const showSkipWaitingPrompt = () => {
						onNeedRefreshCalled = true;
						wb?.addEventListener("controlling", (event) => {
							if (event.isUpdate) {
								if (onNeedReload) onNeedReload();
								else window.location.reload();
							}
						});
						onNeedRefresh?.();
					};
					wb.addEventListener("installed", (event) => {
						if (typeof event.isUpdate === "undefined") {
							if (typeof event.isExternal !== "undefined") {
								if (event.isExternal) showSkipWaitingPrompt();
								else !onNeedRefreshCalled && onOfflineReady?.();
							} else !onNeedRefreshCalled && onOfflineReady?.();
						} else if (!event.isUpdate) onOfflineReady?.();
					});
					wb.addEventListener("waiting", showSkipWaitingPrompt);
				}
			}
			wb.register({ immediate }).then((r) => {
				if (onRegisteredSW) onRegisteredSW("/devops-academy/sw.js", r);
				else onRegistered?.(r);
			}).catch((e) => {
				onRegisterError?.(e);
			});
		}
	}
	registerPromise = register();
	return updateServiceWorker;
}
// src/study.ts
var storageKey = "devops-academy:v0.1";
var legacyPrefix = "devops-academy-v1:attempt:";
var probeKey = "devops-academy:k8s-readiness:v1";
var legacyAnswers = {
	readiness: "B",
	"container-start": "D",
	"service-routing": "A"
};
var refOf = (question) => question.id + "@" + question.revision;
var bank = new Map(questions.map((question) => [refOf(question), question]));
var emptyState = () => ({
	attempts: [],
	active: null,
	daily: null,
	practice: null
});
function today(date = /* @__PURE__ */ new Date()) {
	const pad = (value) => String(value).padStart(2, "0");
	return [
		date.getFullYear(),
		pad(date.getMonth() + 1),
		pad(date.getDate())
	].join("-");
}
var isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var isLetter = (value) => letters.includes(value);
var isTime = (value) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 864e13;
var isId = (value) => typeof value === "string" && /^[a-zA-Z0-9:_-]{1,200}$/.test(value);
var isQuestionId = (value) => typeof value === "string" && /^[a-z0-9-]{1,80}$/.test(value);
var isRef = (value) => typeof value === "string" && /^[a-z0-9-]{1,80}@[1-9]\d{0,5}$/.test(value);
var isTopic = (value) => topics.includes(value);
function validateAttempt(value) {
	if (!isObject(value) || !isId(value.id) || !isQuestionId(value.question_id) || typeof value.revision !== "number" || !Number.isInteger(value.revision) || value.revision < 1 || value.revision > 999999 || !isLetter(value.answer) || !isLetter(value.correct_answer) || !isTime(value.time) || value.session_id !== void 0 && !isId(value.session_id)) throw new Error("备份含有不完整的答题记录。");
	return {
		id: value.id,
		question_id: value.question_id,
		revision: value.revision,
		answer: value.answer,
		correct_answer: value.correct_answer,
		time: value.time,
		...value.session_id === void 0 ? {} : { session_id: value.session_id }
	};
}
function validateSession(value, daily) {
	if (value === null) return null;
	if (!isObject(value) || !isId(value.id) || !Array.isArray(value.refs) || !value.refs.length || value.refs.length > 1e3 || !value.refs.every(isRef) || new Set(value.refs).size !== value.refs.length || typeof value.position !== "number" || !Number.isInteger(value.position) || value.position < 0 || value.position > value.refs.length) throw new Error("备份含有无效的学习会话。");
	const common = {
		id: value.id,
		refs: value.refs,
		position: value.position
	};
	if (daily && value.kind === "daily" && typeof value.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.date)) return {
		...common,
		kind: "daily",
		date: value.date
	};
	if (!daily && value.kind === "topic" && isTopic(value.topic)) return {
		...common,
		kind: "topic",
		topic: value.topic
	};
	if (!daily && (value.kind === "single" || value.kind === "review")) return {
		...common,
		kind: value.kind
	};
	throw new Error("备份含有未知的学习会话。");
}
function validateState(value) {
	if (!isObject(value) || !Array.isArray(value.attempts) || value.active !== null && value.active !== "daily" && value.active !== "practice") throw new Error("无法识别学习数据格式。");
	return {
		attempts: mergeAttempts([], value.attempts.map(validateAttempt)),
		active: value.active,
		daily: validateSession(value.daily, true),
		practice: validateSession(value.practice, false)
	};
}
function mergeAttempts(first, second) {
	const byId = new Map(first.map((attempt) => [attempt.id, attempt]));
	for (const attempt of second) {
		const prior = byId.get(attempt.id);
		if (prior && JSON.stringify(prior) !== JSON.stringify(attempt)) throw new Error("同一记录 ID 有冲突，恢复已取消。");
		byId.set(attempt.id, attempt);
	}
	return [...byId.values()];
}
function readJSON(key) {
	const raw = localStorage.getItem(key);
	return raw === null ? null : JSON.parse(raw);
}
function legacyAttempt(value, id, questionId) {
	if (!isObject(value) || !Object.hasOwn(legacyAnswers, questionId) || !isLetter(value.answer) || !isTime(value.time)) return;
	return {
		id,
		question_id: questionId,
		revision: 1,
		answer: value.answer,
		correct_answer: legacyAnswers[questionId],
		time: value.time
	};
}
function readLegacy() {
	const attempts = [];
	for (let index = 0; index < localStorage.length; index++) {
		const key = localStorage.key(index);
		if (!key?.startsWith(legacyPrefix) || !isId(key)) continue;
		try {
			const value = readJSON(key);
			if (!isObject(value) || typeof value.questionId !== "string") continue;
			const attempt = legacyAttempt(value, key, value.questionId);
			if (attempt) attempts.push(attempt);
		} catch (error) {
			if (!(error instanceof SyntaxError)) throw error;
		}
	}
	try {
		const probe = readJSON(probeKey);
		if (Array.isArray(probe)) probe.forEach((value, index) => {
			const attempt = legacyAttempt(value, "probe:" + index, "readiness");
			if (attempt) attempts.push(attempt);
		});
	} catch (error) {
		if (!(error instanceof SyntaxError)) throw error;
	}
	return attempts;
}
function loadStudy() {
	const data = readJSON(storageKey);
	const state = data === null ? emptyState() : validateState(data);
	state.attempts = mergeAttempts(state.attempts, readLegacy());
	return state;
}
async function changeStudy(change) {
	const save = () => {
		const state = loadStudy();
		change(state);
		localStorage.setItem(storageKey, JSON.stringify(state));
		return state;
	};
	return navigator.locks ? navigator.locks.request(storageKey, save) : save();
}
function exportStudy(state) {
	return JSON.stringify({
		format: "devops-academy",
		version: 1,
		state
	}, null, 2);
}
function importStudy(json) {
	const data = JSON.parse(json);
	if (!isObject(data) || data.format !== "devops-academy" || data.version !== 1) throw new Error("请选择 DevOps Academy 导出的 JSON 备份。");
	const backup = validateState(data.state);
	return changeStudy((state) => {
		state.attempts = mergeAttempts(state.attempts, backup.attempts);
		state.daily ??= backup.daily;
		state.practice ??= backup.practice;
		state.active ??= backup.active;
		repairSessions(state);
	});
}
var wasCorrect = (attempt) => attempt.answer === attempt.correct_answer;
var attemptRef = (attempt) => refOf({
	id: attempt.question_id,
	revision: attempt.revision
});
function latestAttempts(attempts) {
	const latest = /* @__PURE__ */ new Map();
	for (const attempt of attempts) {
		const ref = attemptRef(attempt);
		const previous = latest.get(ref);
		if (!previous || attempt.time >= previous.time) latest.set(ref, attempt);
	}
	return latest;
}
function getStats(attempts) {
	const latest = latestAttempts(attempts);
	const correct = attempts.filter(wasCorrect).length;
	const learned = [...latest.keys()].filter((ref) => bank.has(ref)).length;
	const wrong = [...latest].filter(([ref, attempt]) => bank.has(ref) && !wasCorrect(attempt)).sort(([, a], [, b]) => b.time - a.time).map(([ref]) => ref);
	return {
		attempts: attempts.length,
		correct,
		learned,
		wrong,
		rate: attempts.length ? Math.round(100 * correct / attempts.length) : null
	};
}
var questionsByTopic = topics.map((topic) => questions.filter((question) => question.topic === topic));
var mixedRefs = Array.from({ length: Math.max(...questionsByTopic.map((group) => group.length)) }, (_, index) => questionsByTopic.flatMap((group) => group[index] ? [refOf(group[index])] : [])).flat();
function prioritized(attempts, candidates = mixedRefs) {
	const latest = latestAttempts(attempts);
	const priority = (ref) => {
		const attempt = latest.get(ref);
		return !attempt ? 1 : wasCorrect(attempt) ? 2 : 0;
	};
	return candidates.slice().sort((a, b) => priority(a) - priority(b));
}
function sessionAttempt(session, ref, attempts) {
	return attempts.findLast((attempt) => attempt.session_id === session.id && attemptRef(attempt) === ref);
}
function sessionCount(session, attempts) {
	return session?.refs.filter((ref) => sessionAttempt(session, ref, attempts)).length ?? 0;
}
function nextPending(session, attempts) {
	const position = session.refs.findIndex((ref) => !sessionAttempt(session, ref, attempts));
	return position < 0 ? session.refs.length : position;
}
var createSession = (kind, refs) => ({
	id: crypto.randomUUID(),
	kind,
	refs,
	position: 0
});
function openDaily(state, date = today()) {
	if (state.daily?.date !== date) state.daily = {
		...createSession("daily", prioritized(state.attempts).slice(0, 10)),
		date
	};
	state.active = "daily";
	repairSessions(state);
}
function openTopic(state, topic) {
	state.practice = {
		...createSession("topic", prioritized(state.attempts, questions.filter((question) => question.topic === topic).map(refOf))),
		topic
	};
	state.active = "practice";
}
function openReview(state, ref) {
	const refs = ref ? [ref] : getStats(state.attempts).wrong;
	if (!refs.length || !refs.every((candidate) => bank.has(candidate))) return;
	state.practice = createSession(ref ? "single" : "review", refs);
	state.active = "practice";
}
function repairSessions(state) {
	for (const slot of ["daily", "practice"]) {
		const session = state[slot];
		if (!session || session.refs.every((ref) => bank.has(ref))) continue;
		const valid = session.refs.filter((ref) => bank.has(ref));
		const candidates = session.kind === "daily" ? prioritized(state.attempts) : session.kind === "topic" ? prioritized(state.attempts, questions.filter((question) => question.topic === session.topic).map(refOf)) : session.kind === "review" ? getStats(state.attempts).wrong : questions.filter((question) => session.refs.some((ref) => ref.startsWith(question.id + "@"))).map(refOf);
		session.refs = [.../* @__PURE__ */ new Set([...valid, ...candidates])].slice(0, session.kind === "daily" ? 10 : void 0);
		if (!session.refs.length) {
			state[slot] = null;
			if (state.active === slot) state.active = null;
		} else session.position = nextPending(session, state.attempts);
	}
}
function recordAnswer(state, sessionId, ref, answer) {
	const session = state.active ? state[state.active] : null;
	const question = bank.get(ref);
	if (!session || session.id !== sessionId || session.refs[session.position] !== ref || !question || sessionAttempt(session, ref, state.attempts)) return;
	state.attempts.push({
		id: crypto.randomUUID(),
		question_id: question.id,
		revision: question.revision,
		answer,
		correct_answer: question.answer,
		time: Date.now(),
		session_id: session.id
	});
}
function advance(state, sessionId) {
	const session = state.active ? state[state.active] : null;
	if (session?.id === sessionId && sessionAttempt(session, session.refs[session.position], state.attempts)) session.position = nextPending(session, state.attempts);
}
// src/app.ts
var app = document.querySelector("#app");
var network = document.querySelector("#network");
var notices = document.querySelector("#notices");
var number = new Intl.NumberFormat("zh-CN");
var timestamp = new Intl.DateTimeFormat("zh-CN", {
	dateStyle: "medium",
	timeStyle: "short"
});
var dateLabel = new Intl.DateTimeFormat("zh-CN", {
	month: "long",
	day: "numeric",
	weekday: "short"
});
var state;
var storageError = "";
var message = "";
var ready = false;
var updateAvailable = false;
var busy = false;
var filter = "";
var escape = (text) => text.replace(/[&<>"']/g, (char) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[char]);
var currentPage = () => location.hash.slice(1) || "home";
var action = (label, name, value = "", kind = "button") => `<button class="${kind}" type="button" data-action="${name}" data-value="${escape(value)}">${label}</button>`;
var title = (heading, description) => `<div class="page-title"><h1 tabindex="-1">${heading}</h1><p>${description}</p></div>`;
function readState() {
	try {
		state = loadStudy();
		repairSessions(state);
		storageError = "";
	} catch {
		storageError = "无法读取本机学习记录。请检查浏览器的站点存储设置，或保留当前站点数据后重试。";
	}
}
function renderNotices() {
	network.textContent = ready ? navigator.onLine ? "离线已就绪" : "离线学习中" : navigator.onLine ? "正在检查离线缓存" : "离线缓存未确认";
	network.classList.toggle("ready", ready);
	notices.innerHTML = [
		storageError ? `<p class="notice error" role="alert">${escape(storageError)}</p>` : "",
		message ? `<p class="notice">${escape(message)}</p>` : "",
		updateAvailable ? `<div class="notice update"><span>有新版本可用。已提交的学习记录会保留。</span>${action("更新", "update")}</div>` : ""
	].join("");
}
async function mutate(change) {
	if (busy || storageError) return false;
	busy = true;
	try {
		state = await changeStudy((data) => {
			repairSessions(data);
			change(data);
		});
		return true;
	} catch {
		message = "这次操作未能保存。请检查站点存储空间和浏览器设置后重试。";
		renderNotices();
		return false;
	} finally {
		busy = false;
	}
}
var progressBar = (value, total, label) => `<progress value="${value}" max="${total}" aria-label="${label}"></progress>`;
function summary() {
	const stats = getStats(state.attempts);
	return `<div class="metrics">
    <div><strong>${number.format(stats.attempts)}</strong><span>答题次数</span></div>
    <div><strong>${stats.rate === null ? "—" : stats.rate + "%"}</strong><span>累计正确率</span></div>
    <div><strong>${stats.learned}<small> / ${questions.length}</small></strong><span>已学习题目</span></div>
  </div>`;
}
function home() {
	const daily = state.daily?.date === today() ? state.daily : null;
	const completed = sessionCount(daily, state.attempts);
	const total = daily?.refs.length ?? Math.min(10, questions.length);
	const current = state.active === "practice" ? state.practice : null;
	return `${title("今日学习", dateLabel.format(/* @__PURE__ */ new Date()))}
    <section class="hero card" aria-labelledby="daily-title">
      <div class="hero-content">
        <h2 id="daily-title">每日任务</h2>
        <p>每天 ${total} 题，优先复习错题和未学习题目。</p>
        ${action(completed === total ? "查看今日任务" : completed ? "继续今日任务" : "开始今日任务", "daily", "", "button primary")}
      </div>
      <div class="ring" style="--done:${Math.round(100 * completed / total)}%" aria-label="已完成 ${completed} / ${total} 题">
        <div><strong>${completed}</strong><span> / ${total} 题</span></div>
      </div>
    </section>
    ${current && current.position < current.refs.length ? `<section class="card resume">
      <div><h2>继续学习</h2><p>${escape(current.topic ?? (current.kind === "review" ? "错题复习" : "单题练习"))} · ${sessionCount(current, state.attempts)} / ${current.refs.length} 题</p></div>
      <a class="button" href="#quiz">继续</a></section>` : ""}
    <section class="card" aria-labelledby="overview-title">
      <div class="section-heading"><h2 id="overview-title">累计进度</h2><a href="#records">学习记录</a></div>
      ${summary()}
      ${progressBar(getStats(state.attempts).learned, questions.length, "累计学习进度")}
    </section>
    <section aria-labelledby="topics-title" class="topics">
      <div class="section-heading"><h2 id="topics-title">专项学习</h2><a href="#bank">查看题库</a></div>
      ${topicCards()}
    </section>`;
}
function topicCards() {
	const latest = getStats(state.attempts);
	const answeredRefs = new Set(state.attempts.map((attempt) => refOf({
		id: attempt.question_id,
		revision: attempt.revision
	})));
	return `<div class="topic-grid">${topics.map((topic) => {
		const items = questions.filter((question) => question.topic === topic);
		const done = items.filter((question) => answeredRefs.has(refOf(question))).length;
		const wrong = items.filter((question) => latest.wrong.includes(refOf(question))).length;
		return `<section class="card topic-card">
      <div><h3>${topic}</h3><p>${done} / ${items.length} 已学习${wrong ? " · " + wrong + " 待复习" : ""}</p></div>
      ${action("练习", "topic", topic)}
    </section>`;
	}).join("")}</div>`;
}
function questionList(items, label) {
	return `<ul class="question-list">${items.map((question) => `<li class="card question-row">
    <div><p class="eyebrow">${question.topic} · ${question.difficulty}</p><h3>${escape(question.title)}</h3></div>
    ${action(label, "single", refOf(question))}
  </li>`).join("")}</ul>`;
}
function questionBank() {
	const items = questions.filter((question) => !filter || question.topic === filter);
	const filters = ["", ...topics].map((topic) => `<button type="button" class="button chip" aria-pressed="${topic === filter}" data-action="filter" data-value="${topic}">${topic || "全部"}</button>`);
	return `${title("题库", "按专项练习，也可以直接挑一道题。")}
    ${topicCards()}
    <div class="section-heading bank-heading"><h2>全部题目</h2><span>${items.length} 题</span></div>
    <div class="filters" aria-label="筛选分类">${filters.join("")}</div>
    ${questionList(items, "作答")}`;
}
function wrongBook() {
	const items = getStats(state.attempts).wrong.map((ref) => bank.get(ref));
	return `${title("错题本", "每个题目版本按最近一次答题结果更新。复习答对后将移出待复习。")}
    ${items.length ? `<div class="section-heading"><h2>${items.length} 道待复习</h2>${action("开始复习", "review", "", "button primary")}</div>
    ${questionList(items, "复习")}` : "<section class=\"card empty\"><h2>暂无待复习题目</h2><a class=\"button\" href=\"#bank\">浏览题库</a></section>"}`;
}
function explain(question, answer) {
	const correct = wasCorrect(answer);
	return `<section class="card explanation" aria-labelledby="result-title">
    <h2 tabindex="-1" id="result-title" class="${correct ? "correct" : "incorrect"}">${correct ? "回答正确" : "回答错误"}</h2>
    <p>你的答案 <strong>${answer.answer}</strong> · 正确答案 <strong>${question.answer}</strong></p>
    <p class="answer-text">${escape(question.options[letters.indexOf(question.answer)])}</p>
    <h3>原理解析</h3><p>${escape(question.explanation)}</p>
    <h3>常见误区</h3><p>${escape(question.misconception)}</p>
    <h3>实际排障思路</h3><p>${escape(question.application)}</p>
    ${question.commands.length ? `<pre><code>${escape(question.commands.join("\n"))}</code></pre>` : ""}
    <a class="reference" href="${escape(question.reference[1])}" target="_blank" rel="noopener noreferrer">${escape(question.reference[0])} ↗</a>
  </section>`;
}
function quiz() {
	const session = state.active ? state[state.active] : null;
	if (!session) return `${title("继续学习", "选择今日任务或一道题开始练习。")}<a class="button primary" href="#home">返回首页</a>`;
	const name = session.kind === "daily" ? "每日任务" : session.kind === "review" ? "错题复习" : session.kind === "topic" ? session.topic : "单题练习";
	const done = sessionCount(session, state.attempts);
	const ref = session.refs[session.position];
	const question = bank.get(ref);
	if (!question) {
		const correct = state.attempts.filter((attempt) => attempt.session_id === session.id && session.refs.includes(refOf({
			id: attempt.question_id,
			revision: attempt.revision
		})) && wasCorrect(attempt)).length;
		return `${title(name, "本轮练习已完成")}
      <section class="card"><h2>${done} 道已作答</h2><p>答对 ${correct} 题</p>
      ${progressBar(done, session.refs.length, "本轮进度")}
      <div class="row-actions"><a class="button primary" href="#home">返回首页</a><a class="button" href="#wrong">查看错题</a></div></section>`;
	}
	const result = sessionAttempt(session, ref, state.attempts);
	const choices = question.options.map((option, index) => {
		const letter = letters[index];
		return `<label class="option${!result ? "" : letter === question.answer ? " correct-option" : letter === result.answer ? " incorrect-option" : ""}"><input type="radio" name="answer" value="${letter}"
      ${result ? "disabled" : "required"} ${result?.answer === letter ? "checked" : ""}>
      <span class="letter">${letter}</span><span>${escape(option)}</span></label>`;
	});
	return `<div class="quiz-progress"><a href="#home">‹ 首页</a><strong>${name}</strong><span>${session.position + 1} / ${session.refs.length}</span></div>
    ${progressBar(done, session.refs.length, "本轮已答题")}
    <section class="card quiz-card">
      <p class="eyebrow">${question.topic} · ${question.difficulty}</p>
      <h1 tabindex="-1">${escape(question.title)}</h1>
      <p class="prompt">${escape(question.prompt)}</p>
      <form id="answer-form" data-session="${session.id}" data-ref="${ref}">
        <fieldset><legend class="sr-only">选择一个答案</legend>${choices.join("")}</fieldset>
        ${result ? "" : "<button class=\"button primary wide\" type=\"submit\">提交答案</button>"}
      </form>
    </section>
    ${result ? explain(question, result) + `<div class="row-actions">
      ${action(session.position + 1 === session.refs.length ? "完成练习" : "下一题", "next", session.id, "button primary grow")}
      ${session.kind === "single" ? action("重做", "single", ref) : ""}</div>` : ""}`;
}
function records() {
	const attempts = state.attempts.slice().reverse().sort((a, b) => b.time - a.time);
	return `${title("学习记录", "统计包含每次真实提交，重做也计入答题次数。")}
    <section class="card"><h2>累计统计</h2>${summary()}</section>
    <section class="card" aria-labelledby="backup-title">
      <h2 id="backup-title">数据备份</h2>
      <p>记录保存在当前浏览器。恢复会合并备份和本机记录，并跳过重复项。</p>
      <div class="row-actions">${action("导出 JSON", "export", "", "button primary")}
        <label class="button import">恢复 JSON<input type="file" accept=".json,application/json" id="backup-file"></label></div>
      <p id="backup-status" role="status"></p>
    </section>
    <section class="card" aria-labelledby="attempts-title">
      <div class="section-heading"><h2 id="attempts-title">答题历史</h2><span>${attempts.length} 次</span></div>
      ${attempts.length ? `<ol class="history">${attempts.map((attempt) => {
		return `<li><div><strong>${escape(bank.get(refOf({
			id: attempt.question_id,
			revision: attempt.revision
		}))?.title ?? attempt.question_id)}</strong>
          <span>${timestamp.format(attempt.time)} · 选择 ${attempt.answer} · 版本 ${attempt.revision}</span></div>
          <b class="${wasCorrect(attempt) ? "correct" : "incorrect"}">${wasCorrect(attempt) ? "正确" : "错误"}</b></li>`;
	}).join("")}</ol>` : "<p>还没有答题记录。</p>"}
    </section>`;
}
function render() {
	renderNotices();
	const page = currentPage();
	for (const link of document.querySelectorAll(".nav a")) if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
	else link.removeAttribute("aria-current");
	if (!state || storageError) {
		app.innerHTML = title("学习数据暂不可用", "恢复存储权限后重新打开页面。");
		return;
	}
	switch (page) {
		case "bank":
			app.innerHTML = questionBank();
			break;
		case "wrong":
			app.innerHTML = wrongBook();
			break;
		case "records":
			app.innerHTML = records();
			break;
		case "quiz":
			app.innerHTML = quiz();
			break;
		default: app.innerHTML = home();
	}
}
function showQuiz() {
	if (currentPage() === "quiz") {
		render();
		focusHeading();
	} else location.hash = "quiz";
}
function focusHeading() {
	app.querySelector("h1")?.focus({ preventScroll: true });
	window.scrollTo(0, 0);
}
function exportBackup() {
	const url = URL.createObjectURL(new Blob([exportStudy(loadStudy())], { type: "application/json" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = "devops-academy-" + today() + ".json";
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 3e4);
}
document.addEventListener("click", async (event) => {
	const target = event.target instanceof Element ? event.target.closest("button[data-action]") : null;
	if (!target || busy) return;
	const name = target.dataset.action;
	const value = target.dataset.value ?? "";
	if (name === "update") {
		await activateUpdate();
		return;
	}
	if (name === "filter") {
		filter = topics.includes(value) ? value : "";
		render();
		app.querySelector(".chip[aria-pressed=\"true\"]")?.focus();
		return;
	}
	if (name === "export") {
		try {
			exportBackup();
		} catch {
			message = "无法导出，请检查浏览器存储权限。";
			renderNotices();
		}
		return;
	}
	if (await mutate((data) => {
		if (name === "daily") openDaily(data);
		if (name === "topic" && topics.includes(value)) openTopic(data, value);
		if (name === "review") openReview(data);
		if (name === "single") openReview(data, value);
		if (name === "next") advance(data, value);
	})) showQuiz();
});
document.addEventListener("submit", async (event) => {
	if (!(event.target instanceof HTMLFormElement) || event.target.id !== "answer-form") return;
	event.preventDefault();
	const form = event.target;
	const answer = new FormData(form).get("answer");
	const letter = letters.find((item) => item === answer);
	if (!letter) return;
	if (await mutate((data) => recordAnswer(data, form.dataset.session ?? "", form.dataset.ref ?? "", letter))) {
		render();
		app.querySelector("#result-title")?.focus();
	}
});
document.addEventListener("change", async (event) => {
	const input = event.target;
	if (!(input instanceof HTMLInputElement) || input.id !== "backup-file" || !input.files?.[0] || busy) return;
	const file = input.files[0];
	busy = true;
	try {
		if (file.size > 8388608) throw new Error("备份超过 8 MB，未导入。");
		state = await importStudy(await file.text());
		render();
		document.querySelector("#backup-status").textContent = "恢复完成，共 " + state.attempts.length + " 条答题记录。";
	} catch (error) {
		const feedback = document.querySelector("#backup-status");
		if (feedback) feedback.textContent = error instanceof SyntaxError ? "JSON 格式无效，未导入。" : error instanceof Error ? error.message : "恢复失败，本机数据未变更。";
	} finally {
		input.value = "";
		busy = false;
	}
});
window.addEventListener("hashchange", () => {
	message = "";
	readState();
	render();
	focusHeading();
});
window.addEventListener("storage", (event) => {
	if (event.key !== null && !event.key.startsWith("devops-academy")) return;
	readState();
	if (currentPage() !== "quiz") render();
});
async function activateUpdate() {
	try {
		const waiting = (await navigator.serviceWorker.getRegistration("/devops-academy/"))?.waiting;
		if (!waiting) {
			window.location.reload();
			return;
		}
		const onStateChange = () => {
			if (waiting.state === "activated") window.location.reload();
			if (waiting.state === "redundant") {
				message = "更新未能启用，请保持联网并重新打开应用。";
				renderNotices();
			}
		};
		waiting.addEventListener("statechange", onStateChange);
		waiting.postMessage({ type: "SKIP_WAITING" });
		onStateChange();
	} catch {
		message = "无法应用更新，请保持联网并重新打开应用。";
		renderNotices();
	}
}
registerSW({
	immediate: true,
	onNeedRefresh() {
		updateAvailable = true;
		renderNotices();
	},
	onNeedReload() {},
	onRegisteredSW(_url, registration) {
		if (!registration) return;
		window.addEventListener("online", () => {
			registration.update().catch(() => {});
		});
	},
	onOfflineReady() {
		checkOffline();
	},
	onRegisterError() {
		message = "离线缓存安装失败，请联网后重新打开应用。";
		renderNotices();
	}
});
async function checkOffline() {
	if (!navigator.serviceWorker?.controller || !("caches" in window)) return;
	const base = new URL("/devops-academy/", location.origin);
	try {
		const assets = [
			new URL("index.html", base).href,
			import.meta.url,
			...Array.from(document.querySelectorAll("link[rel=\"stylesheet\"], link[rel=\"modulepreload\"]"), (link) => link.href),
			new URL("manifest.json", base).href
		];
		ready = (await Promise.all(assets.map((asset) => caches.match(asset, { ignoreSearch: true })))).every(Boolean);
		renderNotices();
	} catch {
		ready = false;
		renderNotices();
	}
}
navigator.serviceWorker?.addEventListener("controllerchange", checkOffline);
navigator.serviceWorker?.ready.then(checkOffline);
window.addEventListener("pageshow", () => {
	readState();
	render();
	checkOffline();
});
window.addEventListener("online", renderNotices);
window.addEventListener("offline", renderNotices);
readState();
render();
