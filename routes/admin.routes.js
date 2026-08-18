const express = require('express');
const router = express.Router();

// Import fungsi dari controllers/admin.controller.js
// (Pastikan nama fungsi persis sama dengan yang ada di module.exports controller)
const { 
  login, 
  logout, 
  getAllLogs, 
  updateLog, 
  deleteLog 
} = require('../controllers/admin.controller');

// Endpoint Autentikasi Admin
router.post('/login', login);
router.post('/logout', logout);

// Endpoint CRUD History Chat untuk Admin
router.get('/logs', getAllLogs);        // GET    /api/admin/logs
router.put('/logs/:id', updateLog);     // PUT    /api/admin/logs/:id
router.delete('/logs/:id', deleteLog);  // DELETE /api/admin/logs/:id

module.exports = router;