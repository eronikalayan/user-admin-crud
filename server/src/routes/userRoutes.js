// Routes for /api/users (mounted in app.js).
// Middleware runs left to right: validate the id and/or body, then the controller.

import { Router } from 'express';
import { getUsers, getUser, createUser, updateUser, deleteUser } from '../controllers/userController.js';
import validateUuid from '../middleware/validateUuid.js';
import validateUser from '../middleware/validateUser.js';

const router = Router();

router.get('/', getUsers);
router.post('/', validateUser, createUser);
router.get('/:id', validateUuid, getUser);
router.put('/:id', validateUuid, validateUser, updateUser);
router.delete('/:id', validateUuid, deleteUser);

export default router;
