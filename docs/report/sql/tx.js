// server/db.js：fn 裡的指令全部成功才 COMMIT，丟出任何錯誤就整個 ROLLBACK
export async function transaction(fn) {
  const client = await pool.connect();        // 每個請求用自己的連線，transaction 不會互相干擾
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally { client.release(); }             // 歸還連線
}
