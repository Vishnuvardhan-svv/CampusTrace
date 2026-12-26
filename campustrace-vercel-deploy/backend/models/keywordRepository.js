const { pool } = require('../config/db');

const linkTables = {
  lost: { table: 'lost_item_keywords', itemColumn: 'lost_item_id' },
  found: { table: 'found_item_keywords', itemColumn: 'found_item_id' }
};

function normalizeKeywords(values = []) {
  return [...new Set(values.map((value) => String(value).trim().toLowerCase()).filter(Boolean))];
}

async function saveKeywords(kind, itemId, values, connection = pool) {
  const mapping = linkTables[kind];
  if (!mapping) throw new Error(`Unknown keyword owner: ${kind}`);

  for (const term of normalizeKeywords(values)) {
    await connection.execute('INSERT INTO keywords (term) VALUES (?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)', [term]);
    const [rows] = await connection.execute('SELECT id FROM keywords WHERE term = ?', [term]);
    await connection.execute(
      `INSERT IGNORE INTO ${mapping.table} (${mapping.itemColumn}, keyword_id) VALUES (?, ?)`,
      [itemId, rows[0].id]
    );
  }
}

async function loadKeywords(kind, itemIds, connection = pool) {
  const mapping = linkTables[kind];
  if (!mapping) throw new Error(`Unknown keyword owner: ${kind}`);
  const result = new Map(itemIds.map((id) => [Number(id), []]));
  if (!itemIds.length) return result;

  const placeholders = itemIds.map(() => '?').join(', ');
  const [rows] = await connection.execute(
    `SELECT links.${mapping.itemColumn} AS itemId, keywords.term
     FROM ${mapping.table} links
     JOIN keywords ON keywords.id = links.keyword_id
     WHERE links.${mapping.itemColumn} IN (${placeholders})
     ORDER BY keywords.term`,
    itemIds
  );
  for (const row of rows) result.get(Number(row.itemId))?.push(row.term);
  return result;
}

module.exports = { normalizeKeywords, saveKeywords, loadKeywords };
