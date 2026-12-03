// CRUD handlers for /api/users. Users are stored in PostgreSQL (userRepository);
// every change is recorded in the MongoDB activity log (activityService).
// Express 5 forwards errors from async handlers to errorHandler automatically,
// so no try/catch is needed here (duplicate email -> 409, invalid data -> 400).

import * as userRepository from '../repositories/userRepository.js';
import { logActivity, diffUser } from '../services/activityService.js';

const NOT_FOUND = { error: 'User not found' };

export async function getUsers(req, res) {
  const users = await userRepository.findAll();
  res.json(users);
}

export async function getUser(req, res) {
  const user = await userRepository.findById(req.params.id);
  if (!user) return res.status(404).json(NOT_FOUND);
  res.json(user);
}

export async function createUser(req, res) {
  const user = await userRepository.create(req.body);
  await logActivity('user.created', user, { role: user.role, status: user.status });
  res.status(201).json(user);
}

export async function updateUser(req, res) {
  const before = await userRepository.findById(req.params.id);
  if (!before) return res.status(404).json(NOT_FOUND);

  const user = await userRepository.update(req.params.id, req.body);
  if (!user) return res.status(404).json(NOT_FOUND); // deleted in the meantime

  const changes = diffUser(before, user);
  if (Object.keys(changes).length > 0) {
    await logActivity('user.updated', user, changes);
  }
  res.json(user);
}

export async function deleteUser(req, res) {
  const user = await userRepository.remove(req.params.id);
  if (!user) return res.status(404).json(NOT_FOUND);
  await logActivity('user.deleted', user, { role: user.role, status: user.status });
  res.status(204).end();
}
