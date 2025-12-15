/**
 * where 支持的基础值类型。
 */
export type Primitive = string | number | boolean;

/**
 * where 条件的值：等值 / IN / 范围。
 */
export type WhereValue =
  | Primitive
  | { in: Primitive[] }
  | { gt?: Primitive; gte?: Primitive; lt?: Primitive; lte?: Primitive; between?: [Primitive, Primitive] };

/**
 * 等值/范围匹配条件，键为列名。
 */
export type Where = Record<string, WhereValue>;

/**
 * 排序条件。
 */
export type OrderBy = { field: string; direction?: "ASC" | "DESC" };

/**
 * 更新操作支持的增减与置空。
 */
export type UpdateMathOps = {
  inc?: Record<string, number>;
  dec?: Record<string, number>;
  setNull?: string[];
};

/**
 * 查询参数，字段均可选（除 table）。
 */
export type SelectParams = {
  table: string;
  columns?: string[];
  where?: Where;
  orderBy?: OrderBy[];
  limit?: number;
  offset?: number;
};

/**
 * GetOne：按唯一键（主键/唯一/组合）取单条。
 * 未命中时 data 为 null。
 */
export type GetOneParams = {
  table: string;
  columns?: string[];
  where: Where;
};

/**
 * List：等值过滤 + 排序 + limit/offset。
 */
export type ListParams = SelectParams;

/**
 * BatchGet：IN 批量查询。
 */
export type BatchGetParams = {
  table: string;
  field: string;
  values: Array<string | number>;
  columns?: string[];
  orderBy?: OrderBy[];
};

/**
 * RangeList：范围过滤 + 排序 + 分页。
 */
export type RangeCondition =
  | { field: string; between: [Primitive, Primitive] }
  | { field: string; gt?: Primitive; gte?: Primitive; lt?: Primitive; lte?: Primitive };

export type RangeListParams = {
  table: string;
  columns?: string[];
  where?: Where;
  range: RangeCondition;
  orderBy?: OrderBy[];
  limit?: number;
  offset?: number;
};

/**
 * CursorList：游标分页。
 */
export type CursorListParams = {
  table: string;
  columns?: string[];
  cursorField: string;
  cursorValue: string | number;
  direction: "next" | "prev";
  orderDirection?: "ASC" | "DESC";
  limit?: number;
  where?: Where;
};

/**
 * Delete（基础）：默认软删，可传 physical=true 物理删除。
 */
export type DeleteParams = {
  table: string;
  where?: Where;
  limit?: number;
  physical?: boolean;
  softDeleteField?: string;
  softDeleteValue?: string | number | boolean;
};

/**
 * DeleteOne：按唯一条件删除单条（默认 limit=1，软删）。
 */
export type DeleteOneParams = {
  table: string;
  where: Where;
  physical?: boolean;
  softDeleteField?: string;
  softDeleteValue?: string | number | boolean;
};

/**
 * BatchDelete：按主键列表删除（IN，默认软删，数量受限）。
 */
export type BatchDeleteParams = {
  table: string;
  field: string;
  values: Array<string | number>;
  maxBatchSize?: number;
  physical?: boolean;
  softDeleteField?: string;
  softDeleteValue?: string | number | boolean;
};

/**
 * ConditionalDelete：受限条件删除（白名单 + 强制 limit）。
 */
export type ConditionalDeleteParams = {
  table: string;
  where: Where;
  limit?: number;
  whitelistTables?: string[];
  physical?: boolean;
  softDeleteField?: string;
  softDeleteValue?: string | number | boolean;
};

/**
 * Update（基础）：支持 data/inc/dec/setNull；至少提供其中之一。
 */
export type UpdateParams = {
  table: string;
  data?: Record<string, unknown>;
  where?: Where;
  limit?: number;
} & UpdateMathOps;

/**
 * UpdateOne：按唯一键更新单条（limit=1）。
 */
export type UpdateOneParams = {
  table: string;
  where: Where;
  data?: Record<string, unknown>;
} & UpdateMathOps;

/**
 * BatchUpdate：按主键列表（IN）批量更新。
 */
export type BatchUpdateParams = {
  table: string;
  field: string;
  values: Array<string | number>;
  maxBatchSize?: number;
  data?: Record<string, unknown>;
} & UpdateMathOps;

/**
 * ConditionalUpdate：受限条件更新（等值 AND，白名单 + 强制 limit）。
 */
export type ConditionalUpdateParams = {
  table: string;
  where: Where;
  limit?: number;
  whitelistTables?: string[];
  data?: Record<string, unknown>;
} & UpdateMathOps;

/**
 * AtomicUpdate：仅 inc/dec。
 */
export type AtomicUpdateParams = {
  table: string;
  where: Where;
  inc?: Record<string, number>;
  dec?: Record<string, number>;
  limit?: number;
};

/**
 * NullUpdate：仅 setNull。
 */
export type NullUpdateParams = {
  table: string;
  where: Where;
  setNull: string[];
  limit?: number;
};
/**
 * MySQL 返回的数据结构（来自后端透传）。
 */
export type InsertResult = { insertId: number; affectedRows: number; warningStatus: number };
export type UpdateResult = { affectedRows: number; changedRows: number; warningStatus: number };
export type DeleteResult = { affectedRows: number; warningStatus: number };

export type ApiSuccess<T> = { code: 0; data: T };
export type ApiFailure = { code: 500; msg: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/**
 * 客户端统一结果，避免直接 throw，方便调用方自行解析。
 */
export type BridgeResult<T> =
  | { ok: true; data: T; raw: ApiResponse<T>; status: number }
  | { ok: false; error: string; raw: unknown; status?: number };
