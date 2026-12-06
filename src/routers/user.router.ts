import { Router } from 'express';
import validate from 'express-zod-safe';

import { semanticSearch } from '#src/ai/search.ts';
import HttpStatusCodes from '#src/common/constants/HttpStatusCodes.ts';
import Paths from '#src/common/constants/Paths/index.ts';
import User from '#src/entities/User/index.ts';
import UserService from '#src/services/UserService.ts';

// ========================================================================= //
//                                 CONSTANTS                                 //
// ========================================================================= //

// Shorthand for the path strings
const P = {
  GET: Paths.Users.Get.PATH,
  REGISTER: Paths.Users.Register.PATH,
  LOGIN: Paths.Users.Login.PATH,
  UPDATE: Paths.Users.Update.PATH,
  DELETE: Paths.Users.Delete.PATH,
  GET_PROFILE: Paths.Users.GetProfile.PATH,
} as const;

// Middlware `validators`
const V = {
  register: validate({ body: User.Schemas.Register }),
  login: validate({ body: User.Schemas.Login }),
  getProfile: validate({ params: { id: User.Schemas.Id } }),
  update: validate({ body: User.Schemas.Update }),
  delete: validate({ params: { id: User.Schemas.Id } }),
} as const;

// ========================================================================= //
//                                   EXEC                                    //
// ========================================================================= //

const router = Router();

router.get(P.GET, async (_, res) => {
  const users = await UserService.getAll();
  res.status(HttpStatusCodes.OK).json({ users });
});

router.post(P.REGISTER, V.register, async (req, res) => {
  const created = await UserService.register(req.body);
  res.status(HttpStatusCodes.CREATED).json({ user: created });
});

router.patch(P.UPDATE, V.update, async (req, res) => {
  await UserService.updateProfile(req.body);
  res.status(HttpStatusCodes.OK).end();
});

router.post(P.LOGIN, V.login, async (req, res) => {
  const { user, token } = await UserService.login(req.body);
  res.status(HttpStatusCodes.OK).json({ user, token });
});

router.delete(P.DELETE, V.delete, async (req, res) => {
  const { id } = req.params;
  await UserService.deleteOne(id);
  res.status(HttpStatusCodes.OK).end();
});

router.get(P.GET_PROFILE, V.getProfile, async (req, res) => {
  const { id } = req.params;
  const profile = await UserService.getProfileByUserId(id);
  res.status(HttpStatusCodes.OK).json({ ...profile });
});

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default router;
