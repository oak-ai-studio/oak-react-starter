# OAK AEO 数据模型（V1 草案）

> 当前范围：先支持 3 个功能（Prompt Volumes / Answer Engine Insights / Agent Enhance），`Agent Analytics` 暂缓。

## 1. 核心业务抽象

- 主体（Subject）：`User`
- 客体最小原子（Object）：`Brand`
- 工作区（Workspace）：用户当前操作的 `Brand`

角色：

- `USER`：管理自己拥有的品牌，可被授权协作其他品牌
- `DISTRIBUTOR`：管理多个用户（客户）及其品牌
- `ADMIN`：平台级管理，默认可访问全部数据

## 2. 实体与关系

1. `users`
- 平台账号实体
- 包含全局角色（`USER | DISTRIBUTOR | ADMIN`）

2. `brands`
- 品牌实体（业务最小原子）
- 每个品牌有一个 owner（`ownerUserId -> users.id`）

3. `brand_memberships`
- 用户对品牌的协作权限
- 一个用户可加入多个品牌，一个品牌可有多个成员
- 成员角色建议：`OWNER | EDITOR | VIEWER`

4. `distributor_clients`
- 分销商与客户用户关系（多对多）
- 分销商可管理多个客户用户，一个客户可被多个分销商服务（如渠道协作）

5. `user_preferences`
- 存用户偏好，例如 `activeBrandId`（上次切换的工作区）

## 3. 权限规则（V1）

1. `ADMIN`
- 全量读写（平台管理优先）

2. `DISTRIBUTOR`
- 可访问其 `distributor_clients` 关联到的客户用户及这些客户拥有的品牌
- 可被额外授予某些品牌的 `brand_memberships`（可选）

3. `USER`
- 默认管理自己拥有的品牌
- 通过 `brand_memberships` 访问被授权品牌

## 4. Prisma 模型草案

```prisma
enum PlatformRole {
  USER
  DISTRIBUTOR
  ADMIN
}

enum BrandRole {
  OWNER
  EDITOR
  VIEWER
}

model User {
  id             String            @id @default(cuid())
  email          String            @unique
  name           String?
  role           PlatformRole      @default(USER)
  createdAt      DateTime          @default(now())
  updatedAt      DateTime          @updatedAt

  ownedBrands    Brand[]           @relation("BrandOwner")
  memberships    BrandMembership[]

  distributorOf  DistributorClient[] @relation("DistributorLinks")
  clientOf       DistributorClient[] @relation("ClientLinks")

  preference     UserPreference?
}

model Brand {
  id             String            @id @default(cuid())
  name           String
  slug           String            @unique
  ownerUserId    String
  createdAt      DateTime          @default(now())
  updatedAt      DateTime          @updatedAt

  owner          User              @relation("BrandOwner", fields: [ownerUserId], references: [id], onDelete: Cascade)
  memberships    BrandMembership[]
}

model BrandMembership {
  id             String            @id @default(cuid())
  userId         String
  brandId        String
  role           BrandRole         @default(EDITOR)
  createdAt      DateTime          @default(now())

  user           User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  brand          Brand             @relation(fields: [brandId], references: [id], onDelete: Cascade)

  @@unique([userId, brandId])
  @@index([brandId])
}

model DistributorClient {
  id             String            @id @default(cuid())
  distributorId  String
  clientUserId   String
  createdAt      DateTime          @default(now())

  distributor    User              @relation("DistributorLinks", fields: [distributorId], references: [id], onDelete: Cascade)
  clientUser     User              @relation("ClientLinks", fields: [clientUserId], references: [id], onDelete: Cascade)

  @@unique([distributorId, clientUserId])
  @@index([clientUserId])
}

model UserPreference {
  userId         String            @id
  activeBrandId  String?
  updatedAt      DateTime          @updatedAt

  user           User              @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

## 5. 三个功能的数据挂载方式（先定约束）

- 所有业务数据表必须带 `brandId` 外键（跨功能统一工作区边界）
- 任务/分析类记录建议带 `createdByUserId`，便于审计与回溯
- API 查询默认按 `activeBrandId` 或请求头显式 `brandId` 过滤

## 6. 先不做但建议预留

- `agent_analytics_*` 系列表（暂缓功能，后续独立迁移）
- 更细粒度权限（如按功能模块授权）
- 审计日志表（关键配置变更）
