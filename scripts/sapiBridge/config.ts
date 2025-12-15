/**
 * 客户端全局配置，可按需修改或在导入后调用 configure 覆盖。
 */
export const CONFIG = {
  /** 后端基础地址 */
  baseUrl: "http://127.0.0.1:3000",
  /** 默认超时（秒） */
  timeoutSeconds: 10,
  /** 是否打印调试日志 */
  debug: false,
};

/**
 * 动态更新配置。
 * @param partialConfig 需要覆盖的字段
 */
export function configure(partialConfig: Partial<typeof CONFIG>) {
  Object.assign(CONFIG, partialConfig);
}
