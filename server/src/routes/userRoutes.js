// Routes for /api/users (mounted in app.js).

import { Router } from 'express';
import { getUsers, getUser, createUser, updateUser, deleteUser } from '../controllers/userController.js';
import validateObjectId from '../middleware/validateObjectId.js';
// TODO #27: use validateUuid instead of validateObjectId on /:id routes,
//   and add validateUser before createUser and updateUser.

const router = Router();

router.get('/', getUsers);
router.post('/', createUser);
router.get('/:id', validateObjectId, getUser);
router.put('/:id', validateObjectId, updateUser);
router.delete('/:id', validateObjectId, deleteUser);

export default router;
