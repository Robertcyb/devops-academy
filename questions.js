// src/questions.ts
var topics = [
	"Linux",
	"Kubernetes",
	"CI/CD"
];
var letters = [
	"A",
	"B",
	"C",
	"D"
];
var linux = (question) => ({
	...question,
	topic: "Linux",
	revision: 1
});
var kubernetes = (question) => ({
	...question,
	topic: "Kubernetes",
	revision: 1
});
var cicd = (question) => ({
	...question,
	topic: "CI/CD",
	revision: 1
});
var initialQuestions = [
	linux({
		id: "linux-permissions",
		difficulty: "基础",
		title: "读懂 640 文件权限",
		prompt: "普通文件的所有者和组分别为 deploy 与 ops。执行 chmod 640 后，普通用户权限如何分配？",
		options: [
			"所有者可读写，组可读，其他用户无权限",
			"所有者可读写执行，组可读，其他用户无权限",
			"所有者可读，组可读写，其他用户无权限",
			"所有者可读写，组可执行，其他用户可读"
		],
		answer: "A",
		explanation: "数字模式的三位分别表示所有者、组和其他用户。每位按读 4、写 2、执行 1 求和。6 是读写，4 是只读，0 表示无权限。",
		misconception: "文件本身可读还不够。使用完整路径读取时，调用者也需要对每一级目录拥有搜索权限。另需注意 ACL 等访问控制。",
		application: "检查文件属主、属组及目录路径权限，再决定是否只给运维组读取权限。",
		commands: ["ls -l /etc/myapp/config.yml", "namei -l /etc/myapp/config.yml"],
		reference: ["GNU Coreutils · Numeric Modes", "https://www.gnu.org/software/coreutils/manual/html_node/Numeric-Modes.html"]
	}),
	linux({
		id: "linux-listeners",
		difficulty: "基础",
		title: "查找实际监听端口",
		prompt: "你需要在 Linux 上确认哪个进程正在监听 TCP 8080。哪个动作最直接？",
		options: [
			"使用 df 查看磁盘",
			"使用 ps 检索命令行中的 8080",
			"使用 ss 查看监听 socket 和关联进程",
			"使用 ping 检测目标主机"
		],
		answer: "C",
		explanation: "ss 的 -l 选择监听 socket，-t 选择 TCP，-n 避免服务名转换，-p 输出关联进程。查看其他用户的进程信息可能需要管理员权限。",
		misconception: "进程命令行未必包含端口号。进程存在或 ICMP 可达也无法证明目标端口正在监听。",
		application: "同时核对本地地址。仅绑定 127.0.0.1 的服务无法直接接受其他设备连接。",
		commands: ["sudo ss -ltnp 'sport = :8080'"],
		reference: ["Linux man-pages · ss(8)", "https://man7.org/linux/man-pages/man8/ss.8.html"]
	}),
	linux({
		id: "linux-service-logs",
		difficulty: "基础",
		title: "读取 systemd 单元日志",
		prompt: "api.service 重启后立刻退出。怎样查看本次开机里这个单元最近的日志？",
		options: [
			"journalctl -k -n 50",
			"journalctl -b -u api.service -n 50",
			"systemctl list-units --all",
			"dmesg -T | tail -50"
		],
		answer: "B",
		explanation: "journalctl 的 -b 选择当前启动，-u 按 systemd 单元筛选，-n 限制最近条数。结合 systemctl status 可以看到单元状态和最近退出结果。",
		misconception: "dmesg 和 journalctl -k 着重于内核消息，无法替代应用的标准输出和错误日志。",
		application: "先用状态和日志定位退出原因，确认部署配置后再尝试重启。",
		commands: ["systemctl status api.service", "journalctl -b -u api.service -n 50"],
		reference: ["systemd · journalctl", "https://www.freedesktop.org/software/systemd/man/latest/journalctl.html"]
	}),
	linux({
		id: "linux-inodes",
		difficulty: "中级",
		title: "磁盘有空间却无法创建文件",
		prompt: "创建文件返回 ENOSPC，df -h 显示目标文件系统还有空间。进一步发现目录里有几百万个很小的文件。优先检查什么？",
		options: [
			"目标文件系统的 inode 使用率",
			"CPU 软中断计数",
			"网卡丢包计数",
			"该目录所在磁盘的总容量"
		],
		answer: "A",
		explanation: "有固定 inode 预算的文件系统可能先用完 inode。每个新建的普通文件通常需要一个 inode，因此字节容量充足也可能无法创建文件。",
		misconception: "按目录占用的字节大小排序可能掩盖大量小文件。还要确认命令检查的是发生故障的挂载点。",
		application: "检查目标路径并找出小文件数量异常增长的目录，再核对保留策略。",
		commands: ["df -h /var/spool/myapp", "df -i /var/spool/myapp"],
		reference: ["GNU Coreutils · df invocation", "https://www.gnu.org/software/coreutils/manual/html_node/df-invocation.html"]
	}),
	linux({
		id: "linux-memory",
		difficulty: "中级",
		title: "判断内存是否真的紧张",
		prompt: "free 输出的 free 很低，但 available 仍有数 GB，也未见明显交换活动。应优先如何解读？",
		options: [
			"只要 free 低就应清理 page cache",
			"忽略 available，只检查 swap 总容量",
			"available 是不用交换即可供新应用使用的估计值，应结合压力信号判断",
			"看 buff/cache 的值即可准确得出剩余内存"
		],
		answer: "C",
		explanation: "Linux 利用空闲内存缓存文件。MemAvailable 考虑可回收页、缓存和保留量，比单看 MemFree 更适合粗略判断可用内存。",
		misconception: "缓存全部可立即回收、或 available 是硬性保证，这两种理解都不成立。",
		application: "结合 vmstat 的 si/so、内存压力及容器自身限制核实，避免为了提高 free 人为清缓存。",
		commands: [
			"free -h",
			"vmstat 1 5",
			"cat /proc/pressure/memory"
		],
		reference: ["Linux man-pages · proc_meminfo(5)", "https://man7.org/linux/man-pages/man5/proc_meminfo.5.html"]
	}),
	kubernetes({
		id: "readiness",
		difficulty: "中级",
		title: "Pod 在运行，Service 无可用后端",
		prompt: "上线后 checkout 的 Pod 为 Running、Ready 0/1，重启次数为 0。EndpointSlice 为 ready=false，/ready 返回 503，/live 返回 200。下一步做什么？",
		options: [
			"提高 liveness 失败阈值",
			"检查 /ready 和日志，修复导致 503 的问题并验证端点",
			"改 Service 的 targetPort 让 Pod 就绪",
			"改用 /live 作为 readiness 探针"
		],
		answer: "B",
		explanation: "Running 是生命周期阶段。Readiness 控制 Pod 是否可接常规 Service 流量。这里 kubelet 已探测到应用返回 503，对应 EndpointSlice 的 ready=false。",
		misconception: "Liveness 服务于重启判定。用 /live 代替 readiness 可能让还未准备好的实例接收请求。",
		application: "查探针配置、503 对应的应用日志和依赖状态。修复后验证端点就绪并重试请求。",
		commands: [
			"kubectl -n academy describe pod checkout-demo",
			"kubectl -n academy logs checkout-demo -c checkout",
			"kubectl -n academy get endpointslice -l kubernetes.io/service-name=checkout -o yaml"
		],
		reference: ["Kubernetes · Liveness, Readiness, and Startup Probes", "https://kubernetes.io/docs/concepts/workloads/pods/probes/"]
	}),
	kubernetes({
		id: "container-start",
		difficulty: "场景排障",
		title: "容器刚启动就反复退出",
		prompt: "payments 新 Pod 的容器反复进入 CrashLoopBackOff。镜像拉取成功，上一次容器终止状态为 Error、退出码 1。先查什么？",
		options: [
			"重新配置镜像拉取凭证",
			"改 Service selector",
			"删除 Pod 后观察",
			"获取同一 Pod 中上一实例的日志和终止状态"
		],
		answer: "D",
		explanation: "CrashLoopBackOff 表示 kubelet 正在延后下一次重启。退出码 1 只能说明失败。上一实例的日志通常更靠近启动失败点。",
		misconception: "CrashLoopBackOff 不是镜像拉取失败。删除现有 Pod 还可能丢掉上一实例日志。",
		application: "保存上一实例日志，结合事件确认是参数、配置或依赖问题。修复并观测 rollout 和重启次数。",
		commands: [
			"kubectl -n academy logs payments-demo -c payments --previous",
			"kubectl -n academy describe pod payments-demo",
			"kubectl -n academy rollout status deployment/payments"
		],
		reference: ["Kubernetes · Debug Running Pods", "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/"]
	}),
	kubernetes({
		id: "service-routing",
		difficulty: "场景排障",
		title: "Pod 直连成功，Service 连不上",
		prompt: "inventory:80 连接被拒绝。DNS 正常、端点 IP 正确且就绪，EndpointSlice 端口为 8080。同一个诊断 Pod 直连后端 IP:9090 返回 200。客户端必须保留 80，应改什么？",
		options: [
			"保留 port 80，把 targetPort 改为 9090",
			"把 port 改为 9090，保留 targetPort 8080",
			"只把 containerPort 声明成 8080",
			"重启 CoreDNS"
		],
		answer: "A",
		explanation: "port 是客户端访问的 Service 端口，targetPort 决定后端接收流量的端口。现有转发目标 8080 与真实监听端口 9090 不一致。",
		misconception: "containerPort 声明不会让应用进程更换监听端口。解析成功也不代表转发目标正确。",
		application: "核对 Service 与 EndpointSlice 的端口映射，通过发布配置修复后从原诊断点复测。",
		commands: [
			"kubectl -n academy get service inventory -o yaml",
			"kubectl -n academy get endpointslice -l kubernetes.io/service-name=inventory -o yaml",
			"kubectl -n academy exec toolbox -- curl -fsS http://inventory:80/"
		],
		reference: ["Kubernetes · Service", "https://kubernetes.io/docs/concepts/services-networking/service/"]
	}),
	kubernetes({
		id: "k8s-namespaces",
		difficulty: "基础",
		title: "查找其他命名空间中的 Pod",
		prompt: "当前上下文默认使用 default。你知道 checkout 运行在 academy，想只列出 academy 中的 Pod。执行哪条命令？",
		options: [
			"kubectl get pods -A",
			"kubectl get pods -l namespace=academy",
			"kubectl get namespace academy",
			"kubectl -n academy get pods"
		],
		answer: "D",
		explanation: "Pod 是命名空间资源。-n 为本次请求指定命名空间，-A 列出所有命名空间下有权读取的匹配资源。",
		misconception: "命名空间不是自动赋予 Pod 的普通 namespace 标签。标签选择器也不能替代命名空间过滤。",
		application: "排障时显式指定命名空间和必要时的上下文，减少误查其他环境。",
		commands: ["kubectl config current-context", "kubectl -n academy get pods"],
		reference: ["Kubernetes · Namespaces", "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/"]
	}),
	kubernetes({
		id: "k8s-requests",
		difficulty: "基础",
		title: "资源 request 与 limit 的作用",
		prompt: "Pod 的 CPU request 为 250m，limit 为 500m。调度器主要用哪个值来判断节点是否有足够可分配 CPU？",
		options: [
			"250m 的 request",
			"500m 的 limit",
			"最近五分钟平均 CPU",
			"节点的空闲内存"
		],
		answer: "A",
		explanation: "调度器根据容器的 requests 和节点已分配的 requests 判断可否放置。CPU limit 则用于运行时约束，超过时可能被节流。",
		misconception: "观测到节点 CPU 很空不代表还可调度。已申请但暂未实际使用的份额仍参与调度。",
		application: "出现 Insufficient cpu 时，先核对 Pod 声明和节点已分配资源，再基于观测调整。",
		commands: ["kubectl -n academy describe pod checkout-demo", "kubectl describe node <node>"],
		reference: ["Kubernetes · Resource Management for Pods and Containers", "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"]
	}),
	cicd({
		id: "ci-job-steps",
		difficulty: "基础",
		title: "让测试通过后才开始部署",
		prompt: "GitHub Actions 的 test 和 deploy 写在同一工作流的两个 job 中。怎样确保只在 test 成功后才运行 deploy？",
		options: [
			"在 YAML 中把 deploy 写到最后",
			"在 deploy job 上声明 needs: test",
			"给两个 job 使用同一个 runner 标签",
			"把 deploy job 的名字改为 after-test"
		],
		answer: "B",
		explanation: "相互独立的 jobs 默认可以并行执行。needs 声明 job 级依赖。默认情况下依赖失败或被跳过，下游 job 不会继续运行。",
		misconception: "YAML 中的书写顺序不会串行化 jobs。也不要给这种部署门槛随意加 always()。",
		application: "先从 Actions 图确认依赖关系，再验证 test 失败时 deploy 未执行。",
		commands: [
			"jobs:",
			"  deploy:",
			"    needs: test"
		],
		reference: ["GitHub Actions · jobs.<job_id>.needs", "https://docs.github.com/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_idneeds"]
	}),
	cicd({
		id: "ci-artifacts",
		difficulty: "基础",
		title: "让下游拿到同一份构建产物",
		prompt: "build job 生成前端 dist，后续验证 job 在另一个 runner 上运行。如何让它验证 build 生成的同一份产物？",
		options: [
			"把 dist 作为工作流 artifact 上传并在下游下载",
			"在下游假定前一 job 的工作目录仍存在",
			"只用依赖缓存来共享 dist",
			"在下游从分支最新状态重新构建"
		],
		answer: "A",
		explanation: "Artifact 用于在 jobs 之间传递并保留特定运行的文件。下游验证对应构建的产物，可以避免因环境或源码变化验证了不同内容。",
		misconception: "依赖缓存用于加速重复下载，会受缓存键和失效策略影响，不能替代构建产物的传递。",
		application: "给产物使用固定且可区分的名称，下游通过 needs 等待构建并下载同一运行的产物。",
		commands: ["actions/upload-artifact", "actions/download-artifact"],
		reference: ["GitHub Actions · Store and share data with workflow artifacts", "https://docs.github.com/actions/using-workflows/storing-workflow-data-as-artifacts"]
	}),
	cicd({
		id: "ci-lockfile",
		difficulty: "基础",
		title: "在 CI 中使用锁定依赖",
		prompt: "仓库提交了 package-lock.json。你希望 CI 安装严格使用锁文件，同时在 package.json 与锁文件不一致时失败。使用哪个命令？",
		options: [
			"npm install --package-lock-only",
			"npm update",
			"npm ci",
			"npm install --force"
		],
		answer: "C",
		explanation: "npm ci 要求存在锁文件，发现依赖定义不一致时退出，并在安装前清理已有 node_modules。它不会更新锁文件。",
		misconception: "锁文件主要约束包版本，Node/npm 版本、安装参数和系统依赖仍可能导致环境差异。",
		application: "提交正确的锁文件和影响安装的项目级 npm 配置，固定 CI 与本地使用的 Node 版本。",
		commands: ["node --version", "npm ci"],
		reference: ["npm CLI · npm ci", "https://docs.npmjs.com/cli/commands/npm-ci"]
	}),
	cicd({
		id: "ci-cache-key",
		difficulty: "中级",
		title: "让依赖缓存随锁文件失效",
		prompt: "多个 Node 项目共享 GitHub Actions 的依赖下载缓存。怎样减少不同系统或依赖版本误命中同一主缓存？",
		options: [
			"每次只用固定键 npm",
			"用运行 ID 作唯一键",
			"只按执行日期作键",
			"缓存键包含操作系统与 package-lock.json 的哈希"
		],
		answer: "D",
		explanation: "锁文件变化会改变 hashFiles 的结果，使新依赖状态使用新键。系统差异通过 runner.os 区分。仍应通过 npm ci 安装和验证依赖。",
		misconception: "每次运行唯一键基本无法复用。固定键或无区分前缀会被不合适的旧缓存命中。",
		application: "观察缓存命中日志，修改锁文件后确认主键变化。把缓存 miss 当正常情况处理。",
		commands: ["key: npm-${{ runner.os }}-${{ hashFiles('**/package-lock.json') }}"],
		reference: ["GitHub Actions · Dependency caching reference", "https://docs.github.com/actions/reference/workflows-and-actions/dependency-caching"]
	}),
	cicd({
		id: "ci-digest",
		difficulty: "中级",
		title: "保证测试和上线使用同一镜像",
		prompt: "测试通过后，latest 标签可能在发布前被另一个构建覆盖。怎样在部署时定位同一份镜像？",
		options: [
			"在部署中引用构建返回的镜像 digest",
			"部署时重新拉取 latest",
			"部署时按当前分支重建一个同名标签",
			"把 imagePullPolicy 设为 Never"
		],
		answer: "A",
		explanation: "镜像摘要标识内容。把构建产物的 digest 从测试阶段传给部署阶段，可以锁定相同的镜像索引或清单。",
		misconception: "标签名称可以重用。节点拉取策略只改变拉取行为，无法把可变标签变为内容标识。多架构镜像还应确保测试覆盖目标平台。",
		application: "记录构建输出的摘要，在部署声明中引用它，并与实际 Pod 的 imageID 核对。",
		commands: ["image: registry.example/app@sha256:<digest>", "kubectl -n academy get pod app-demo -o jsonpath=\"{.status.containerStatuses[0].imageID}\""],
		reference: ["Kubernetes · Images", "https://kubernetes.io/docs/concepts/containers/images/"]
	})
];
var remainingQuestions = [
	linux({
		id: "linux-signal",
		difficulty: "中级",
		title: "先停止服务，再决定是否强杀",
		prompt: "一个由 systemd 管理的服务需要停止。希望先让进程有机会保存数据、释放资源。应怎样操作？",
		options: [
			"直接向任意子进程发送 SIGKILL",
			"用 systemctl stop，查看单元配置和退出结果",
			"先发送 SIGSTOP，再等待进程自行退出",
			"修改进程的 nice 优先级"
		],
		answer: "B",
		explanation: "正常停止由 systemd 按单元配置执行。常见默认信号是 SIGTERM，应用可捕获它并清理。超时后是否强制终止以及信号作用范围由单元规则决定。",
		misconception: "SIGKILL 不能被捕获或忽略，应用无法用它触发正常清理。SIGSTOP 只是暂停执行。",
		application: "用 systemctl show 查看 KillMode、KillSignal 和停止超时，再通过状态与日志确认停机。",
		commands: ["systemctl show api.service -p KillMode -p KillSignal -p TimeoutStopUSec", "systemctl status api.service"],
		reference: ["systemd · systemd.kill", "https://www.freedesktop.org/software/systemd/man/latest/systemd.kill.html"]
	}),
	linux({
		id: "linux-shell-pipefail",
		difficulty: "中级",
		title: "检测管道前段失败",
		prompt: "Bash 执行 producer | tee build.log 时 producer 失败，tee 成功，脚本最后报告管道成功。怎样让管道返回非零？",
		options: [
			"为 tee 加 -a",
			"在 Bash 启用 set -o pipefail",
			"把 | 改为 ||",
			"在命令前加 nohup"
		],
		answer: "B",
		explanation: "Bash 默认以最后一个命令的退出状态作为管道状态。pipefail 开启时，管道返回最靠右的非零退出状态，全部成功才返回 0。",
		misconception: "只加 set -e 并不改变 Bash 计算整个管道退出状态的规则。pipefail 是 shell 选项，应确认脚本确实由支持它的 shell 执行。",
		application: "在带日志分流的构建脚本中启用 pipefail，并用会主动失败的测试确认 CI 被阻断。",
		commands: [
			"set -o pipefail",
			"(exit 7) | cat",
			"echo \"$?\""
		],
		reference: ["GNU Bash Manual · Pipelines", "https://www.gnu.org/software/bash/manual/html_node/Pipelines.html"]
	}),
	linux({
		id: "linux-traverse",
		difficulty: "中级",
		title: "目录权限里的执行位",
		prompt: "ops 组在目录 reports 上只有读权限。已知目录中的 report.txt 对该组可读。要打开已知文件名，还缺哪项权限？",
		options: [
			"给普通文件加执行位",
			"给目录加组写权限",
			"给目录加组搜索权限（执行位）",
			"给父目录加 sticky bit"
		],
		answer: "C",
		explanation: "目录的执行位用于搜索和穿越目录条目。读取一个已知路径需要能够穿越路径上的目录，并拥有目标文件的读取权限。",
		misconception: "列出目录中的文件名与读取这些文件是不同操作。目录读权限不能代替搜索权限。",
		application: "用 namei 列出路径各层权限，核对调用进程所属组，按最小权限修复阻断层。",
		commands: ["id", "namei -l /srv/reports/report.txt"],
		reference: ["Linux man-pages · path_resolution(7)", "https://man7.org/linux/man-pages/man7/path_resolution.7.html"]
	}),
	linux({
		id: "linux-unlinked-logs",
		difficulty: "场景排障",
		title: "删除大日志后磁盘仍满",
		prompt: "删除一个 20 GB 日志后，du 统计下降，df 对同一挂载点的已用空间几乎不变，日志进程仍运行。优先核实什么？",
		options: [
			"查是否还有进程通过文件描述符持有已删除日志",
			"先同步硬件时钟",
			"执行 chmod 让空间回收",
			"把文件系统重新格式化"
		],
		answer: "A",
		explanation: "unlink 删除路径名。最后一个链接消失时，如果仍有打开的文件描述符，文件会继续占用存储，直到最后一个引用关闭。",
		misconception: "按路径运行 du 看不到这些已取消链接的文件。重复删除同名路径无法关闭旧描述符。",
		application: "先定位持有描述符的进程。按服务文档触发日志重开，或在受控窗口重启服务，再核对 df。",
		commands: ["df -h /var/log", "sudo lsof +L1"],
		reference: ["Linux man-pages · unlink(2)", "https://man7.org/linux/man-pages/man2/unlink.2.html"]
	}),
	linux({
		id: "linux-bind-loopback",
		difficulty: "场景排障",
		title: "本机能访问，其他主机连接失败",
		prompt: "应用在本机 curl 127.0.0.1:8080 返回 200，同网段客户端访问主机 IP:8080 失败。ss 显示只有 127.0.0.1:8080 在监听。最先验证什么？",
		options: [
			"扩大 TCP 重传超时",
			"只修改 DNS TTL",
			"先将网卡混杂模式打开",
			"确认应用需要对外服务，再检查绑定地址及访问控制"
		],
		answer: "D",
		explanation: "IPv4 127.0.0.1 是回环地址，监听这个地址只接受发往本机回环接口的连接。对外提供服务时应绑定经授权的具体接口地址或由代理转发。",
		misconception: "本机健康检查成功只能证明对应地址上的服务可用。不应为了试通而关闭防火墙或把服务绑定到所有接口。",
		application: "核对已批准的监听范围。修改发布配置后从同一客户端复测并检查防火墙规则是否符合预期。",
		commands: ["ss -ltn 'sport = :8080'", "ip -br addr"],
		reference: ["Linux man-pages · ip(7)", "https://man7.org/linux/man-pages/man7/ip.7.html"]
	}),
	kubernetes({
		id: "k8s-rollout",
		difficulty: "基础",
		title: "观察 Deployment 更新是否完成",
		prompt: "新镜像已提交到 Deployment 配置。哪条命令会持续显示 rollout 进度，直到完成或失败？",
		options: [
			"kubectl get nodes",
			"kubectl rollout history deployment/api",
			"kubectl rollout status deployment/api",
			"kubectl get service api"
		],
		answer: "C",
		explanation: "rollout status 默认监视最新 rollout，并报告进展及是否成功。可用 --timeout 限制命令等待时间。",
		misconception: "应用配置提交成功只是 API 请求成功。rollout history 主要用于查看历史修订，无法替代本次 rollout 状态。",
		application: "在部署验证阶段加入有限时长的 rollout 检查。失败时再查 Deployment 与 Pod 事件。",
		commands: ["kubectl -n academy rollout status deployment/api --timeout=2m"],
		reference: ["Kubernetes · kubectl rollout status", "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_status/"]
	}),
	kubernetes({
		id: "k8s-config-env",
		difficulty: "中级",
		title: "ConfigMap 环境变量变更未生效",
		prompt: "容器用 env.valueFrom.configMapKeyRef 读取配置。修改 ConfigMap 后，旧 Pod 仍使用旧值。怎样让它读取新值？",
		options: [
			"等待 kubelet 自动刷新容器进程的环境变量",
			"让 Deployment 按发布流程创建新 Pod",
			"修改 Service port",
			"刷新 CoreDNS 缓存"
		],
		answer: "B",
		explanation: "从 ConfigMap 注入的环境变量在容器启动时设置。现有容器中的环境变量不会随 ConfigMap 自动更新，需要新容器读取配置。",
		misconception: "将 ConfigMap 作为常规卷挂载时文件可能更新，环境变量注入以及 subPath 挂载不能套用同样行为。",
		application: "核对配置变更和 Deployment 的引用，在可用性约束下滚动更新，再从应用可观测信号确认生效。",
		commands: ["kubectl -n academy describe deployment api", "kubectl -n academy rollout status deployment/api"],
		reference: ["Kubernetes · ConfigMaps", "https://kubernetes.io/docs/concepts/configuration/configmap/"]
	}),
	kubernetes({
		id: "k8s-startup-probe",
		difficulty: "中级",
		title: "慢启动容器避免被提前重启",
		prompt: "应用冷启动约 90 秒，稳定运行后希望继续用较短的 liveness 检测周期。应加什么配置？",
		options: [
			"增大 Service targetPort",
			"关闭 readiness 保证所有实例立即接流量",
			"使用 startup probe 并为启动留出足够失败预算",
			"将 Pod restartPolicy 改为 Never"
		],
		answer: "C",
		explanation: "startup probe 成功之前，kubelet 暂不执行 liveness 和 readiness。启动探针可以给冷启动留出时间，同时保留稳定运行阶段的检测节奏。",
		misconception: "readiness 失败一般只影响接流量。移除 liveness 也会失去对已经启动但卡死实例的重启检查。",
		application: "根据实际启动耗时设计 periodSeconds 与 failureThreshold，并用最慢的正常冷启动验证。",
		commands: ["kubectl -n academy describe pod api-demo", "kubectl -n academy get deployment api -o yaml"],
		reference: ["Kubernetes · Configure Probes", "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"]
	}),
	kubernetes({
		id: "k8s-disruption-budget",
		difficulty: "中级",
		title: "维护时理解 PodDisruptionBudget",
		prompt: "一个应用有三个健康副本，PDB 的 minAvailable 为 2。在一次正常的 Eviction API 驱逐后，另一个节点想立刻驱逐第二个副本。通常会怎样？",
		options: [
			"在替代副本就绪前，第二次自愿驱逐会受预算限制",
			"PDB 允许任意数量的并发驱逐",
			"PDB 自动为应用再创建两个副本",
			"PDB 拒绝所有 Pod 事故，包括节点突然断电"
		],
		answer: "A",
		explanation: "PDB 限制遵守 Eviction API 的自愿中断数量。第一次驱逐后只剩两健康副本时，根据这个预算通常不能再驱逐一个。",
		misconception: "PDB 不直接处理非自愿中断，也不能替代 Deployment 自己的滚动更新可用性配置。",
		application: "节点维护前核对 PDB 的 ALLOWED DISRUPTIONS、剩余容量和副本接流量状态。",
		commands: ["kubectl -n academy get pdb", "kubectl -n academy get pods -o wide"],
		reference: ["Kubernetes · Disruptions", "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/"]
	}),
	kubernetes({
		id: "k8s-node-affinity",
		difficulty: "中级",
		title: "节点亲和性的硬条件与偏好",
		prompt: "希望优先把批处理放在带 storage=ssd 标签的节点上。没有该类节点时，允许其他合适节点运行。使用哪种配置？",
		options: [
			"nodeSelector: storage=ssd",
			"requiredDuringSchedulingIgnoredDuringExecution",
			"把 tolerations 当作节点标签选择器",
			"preferredDuringSchedulingIgnoredDuringExecution"
		],
		answer: "D",
		explanation: "preferred 节点亲和性给满足条件的候选节点加分，仍允许调度到其他满足硬约束的节点。",
		misconception: "nodeSelector 和 required 亲和性是硬约束。容忍污点只是允许放置，不要求调度器选择该节点。",
		application: "检查节点标签、Pod 约束和 FailedScheduling 事件，区分偏好未满足与硬约束阻止调度。",
		commands: ["kubectl get nodes -L storage", "kubectl -n academy describe pod batch-demo"],
		reference: ["Kubernetes · Assigning Pods to Nodes", "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/"]
	}),
	cicd({
		id: "ci-concurrency",
		difficulty: "中级",
		title: "避免两个任务同时改生产环境",
		prompt: "两个 GitHub Actions 工作流都可能发布同一个生产环境。生产发布允许排队，但不希望新任务取消正在执行的部署。应做什么？",
		options: [
			"给部署 jobs 使用相同 concurrency group，保持 cancel-in-progress 为 false",
			"给每次部署使用不同 concurrency group",
			"让它们共享 runner 标签但不加并发控制",
			"使用相同的 artifact 名称来加锁"
		],
		answer: "A",
		explanation: "同仓库相同 concurrency group 可限制同组并行运行。cancel-in-progress: false 保留正在运行的任务，等待任务数量与排序取决于配置。",
		misconception: "默认等待处理不等于无限 FIFO。若需要保留多个待发布任务，应核对 GitHub 的排队策略，不能假设每次触发都会发布。",
		application: "统一生产分组名，验证第二次触发在第一次部署期间不会同时执行或取消它。",
		commands: [
			"concurrency:",
			"  group: deploy-production",
			"  cancel-in-progress: false"
		],
		reference: ["GitHub Actions · Control workflow concurrency", "https://docs.github.com/actions/using-jobs/using-concurrency"]
	}),
	cicd({
		id: "ci-env-gate",
		difficulty: "中级",
		title: "审批通过后才使用生产密钥",
		prompt: "GitHub 仓库当前计划和可见性支持环境必需审阅者。你已设生产环境密钥，怎样让部署先经过指定人员审批？",
		options: [
			"在 deploy 步骤打印密钥以便审核",
			"把每次部署脚本放在 PR 评论里",
			"给部署 job 声明 production environment 并配置保护规则",
			"将仓库全部密钥复制到测试环境"
		],
		answer: "C",
		explanation: "部署 job 引用 environment 后需满足该环境的保护规则。配置了必需审阅者时，审批通过前该 job 无法访问环境密钥。",
		misconception: "仓库级 secrets 不会自动变成环境密钥。把同一凭据留在仓库级可能让其他有权限的 job 提前取到。",
		application: "将生产凭据只放到 production environment，创建一次测试部署验证等待审批的状态。",
		commands: [
			"jobs:",
			"  deploy:",
			"    environment: production"
		],
		reference: ["GitHub Actions · Managing environments for deployment", "https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments"]
	}),
	cicd({
		id: "ci-docker-context",
		difficulty: "中级",
		title: "Docker 构建中 COPY 找不到文件",
		prompt: "Dockerfile 位于 docker/，你运行 docker build -f docker/Dockerfile docker/。Dockerfile 的 COPY package.json ./ 报文件不存在，文件在仓库根目录。怎么处理？",
		options: [
			"用仓库根目录作构建上下文，保留 -f 指定 Dockerfile",
			"用 COPY ../package.json 读取上下文外的父目录",
			"把 WORKDIR 改成宿主机仓库路径",
			"用 --no-cache 让构建器自动扩大上下文"
		],
		answer: "A",
		explanation: "Docker 构建命令的最后一个位置参数决定上下文。普通 COPY 的本地源相对于上下文。-f 只选择 Dockerfile。",
		misconception: "指定 Dockerfile 所在路径不会自动改上下文。如果正确的上下文仍缺文件，还要排查 .dockerignore。",
		application: "在仓库根目录执行构建，核对 .dockerignore 只把必须文件传给构建器。",
		commands: ["docker build -f docker/Dockerfile .", "cat .dockerignore"],
		reference: ["Docker · Build context", "https://docs.docker.com/build/concepts/context/"]
	}),
	cicd({
		id: "ci-rollback-image",
		difficulty: "场景排障",
		title: "新版本失败时回到已验证镜像",
		prompt: "新版本发布后错误率激增，前一版镜像摘要已记录且仍在仓库，数据库变更已确认向后兼容。哪个方案最能确定恢复此前的镜像？",
		options: [
			"从旧分支 HEAD 临时重建同名标签",
			"把部署清单的镜像固定回已验证的旧摘要，检查 rollout 及错误率",
			"把标签改成 latest 并强制拉取",
			"只重启 Pod，保留新版本部署声明"
		],
		answer: "B",
		explanation: "旧摘要引用已验证的镜像清单，回退部署声明可选择此前运行的镜像内容。回退后仍要检查就绪、错误率以及发布系统的期望配置。",
		misconception: "使用旧源码重建可能受基础镜像或依赖变化影响，未必能复现旧产物。仅重启只会按当前模板重建。",
		application: "核对回退前提、旧摘要和变更记录。变更声明配置后检查 rollout，并确认应用指标恢复。",
		commands: [
			"kubectl -n academy rollout history deployment/api",
			"kubectl -n academy rollout status deployment/api",
			"kubectl -n academy get deployment api -o jsonpath=\"{.spec.template.spec.containers[*].image}\""
		],
		reference: ["Kubernetes · Deployments", "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"]
	}),
	cicd({
		id: "ci-exit-status",
		difficulty: "场景排障",
		title: "测试日志显示失败，流水线却是绿色",
		prompt: "GitHub Actions 的测试命令返回非零，日志显示失败，但依赖它的部署仍执行。检查发现测试步骤设置了 continue-on-error: true。应先修什么？",
		options: [
			"将 deploy job 放在 YAML 文件第一行",
			"只把测试日志上传为 artifact",
			"在 deploy 增加 always()，让失败更容易检测",
			"移除必过测试的 continue-on-error 并验证部署因失败被跳过"
		],
		answer: "D",
		explanation: "步骤上的 continue-on-error 可使失败步骤不导致 job 失败。必过测试需要把真实失败传给依赖它的部署门槛。",
		misconception: "日志出现失败字样不会自动决定整个 job 的结论。命令退出码、继续执行设置和 job 条件都可能改变结果。",
		application: "让一个测试以已知方式失败，核对测试 job 结论与部署的 skipped 状态，然后恢复正常测试。",
		commands: ["gh run view <run-id> --json conclusion,jobs", "gh run view <run-id> --log-failed"],
		reference: ["GitHub Actions · Workflow syntax", "https://docs.github.com/actions/using-workflows/workflow-syntax-for-github-actions#jobsjob_idstepscontinue-on-error"]
	})
];
var questions = topics.flatMap((topic) => [...initialQuestions, ...remainingQuestions].filter((question) => question.topic === topic));
export { letters, questions, topics };
