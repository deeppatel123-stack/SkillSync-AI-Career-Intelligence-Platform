const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  getTasks,
  createTask,
  toggleTask,
  deleteTask,
} = require('../controllers/taskController');

const router = express.Router();
router.use(requireAuth);

router.get('/', getTasks);
router.post('/', createTask);
router.patch('/:id/toggle', toggleTask);
router.delete('/:id', deleteTask);

module.exports = router;
