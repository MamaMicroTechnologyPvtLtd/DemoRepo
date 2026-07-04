import { query } from '../db/pool.js';

// Columns the client is allowed to write. `id`, `created_at` and
// `updated_at` are managed by the database and never accepted from input.
const WRITABLE_COLUMNS = [
  'customer_id',
  'first_name',
  'last_name',
  'customer_gst',
  'bank_account_number',
  'qualiity',
  'email',
  'adddress',
  'street',
  'city',
  'country',
  'previous_zone',
  'current_zone',
  'landline',
  'mobile_num',
  'alt_mobile',
  'pan_no',
  'adhar_number',
  'customer_type',
  'sub_ward_id',
  'latitude',
  'longitude',
  'sub_customer_type',
  'remark',
  'status',
  'remarks',
  'updated_by',
];

// Columns that may be used for sorting the list endpoint.
const SORTABLE_COLUMNS = new Set([
  'id',
  'first_name',
  'last_name',
  'city',
  'country',
  'status',
  'customer_type',
  'created_at',
  'updated_at',
]);

function pickWritable(body) {
  const result = {};
  for (const col of WRITABLE_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(body, col)) {
      result[col] = body[col] === '' ? null : body[col];
    }
  }
  return result;
}

// GET /api/customers/stats
export async function getStats(req, res, next) {
  try {
    const { rows } = await query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status ILIKE 'active')::int   AS active,
        COUNT(*) FILTER (WHERE status ILIKE 'inactive')::int AS inactive,
        COUNT(DISTINCT city) FILTER (WHERE city IS NOT NULL AND city <> '')::int AS cities,
        COUNT(*) FILTER (WHERE created_at >= date_trunc('month', CURRENT_DATE))::int AS new_this_month
      FROM customers
      WHERE deleted_at IS NULL
    `);

    const byType = await query(`
      SELECT COALESCE(NULLIF(customer_type, ''), 'Unspecified') AS customer_type,
             COUNT(*)::int AS count
      FROM customers
      WHERE deleted_at IS NULL
      GROUP BY 1
      ORDER BY count DESC
    `);

    const byCity = await query(`
      SELECT COALESCE(NULLIF(city, ''), 'Unspecified') AS city,
             COUNT(*)::int AS count
      FROM customers
      WHERE deleted_at IS NULL
      GROUP BY 1
      ORDER BY count DESC
      LIMIT 8
    `);

    res.json({
      ...rows[0],
      by_type: byType.rows,
      by_city: byCity.rows,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/customers
export async function listCustomers(req, res, next) {
  try {
    const {
      search = '',
      status = '',
      customer_type = '',
      city = '',
      page = '1',
      limit = '10',
      sort = 'created_at',
      order = 'desc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (pageNum - 1) * limitNum;

    const sortCol = SORTABLE_COLUMNS.has(sort) ? sort : 'created_at';
    const sortDir = String(order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    const where = ['deleted_at IS NULL'];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      const p = `$${params.length}`;
      where.push(`(
        first_name  ILIKE ${p} OR
        last_name   ILIKE ${p} OR
        email       ILIKE ${p} OR
        customer_id ILIKE ${p} OR
        mobile_num  ILIKE ${p} OR
        city        ILIKE ${p}
      )`);
    }
    if (status) {
      params.push(status);
      where.push(`status = $${params.length}`);
    }
    if (customer_type) {
      params.push(customer_type);
      where.push(`customer_type = $${params.length}`);
    }
    if (city) {
      params.push(city);
      where.push(`city = $${params.length}`);
    }

    const whereClause = where.join(' AND ');

    const countResult = await query(
      `SELECT COUNT(*)::int AS total FROM customers WHERE ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    params.push(limitNum, offset);
    const dataResult = await query(
      `SELECT * FROM customers
       WHERE ${whereClause}
       ORDER BY ${sortCol} ${sortDir}
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      data: dataResult.rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/customers/:id
export async function getCustomer(req, res, next) {
  try {
    const { rows } = await query(
      'SELECT * FROM customers WHERE id = $1 AND deleted_at IS NULL',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// POST /api/customers
export async function createCustomer(req, res, next) {
  try {
    const data = pickWritable(req.body || {});
    const columns = Object.keys(data);

    if (columns.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided' });
    }

    const placeholders = columns.map((_, i) => `$${i + 1}`);
    const values = columns.map((c) => data[c]);

    const { rows } = await query(
      `INSERT INTO customers (${columns.join(', ')})
       VALUES (${placeholders.join(', ')})
       RETURNING *`,
      values
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// PUT /api/customers/:id
export async function updateCustomer(req, res, next) {
  try {
    const data = pickWritable(req.body || {});
    const columns = Object.keys(data);

    if (columns.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided' });
    }

    const assignments = columns.map((c, i) => `${c} = $${i + 1}`);
    const values = columns.map((c) => data[c]);
    values.push(req.params.id);

    const { rows } = await query(
      `UPDATE customers
       SET ${assignments.join(', ')}
       WHERE id = $${values.length} AND deleted_at IS NULL
       RETURNING *`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/customers/:id  (soft delete)
export async function deleteCustomer(req, res, next) {
  try {
    const { rows } = await query(
      `UPDATE customers
       SET deleted_at = EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::bigint
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING id`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
