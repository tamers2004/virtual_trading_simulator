import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { userQueries } from '../db/queries';
import { generateToken, authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/signup', (req: AuthRequest, res: Response) => {
  const { email, username, password } = req.body;
  if (!email || !username || !password) {
    return res.status(400).json({ error: 'Email, username, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  if (userQueries.findByEmail(email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  if (userQueries.findByUsername(username)) {
    return res.status(409).json({ error: 'Username already taken' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const user = userQueries.create(email, username, hash);

  const token = generateToken(user.id);
  const { password_hash, ...publicUser } = user;
  res.status(201).json({ token, user: publicUser });
});

router.post('/signin', (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = userQueries.findByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = generateToken(user.id);
  const { password_hash, ...publicUser } = user;
  res.json({ token, user: publicUser });
});

router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
  const user = userQueries.findById(req.userId!);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password_hash, ...publicUser } = user;
  res.json(publicUser);
});

export default router;
