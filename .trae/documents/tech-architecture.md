## 1. 架构设计

```mermaid
graph TB
    "前端 React SPA" --> "LocalStorage 数据层"
    "前端 React SPA" --> "状态管理 Zustand"
    "状态管理 Zustand" --> "LocalStorage 数据层"
    "前端 React SPA" --> "路由 React Router"
```

纯前端 SPA 应用，使用 LocalStorage 持久化数据，Zustand 管理全局状态，无需后端服务。

## 2. 技术说明

- **前端**：React@18 + TailwindCSS@3 + Vite
- **初始化工具**：Vite (npm create vite@latest)
- **后端**：无（纯前端，LocalStorage 模拟数据持久化）
- **数据库**：LocalStorage + 内存状态（Zustand persist）
- **路由**：React Router v6
- **状态管理**：Zustand（含 persist 中间件）
- **图表**：recharts（雷达图展示维度得分）
- **图标**：lucide-react

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 登录页（选择角色登录） |
| /examiner/scoring | 考官评分面板（待评+已评） |
| /admin/candidates | 考务-考生管理（列表、缺考、换组） |
| /admin/avoidance | 考务-回避关系管理 |
| /admin/scores | 考务-成绩汇总与发布 |
| /candidate/result | 考生-成绩查询与申诉 |

## 4. API 定义

无后端 API。所有数据操作通过 Zustand store 方法完成：

### 4.1 Store 方法定义

```typescript
interface ScoringStore {
  // 考官评分
  submitScore: (examinerId: string, candidateId: string, scores: DimensionScores) => void;
  getScoresForCandidate: (candidateId: string) => ScoreRecord[];
  getFinalScore: (candidateId: string) => FinalScore | null;

  // 考务管理
  markAbsent: (candidateId: string) => void;
  changeGroup: (candidateId: string, targetGroupId: string) => void;
  addAvoidance: (examinerId: string, candidateId: string, reason: string) => void;
  removeAvoidance: (id: string) => void;
  publishScores: (candidateIds: string[]) => void;

  // 申诉
  submitAppeal: (candidateId: string, reason: string) => void;
}

interface DimensionScores {
  structured: number;    // 结构化题目 0-100
  demeanor: number;      // 仪态表达 0-100
  policy: number;        // 政策理解 0-100
  adaptability: number;  // 应变能力 0-100
}

interface ScoreRecord {
  id: string;
  examinerId: string;
  candidateId: string;
  scores: DimensionScores;
  total: number;
  submittedAt: string;
}

interface FinalScore {
  candidateId: string;
  avgStructured: number;
  avgDemeanor: number;
  avgPolicy: number;
  avgAdaptability: number;
  finalTotal: number;
  rank: number;
  published: boolean;
}
```

## 5. 服务端架构图

不适用（纯前端应用）

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Examiner" ||--o{ "ScoreRecord" : "提交"
    "Candidate" ||--o{ "ScoreRecord" : "被评"
    "Examiner" ||--o{ "Avoidance" : "回避"
    "Candidate" ||--o{ "Avoidance" : "被回避"
    "Candidate" ||--o| "Appeal" : "申诉"
    "Group" ||--o{ "Candidate" : "包含"

    "Examiner" {
        "string id PK"
        "string name"
        "string password"
        "string groupId FK"
    }

    "Candidate" {
        "string id PK"
        "string name"
        "string examNumber"
        "string idCardSuffix"
        "string groupId FK"
        "boolean isAbsent"
        "boolean scorePublished"
    }

    "ScoreRecord" {
        "string id PK"
        "string examinerId FK"
        "string candidateId FK"
        "number structured"
        "number demeanor"
        "number policy"
        "number adaptability"
        "number total"
        "string submittedAt"
    }

    "Avoidance" {
        "string id PK"
        "string examinerId FK"
        "string candidateId FK"
        "string reason"
    }

    "Appeal" {
        "string id PK"
        "string candidateId FK"
        "string reason"
        "string submittedAt"
        "string status"
    }

    "Group" {
        "string id PK"
        "string name"
        "number order"
    }
```

### 6.2 数据定义语言

使用 TypeScript 接口定义，数据存储于 LocalStorage 中，通过 Zustand persist 中间件自动序列化/反序列化。初始化时注入模拟数据（3个面试组、9名考官、15名考生）。
