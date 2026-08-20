/**
 * System Storage Layer - Google Sheet as the Live Database
 * All reads/writes go through a Google Apps Script Web App bound to a Google Sheet.
 * See apps-script/Code.gs (the script to deploy) and apps-script/DEPLOY.md (setup steps).
 *
 * Architecture: the full user list is fetched into an in-memory cache (`this.users`) whenever
 * fetchUsers() runs (on app load, on view switch, and after every write). Reads used for
 * fast/frequent operations (search-as-you-type, duplicate check, Report To list) work against
 * that cache instead of hitting the network on every keystroke. Every create/update/status-toggle/
 * reset call goes straight to the Sheet via the Web App, then refreshes the cache so the UI
 * reflects what's actually stored.
 */

// TODO: paste your deployed Apps Script Web App URL here (ends in /exec).
// See apps-script/DEPLOY.md for how to get this URL.
const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbwC-DLBpegMQiMW9TYDLLsfpyQiCyBxMDIeUAOgM-yyEsWY95vCikJFe3Z351R6VISH/exec';

// Fixed roles and designations - only these three are allowed (not stored in the Sheet)
const FIXED_ROLES = ['BP', 'Supervisor', 'FC'];
const FIXED_DESIGNATIONS = ['BP', 'Supervisor', 'FC'];

class StorageManager {
  constructor() {
    this.users = [];
    this.loaded = false;
  }

  isConfigured() {
    return !!SHEET_API_URL && SHEET_API_URL.indexOf('PASTE_YOUR_') !== 0;
  }

  async request(options) {
    if (!this.isConfigured()) {
      throw new Error('Google Sheet API URL is not configured yet. Set SHEET_API_URL in js/storage.js.');
    }

    let response;
    try {
      response = await fetch(SHEET_API_URL, options);
    } catch (networkErr) {
      throw new Error('Could not reach the Google Sheet backend. Check your internet connection and the deployed URL.');
    }

    let json;
    try {
      json = await response.json();
    } catch (parseErr) {
      throw new Error('Unexpected response from the Google Sheet backend (not valid JSON).');
    }

    if (json.status !== 'success') {
      throw new Error(json.message || 'The Google Sheet backend reported an error.');
    }
    return json;
  }

  postAction(action, payload) {
    return this.request({
      method: 'POST',
      // text/plain avoids a CORS preflight against the Apps Script Web App; the body is
      // still a JSON string and is parsed as JSON on the server side (see Code.gs doPost).
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action }, payload))
    });
  }

  // Pulls the full, current user list from the Sheet into the in-memory cache.
  // Call this whenever the UI needs guaranteed-fresh data (tab switch, manual refresh,
  // and automatically after every write below).
  async fetchUsers() {
    const json = await this.request({ method: 'GET' });
    this.users = json.users || [];
    this.loaded = true;
    return this.users;
  }

  // Synchronous accessor to the last-fetched cache - fast, but can be stale until the
  // next fetchUsers() call. Used for search/filter/duplicate-check so typing stays instant.
  getUsers() {
    return this.users;
  }

  getUserById(id) {
    return this.users.find(u => u.id === id) || null;
  }

  checkDuplicate(mobile, nid, excludeId = null) {
    const cleanMobile = mobile ? mobile.toString().trim() : '';
    const cleanNID = nid ? nid.toString().trim() : '';

    const existingMobile = this.users.find(u => u.mobile === cleanMobile && u.id !== excludeId);
    if (existingMobile) {
      return { duplicate: true, field: 'Mobile Number', message: `A user with Mobile Number '${cleanMobile}' already exists.` };
    }

    const existingNID = this.users.find(u => u.nid === cleanNID && u.id !== excludeId);
    if (existingNID) {
      return { duplicate: true, field: 'NID Number', message: `A user with NID Number '${cleanNID}' already exists.` };
    }

    return { duplicate: false };
  }

  async addUser(userData) {
    // Defense-in-depth minimum-age check before we even send the request - the Apps Script
    // side (Code.gs handleAddUser_) independently re-checks the same rule, so the 18+
    // requirement can't be bypassed by calling the Web App directly instead of the form.
    if (typeof calculateAge === 'function' && userData && userData.dob) {
      const age = calculateAge(userData.dob);
      if (age < 18) {
        throw new Error('User must be at least 18 years old to create an account.');
      }
    }

    const json = await this.postAction('addUser', { userData });
    await this.fetchUsers(); // refresh cache so the new row (and server-generated id) show up
    return json.user;
  }

  async updateUser(id, updatedFields) {
    const json = await this.postAction('updateUser', { id, updatedFields });
    await this.fetchUsers();
    return json.user;
  }

  async toggleUserStatus(id) {
    const json = await this.postAction('toggleStatus', { id });
    await this.fetchUsers();
    return this.getUserById(id) || { id, status: json.newStatus };
  }

  getRoles() {
    // Always return fixed roles - BP, Supervisor, FC only
    return [...FIXED_ROLES];
  }

  addRole() {
    // Roles are fixed - cannot add new roles
    return false;
  }

  removeRole() {
    // Roles are fixed - cannot remove roles
  }

  getDesignations() {
    // Always return fixed designations - BP, Supervisor, FC only
    return [...FIXED_DESIGNATIONS];
  }

  addDesignation() {
    // Designations are fixed - cannot add new designations
    return false;
  }

  removeDesignation() {
    // Designations are fixed - cannot remove designations
  }

  async resetToDefaults() {
    await this.postAction('resetToDefaults', {});
    await this.fetchUsers();
  }
}

const storage = new StorageManager();

if (typeof window !== 'undefined') {
  window.storage = storage;
}
