// Loads a handful of sample customers for demoing the dashboard.
// Usage: npm run seed
import pool from './pool.js';

const sample = [
  {
    customer_id: 'CUST-1001', first_name: 'Aarav', last_name: 'Sharma',
    email: 'aarav.sharma@example.com', mobile_num: '9876543210',
    customer_gst: '27AAAPL1234C1ZV', city: 'Pune', country: 'India',
    street: 'MG Road', adddress: '12 Sunrise Apartments', current_zone: 'North',
    customer_type: 'Retail', status: 'active', qualiity: 'A',
    pan_no: 'ABCPL1234C', updated_by: 'system',
  },
  {
    customer_id: 'CUST-1002', first_name: 'Isha', last_name: 'Patel',
    email: 'isha.patel@example.com', mobile_num: '9812345678',
    customer_gst: '24BBBPL5678D1ZX', city: 'Ahmedabad', country: 'India',
    street: 'CG Road', adddress: '4 Riverfront Towers', current_zone: 'West',
    customer_type: 'Wholesale', status: 'active', qualiity: 'B',
    pan_no: 'BBBPL5678D', updated_by: 'system',
  },
  {
    customer_id: 'CUST-1003', first_name: 'Rohan', last_name: 'Mehta',
    email: 'rohan.mehta@example.com', mobile_num: '9700112233',
    city: 'Mumbai', country: 'India', street: 'Marine Drive',
    adddress: '88 Sea View', current_zone: 'South', customer_type: 'Retail',
    status: 'inactive', qualiity: 'A', pan_no: 'CCCPL9012E', updated_by: 'system',
  },
  {
    customer_id: 'CUST-1004', first_name: 'Priya', last_name: 'Nair',
    email: 'priya.nair@example.com', mobile_num: '9600223344',
    city: 'Bengaluru', country: 'India', street: 'Brigade Road',
    adddress: '21 Tech Park Residency', current_zone: 'Central',
    customer_type: 'Corporate', status: 'active', qualiity: 'A+',
    pan_no: 'DDDPL3456F', updated_by: 'system',
  },
  {
    customer_id: 'CUST-1005', first_name: 'Vikram', last_name: 'Singh',
    email: 'vikram.singh@example.com', mobile_num: '9500334455',
    city: 'Delhi', country: 'India', street: 'Connaught Place',
    adddress: '9 Central Plaza', current_zone: 'North', customer_type: 'Wholesale',
    status: 'active', qualiity: 'B', pan_no: 'EEEPL7890G', updated_by: 'system',
  },
  {
    customer_id: 'CUST-1006', first_name: 'Ananya', last_name: 'Reddy',
    email: 'ananya.reddy@example.com', mobile_num: '9400445566',
    city: 'Hyderabad', country: 'India', street: 'Banjara Hills',
    adddress: '17 Jubilee Enclave', current_zone: 'East', customer_type: 'Retail',
    status: 'inactive', qualiity: 'C', pan_no: 'FFFPL2345H', updated_by: 'system',
  },
];

async function seed() {
  try {
    for (const c of sample) {
      const columns = Object.keys(c);
      const placeholders = columns.map((_, i) => `$${i + 1}`);
      const values = columns.map((col) => c[col]);
      await pool.query(
        `INSERT INTO customers (${columns.join(', ')})
         VALUES (${placeholders.join(', ')})`,
        values
      );
    }
    console.log(`✔ Seeded ${sample.length} sample customers.`);
  } catch (err) {
    console.error('✖ Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
