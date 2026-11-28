'use strict';

const questions = [
  {
    id: 'readiness',
    topic: '探针与端点',
    title: 'Pod 在运行，Service 为什么没有可用后端？',
    scenario: '上线后，checkout Service 无法转发请求。它只向就绪端点发送常规流量。',
    evidence: [
      'Pod 为 Running，但 READY 为 0/1，重启次数为 0。',
      'EndpointSlice 列出了 Pod IP，但 conditions.ready 为 false。',
      '同一端口上，readiness probe 请求 /ready 返回 HTTP 503，/live 返回 HTTP 200。',
    ],
    prompt: '下一步最应该做什么？',
    options: [
      '提高 liveness probe 的失败阈值，等待端点恢复。',
      '检查 /ready 和应用日志，修复导致 503 的问题，再确认端点变为就绪。',
      '更改 Service 的 targetPort，让 Pod 就绪。',
      '把 readiness probe 改为请求已返回 200 的 /live。',
    ],
    answer: 'B',
    explanation: 'Running 描述 Pod 的运行阶段。Readiness 检测应用能否接收流量，失败时普通 Service 会跳过该端点。Liveness 用于决定是否重启容器。用 /live 代替 /ready 可能让尚未完成初始化的 Pod 提前接流量。',
    steps: [
      { command: 'kubectl -n academy describe pod checkout-demo', detail: '核对探针的路径、端口和失败事件。' },
      { command: 'kubectl -n academy logs checkout-demo -c checkout', detail: '检查初始化、依赖或配置错误，修复实际导致 /ready 返回 503 的问题。' },
      { command: 'kubectl -n academy get endpointslice -l kubernetes.io/service-name=checkout -o yaml', detail: '确认预期端点的 conditions.ready 为 true，再复测 Service。' },
    ],
  },
  {
    id: 'container-start',
    topic: '容器启动失败',
    title: '容器刚启动就反复退出，先查什么？',
    scenario: 'payments Deployment 发布后，新 Pod 不断重启，旧版本仍能接流量。',
    evidence: [
      '容器状态为 Waiting，原因是 CrashLoopBackOff，重启次数持续增加。',
      'Last State 为 Terminated，Reason 为 Error，Exit Code 为 1。',
      '事件显示镜像已拉取、容器已启动，随后出现 Back-off restarting failed container。',
    ],
    prompt: '哪个动作最有可能找到这次退出的直接原因？',
    options: [
      '检查镜像拉取凭证并重新拉取镜像。',
      '修改 Service 的 selector，把新 Pod 加入流量。',
      '删除新 Pod 并等控制器重建，再看重启次数。',
      '查看同一 Pod 上一次已退出容器的日志，结合终止状态和事件定位原因。',
    ],
    answer: 'D',
    explanation: 'CrashLoopBackOff 表示 kubelet 正在延迟下次重启。退出码 1 只能说明程序失败，上一实例的日志可能给出启动参数、环境变量或配置错误。已有证据表明镜像拉取和容器创建成功。删除 Pod 可能丢掉上一实例的日志。',
    steps: [
      { command: 'kubectl -n academy logs payments-demo -c payments --previous', detail: '先保留上一次终止实例的日志。' },
      { command: 'kubectl -n academy describe pod payments-demo', detail: '结合退出状态、事件和日志定位原因。例如日志若报缺少配置项，再核对 Deployment 的参数和配置引用。' },
      { command: 'kubectl -n academy rollout status deployment/payments', detail: '修复并发布后，确认 Deployment 就绪，且新 Pod 的重启次数不再增长。' },
    ],
  },
  {
    id: 'service-routing',
    topic: 'Service 转发',
    title: '同一个 Pod 可以直连，为什么 Service 连不上？',
    scenario: '从同一个诊断 Pod 测试 inventory，直连后端成功，通过 Service 访问失败。',
    evidence: [
      'inventory Service 的 DNS 解析正常。访问 Service 的 80 端口时，连接被拒绝。',
      'EndpointSlice 中的后端 IP 正确且 ready 为 true，但端点端口为 8080。',
      '应用实际监听 9090，直连 Pod IP 的 9090 端口返回 HTTP 200。',
    ],
    prompt: '客户端必须继续使用 Service 的 80 端口。应修正哪项配置？',
    options: [
      '保留 Service 的 port: 80，把 targetPort 改为 9090。',
      '把 Service 的 port 改为 9090，保留 targetPort: 8080。',
      '把 Deployment 中的 containerPort 声明改为 8080。',
      '重启 CoreDNS，让 Service 域名解析到 Pod 的 9090 端口。',
    ],
    answer: 'A',
    explanation: 'Service 的 port 是客户端访问的端口，targetPort 决定转发到后端的端口。当前端点就绪且选中了正确的 Pod，转发失败是因为目标 8080 与实际监听的 9090 不一致。修改 containerPort 声明不会改变进程监听端口。',
    steps: [
      { command: 'kubectl -n academy get service inventory -o yaml', detail: '确定 port 和 targetPort 的映射，核对 EndpointSlice 端口和应用实际监听端口。' },
      { command: 'kubectl -n academy get endpointslice -l kubernetes.io/service-name=inventory -o yaml', detail: '在发布配置中把 targetPort 改为 9090 并发布后，确认端点端口更新。' },
      { command: 'kubectl -n academy exec toolbox -- curl -fsS http://inventory:80/', detail: '从已有的诊断 Pod 验证客户端仍能通过 Service 的 80 端口访问。' },
    ],
  },
];
