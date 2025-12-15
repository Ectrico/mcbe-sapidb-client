# SapiDBBridge Client (Minecraft TS)

前端/脚本侧的轻量客户端，封装了 SapiDBBridge 后端的增删改查及扩展查询/删除/更新接口。适用于将 `scripts/sapiBridge/` 文件夹直接复制到你的 Minecraft TS/JS 项目中使用。

## 目录结构
- `scripts/sapiBridge/config.ts`：基础配置，可用 `configure` 覆盖 `baseUrl/timeoutSeconds/debug`。
- `scripts/sapiBridge/types.ts`：公共类型（条件、分页、返回结构等）。
- `scripts/sapiBridge/client.ts`：API 封装，返回统一的 `BridgeResult`。
- `scripts/sapiBridge/index.ts`：对外导出。
- `scripts/sapiBridge/examples/simpleInsert.ts`：使用示例（可复制改表名/字段）。

## 快速开始
1) 将 `scripts/sapiBridge/` 整个文件夹拷贝到你的项目。
2) 在代码中按需导入：
```ts
import {
  insert, select, update, remove, health,
  getOne, list, batchGet, rangeList, cursorList,
  deleteOne, batchDelete, conditionalDelete,
  updateOne, batchUpdate, conditionalUpdate, atomicUpdate, nullUpdate,
  configure,
} from "./sapiBridge";
```
3) 如需修改后端地址或开启调试日志：
```ts
configure({ baseUrl: "http://127.0.0.1:3000", debug: true });
```

## 基本调用
- 插入：`await insert("table", { field: "value" })`
- 查询：`await select("table")`
- 更新：`await update({ table: "table", data: { field: "new" }, where: { id: 1 }, limit: 1 })`
- 删除（默认软删）：`await remove({ table: "table", where: { id: 1 }, limit: 1, physical?: true })`
- 健康检查：`await health()`

> 所有函数返回 `BridgeResult`：`{ ok: true, data, status, raw }` 或 `{ ok: false, error, raw }`，你可以自行管理错误与数据。

## where 语法
- 等值：`{ status: "active" }`
- IN：`{ id: { in: [1, 2, 3] } }`
- 范围：`{ created_at: { gt: "2024-01-01", lte: "2024-02-01" } }`
- BETWEEN：`{ age: { between: [18, 30] } }`（不要与 gt/gte/lt/lte 混用）
- 多条件以 AND 连接；暂不支持 OR。

## 查询接口
- `getOne(params)`：按主键/唯一键取单条，未命中返回 `null`。
- `list(params)`：等值过滤 + 排序 + limit/offset。
- `batchGet(params)`：IN 批量查询。
- `rangeList(params)`：范围过滤（gt/gte/lt/lte/between）+ 排序 + 分页。
- `cursorList(params)`：游标分页（基于 id/时间字段）。

示例：
```ts
await list({
  table: "users",
  where: { status: "active" },
  orderBy: [{ field: "id", direction: "DESC" }],
  limit: 10,
  offset: 0,
});
```

## 删除接口（默认软删，可 physical=true 物理删）
- `remove(params)`：基础删除，支持自定义 `softDeleteField/softDeleteValue`。
- `deleteOne(params)`：按唯一条件删单条（limit=1）。
- `batchDelete(params)`：按主键列表删除（受 `maxBatchSize` 限制）。
- `conditionalDelete(params)`：白名单 + 强制 limit 的受限删除。

## 更新接口（支持 data/inc/dec/setNull 组合）
- `update(params)`：通用更新，至少提供 data/inc/dec/setNull 之一。
- `updateOne(params)`：按唯一键更新单条（limit=1）。
- `batchUpdate(params)`：按主键列表（IN）批量更新。
- `conditionalUpdate(params)`：白名单 + limit 的受限更新（仅等值 AND）。
- `atomicUpdate(params)`：仅 inc/dec 自增自减。
- `nullUpdate(params)`：仅 setNull 置空字段。

示例：
```ts
await update({
  table: "users",
  data: { name: "Bob" },
  inc: { version: 1 },
  setNull: ["deleted_at"],
  where: { id: 1 },
  limit: 1,
});
```

## 软删除说明
- 后端默认软删：`softDeleteField` 默认 `deleted_at`，`softDeleteValue` 默认当前时间。
- 物理删除需显式传 `physical: true`。
- 若表无 `deleted_at` 字段，可在调用时指定 `softDeleteField/softDeleteValue`。

## 示例
查看 `scripts/sapiBridge/examples/simpleInsert.ts`，涵盖插入、基础查询、更新、删除，以及扩展的查询/删除/更新接口的用法。复制后替换表名、字段即可。
