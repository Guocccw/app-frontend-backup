# 登录业务逻辑规范

## 流程图描述

```
graph TD
    Start([小程序登录入口]) --> Scan{是否扫码}

    %% 扫码路径
    Scan -- 扫码 --> ScanFirst{是否首次进入该机构}
    ScanFirst -- 是 --> ScanNoAcc{该机构无账号}
    ScanFirst -- 否 --> ScanExistingAcc{非首次进入,已有账号}

    ScanNoAcc --> Register[输入登录信息, 自动注册/绑定, 进入首页]

    ScanFirst -- 该机构有账号 --> ScanBind[输入登录信息, 自动绑定, 进入首页]

    ScanExistingAcc -- 上次进入的是该机构 --> AutoLogin[自动登录, 进入首页]
    ScanExistingAcc -- 上次进入的其他机构 --> ScanBind

    %% 非扫码路径
    Scan -- 非扫码 --> NonScanFirst{是否首次进入该机构}
    NonScanFirst -- 是 --> NonScanCheck{账号检查}
    NonScanFirst -- 否 --> NonScanExistingAcc{非首次进入,已有账号}

    NonScanCheck -- 该机构有账号 --> ScanBind
    NonScanCheck -- 该机构无账号 --> PromptReg[提示需提前注册]

    NonScanExistingAcc -- 上次进入的是该机构 --> AutoLogin
    NonScanExistingAcc -- 上次进入的其他机构 --> ScanBind

    %% 特殊逻辑连线 (对应原图红/蓝/橙实线)
    style ScanBind fill:#f9f,stroke:#333
    style AutoLogin fill:#bbf,stroke:#333
```

## 核心逻辑约束

1. 扫码入口：支持自动注册。
2. 非扫码入口：严禁自动注册，若无账号必须提示“需提前注册”。
3. 机构切换：若当前机构与上次登录机构不一致，必须重新触发绑定流程。

A. 登录入口判断扫码进入：首次进入该机构： \* 若无账号 $\rightarrow$ 执行“注册+绑定+登录”。若已有账号 $\rightarrow$ 执行“绑定+登录”。非首次进入（已有账号）：若上次登录即为此机构 $\rightarrow$ 静默自动登录。若上次登录为其他机构 $\rightarrow$ 重新触发绑定流程后登录。非扫码进入（如搜索/点击）：首次进入该机构：若系统判定已有账号 $\rightarrow$ 执行“绑定+登录”。若系统判定无账号 $\rightarrow$ 拦截并提示“需提前注册”（关键区别点）。非首次进入（已有账号）：逻辑同“扫码进入”，根据上次登录机构决定是“静默登录”还是“重新绑定”。

B. 最终状态收敛
流程最终归纳为三个终点状态：

状态 1 (AutoLogin): 无感自动进入首页。

状态 2 (ManualEntry): 表单输入（注册/绑定）后进入首页。

状态 3 (Blocked): 报错提示，无法直接进入。

