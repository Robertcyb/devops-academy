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
// ../../../../../../../../@vite-plugin-pwa/virtual:pwa-register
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
// src/cards.ts
/**
* DevOps Academy 五日通勤知识卡片。
*
* 内容来源：官方技术文档（Linux man-pages、Kubernetes Docs、Docker/BuildKit Docs、
* Git Docs、Jenkins Docs、Helm Docs、Argo CD Docs）中可公开核验的通用技术知识。
* 不含原始 PDF、私人面经、企业信息、本地环境细节或凭据。
*
* 每个知识点与电脑端工作台保持稳定关联 ID（labId），不依赖任何同步服务器。
*/
var days = [
	1,
	2,
	3,
	4,
	5
];
var dayMeta = {
	1: {
		title: "Day 01 · Linux 与调度",
		subtitle: "进程、系统资源、Kubernetes 调度"
	},
	2: {
		title: "Day 02 · 容器与探针",
		subtitle: "容器运行、systemd、日志、探针与 Service"
	},
	3: {
		title: "Day 03 · 镜像与仓库",
		subtitle: "Git、Docker 镜像、BuildKit、Registry"
	},
	4: {
		title: "Day 04 · CI 流水线",
		subtitle: "Jenkins、CI/CD 流水线及构建故障"
	},
	5: {
		title: "Day 05 · GitOps 与观测",
		subtitle: "Helm、Argo CD、GitOps、发布与可观测"
	}
};
var cards = [
	{
		id: "W1-D01",
		day: 1,
		topic: "Linux",
		title: "进程是什么：从 PID 到进程树",
		concept: "进程是程序的一次执行实例，拥有独立 PID、地址空间、文件描述符表和状态。线程共享同一地址空间，是 CPU 调度的基本单位。",
		mechanism: "内核用 task_struct 描述每个进程，通过 fork 复制、exec 替换映像；父子关系构成进程树，可用 ps -ef --forest 查看。",
		memory: "进程＝资源容器；线程＝执行单元；PID 唯一，PPID 指向父进程。",
		scenario: "在 Linux 节点容器内用 ps aux --sort=-%mem 找占内存最多的进程；进入方式是先到 Mac 宿主机，再经 ssh/kubectl exec。",
		misconception: "看到命令行里有 \"8080\" 不等于该进程在监听 8080；进程存在也不等于端口可达。要用 ss 看监听 socket。",
		selfTest: {
			q: "进程与线程在资源隔离上的核心区别是什么？",
			a: "进程有独立地址空间和文件描述符表；同一进程的线程共享地址空间与大部分资源，但各有栈和寄存器。"
		},
		labId: "pod-pending",
		labTitle: "Kubernetes Pod Pending 与调度机制",
		reference: ["Linux man-pages · proc(5)", "https://man7.org/linux/man-pages/man5/proc.5.html"]
	},
	{
		id: "W1-D02",
		day: 1,
		topic: "Linux",
		title: "内存判断：别只看 free",
		concept: "free 的 available 列比 free 列更能反映可用内存，因为 Linux 会把空闲内存用于页缓存，按需可回收。",
		mechanism: "内核回收页缓存和 slab 来满足新分配；swap 与 OOM killer 是最后手段。cgroup 限额下，容器看到的是限额而非宿主总量。",
		memory: "看 available，不看 free；看 cgroup memory.current/max，不看宿主总量。",
		scenario: "在 Linux 节点容器内执行 free -h 与 cat /sys/fs/cgroup/memory.max；OOMKilled 时对比容器限额而非宿主内存。",
		misconception: "宿主还有空闲内存，不代表容器不会 OOMKilled——限额是按 cgroup 判的，退出码 137 说的是容器限额。",
		selfTest: {
			q: "为什么宿主 free 还有很多内存，容器却被 OOMKilled？",
			a: "因为 OOM 判定基于该容器的 cgroup memory.max，不是宿主物理内存；超过容器限额即被杀。"
		},
		labId: "probe-crashloop",
		labTitle: "CrashLoopBackOff、探针与 Service 故障定位",
		reference: ["kernel.org · cgroup v2 memory", "https://docs.kernel.org/admin-guide/cgroup-v2.html"]
	},
	{
		id: "W1-D03",
		day: 1,
		topic: "Linux",
		title: "磁盘与 inode：两块独立资源",
		concept: "磁盘空间与 inode 数量是两种不同的资源。文件占数据块，目录项占 inode；任一种耗尽都无法创建新文件。",
		mechanism: "df -h 看块使用，df -i 看 inode 使用。已删除但仍被进程打开的文件会占空间，lsof +L1 可找出。",
		memory: "df -h 看块，df -i 看 inode；删了还占空间，找 lsof +L1。",
		scenario: "df -h 显示 100% 但 du 找不到大文件时，在 Linux 节点容器内用 lsof +L1 查已删除未释放的句柄。",
		misconception: "df 与 du 结果差异不是磁盘坏了，通常是已删除文件仍被持有，或挂载点遮挡了目录。",
		selfTest: {
			q: "df 100% 但 du 统计很小，最可能是什么原因？",
			a: "有已删除但仍被进程打开的文件占用空间，需用 lsof +L1 找持有者并重启相关进程。"
		},
		labId: "env-guide",
		labTitle: "本机 DevOps 学习环境操作指南",
		reference: ["Linux man-pages · df(1)", "https://man7.org/linux/man-pages/man1/df.1.html"]
	},
	{
		id: "W1-D04",
		day: 1,
		topic: "Kubernetes",
		title: "requests 与 limits 的区别",
		concept: "requests 是调度与配额的预留值，limits 是运行时的硬上限。调度器只看 requests，不看 limits。",
		mechanism: "未显式设置 requests 时，可能被 LimitRange 注入默认值，而不是按 0 计算。limits 由 cgroup 执行，超出 CPU 被限流、超出内存被 OOMKilled。",
		memory: "requests 管调度，limits 管运行；没写 requests ≠ 0，LimitRange 会补。",
		scenario: "在 Mac 宿主机执行 kubectl --context sandbox describe node 看 Allocatable 与各 Pod requests 之和，判断能否调度。",
		misconception: "以为\"没写 requests 就是 0\"，或以为节点 free 有空闲就一定能调度——调度看的是 Allocatable 减 requests 之和。",
		selfTest: {
			q: "调度器决定 Pod 放哪个节点时看 requests 还是 limits？",
			a: "只看 requests（含 LimitRange 注入的默认值），按节点 Allocatable 扣除已分配的 requests 之和判断。"
		},
		labId: "pod-pending",
		labTitle: "Kubernetes Pod Pending 与调度机制",
		reference: ["Kubernetes Docs · Resource Management", "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"]
	},
	{
		id: "W1-D05",
		day: 1,
		topic: "Kubernetes",
		title: "Pending 的三类根因",
		concept: "Pending 表示 Pod 已被 API Server 接受但未被调度或未能启动。常见三类：资源不足、约束不匹配、卷/依赖未就绪。",
		mechanism: "调度失败会写事件 Insufficient cpu/memory 或 node(s) didn't match nodeSelector；这些事件来自调度器视角，是定性证据。",
		memory: "Pending 看 Events：Insufficient 是资源，didn't match 是约束，volume 是卷。",
		scenario: "用超额 requests 或不存在的 nodeSelector 安全复现 Pending，命令在 Mac 宿主机执行，全部带 --context sandbox。",
		misconception: "准入阶段被拒（如配额超限）不会产生 Pending Pod——请求根本没进 etcd，与调度失败是两个阶段。",
		selfTest: {
			q: "Pod 处于 Pending，第一步该看什么？",
			a: "kubectl describe pod 的 Events：资源不足、节点选择器不匹配、卷挂载失败会给出不同证据。"
		},
		labId: "pod-pending",
		labTitle: "Kubernetes Pod Pending 与调度机制",
		reference: ["Kubernetes Docs · Pod Lifecycle", "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"]
	},
	{
		id: "W1-D06",
		day: 1,
		topic: "Kubernetes",
		title: "kubectl context 与命名空间",
		concept: "context 决定 kubectl 连接哪个集群、用哪个身份、默认哪个命名空间；当前 context 不一定是你要操作的那个。",
		mechanism: "kubectl 从 kubeconfig 读取 context，含 cluster/user/namespace 三要素。显式 --context 可覆盖当前值，避免误操作。",
		memory: "动手前先 get-contexts；实验一律显式 --context sandbox。",
		scenario: "所有 Kubernetes 命令在 Mac 宿主机执行，先 kubectl config get-contexts 确认，再带 --context 操作。",
		misconception: "以为 current-context 就是目标集群——当前上下文可能指向其他集群，操作前要核对目标。",
		selfTest: {
			q: "为什么要显式写 --context 而不是依赖默认值？",
			a: "默认 context 可能指向另一个集群；显式指定能保证操作落在实验集群，避免误改其他环境。"
		},
		labId: "env-guide",
		labTitle: "本机 DevOps 学习环境操作指南",
		reference: ["Kubernetes Docs · Configure Access", "https://kubernetes.io/docs/tasks/access-application-cluster/configure-access-multiple-clusters/"]
	},
	{
		id: "W1-D07",
		day: 1,
		topic: "Kubernetes",
		title: "server-side dry-run 的边界",
		concept: "--dry-run=server 会把请求发给 API Server 走完整准入链，但不持久化对象；它不会触发调度器。",
		mechanism: "请求经过认证、授权、Mutating/Validating Admission Webhook 校验后返回，但跳过 etcd 写入与后续控制器/调度行为。",
		memory: "server dry-run 走准入，不调度、不落库；client dry-run 连准入都不走。",
		scenario: "在 Mac 宿主机用 kubectl --context sandbox apply --dry-run=server -f pod.yaml 验证 YAML 是否能通过准入。",
		misconception: "以为 dry-run=server 能验证 Pod 能否被调度——它只验证准入，调度器完全不参与。",
		selfTest: {
			q: "server-side dry-run 能验证调度可行性吗？",
			a: "不能。它只走 API Server 的准入链，不写 etcd，也不触发调度器。"
		},
		labId: "pod-pending",
		labTitle: "Kubernetes Pod Pending 与调度机制",
		reference: ["Kubernetes Docs · Dry Run", "https://kubernetes.io/docs/reference/using-api/server-side-apply/"]
	},
	{
		id: "W1-D08",
		day: 1,
		topic: "Kubernetes",
		title: "LimitRange 与 ResourceQuota",
		concept: "LimitRange 给命名空间内对象注入/约束默认 requests、limits；ResourceQuota 限制命名空间资源总量。",
		mechanism: "LimitRange 在准入阶段修改对象（可注入默认值），ResourceQuota 在准入阶段拒绝超额请求。两者都发生在调度之前。",
		memory: "LimitRange 补默认，Quota 卡总量；都在准入期，都早于调度。",
		scenario: "实验前用 kubectl --context sandbox get limitrange,resourcequota -n sandbox 确认是否有默认值注入，避免误判 requests 行为。",
		misconception: "把配额拒绝当成 Pending——配额拒绝时 API 直接报错，根本没有 Pod 对象产生。",
		selfTest: {
			q: "LimitRange 与 ResourceQuota 分别解决什么问题？",
			a: "LimitRange 设置单对象默认/边界值，ResourceQuota 限制命名空间总量；二者都在准入阶段生效。"
		},
		labId: "pod-pending",
		labTitle: "Kubernetes Pod Pending 与调度机制",
		reference: ["Kubernetes Docs · LimitRange", "https://kubernetes.io/docs/concepts/policy/limit-range/"]
	},
	{
		id: "W1-D09",
		day: 1,
		topic: "Linux",
		title: "top / ps 的口径差异",
		concept: "top 是交互式实时视图，ps 是某一时刻快照；%CPU/%MEM 的含义与计量窗口不同，不能跨工具直接比较数值。",
		mechanism: "ps 的 %CPU 是进程生命周期内平均占用，top 默认显示最近一个刷新周期的使用率。",
		memory: "ps 看历史均值，top 看实时窗口；口径不同别硬比。",
		scenario: "在 Linux 节点容器内用 top -b -n1 取一次快照，或用 ps -eo pid,comm,%cpu,%mem --sort=-%cpu 排序。",
		misconception: "把 top 显示的 RESTARTS 当成单容器重启次数——它由同 Pod 各容器重启数相加，单容器要看 containerStatuses。",
		selfTest: {
			q: "ps 的 %CPU 与 top 的 %CPU 为什么可能差很多？",
			a: "ps 是进程生命周期平均值，top 是最近采样窗口的实时值，计量口径不同。"
		},
		labId: "probe-crashloop",
		labTitle: "CrashLoopBackOff、探针与 Service 故障定位",
		reference: ["Linux man-pages · ps(1)", "https://man7.org/linux/man-pages/man1/ps.1.html"]
	},
	{
		id: "W1-D10",
		day: 1,
		topic: "Kubernetes",
		title: "Pod phase 与容器状态不是一回事",
		concept: "Pod 的 phase（Pending/Running/Succeeded/Failed/Unknown）是粗粒度汇总；真相在 containerStatuses 的 state 与 lastState。",
		mechanism: "容器 state 有 waiting/running/terminated；waiting.reason 可能是 CrashLoopBackOff、ImagePullBackOff、ContainerCreating 等，各自指向不同根因。",
		memory: "先看 phase 分类，再看 waiting.reason 定位，最后看 lastState.exitCode 定性。",
		scenario: "Mac 宿主机执行 kubectl --context sandbox describe pod，从 Containers 段读取 State 与 Last State。",
		misconception: "Pod 显示 Running 就以为一切正常——Running 只表示至少有一个容器在运行，不代表就绪或可服务。",
		selfTest: {
			q: "Pod phase=Running 说明容器已就绪吗？",
			a: "不说明。Running 只表示至少一个容器在运行；是否可服务要看 Ready condition 与 readiness 探针结果。"
		},
		labId: "probe-crashloop",
		labTitle: "CrashLoopBackOff、探针与 Service 故障定位",
		reference: ["Kubernetes Docs · Pod Lifecycle", "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"]
	},
	{
		id: "W2-D01",
		day: 2,
		topic: "容器",
		title: "镜像分层与联合文件系统",
		concept: "镜像由只读层叠加而成，容器启动时加一层可写层。层复用让相同基础镜像只需拉取一次。",
		mechanism: "Dockerfile 每条指令生成一层；COPY 大文件放在靠前指令会让后续缓存频繁失效。运行时删除的文件仍占镜像层空间。",
		memory: "层只读，容器可写层在上；易变指令靠后放，删文件不减镜像。",
		scenario: "在 Mac 宿主用 docker history 或 buildctl 的缓存输出观察层；实验中不修改现有镜像，只读取结构。",
		misconception: "以为在 Dockerfile 后面加 rm 能减小镜像——那只在上层标记删除，原层数据仍在。",
		selfTest: {
			q: "为什么把频繁变动的指令放在 Dockerfile 前面不好？",
			a: "会使后面所有层缓存失效，导致重复构建和推送，浪费时间与带宽。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Docker Docs · Layered File System", "https://docs.docker.com/build/building/layers/"]
	},
	{
		id: "W2-D02",
		day: 2,
		topic: "Linux",
		title: "systemd 单元与日志",
		concept: "systemd 用 unit 描述服务、定时器等资源；journald 收集内核与应用日志，可按 unit 过滤。",
		mechanism: "systemctl status 看单元状态与最近退出结果；journalctl -b -u NAME 看本次启动内该单元日志，-n 限制条数。",
		memory: "status 看状态，journalctl -b -u 看日志；-b 是当前启动，-n 是最近 N 条。",
		scenario: "在运行 systemd 的 Linux 虚拟机中用 systemctl status api.service 与 journalctl -b -u api.service -n 50 排查重启。",
		misconception: "dmesg 与 journalctl -k 只看内核消息，不能替代应用 stdout/stderr；容器里通常没有 systemd。",
		selfTest: {
			q: "服务重启后立刻退出，先看什么日志？",
			a: "systemctl status 看退出结果，再 journalctl -b -u 服务名 -n 50 看该单元本次启动的日志。"
		},
		labId: "env-guide",
		labTitle: "本机 DevOps 学习环境操作指南",
		reference: ["systemd Docs · journalctl", "https://www.freedesktop.org/software/systemd/man/latest/journalctl.html"]
	},
	{
		id: "W2-D03",
		day: 2,
		topic: "Linux",
		title: "日志定位四件套",
		concept: "排障日志时，先定时间窗与来源，再按级别与关键字过滤，最后关联到具体请求或进程。",
		mechanism: "journalctl --since/--until 定窗口，-p err 按优先级过滤；grep -n 定位行号，tail -f 跟踪新增。",
		memory: "先时间窗，再级别，后关键字；tail -f 跟实时。",
		scenario: "在 Linux 节点容器内用 journalctl -b --since \"10 min ago\" -p err 查最近十分钟错误。",
		misconception: "只 grep \"error\" 会漏掉 warn 级前兆和不同写法的错误串；日志为空不等于无故障，可能是采集没接上。",
		selfTest: {
			q: "日志采集正常但页面无日志，先怀疑什么？",
			a: "先确认日志标签/流是否匹配查询条件，以及采集组件是否把该 Pod 日志送出，而不是先怀疑应用没输出。"
		},
		labId: "observability-alert",
		labTitle: "Prometheus、Grafana、Loki 告警与日志分析",
		reference: ["systemd Docs · journalctl", "https://www.freedesktop.org/software/systemd/man/latest/journalctl.html"]
	},
	{
		id: "W2-D04",
		day: 2,
		topic: "Kubernetes",
		title: "liveness 与 readiness 探针",
		concept: "liveness 判断容器是否需要重启，readiness 判断容器是否可接收流量；startup 探针用于慢启动应用。",
		mechanism: "liveness 失败触发 kubelet 按 restartPolicy 重启；readiness 失败会把 Pod 从 Service 的就绪端点中摘除，但不重启。",
		memory: "liveness 管重启，readiness 管摘流，startup 保护慢启动。",
		scenario: "Mac 宿主机执行 kubectl --context sandbox describe pod 看探针事件与重启原因，实验在独立命名空间做。",
		misconception: "探针配得太激进会把健康应用反复杀死；liveness 的 initialDelaySeconds 太短是常见误配。",
		selfTest: {
			q: "readiness 失败会导致容器重启吗？",
			a: "不会。它只让 Pod 从 Service 的就绪端点中被摘除；重启由 liveness 失败或进程退出触发。"
		},
		labId: "probe-crashloop",
		labTitle: "CrashLoopBackOff、探针与 Service 故障定位",
		reference: ["Kubernetes Docs · Liveness Readiness Startup Probes", "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"]
	},
	{
		id: "W2-D05",
		day: 2,
		topic: "Kubernetes",
		title: "Service 与 EndpointSlice",
		concept: "Service 提供稳定虚拟 IP，流量由 kube-proxy 按 EndpointSlice 转发到后端 Pod。Selector 决定哪些 Pod 成为后端。",
		mechanism: "EndpointSlice 中每个端点有 conditions.ready 字段；readiness 通过的 Pod 才 ready=true 并进入转发列表。",
		memory: "Service 给 IP，EndpointSlice 给后端；看 ready 条件，不看地址是否为空。",
		scenario: "Mac 宿主机用 kubectl --context sandbox get endpointslice -o yaml 查看 conditions.ready，判断流量摘除原因。",
		misconception: "readiness 失败不等于端点地址为空——地址仍在，只是 ready=false 被摘流；\"地址为空\"是另一种独立现象。",
		selfTest: {
			q: "Pod Running 但 Service 不通，应检查什么？",
			a: "看 EndpointSlice 的 conditions.ready 是否为 true，以及 label selector 是否匹配，再查 kube-proxy 与网络策略。"
		},
		labId: "probe-crashloop",
		labTitle: "CrashLoopBackOff、探针与 Service 故障定位",
		reference: ["Kubernetes Docs · Service", "https://kubernetes.io/docs/concepts/services-networking/service/"]
	},
	{
		id: "W2-D06",
		day: 2,
		topic: "Kubernetes",
		title: "ClusterIP 失败与 Ingress 503",
		concept: "ClusterIP 连接失败是四层可达性问题；Ingress 返回 503 是七层后端不可用，两者证据链不同。",
		mechanism: "ClusterIP 不通看 Service selector、EndpointSlice、kube-proxy；Ingress 503 看 Ingress 后端 Service、控制器日志与 readiness。",
		memory: "连不上 IP 是四层，503 是七层；前者查转发，后者查后端与控制器。",
		scenario: "分别用 curl 访问 ClusterIP 与 Ingress 域名，记录是连接拒绝还是 HTTP 503，再选对应证据链。",
		misconception: "把 Ingress 503 直接描述成\"端点地址为空\"——503 通常来自后端无就绪端点或控制器上游失败，需读 conditions.ready 和控制器日志。",
		selfTest: {
			q: "Ingress 返回 503 时第一步查什么？",
			a: "查 Ingress 对应 Service 的就绪端点（EndpointSlice conditions.ready）与 Ingress 控制器日志，而不是笼统说端点为空。"
		},
		labId: "probe-crashloop",
		labTitle: "CrashLoopBackOff、探针与 Service 故障定位",
		reference: ["Kubernetes Docs · Ingress", "https://kubernetes.io/docs/concepts/services-networking/ingress/"]
	},
	{
		id: "W2-D07",
		day: 2,
		topic: "容器",
		title: "容器重启与 restartCount",
		concept: "restartCount 记录容器重启次数，是容器级指标；Pod RESTARTS 列是各容器之和，可能夸大单个容器的情况。",
		mechanism: "kubelet 按 restartPolicy 重启容器；CrashLoopBackOff 是重启退避状态，lastState.terminated 给出上次退出原因与码。",
		memory: "restartCount 看单容器，describe 看 lastState；137 多为 OOM，退出码要按容器读。",
		scenario: "Mac 宿主机用 kubectl --context sandbox describe pod 读 containerStatuses 的 restartCount 与 lastState。",
		misconception: "137 一定是 OOMKilled？通常是 SIGKILL，可能是 OOM 也可能是外部 kill，要结合 reason 字段判定。",
		selfTest: {
			q: "如何确认某个容器（而非整个 Pod）重启了几次？",
			a: "读 .status.containerStatuses[].restartCount，不要用 kubectl get pods 的 RESTARTS 汇总列。"
		},
		labId: "observability-alert",
		labTitle: "Prometheus、Grafana、Loki 告警与日志分析",
		reference: ["Kubernetes Docs · Container Lifecycle Hooks", "https://kubernetes.io/docs/concepts/containers/container-lifecycle-hooks/"]
	},
	{
		id: "W2-D08",
		day: 2,
		topic: "Linux",
		title: "进入容器与退出",
		concept: "kubectl exec 进入的是 Kubernetes Pod 内容器；SSH 登录的是 Linux 虚拟机；两者网络命名空间不同。",
		mechanism: "exec 在目标容器的命名空间执行命令；exit 退出回到发起端。容器内 127.0.0.1 指向容器自身。",
		memory: "exec 进 Pod，SSH 进虚拟机；exit 返回；容器内 localhost 是自己。",
		scenario: "Mac 宿主机执行 kubectl --context sandbox exec -it POD -- sh 进入 Pod；排障结束输入 exit 返回。",
		misconception: "以为在容器里 curl 127.0.0.1:<映射端口> 等于访问宿主机 Registry——容器回环指向自身，应使用环境配置的宿主机网关地址。",
		selfTest: {
			q: "容器内访问宿主机服务为什么不适用 127.0.0.1？",
			a: "因为 127.0.0.1 指向容器自身网络命名空间，访问宿主机服务需要使用从容器可达的宿主机地址。"
		},
		labId: "env-guide",
		labTitle: "本机 DevOps 学习环境操作指南",
		reference: ["Kubernetes Docs · Exec Commands", "https://kubernetes.io/docs/tasks/debug/debug-application/get-shell-running-container/"]
	},
	{
		id: "W2-D09",
		day: 2,
		topic: "Kubernetes",
		title: "Pod 状态到 Service 的链路",
		concept: "一个请求要成功到达 Pod，需要：Pod Running、容器 Ready、EndpointSlice ready=true、kube-proxy 规则正确、无网络策略拦截。",
		mechanism: "任一层失败都会表现为\"访问不到\"，但证据位置不同：describe pod、get endpointslice、iptables/ipvs 规则、NetworkPolicy。",
		memory: "Running → Ready → Endpoint ready → proxy → Policy，逐层举证。",
		scenario: "从 Mac 宿主机按上述顺序逐条核对，全部命令带 --context sandbox，不猜结论。",
		misconception: "只看 Pod Running 就断定服务可用——Ready 未通过时流量根本不会转到这里。",
		selfTest: {
			q: "Pod Running 且 Ready，但 Service 仍不通，下一步查什么？",
			a: "查 EndpointSlice 是否包含该 Pod 且 ready=true，再查 kube-proxy 规则与 NetworkPolicy。"
		},
		labId: "probe-crashloop",
		labTitle: "CrashLoopBackOff、探针与 Service 故障定位",
		reference: ["Kubernetes Docs · Debug Services", "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/"]
	},
	{
		id: "W2-D10",
		day: 2,
		topic: "Linux",
		title: "端口监听与连接状态",
		concept: "ss -ltnp 显示监听 socket 与关联进程；-t TCP、-l listening、-n 不解析服务名、-p 显示进程。",
		mechanism: "LISTEN 表示本地在监听，ESTABLISHED 表示已建立连接；只看进程存在无法证明端口可达，还要看绑定地址。",
		memory: "ss -ltnp 看监听；绑定 127.0.0.1 的服务外部连不上。",
		scenario: "在 Linux 节点容器内用 ss -ltnp 确认服务绑定地址；Mac 宿主的同名命令只看宿主命名空间。",
		misconception: "绑定 127.0.0.1 的服务能被其他机器访问？不能，它只接受本机回环连接。",
		selfTest: {
			q: "如何确认某端口由哪个进程监听？",
			a: "在对应网络命名空间执行 ss -ltnp，查看 LISTEN 行与关联的进程名/PID。"
		},
		labId: "env-guide",
		labTitle: "本机 DevOps 学习环境操作指南",
		reference: ["Linux man-pages · ss(8)", "https://man7.org/linux/man-pages/man8/ss.8.html"]
	},
	{
		id: "W3-D01",
		day: 3,
		topic: "Git",
		title: "工作区、暂存区与提交",
		concept: "Git 有三个区域：工作区、暂存区（index）、仓库。add 把改动放进暂存区，commit 把暂存内容写成新版本。",
		mechanism: "每个 commit 指向一个树对象，记录文件的快照与父提交；分支只是指向 commit 的可变指针。",
		memory: "add 进暂存，commit 成版本；分支是指针，HEAD 指当前分支。",
		scenario: "在 Mac 宿主初始化实验 Git 仓库，完成首次提交并记录 short SHA，作为后续构建版本号。",
		misconception: "commit 只保存变化的文件？它保存整个项目的快照，未变文件通过对象复用避免重复存储。",
		selfTest: {
			q: "git add 和 git commit 分别改变哪个区域？",
			a: "git add 把工作区改动写入暂存区；git commit 把暂存区内容写成一个新的提交对象并更新当前分支指针。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Git Docs · git-commit", "https://git-scm.com/docs/git-commit"]
	},
	{
		id: "W3-D02",
		day: 3,
		topic: "Git",
		title: "远端、克隆与推送",
		concept: "remote 是本地仓库对远端的别名；clone 下载整个仓库，push 把本地提交上传到远端分支。",
		mechanism: "git remote add 登记地址；git push 把本地分支提交推送到远端同名或指定分支，首次推送常用 -u 建立追踪关系。",
		memory: "remote 记地址，push 传提交；-u 建追踪，之后可直接 push。",
		scenario: "在 Mac 宿主用 git remote add 指向实验 Git 仓库，再 push 首次提交；凭据只在本机使用。",
		misconception: "push 会推送所有分支？默认只推当前分支（或按 push.default 配置），不是整个仓库。",
		selfTest: {
			q: "git push -u origin main 中的 -u 起什么作用？",
			a: "建立本地 main 与远端 origin/main 的追踪关系，之后可直接 git push 而无需指定远端和分支。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Git Docs · git-push", "https://git-scm.com/docs/git-push"]
	},
	{
		id: "W3-D03",
		day: 3,
		topic: "容器",
		title: "镜像标签与 digest",
		concept: "tag 是可变的人读别名，digest 是内容寻址的不可变哈希。同一 tag 可指向不同内容，digest 唯一对应一层内容。",
		mechanism: "Registry 按 manifest digest 存储镜像；tag 只是指向某个 digest 的引用，可被覆盖。按 digest 部署可锁定版本。",
		memory: "tag 会变，digest 不变；要可复现，用 digest。",
		scenario: "从 Registry 读取镜像 digest，在 Mac 宿主按 digest 部署，避免 tag 被覆盖导致版本漂移。",
		misconception: "标签相同就等于镜像相同？不是，tag 可被重新指向别的 digest，只有 digest 才能保证内容一致。",
		selfTest: {
			q: "为什么发布时按 digest 比按 tag 更可靠？",
			a: "tag 可被覆盖指向不同内容，digest 是内容哈希不可变，能保证部署的是同一份镜像。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Docker Docs · Image digest", "https://docs.docker.com/reference/cli/docker/image/ls/"]
	},
	{
		id: "W3-D04",
		day: 3,
		topic: "BuildKit",
		title: "BuildKit 与 buildctl",
		concept: "BuildKit 是新一代构建引擎，支持并行构建、高效缓存与多平台；buildctl 是它的命令行客户端。",
		mechanism: "buildctl build 通过 --addr 连接 buildkitd，--frontend dockerfile.v0 解析 Dockerfile，--output 指定镜像导出目标。",
		memory: "buildctl 连 --addr，--frontend 解析，--output 导出；别再用老的 docker build 心智模型。",
		scenario: "Mac 宿主用 buildctl --addr tcp://127.0.0.1:<映射端口> 连接本机 BuildKit；在 Compose 网络内地址是 tcp://buildkit:<服务端口>。",
		misconception: "以为 buildctl 默认连 Docker daemon——它连的是 buildkitd 的 --addr 指定地址，与 Docker daemon 无关。",
		selfTest: {
			q: "buildctl 如何指定连接的构建引擎？",
			a: "用 --addr 指定 buildkitd 地址，例如宿主 tcp://127.0.0.1:<映射端口> 或 Compose 网络内 tcp://buildkit:<服务端口>。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["BuildKit Docs · buildctl", "https://github.com/moby/buildkit/blob/master/docs/buildctl.md"]
	},
	{
		id: "W3-D05",
		day: 3,
		topic: "BuildKit",
		title: "导入缓存与导出缓存",
		concept: "--import-cache 从已有缓存读取中间层，--export-cache 把本次构建的中间层写回缓存，从而加速后续构建。",
		mechanism: "两种参数都是 buildctl 的一级参数，不再用旧式 --opt cache-from/cache-to；mode=max 可缓存全部中间层。",
		memory: "一级参数 --import-cache / --export-cache；旧的 --opt cache-from 已不适用。",
		scenario: "在 Mac 宿主用 buildctl 指定 registry 类型缓存，先构建一次导出缓存，改源码后再构建验证缓存命中。",
		misconception: "把 --import-cache 写成 --opt cache-from=type=registry——那是旧写法，当前 buildctl 用一级参数。",
		selfTest: {
			q: "BuildKit 导入/导出缓存的正确参数是什么？",
			a: "--import-cache 与 --export-cache 是一级参数，例如 --export-cache type=registry,ref=...,mode=max。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["BuildKit Docs · Cache", "https://github.com/moby/buildkit/blob/master/docs/README.md"]
	},
	{
		id: "W3-D06",
		day: 3,
		topic: "Registry",
		title: "Registry 与镜像可达性",
		concept: "Registry 存储与分发 OCI 镜像；push 上传，pull 下载。HTTP Registry 需要客户端显式允许 insecure。",
		mechanism: "kind 节点拉镜像时走自己的网络命名空间，需配置 containerd 的 hosts.toml 指向 HTTP Registry 的宿主地址。",
		memory: "宿主使用已发布的端口，节点使用从节点可达的地址；测试环境使用 HTTP 时要显式配置。",
		scenario: "从宿主机和实验节点分别请求各自可达的 Registry 地址，用 /v2/ 检查 API 响应。",
		misconception: "以为容器里 curl 127.0.0.1:<映射端口> 能访问宿主 Registry——那指向容器自身，必须换地址。",
		selfTest: {
			q: "kind 节点如何访问宿主上的 Registry？",
			a: "用节点可达的宿主机地址及映射端口，并按实验配置 containerd 的 Registry 端点。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Distribution Docs · Registry API", "https://distribution.github.io/distribution/spec/api/"]
	},
	{
		id: "W3-D07",
		day: 3,
		topic: "容器",
		title: "容器内 localhost 的陷阱",
		concept: "127.0.0.1 指向当前网络命名空间。使用独立网络命名空间的容器只能通过回环访问该命名空间内的服务。",
		mechanism: "容器间通信要走 Docker/Compose 网络的服务名，或宿主映射地址；Kubernetes Pod 内要通过 Service DNS。",
		memory: "容器内 localhost 是自己；跨容器用服务名，访问宿主机时使用容器可达的宿主机地址。",
		scenario: "在 Jenkins 容器内访问 BuildKit 用 tcp://buildkit:<服务端口>，而不是 tcp://127.0.0.1:<映射端口>。",
		misconception: "Jenkins 容器内 localhost:<端口> 连不上就以为 BuildKit 挂了——其实是地址写错，BuildKit 不在该命名空间。",
		selfTest: {
			q: "Jenkins 容器里该用什么地址连 BuildKit？",
			a: "用 Compose 网络内的服务名地址 tcp://buildkit:<服务端口>，而不是容器回环地址。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Docker Docs · Networking Overview", "https://docs.docker.com/network/"]
	},
	{
		id: "W3-D08",
		day: 3,
		topic: "Git",
		title: "版本号与可追溯性",
		concept: "用 Git commit 的短 SHA 作为构建版本号，可以让镜像、部署与源码提交一一对应，便于回滚与审计。",
		mechanism: "CI 读取当前提交的 short SHA，写入镜像 tag 与部署注解；每次构建号与代码版本都可追溯。",
		memory: "版本号取 commit SHA；镜像 tag 与部署注解都要留痕。",
		scenario: "Mac 宿主执行 git rev-parse --short HEAD 得到版本号，作为镜像 tag 与部署证据。",
		misconception: "用 latest 当版本号无法回滚到具体代码——latest 会被覆盖，无法对应某个提交。",
		selfTest: {
			q: "为什么用 commit SHA 而不是 latest 作镜像版本？",
			a: "SHA 唯一对应一次提交，可追溯可回滚；latest 是会被覆盖的浮动标签。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Git Docs · git-rev-parse", "https://git-scm.com/docs/git-rev-parse"]
	},
	{
		id: "W3-D09",
		day: 3,
		topic: "容器",
		title: "构建缓存为何失效",
		concept: "Dockerfile 中某层输入变化会使该层及其后所有层缓存失效；COPY 整个目录时，任一文件变化都会影响该层。",
		mechanism: "BuildKit 按指令与文件内容的哈希决定缓存命中；--export-cache 可把中间层缓存推到 Registry 供其他机器复用。",
		memory: "上层变，下层全失效；缓存可导出到 Registry 复用。",
		scenario: "先构建一次导出缓存，只改源码再构建，对比耗时与命中信息，验证缓存是否生效。",
		misconception: "以为改了与构建无关的文件也会命中缓存——若 COPY 范围包含它，哈希变化仍会使缓存失效。",
		selfTest: {
			q: "怎样减少 Dockerfile 构建缓存失效？",
			a: "把易变指令放后面、缩小 COPY 范围、使用 .dockerignore，并把中间层缓存导出到 Registry 复用。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Docker Docs · Build cache", "https://docs.docker.com/build/cache/"]
	},
	{
		id: "W3-D10",
		day: 3,
		topic: "BuildKit",
		title: "只读核对构建环境",
		concept: "动手构建前应先只读确认 BuildKit、Registry、Jenkins 与 kind 网络的实际地址，不假设容器内回环等于宿主。",
		mechanism: "分别在执行位置做探测：宿主测 tcp://127.0.0.1:<映射端口>，Compose 内测 tcp://buildkit:<服务端口>，节点侧测节点可达的 Registry 地址。",
		memory: "先探活再构建；地址按执行位置选，不靠猜。",
		scenario: "Mac 宿主用 curl 与 nc 只读探测各端点，记录实际结果；不启动服务、不挂载 Docker Socket。",
		misconception: "为了实验方便给 Jenkins 挂 Docker Socket 是错误做法——会带来宿主 root 级风险，实验不采用。",
		selfTest: {
			q: "构建实验前应如何确认各工具地址？",
			a: "在各执行位置分别做只读探测（curl/nc），按宿主、Compose 网络、kind 节点三种视角记录地址，不假设 localhost 通用。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["BuildKit Docs · Daemon Socket", "https://github.com/moby/buildkit/blob/master/docs/buildkitd.md"]
	},
	{
		id: "W4-D01",
		day: 4,
		topic: "CI/CD",
		title: "CI 与 CD 的边界",
		concept: "CI 持续集成关注代码合入后的自动构建与测试；CD 持续交付/部署关注把验证通过的产物送到环境。",
		mechanism: "CI 阶段产出不可变制品（如镜像 digest）；CD 阶段按策略把该制品部署到目标环境，可留人工确认。",
		memory: "CI 产出制品，CD 送制品；制品用 digest 锁定。",
		scenario: "把 Jenkins 内的 checkout/build/test 归为 CI，把按 digest 部署与 Argo CD 同步归为 CD。",
		misconception: "把\"跑脚本\"等同于编译——CI 的构建可能是打包或调 buildctl，不是传统意义的编译。",
		selfTest: {
			q: "CI 与 CD 的核心区别是什么？",
			a: "CI 负责合入后的构建与验证并产出不可变制品；CD 负责把通过验证的制品按策略部署到环境。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Jenkins Docs · Pipeline", "https://www.jenkins.io/doc/book/pipeline/"]
	},
	{
		id: "W4-D02",
		day: 4,
		topic: "Jenkins",
		title: "SCM checkout 的真实含义",
		concept: "Pipeline script from SCM 指 Jenkins 从仓库读取 Jenkinsfile，并在构建时由 SCM 步骤拉取源码。",
		mechanism: "Jenkins 配置仓库地址与凭据，构建触发后先 checkout 到工作区，后续 stage 在该工作区执行。",
		memory: "SCM 管取源码与 Jenkinsfile；checkout 后才进入构建。",
		scenario: "在 Jenkins 配置 Pipeline script from SCM，指向实验 Git 仓库；凭据只在 Jenkins 端配置，不写入公开文件。",
		misconception: "以为 Jenkins 容器没网就不能做 SCM checkout——关键看能否访问仓库地址，不是笼统说\"没网\"。",
		selfTest: {
			q: "Pipeline script from SCM 与普通 Pipeline 的区别？",
			a: "前者从版本库读取 Jenkinsfile 并在构建时拉取源码，Jenkinsfile 随代码版本化；后者把脚本写在 Jenkins 界面里。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Jenkins Docs · SCM", "https://www.jenkins.io/doc/book/pipeline/syntax/"]
	},
	{
		id: "W4-D03",
		day: 4,
		topic: "Jenkins",
		title: "参数化构建与阶段门禁",
		concept: "参数化构建让同一 Job 通过参数改变行为；质量门禁在某阶段失败时终止流水线，阻止后续部署。",
		mechanism: "Jenkins 的参数注入为环境变量；shell 中条件判断失败时 exit 1 会让该 stage 失败并中断后续 stage。",
		memory: "参数变成环境变量；门禁靠 exit 1；失败时后续阶段不执行。",
		scenario: "在 Jenkins 里用 FAIL_TEST 参数触发红灯构建，查看控制台确认门禁阶段之后无部署动作。",
		misconception: "只把构建标红不算门禁生效——必须证明后续阶段没有执行、制品没有被推送。",
		selfTest: {
			q: "如何证明质量门禁真的拦住了部署？",
			a: "查看失败构建的控制台：失败阶段之后的 stage 无执行日志，且没有部署动作与制品推送。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Jenkins Docs · Parameters", "https://www.jenkins.io/doc/book/jenkins-parameterized-builds/"]
	},
	{
		id: "W4-D04",
		day: 4,
		topic: "CI/CD",
		title: "构建产物的判定证据",
		concept: "判断一次构建是否成功，要看制品是否真实产生并可被拉取，而不只是看 Job 状态为 SUCCESS。",
		mechanism: "Registry 的 /v2/ API 与 manifest HEAD 请求可确认镜像存在；digest 可确认内容一致。",
		memory: "状态绿不算数，产物能拉才算；用 digest 复核。",
		scenario: "Mac 宿主用 curl --noproxy \"*\" 访问 Registry 的 /v2/_catalog 与 manifests 接口验证构建产物。",
		misconception: "Job 显示 SUCCESS 但没产物，可能是脚本里 push 被跳过或推送到别的地址。",
		selfTest: {
			q: "构建显示 SUCCESS，如何确认镜像真的入库了？",
			a: "查询 Registry catalog 与对应 tag 的 manifest（读 digest），确认制品存在且内容符合预期。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Distribution Docs · Registry API", "https://distribution.github.io/distribution/spec/api/"]
	},
	{
		id: "W4-D05",
		day: 4,
		topic: "Jenkins",
		title: "构建失败的分类定位",
		concept: "构建失败可分：checkout 失败、依赖拉取失败、脚本错误、测试失败、推送失败，每类证据位置不同。",
		mechanism: "控制台日志按阶段分段，失败点在最后一个成功 stage 之后；结合 exit code 与错误输出定位。",
		memory: "先找最后成功的 stage，再看紧随其后的失败输出与退出码。",
		scenario: "在 Jenkins 控制台按阶段读日志，记录首个非零退出码的命令及上下文。",
		misconception: "从头到尾只看最后一行报错——首个失败点往往在前面，后面都是连锁反应。",
		selfTest: {
			q: "构建日志很长，如何快速定位根因？",
			a: "从最后一个成功的 stage 之后开始读，找首个非零退出码的命令与其输出，避免被连锁错误误导。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Jenkins Docs · Viewing Logs", "https://www.jenkins.io/doc/book/using/accessing-build-logs/"]
	},
	{
		id: "W4-D06",
		day: 4,
		topic: "Git",
		title: "跳过 CI 的提交约定",
		concept: "CI 自动提交（如更新版本号）若再次触发构建会造成循环，因此约定在提交信息中加 [skip ci] 跳过。",
		mechanism: "CI 系统检测提交信息中的标记决定是否跳过；同时用触发事件的 SHA 而非当前 HEAD 保证用正确的版本。",
		memory: "自动提交加 [skip ci]；版本取触发事件 SHA，别取当前 HEAD。",
		scenario: "观察 Git 提交历史里 CI 自动提交带 [skip ci]，人工触发的提交不带。",
		misconception: "以为 [skip ci] 是 Git 内置功能——它是 CI 系统的约定，不同平台标记可能不同。",
		selfTest: {
			q: "为什么 CI 自动提交要加 [skip ci]？",
			a: "避免自动提交再次触发流水线形成无限循环；同时版本号应取触发事件 SHA 而非当前 HEAD。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["GitHub Docs · Skip CI", "https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/skipping-workflow-runs"]
	},
	{
		id: "W4-D07",
		day: 4,
		topic: "CI/CD",
		title: "环境隔离与影响范围",
		concept: "实验必须在独立命名空间或独立仓库进行，明确前置条件、影响范围与恢复步骤，不触碰生产载体。",
		mechanism: "通过命名空间、标签选择器与 RBAC 限定操作边界；实验结束后按恢复步骤清理，确认无残留。",
		memory: "实验用独立命名空间；先写影响范围，再写恢复步骤。",
		scenario: "所有 Kubernetes 实验在独立命名空间执行，命令显式带 --context sandbox。",
		misconception: "为了省事在其他应用已使用的命名空间做实验——这会污染线上载体，必须避免。",
		selfTest: {
			q: "做实验前必须明确哪三件事？",
			a: "前置条件、影响范围、恢复步骤；并确保在独立命名空间、不碰生产载体。"
		},
		labId: "pod-pending",
		labTitle: "Kubernetes Pod Pending 与调度机制",
		reference: ["Kubernetes Docs · Namespaces", "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/"]
	},
	{
		id: "W4-D08",
		day: 4,
		topic: "Jenkins",
		title: "凭据的最小暴露",
		concept: "CI 凭据应存于 Jenkins 凭据库或环境变量，通过引用注入，不写进仓库或日志。",
		mechanism: "Jenkins 把凭据作为 masked 环境变量注入构建；日志中显示星号，避免泄露。",
		memory: "凭据进凭据库，日志打码；不要写进 Jenkinsfile 明文。",
		scenario: "在 Jenkins 端配置实验 Git 仓库的凭据引用，并检查日志是否泄露敏感信息。",
		misconception: "把 token 直接写进 Jenkinsfile 或命令行——这会随代码提交泄露，属于高危做法。",
		selfTest: {
			q: "为什么凭据不能写进 Jenkinsfile？",
			a: "Jenkinsfile 随代码版本化，会泄露 token；应使用凭据库引用并在日志中打码。"
		},
		labId: "build-chain",
		labTitle: "Git → Jenkins → BuildKit → Registry 构建流程",
		reference: ["Jenkins Docs · Credentials", "https://www.jenkins.io/doc/book/using/using-credentials/"]
	},
	{
		id: "W4-D09",
		day: 4,
		topic: "CI/CD",
		title: "不可变制品与回滚",
		concept: "制品一旦构建完成就不应被修改；回滚是把流量切回一个已知的旧版本，而不是重新构建旧代码。",
		mechanism: "按 digest 锁定镜像，部署记录保留版本号；回滚时切换引用到先前 digest，即可复现旧状态。",
		memory: "制品不可变，回滚切引用；保留版本号才能回滚。",
		scenario: "构建产物按 digest 入库，部署记录留痕；回滚时选已有 digest 而非重新构建。",
		misconception: "回滚=重新构建旧 commit？更可靠的是直接切回旧制品 digest，避免构建过程引入新差异。",
		selfTest: {
			q: "为什么回滚优先切回旧 digest 而不是重新构建？",
			a: "旧 digest 是已验证过的不可变制品，直接切回可复现原状态；重新构建可能引入环境差异。"
		},
		labId: "gitops-release",
		labTitle: "Helm、Argo CD、GitOps 发布与回滚",
		reference: ["Docker Docs · Image digest", "https://docs.docker.com/reference/cli/docker/image/ls/"]
	},
	{
		id: "W4-D10",
		day: 4,
		topic: "Linux",
		title: "区分命令执行位置",
		concept: "同一条命令在 Mac 宿主、Linux 虚拟机、Kubernetes Pod 中执行，看到的文件系统、网络与进程都不同。",
		mechanism: "命名空间隔离了进程、网络、挂载；先确定执行位置，再选命令与参数，避免\"命令没错但位置错了\"。",
		memory: "先看在哪执行，再看执行什么；位置错了，命令再对也白搭。",
		scenario: "buildctl 在 Mac 宿主，Jenkins shell 在容器内，kubectl 在 Mac 宿主——每条命令都标注执行位置。",
		misconception: "把 Mac 的 date -v 语法用到 Linux 容器——BSD 与 GNU 参数不同，需改用 date -d。",
		selfTest: {
			q: "为什么标注命令执行位置很重要？",
			a: "因为命名空间隔离，同一命令在不同位置看到的网络与文件系统不同；位置错了结果就错。"
		},
		labId: "env-guide",
		labTitle: "本机 DevOps 学习环境操作指南",
		reference: ["Kubernetes Docs · Namespaces", "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/"]
	},
	{
		id: "W5-D01",
		day: 5,
		topic: "Helm",
		title: "Chart、values 与 release",
		concept: "Chart 是预配置的 Kubernetes 资源模板包；values 提供参数；release 是 Chart 在集群中的一次安装实例。",
		mechanism: "Helm 用 Go template 渲染 values 到清单，交给 API Server；helm upgrade 按新 values 重新渲染并更新 release。",
		memory: "Chart 是模板，values 是参数，release 是实例；upgrade 重新渲染。",
		scenario: "Mac 宿主用 helm template 预览渲染结果，确认无误再安装；实验用独立命名空间。",
		misconception: "helm upgrade 一定会使用原始安装时的 values？它默认合并新传入的 values，需显式 --reuse-values 才复用旧值。",
		selfTest: {
			q: "helm template 与 helm install 的区别？",
			a: "helm template 只渲染并输出清单，不接触集群；helm install 会渲染并把资源提交到集群。"
		},
		labId: "gitops-release",
		labTitle: "Helm、Argo CD、GitOps 发布与回滚",
		reference: ["Helm Docs · Chart Template Guide", "https://helm.sh/docs/chart_template_guide/"]
	},
	{
		id: "W5-D02",
		day: 5,
		topic: "GitOps",
		title: "声明式与调谐循环",
		concept: "GitOps 以 Git 为唯一事实来源，控制器持续比较期望状态（Git）与实际状态（集群），发现偏差就调谐。",
		mechanism: "Argo CD 定期拉取仓库清单，与集群 live 状态比较：差异为 OutOfSync，一致为 Synced；启用 selfHeal 后会自动纠正漂移。",
		memory: "Git 是真相，控制器做对比；OutOfSync 看差异，Synced 看一致。",
		scenario: "Mac 宿主用 argocd app get 查看 Synced/Healthy 状态，用 kubectl 只读核对实际资源。",
		misconception: "GitOps 等于 kubectl apply 自动化？核心是\"以 Git 为真相 + 持续调谐 + 可审计\"，不是简单自动化命令。",
		selfTest: {
			q: "Argo CD 的 OutOfSync 与 Synced 分别表示什么？",
			a: "OutOfSync 表示 Git 期望状态与集群实际状态有差异；Synced 表示两者一致。"
		},
		labId: "gitops-release",
		labTitle: "Helm、Argo CD、GitOps 发布与回滚",
		reference: ["Argo CD Docs · Core Concepts", "https://argo-cd.readthedocs.io/en/stable/getting_started/"]
	},
	{
		id: "W5-D03",
		day: 5,
		topic: "Argo CD",
		title: "Application 与同步策略",
		concept: "Application 定义源仓库、目标集群/命名空间与同步策略；automated 策略可开启 prune 与 selfHeal。",
		mechanism: "source 指定 repo/path，destination 指定 cluster/namespace，syncPolicy 决定自动同步、剪除与自愈行为。",
		memory: "Application 三要素：source、destination、syncPolicy；prune 删多余，selfHeal 纠漂移。",
		scenario: "在 Mac 宿主用 kubectl --context sandbox 创建 Application，指向实验仓库的最小 Chart。",
		misconception: "selfHeal 会撤销你手工做的临时改动——这在实验中是预期行为，不要误判为\"集群自己坏了\"。",
		selfTest: {
			q: "Argo CD Application 的三个核心字段是什么？",
			a: "source（仓库与路径）、destination（目标集群与命名空间）、syncPolicy（同步策略，含 automated/prune/selfHeal）。"
		},
		labId: "gitops-release",
		labTitle: "Helm、Argo CD、GitOps 发布与回滚",
		reference: ["Argo CD Docs · Application", "https://argo-cd.readthedocs.io/en/stable/user-guide/application-specification/"]
	},
	{
		id: "W5-D04",
		day: 5,
		topic: "GitOps",
		title: "发布、漂移与回滚",
		concept: "发布是让 Git 期望状态前进；漂移是集群被手工改动偏离 Git；回滚是把 Git 恢复到已知良好版本。",
		mechanism: "发布通过提交新版本清单触发同步；漂移由 selfHeal 纠正；回滚用 git revert 生成反向提交，控制器再同步。",
		memory: "发布靠提交，漂移靠 selfHeal，回滚靠 revert；都从 Git 出发。",
		scenario: "在实验仓库提交版本、制造 scale 漂移观察 selfHeal，再用 git revert 终结，全程在独立命名空间。",
		misconception: "用 kubectl rollout undo 做 GitOps 回滚——它只改集群，下次同步会被 Git 状态覆盖，不是正确姿势。",
		selfTest: {
			q: "GitOps 中正确的回滚方式是什么？",
			a: "用 git revert 在 Git 中生成反向提交，让控制器同步回旧状态；不要用 kubectl 直接改集群。"
		},
		labId: "gitops-release",
		labTitle: "Helm、Argo CD、GitOps 发布与回滚",
		reference: ["Argo CD Docs · Rolling Back", "https://argo-cd.readthedocs.io/en/stable/user-guide/commands/argocd_app_rollback/"]
	},
	{
		id: "W5-D05",
		day: 5,
		topic: "可观测",
		title: "PrometheusRule 与告警发现",
		concept: "PrometheusRule CR 定义告警规则，由 Operator 按 ruleSelector 发现并加载，无需修改全局配置。",
		mechanism: "Kube Prometheus Stack 的 Prometheus Operator 监听 PrometheusRule 对象；匹配 selector 的规则被生成到配置中。",
		memory: "告警用 CR，Operator 发现；先看 ruleSelector，不改全局配置。",
		scenario: "Mac 宿主用 kubectl --context sandbox 在实验监控命名空间创建 PrometheusRule，核对 selector 匹配。",
		misconception: "改 Prometheus ConfigMap 再 reload 来做实验——这属于全局配置，实验不采用，优先用 CR。",
		selfTest: {
			q: "为什么实验告警优先用 PrometheusRule CR？",
			a: "它由 Operator 按 selector 发现，作用域可控、可审计，不必改全局 ConfigMap 或触发 reload。"
		},
		labId: "observability-alert",
		labTitle: "Prometheus、Grafana、Loki 告警与日志分析",
		reference: ["Prometheus Operator Docs · PrometheusRule", "https://prometheus-operator.dev/docs/api-reference/api/"]
	},
	{
		id: "W5-D06",
		day: 5,
		topic: "可观测",
		title: "PromQL 的 rate 与区间",
		concept: "rate 计算时间窗口内每秒平均增长率，适合计数器；irate 用最后两个样本，反映瞬时变化但更抖。",
		mechanism: "计数器会从 0 重新开始时（如容器重启），rate 能处理 reset；窗口太短会放大抖动，太长会延迟发现。",
		memory: "rate 看窗口均值，irate 看瞬时；计数器用 rate，注意 reset。",
		scenario: "在 Prometheus 中用 rate(container_restart_count[5m]) 观察重启趋势，窗口按实际需要选。",
		misconception: "把瞬时尖峰当趋势——单点采样易误判，应看一个时间窗内的 rate。",
		selfTest: {
			q: "rate 与 irate 的主要区别是什么？",
			a: "rate 用整个窗口计算平均速率，平滑；irate 用最后两个样本计算瞬时速率，灵敏但抖动大。"
		},
		labId: "observability-alert",
		labTitle: "Prometheus、Grafana、Loki 告警与日志分析",
		reference: ["Prometheus Docs · rate", "https://prometheus.io/docs/prometheus/latest/querying/functions/"]
	},
	{
		id: "W5-D07",
		day: 5,
		topic: "可观测",
		title: "LogQL 与日志关联",
		concept: "LogQL 用标签选择器过滤日志流，再用管道表达式解析内容；可与指标对照形成\"是什么 + 为什么\"。",
		mechanism: "先用 {namespace=\"...\", pod=\"...\"} 缩小流，再用 |= 包含、|~ 正则过滤；Loki 标签决定查询效率。",
		memory: "先标签后内容；|= 包含，|~ 正则；指标定位现象，日志解释原因。",
		scenario: "在 Grafana/Loki 用 LogQL 查询测试 Pod 注入的错误日志，与 Prometheus 告警时间对齐。",
		misconception: "用高基数字段（如完整请求 ID）做标签会让 Loki 索引膨胀——标签应低基数，细节放日志内容。",
		selfTest: {
			q: "指标告警触发后如何用日志定位原因？",
			a: "按告警时间窗与涉及的 namespace/pod 用 LogQL 过滤日志，找出同时段的错误内容，形成指标+日志的关联结论。"
		},
		labId: "observability-alert",
		labTitle: "Prometheus、Grafana、Loki 告警与日志分析",
		reference: ["Grafana Loki Docs · LogQL", "https://grafana.com/docs/loki/latest/query/"]
	},
	{
		id: "W5-D08",
		day: 5,
		topic: "可观测",
		title: "告警关联的四步法",
		concept: "告警关联是：确认告警真实 → 定位影响范围 → 用日志/指标找原因 → 记录证据与恢复动作。",
		mechanism: "先看告警是否持续（for 时长）与严重级别，再按 labels 定位服务，最后对照变动时间与日志。",
		memory: "真告警 → 定范围 → 找原因 → 留证据；别一上来就重启。",
		scenario: "用同一测试 Pod 的容器重启触发 restartCount 指标与错误日志，写出一条\"指标+日志\"结论。",
		misconception: "告警一响就重启服务会破坏现场——先留证据再处置，便于复盘。",
		selfTest: {
			q: "收到告警后的正确顺序是什么？",
			a: "先确认告警持续性与级别，再定位影响范围，然后用日志与指标找原因，最后处置并记录证据。"
		},
		labId: "observability-alert",
		labTitle: "Prometheus、Grafana、Loki 告警与日志分析",
		reference: ["Prometheus Docs · Alerting", "https://prometheus.io/docs/alerting/latest/overview/"]
	},
	{
		id: "W5-D09",
		day: 5,
		topic: "AIOps",
		title: "只读巡检的字段区分",
		concept: "巡检要区分 Pod phase、容器 waiting.reason、Ready condition 与 restartCount，它们反映的是不同层面的状态。",
		mechanism: "phase 是汇总，waiting.reason 给出 Pending/CrashLoop 等原因，Ready 表示可服务，restartCount 是累计重启数。",
		memory: "phase 分类，waiting 定因，Ready 看服务，restartCount 看历史。",
		scenario: "用只读脚本取这些字段，输出异常清单；磁盘水位用 node-exporter 指标，证书与备份未实现就标\"未检查\"。",
		misconception: "把未实现的检查项写成\"正常\"——没有采集就不该给结论，必须明确标注未检查。",
		selfTest: {
			q: "巡检脚本没有实现证书检查时该如何标注？",
			a: "明确标为\"未检查\"，不要伪造正常结果；只有真实采集到的项才能给出状态判断。"
		},
		labId: "observability-alert",
		labTitle: "Prometheus、Grafana、Loki 告警与日志分析",
		reference: ["Kubernetes Docs · Pod Status", "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"]
	},
	{
		id: "W5-D10",
		day: 5,
		topic: "GitOps",
		title: "发布与回滚的恢复步骤",
		concept: "任何实验都要有恢复步骤：删除实验命名空间与测试资源、撤销 Git 改动、确认集群回到基线。",
		mechanism: "按创建顺序反向清理：先删 Application 与 PrometheusRule，再删命名空间，最后确认 Git 仓库状态与同步结果。",
		memory: "谁创建谁清理；先删资源后删命名空间，最后核对 Git 与集群一致。",
		scenario: "在 Mac 宿主用 kubectl --context sandbox 删除实验资源，用 git revert 撤销实验提交，确认基线。",
		misconception: "以为删了 Pod 就恢复完成——Application、Rule、Git 提交都要一并处理，否则会再次同步出来。",
		selfTest: {
			q: "GitOps 实验结束后需要清理哪些东西？",
			a: "实验命名空间、Application、PrometheusRule 等资源，以及实验 Git 提交（用 revert），最后核对集群与 Git 一致。"
		},
		labId: "gitops-release",
		labTitle: "Helm、Argo CD、GitOps 发布与回滚",
		reference: ["Argo CD Docs · App Deletion", "https://argo-cd.readthedocs.io/en/stable/user-guide/commands/argocd_app_delete/"]
	}
];
var cardsByDay = (day) => cards.filter((card) => card.day === day);
var cardById = (id) => cards.find((card) => card.id === id);
// src/cardstudy.ts
/** 五日课程学习记录：与题库 attempts 分开存放，互不覆盖。仅在浏览器本地，不上传。 */
var courseKey = "devops-academy:course:v1";
var emptyCourse = () => ({
	read: [],
	mastered: [],
	flagged: [],
	notes: {}
});
var isObject$1 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var isId$1 = (value) => typeof value === "string" && /^W\d-D\d{2}$/.test(value);
function known(value) {
	return isId$1(value) && Boolean(cardById(value));
}
function unique(values) {
	return [...new Set(values)].filter(known);
}
function validateCourse(value) {
	if (value === void 0 || value === null) return emptyCourse();
	if (!isObject$1(value) || !Array.isArray(value.read) || !Array.isArray(value.mastered) || !Array.isArray(value.flagged) || !isObject$1(value.notes)) throw new Error("课程记录格式无法识别。");
	if (![
		...value.read,
		...value.mastered,
		...value.flagged
	].every(known)) throw new Error("课程记录含有未知卡片。");
	const notes = {};
	for (const [key, note] of Object.entries(value.notes)) {
		if (!known(key) || typeof note !== "string" || note.length > 2e4) throw new Error("课程笔记含有无法识别的内容。");
		if (note) notes[key] = note;
	}
	return {
		read: unique(value.read),
		mastered: unique(value.mastered),
		flagged: unique(value.flagged),
		notes
	};
}
function loadCourse() {
	const raw = localStorage.getItem(courseKey);
	if (raw === null) return emptyCourse();
	return validateCourse(JSON.parse(raw));
}
async function changeCourse(change) {
	const save = () => {
		const state = validateCourse(loadCourse());
		change(state);
		state.read = unique(state.read);
		state.mastered = unique(state.mastered);
		state.flagged = unique(state.flagged);
		localStorage.setItem(courseKey, JSON.stringify(state));
		return state;
	};
	return navigator.locks ? navigator.locks.request(courseKey, save) : save();
}
function mergeCourse(base, extra) {
	return {
		read: unique([...base.read, ...extra.read]),
		mastered: unique([...base.mastered, ...extra.mastered]),
		flagged: unique([...base.flagged, ...extra.flagged]),
		notes: Object.fromEntries(Object.entries({
			...extra.notes,
			...base.notes
		}).filter(([, v]) => v))
	};
}
function courseStats(state) {
	const perDay = [
		1,
		2,
		3,
		4,
		5
	].map((day) => {
		const dayCards = cards.filter((card) => card.day === day);
		return {
			day,
			total: dayCards.length,
			read: dayCards.filter((card) => state.read.includes(card.id)).length,
			mastered: dayCards.filter((card) => state.mastered.includes(card.id)).length
		};
	});
	return {
		read: state.read.length,
		mastered: state.mastered.length,
		flagged: state.flagged.length,
		total: cards.length,
		perDay
	};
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
	if (!isObject(data) || data.format !== "devops-academy" || data.version !== 1 && data.version !== 2) throw new Error("请选择 DevOps Academy 导出的 JSON 备份。");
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
var course;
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
		course = loadCourse();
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
    <section class="card course-entry">
      <div class="section-heading"><h2>五日课程</h2><a href="#course">查看全部</a></div>
      <p>每天 10 张短知识卡片，按 Linux → 容器 → 镜像 → CI → GitOps 推进，含自测与电脑端实践关联 ID。</p>
      <a class="button primary" href="#course">开始通勤学习</a>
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
/** 把卡片里的代码块和参考链接安全地渲染成短卡片内容。 */
function cardBlock(card) {
	const selfTest = `<section class="card-section"><h3>自测</h3><p>${escape(card.selfTest.q)}</p>
    <button class="button reveal" type="button" data-action="reveal" data-value="${card.id}">显示参考答案</button>
    <p class="self-answer" id="answer-${card.id}" hidden>${escape(card.selfTest.a)}</p></section>`;
	return `<section class="card detail-card">
    <p class="eyebrow">${escape(card.topic)} · ${escape(card.id)}</p>
    <h2>${escape(card.title)}</h2>
    <section class="card-section"><h3>核心概念</h3><p>${escape(card.concept)}</p></section>
    <section class="card-section"><h3>工作原理</h3><p>${escape(card.mechanism)}</p></section>
    <section class="card-section memory"><h3>记忆要点</h3><p>${escape(card.memory)}</p></section>
    <section class="card-section"><h3>使用场景</h3><p>${escape(card.scenario)}</p></section>
    <section class="card-section"><h3>常见误区</h3><p>${escape(card.misconception)}</p></section>
    ${selfTest}
    <section class="card-section"><h3>电脑端实践</h3><p>${escape(card.labTitle)}</p>
      <p class="lab-ref">关联 ID <code>${escape(card.labId)}</code> · 在电脑端工作台「实验中心」按此 ID 对应。</p></section>
    <a class="reference" href="${escape(card.reference[1])}" target="_blank" rel="noopener noreferrer">${escape(card.reference[0])} ↗</a>
    <section class="card-section note-section"><h3>我的笔记（仅存本机）</h3>
      <textarea id="note-${card.id}" rows="3" maxlength="20000" placeholder="记下你自己的理解或排障结论…">${escape(course.notes[card.id] ?? "")}</textarea>
      <button class="button" type="button" data-action="save-note" data-value="${card.id}">保存笔记</button></section>
    <div class="row-actions">
      <button class="button ${course.mastered.includes(card.id) ? "primary" : ""}" type="button" data-action="master" data-value="${card.id}">${course.mastered.includes(card.id) ? "已掌握 ✓" : "标记为已掌握"}</button>
      <button class="button" type="button" data-action="flag" data-value="${card.id}">${course.flagged.includes(card.id) ? "取消待复习" : "加入待复习"}</button>
    </div>
  </section>`;
}
function courseHome() {
	const stats = courseStats(course);
	const dayCards = (day) => {
		const list = cardsByDay(day);
		const read = list.filter((card) => course.read.includes(card.id)).length;
		const mastered = list.filter((card) => course.mastered.includes(card.id)).length;
		return `<section class="card day-card">
      <div class="day-head"><h3>${escape(dayMeta[day].title)}</h3>
        <span class="day-progress">已读 ${read}/${list.length} · 掌握 ${mastered}</span></div>
      <p>${escape(dayMeta[day].subtitle)}</p>
      <div class="day-actions"><a class="button primary" href="#day-${day}">开始第 ${day} 天</a></div>
    </section>`;
	};
	return `${title("五日课程", "每天 10 张短知识卡片，通勤 5–10 分钟即可。内容来自可核验的官方技术文档，不含私人资料。")}
    <section class="card"><h2>课程进度</h2>
      <div class="metrics"><div><strong>${stats.mastered}<small> / ${stats.total}</small></strong><span>已掌握</span></div>
      <div><strong>${stats.read}<small> / ${stats.total}</small></strong><span>已阅读</span></div>
      <div><strong>${stats.flagged}</strong><span>待复习</span></div></div>
      <p class="course-hint">标记只保存在当前浏览器，可在「记录」页导出 JSON 备份。更换设备用备份恢复。</p>
    </section>
    <section aria-label="五天课程">${days.map(dayCards).join("")}</section>`;
}
function courseDayView(day) {
	const list = cardsByDay(day);
	const read = list.filter((card) => course.read.includes(card.id)).length;
	const open = currentPage().startsWith("card-");
	return `<div class="quiz-progress"><a href="#course">‹ 五日课程</a><strong>${escape(dayMeta[day].title)}</strong><span>${read} / ${list.length} 已读</span></div>
    ${progressBar(read, list.length, "本日阅读进度")}
    <section class="day-list">${list.map((card, index) => `<a class="card day-row ${course.read.includes(card.id) ? "is-read" : ""}" href="#card-${card.id}">
      <span class="row-index">${String(index + 1).padStart(2, "0")}</span>
      <span class="row-body"><strong>${escape(card.title)}</strong><small>${escape(card.topic)} · ${course.mastered.includes(card.id) ? "已掌握" : course.read.includes(card.id) ? "已读" : "未读"}</small></span>
      <span class="row-arrow" aria-hidden="true">›</span></a>`).join("")}</section>
    ${open ? "" : `<p class="course-hint">点击任意卡片进入阅读；每张卡片包含自测、误区与电脑端实践关联 ID。</p>`}`;
}
function courseCardView(card) {
	const list = cardsByDay(card.day);
	const next = list[list.findIndex((item) => item.id === card.id) + 1];
	return `<div class="quiz-progress"><a href="#day-${card.day}">‹ ${escape(dayMeta[card.day].title)}</a><strong>${escape(card.title)}</strong><span>${escape(card.id)}</span></div>
    ${cardBlock(card)}
    <div class="row-actions">${next ? `<a class="button primary grow" href="#card-${next.id}">下一张</a>` : `<a class="button primary grow" href="#course">课程完成，返回总览</a>`}
      <a class="button" href="#day-${card.day}">返回本日</a></div>`;
}
function records() {
	const attempts = state.attempts.slice().reverse().sort((a, b) => b.time - a.time);
	return `${title("学习记录", "统计包含每次真实提交，重做也计入答题次数。")}
    <section class="card"><h2>累计统计</h2>${summary()}</section>
    <section class="card" aria-labelledby="backup-title">
      <h2 id="backup-title">数据备份</h2>
      <p>答题记录与五日课程进度（已读、已掌握、笔记）都保存在当前浏览器，并包含在同一个 JSON 备份里。恢复会合并记录，跳过重复项；私人笔记只存本机，不会进入任何公开发布内容。</p>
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
	const cardMatch = page.match(/^card-(W\d-D\d{2})$/);
	const dayMatch = page.match(/^day-([1-5])$/);
	switch (page) {
		case "course":
			app.innerHTML = courseHome();
			break;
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
		default: if (cardMatch && cardById(cardMatch[1])) {
			const id = cardMatch[1];
			app.innerHTML = courseCardView(cardById(id));
			if (!course.read.includes(id)) changeCourse((data) => {
				data.read.push(id);
			}).then((next) => {
				course = next;
			});
		} else if (dayMatch) app.innerHTML = courseDayView(Number(dayMatch[1]));
		else app.innerHTML = home();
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
	const payload = JSON.parse(exportStudy(loadStudy()));
	payload.version = 2;
	payload.course = loadCourse();
	const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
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
	if (name === "reveal") {
		const answer = document.getElementById("answer-" + value);
		if (answer) answer.hidden = !answer.hidden;
		return;
	}
	if (name === "save-note") {
		const box = document.getElementById("note-" + value);
		if (!box) return;
		course = await changeCourse((data) => {
			data.notes[value] = box.value;
		});
		message = "笔记已保存到本机。";
		renderNotices();
		return;
	}
	if (name === "master" || name === "flag") {
		course = await changeCourse((data) => {
			if (!data.read.includes(value)) data.read.push(value);
			if (name === "master") data.mastered = data.mastered.includes(value) ? data.mastered.filter((id) => id !== value) : [...data.mastered, value];
			else data.flagged = data.flagged.includes(value) ? data.flagged.filter((id) => id !== value) : [...data.flagged, value];
		});
		render();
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
		const text = await file.text();
		state = await importStudy(text);
		const data = JSON.parse(text);
		if (data.course !== void 0) course = await changeCourse((base) => {
			const merged = mergeCourse(base, validateCourse(data.course));
			base.read = merged.read;
			base.mastered = merged.mastered;
			base.flagged = merged.flagged;
			base.notes = merged.notes;
		});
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
