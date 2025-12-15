import { HttpHeader, HttpRequest, HttpRequestMethod, http } from "@minecraft/server-net";
import { CONFIG } from "./config";
import {
  ApiResponse,
  BatchGetParams,
  BridgeResult,
  CursorListParams,
  DeleteOneParams,
  DeleteParams,
  DeleteResult,
  GetOneParams,
  InsertResult,
  ListParams,
  RangeListParams,
  BatchDeleteParams,
  ConditionalDeleteParams,
  SelectParams,
  UpdateResult,
  UpdateParams,
  UpdateOneParams,
  BatchUpdateParams,
  ConditionalUpdateParams,
  AtomicUpdateParams,
  NullUpdateParams,
} from "./types";

/**
 * 统一请求封装，不抛异常，返回 BridgeResult 方便调用方自行处理。
 */
async function request<T>(
  path: string,
  body: unknown,
  method: HttpRequestMethod = HttpRequestMethod.Post,
  timeoutSeconds = CONFIG.timeoutSeconds
): Promise<BridgeResult<T>> {
  const req = new HttpRequest(`${CONFIG.baseUrl}${path}`);
  req.method = method;
  req.headers = [new HttpHeader("Content-Type", "application/json")];
  req.timeout = timeoutSeconds;
  if (method === HttpRequestMethod.Post) {
    req.body = JSON.stringify(body);
  }

  try {
    const res = await http.request(req);
    const rawBody = res.body ?? "{}";
    let parsed: ApiResponse<T>;
    try {
      parsed = JSON.parse(rawBody) as ApiResponse<T>;
    } catch {
      return { ok: false, error: `响应 JSON 解析失败: ${rawBody}`, raw: rawBody, status: res.status };
    }

    if (CONFIG.debug) {
      console.warn(`[sapiBridge] ${path} status=${res.status}`, rawBody);
    }

    if (parsed.code !== 0) {
      const msg = "msg" in parsed ? parsed.msg : `HTTP ${res.status}`;
      return { ok: false, error: msg, raw: parsed, status: res.status };
    }

    return { ok: true, data: parsed.data, raw: parsed, status: res.status };
  } catch (error) {
    return { ok: false, error: String(error), raw: null };
  }
}

/**
 * 插入：insert(table, json)
 */
export async function insert(table: string, data: Record<string, unknown>) {
  return request<InsertResult>("/db/insert", { table, data });
}

/**
 * 查询：select(table)
 * 如需条件/排序/分页，可在此函数内部按需扩展。
 */
export async function select<T = Record<string, unknown>>(table: string) {
  const params: SelectParams = { table };
  return request<T[]>("/db/select", params);
}

/**
 * 更新：update(payload) 支持 data/inc/dec/setNull。
 */
export async function update(params: UpdateParams) {
  return request<UpdateResult>("/db/update", params);
}

/**
 * 删除：remove(params)
 * 默认软删；可指定 physical=true 物理删除。
 */
export async function remove(params: DeleteParams) {
  const payload = {
    table: params.table,
    where: params.where,
    limit: params.limit,
    physical: params.physical,
    softDeleteField: params.softDeleteField,
    softDeleteValue: params.softDeleteValue,
  };
  return request<DeleteResult>("/db/delete", payload);
}

/**
 * 健康检查：health()
 */
export async function health() {
  return request<{ status: string }>("/health", {}, HttpRequestMethod.Get, 5);
}

/**
 * GetOne：按主键/唯一键/组合键取单条。
 * 未命中时 data 为 null。
 */
export async function getOne<T = Record<string, unknown>>(params: GetOneParams) {
  return request<T | null>("/db/getOne", params);
}

/**
 * List：等值过滤 + 排序 + 分页。
 */
export async function list<T = Record<string, unknown>>(params: ListParams) {
  return request<T[]>("/db/list", params);
}

/**
 * BatchGet：IN 批量查询。
 */
export async function batchGet<T = Record<string, unknown>>(params: BatchGetParams) {
  return request<T[]>("/db/batchGet", params);
}

/**
 * RangeList：范围过滤 + 排序 + 分页。
 */
export async function rangeList<T = Record<string, unknown>>(params: RangeListParams) {
  return request<T[]>("/db/rangeList", params);
}

/**
 * CursorList：游标分页（基于 id/时间等有序字段）。
 */
export async function cursorList<T = Record<string, unknown>>(params: CursorListParams) {
  return request<T[]>("/db/cursorList", params);
}

/**
 * DeleteOne：按主键/唯一键删除单条（默认软删，limit=1）。
 */
export async function deleteOne(params: DeleteOneParams) {
  return request<DeleteResult>("/db/deleteOne", params);
}

/**
 * BatchDelete：按主键列表删除（默认软删，受 maxBatchSize 限制）。
 */
export async function batchDelete(params: BatchDeleteParams) {
  return request<DeleteResult>("/db/batchDelete", params);
}

/**
 * ConditionalDelete：受限条件删除（白名单 + 强制 limit，默认软删）。
 */
export async function conditionalDelete(params: ConditionalDeleteParams) {
  return request<DeleteResult>("/db/conditionalDelete", params);
}

/**
 * UpdateOne：按唯一键更新单条（limit=1）。
 */
export async function updateOne(params: UpdateOneParams) {
  return request<UpdateResult>("/db/updateOne", params);
}

/**
 * BatchUpdate：按主键列表（IN）批量更新。
 */
export async function batchUpdate(params: BatchUpdateParams) {
  return request<UpdateResult>("/db/batchUpdate", params);
}

/**
 * ConditionalUpdate：受限条件更新（白名单 + 强制 limit）。
 */
export async function conditionalUpdate(params: ConditionalUpdateParams) {
  return request<UpdateResult>("/db/conditionalUpdate", params);
}

/**
 * AtomicUpdate：自增/自减。
 */
export async function atomicUpdate(params: AtomicUpdateParams) {
  return request<UpdateResult>("/db/atomicUpdate", params);
}

/**
 * NullUpdate：字段置空。
 */
export async function nullUpdate(params: NullUpdateParams) {
  return request<UpdateResult>("/db/nullUpdate", params);
}
