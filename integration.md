Thorra Hub 是 Thorra 生态的核心应用聚合平台，包含三大板块：

- **DEX —— 基于 Uniswap v2 的 AMM 形态的去中心化交易所**
    - 采用 AMM（自动做市商）模型，首先实现 **Uniswap v2** 的恒定乘积流动性池（x·y=k）
- **Lending / Stablecoin —— 基于 Compound 的借贷协议与稳定币铸造（VVUSD，超额抵押稳定币 CDP 模型）**
    - 借贷部分参考 **Compound 协议**，用户可通过抵押资产进行借贷操作；

- [Swap]—— DEX 交易页面
- [Pools] —— DEX 流动性池管理
- [Markets] —— Lending 市场借贷总览与交互
- [VVUSD]—— Lending 稳定币（VVUSD）借贷交互
- Dashboard —— 用户的资产总览与管理中心，管理流动性，管理借贷资产

### Swap

**核心功能：代币交换**
- 选择代币、输入交易数量、设置滑点容忍度；
- 显示最佳交易路由，确保较低滑点与 Gas 成本；
- 一键完成交易。


### Pools

**核心功能：流动性池管理**
- **All Pools 信息展示**：列出所有池子及其基本参数（TVL、APR、Token Pair）。
- **添加 / 移除流动性**：用户可在已有池子中进行流动性增减。

### Markets

**核心功能：借贷市场**

- **市场全局情况**：展示所有支持资产的借贷市场参数（总存款、总借款、利率区间）。
- **单币种详情**：展示某一资产的 Supply/Borrow 情况及利率曲线。
- **用户操作**：支持 Supply、Withdraw、Borrow、Repay 四大操作，类似 Aave / Venus 的操作逻辑。

### Dashboard

**核心功能：用户资产总览与管理**

- **流动性资产管理**：查看自己提供的 LP 头寸，支持增减流动性、收取手续费；
- **借贷资产管理**：查看自己在 Lending 中的资产，选择是否设置为抵押物，监控健康因子。
- 提供用户全局资产状态（流动性 + 借贷）的统一看板。

---
部署信息

测试代币:
USDC: 0x119dc59D37542024F3Fe2AA67c540407002D73A9
DAI: 0xc0cd11179c82fBeE7be5545DBF8D52F33bf119eC
wETH: 0x4200000000000000000000000000000000000006

## DEX
swap Router: 0x9167e38D975f8A437a7C260Eb01cb0e39D60DF1e
swap Factory: 0xE1470deB450F37e430c054b3180cfAaCc9ba1014
wETH: 0x4200000000000000000000000000000000000006


##  Lending
核心合约:
  利率模型: 0x93bb92d0a3F425618E39b42737a6Bdb70bC75fAF
  价格预言机: 0x9Ec437Ac5A534A0169873917C86d04605f57cf83
  Comptroller (代理): 0x18b20EE05Dc8bf7a0d6bF9437626F0B1D0Baa302
  Comptroller (实现): 0x59321a8c2ED56073D8b8D04962985db4Be6353Fc

cTokens:
  cUSDC: 0x008963dC4fAC6dF263F1Bc6a459081Aa58E3c0A4
  cDAI: 0xc330D8065F024B1714Be74127eA9Db7561eA521d
  cETH: 0x4CD5834e55304f9da11abE907aaD02B4c7C04d48

部署在Base测试网： admin私钥： 0x9704175fc4045b70d8e89277b66ac417ac7e05a735ca1b484ab1c0266a494443

- USDC 价格验证: 1.0 USD
- DAI 价格验证: 1.0 USD
- ETH 价格验证: 2000.0 USD
- USDC 抵押因子验证: 0.75
- DAI 抵押因子验证: 0.75
- ETH 抵押因子验证: 0.75

Base 测试网
Base Sepolia Testnet
ChainID	Currency
84532(0x14a34)	ETH
Explorer Name	Explorer URL
basescan-sepolia	https://sepolia.basescan.org
basescout	https://base-sepolia.blockscout.com

Base Sepolia Testnet RPC URL List
Pause
Sorting
RPC Server Address	Height	Latency	Score	Privacy	
wss://base-sepolia-rpc.publicnode.com	35222837	0.283s		
https://base-sepolia-rpc.publicnode.com	35222837	0.313s		
Connect Wallet
https://base-sepolia.api.onfinality.io/public	35222837	0.342s		
Connect Wallet
https://base-sepolia.drpc.org	35222837	0.376s		
Connect Wallet
wss://base-sepolia.drpc.org	35222837	0.487s		
https://base-sepolia-public.nodies.app	35222837	0.492s		
Connect Wallet
https://sepolia.base.org	35222837	0.536s


pool 需求
ETH/USDC 0.0001:3
ETH/DAI 0.0001:3
USDC/DAI 10000:10000