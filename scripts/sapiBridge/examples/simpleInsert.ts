import {
  insert,
  select,
  update,
  remove,
  updateOne,
  batchUpdate,
  conditionalUpdate,
  atomicUpdate,
  nullUpdate,
  getOne,
  list,
  batchGet,
  rangeList,
  cursorList,
  deleteOne,
  batchDelete,
  conditionalDelete,
} from "../client";

/**
 * 示例：按需复制后改表名和字段。
 */
export async function exampleInsertAndSelect() {
  const insertResult = await insert("your_table", {
    name: "demo",
    created_at: Date.now(),
  });
  if (!insertResult.ok) {
    console.error("[example insert failed]", insertResult.error);
    return;
  }

  const selectResult = await select("your_table");

  if (!selectResult.ok) {
    console.error("[example select failed]", selectResult.error);
    return;
  }

  // 更新：update(payload) 支持 data/inc/dec/setNull
  const updateResult = await update({
    table: "your_table",
    data: { name: "demo_updated" },
    where: { id: 1 },
    limit: 1,
  });
  if (!updateResult.ok) {
    console.error("[example update failed]", updateResult.error);
    return;
  }

  // 删除：remove(params) —— 默认软删，可 physical=true 物理删。
  const deleteResult = await remove({ table: "your_table", where: { id: 1 }, limit: 1 });
  if (!deleteResult.ok) {
    console.error("[example delete failed]", deleteResult.error);
    return;
  }

  // DeleteOne：按唯一条件删除单条（默认软删，可 physical=true 物理删）
  const deleteOneResult = await deleteOne({
    table: "your_table",
    where: { id: 1 },
    softDeleteField: "deleted_at",
  });

  // BatchDelete：按主键列表删除（默认软删，可 physical=true）
  const batchDeleteResult = await batchDelete({
    table: "your_table",
    field: "id",
    values: [1, 2, 3],
  });

  // ConditionalDelete：白名单 + limit（默认软删，可 physical=true）
  const conditionalDeleteResult = await conditionalDelete({
    table: "your_table",
    where: { created_at: { lt: "2024-01-01" } },
    limit: 50,
    whitelistTables: ["your_table"],
  });

  // GetOne：按唯一条件取单条
  const oneResult = await getOne({
    table: "your_table",
    where: { id: 1 },
  });

  // List：等值过滤 + 排序 + 分页
  const listResult = await list({
    table: "your_table",
    where: { status: "active" },
    orderBy: [{ field: "id", direction: "DESC" }],
    limit: 10,
    offset: 0,
  });

  // BatchGet：IN 批量
  const batchResult = await batchGet({
    table: "your_table",
    field: "id",
    values: [1, 2, 3],
  });

  // RangeList：范围
  const rangeResult = await rangeList({
    table: "your_table",
    range: { field: "created_at", gt: "2024-01-01", lte: "2024-02-01" },
    orderBy: [{ field: "created_at", direction: "DESC" }],
    limit: 20,
    offset: 0,
  });

  // CursorList：游标分页
  const cursorResult = await cursorList({
    table: "your_table",
    cursorField: "id",
    cursorValue: 100,
    direction: "next",
    orderDirection: "ASC",
    limit: 20,
    where: { status: "active" },
  });

  // UpdateOne：按唯一键更新单条
  const updateOneResult = await updateOne({
    table: "your_table",
    where: { id: 2 },
    data: { name: "Bob" },
  });

  // BatchUpdate：按主键列表批量更新
  const batchUpdateResult = await batchUpdate({
    table: "your_table",
    field: "id",
    values: [1, 2, 3],
    data: { status: "disabled" },
  });

  // ConditionalUpdate：白名单 + limit
  const conditionalUpdateResult = await conditionalUpdate({
    table: "your_table",
    where: { status: "pending" },
    data: { status: "done" },
    limit: 50,
    whitelistTables: ["your_table"],
  });

  // AtomicUpdate：自增/自减
  const atomicResult = await atomicUpdate({
    table: "your_table",
    where: { id: 1 },
    inc: { login_count: 1 },
  });

  // NullUpdate：置空字段
  const nullUpdateResult = await nullUpdate({
    table: "your_table",
    where: { id: 1 },
    setNull: ["deleted_at"],
  });

  console.warn("[example ok]", {
    inserted: insertResult.data,
    rows: selectResult.data,
    updated: updateResult.data,
    deleted: deleteResult.data,
    updateOne: updateOneResult.ok ? updateOneResult.data : updateOneResult,
    batchUpdate: batchUpdateResult.ok ? batchUpdateResult.data : batchUpdateResult,
    conditionalUpdate: conditionalUpdateResult.ok ? conditionalUpdateResult.data : conditionalUpdateResult,
    atomicUpdate: atomicResult.ok ? atomicResult.data : atomicResult,
    nullUpdate: nullUpdateResult.ok ? nullUpdateResult.data : nullUpdateResult,
    deleteOne: deleteOneResult.ok ? deleteOneResult.data : deleteOneResult,
    batchDelete: batchDeleteResult.ok ? batchDeleteResult.data : batchDeleteResult,
    conditionalDelete: conditionalDeleteResult.ok ? conditionalDeleteResult.data : conditionalDeleteResult,
    one: oneResult.ok ? oneResult.data : oneResult,
    list: listResult.ok ? listResult.data : listResult,
    batch: batchResult.ok ? batchResult.data : batchResult,
    range: rangeResult.ok ? rangeResult.data : rangeResult,
    cursor: cursorResult.ok ? cursorResult.data : cursorResult,
  });
}
