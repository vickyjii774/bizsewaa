/* eslint-disable no-unused-expressions */
const request = require('supertest');
const { expect } = require('chai');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const pool = require('../src/config/db');

// These tests are integration-style and require a reachable DB. They will be skipped if DB is not available.
function dbAvailable() {
  return pool.query('SELECT 1')
    .then(() => true)
    .catch(() => false);
}

describe('Officer approve/reject flow', function () {
  let dbReady = false;
  let officer = null;
  let citizen = null;
  let business = null;
  let application = null;
  let token = null;

  before(async function () {
    this.timeout(5000);
    dbReady = await dbAvailable();
    if (!dbReady) {
      this.skip();
      return;
    }

    // create an officer user
    const officerEmail = `officer+test+${Date.now()}@example.com`;
    const officerPass = 'Pass123!';
    const passwordHash = await bcrypt.hash(officerPass, 10);
    const [res1] = await pool.query(
      'INSERT INTO users (name,email,password_hash,role,created_at) VALUES (?, ?, ?, ?, NOW())',
      ['Test Officer', officerEmail, passwordHash, 'OFFICER']
    );
    officer = { id: res1.insertId, email: officerEmail, password: officerPass };

    // create a citizen user
    const citizenEmail = `citizen+test+${Date.now()}@example.com`;
    const citizenPass = 'Pass123!';
    const citizenHash = await bcrypt.hash(citizenPass, 10);
    const [res2] = await pool.query(
      'INSERT INTO users (name,email,password_hash,role,created_at) VALUES (?, ?, ?, ?, NOW())',
      ['Test Citizen', citizenEmail, citizenHash, 'CITIZEN']
    );
    citizen = { id: res2.insertId, email: citizenEmail };

    // create a business owned by citizen
    const [res3] = await pool.query(
      `INSERT INTO businesses (owner_user_id, registration_no, business_name, registration_date, expiry_date, status, created_at)
       VALUES (?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR), 'ACTIVE', NOW())`,
      [citizen.id, `REG-${Date.now()}`, 'Test Business']
    );
    business = { id: res3.insertId };

    // create an application for the business
    const [res4] = await pool.query(
      'INSERT INTO applications (business_id, applicant_user_id, type, status, submitted_at) VALUES (?, ?, ?, ?, NOW())',
      [business.id, citizen.id, 'NEW_REG', 'PENDING']
    );
    application = { id: res4.insertId };

    // login as officer to obtain token via API
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: officer.email, password: officerPass });

    expect(loginRes.status).to.equal(200);
    token = loginRes.body.token;
  });

  after(async function () {
    if (!dbReady) return;
    // cleanup created rows
    await pool.query('DELETE FROM applications WHERE id = ?', [application.id]);
    await pool.query('DELETE FROM businesses WHERE id = ?', [business.id]);
    await pool.query('DELETE FROM users WHERE id IN (?, ?)', [officer.id, citizen.id]);
  });

  it('approves application', async function () {
    if (!dbReady) this.skip();

    const res = await request(app)
      .put(`/api/applications/${application.id}/approve`)
      .set('Authorization', `Bearer ${token}`)
      .send({ remarks: 'Looks good' });

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('application');
    expect(res.body.application.status).to.equal('APPROVED');
    expect(res.body.application.officer_remarks).to.equal('Looks good');
  });

  it('rejects application (second scenario)', async function () {
    if (!dbReady) this.skip();

    // create a new application to reject
    const [r] = await pool.query(
      'INSERT INTO applications (business_id, applicant_user_id, type, status, submitted_at) VALUES (?, ?, ?, ?, NOW())',
      [business.id, citizen.id, 'RENEWAL', 'PENDING']
    );
    const appId = r.insertId;

    const res = await request(app)
      .put(`/api/applications/${appId}/reject`)
      .set('Authorization', `Bearer ${token}`)
      .send({ remarks: 'Incomplete documents' });

    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('application');
    expect(res.body.application.status).to.equal('REJECTED');
    expect(res.body.application.officer_remarks).to.equal('Incomplete documents');

    // cleanup this created application
    await pool.query('DELETE FROM applications WHERE id = ?', [appId]);
  });
});