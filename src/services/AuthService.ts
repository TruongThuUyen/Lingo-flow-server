import jwt, { type SignOptions } from 'jsonwebtoken';

import { Env } from '#src/common/constants/env.constants.ts';
import type { UserEntity } from '#src/entities/User/index.ts';

// ========================================================================= //
//                                   TYPES                                   //
// ========================================================================= //

export interface JwtPayload {
  /** The user id; `sub` is the standard JWT claim for a subject. */
  sub: string;
  email: string;
}

// ========================================================================= //
//                                 FUNCTIONS                                 //
// ========================================================================= //

/** Sign a token for a user; the expiry comes from `JWT_EXPIRES_IN`. */
function signToken(user: Pick<UserEntity, 'id' | 'email'>): string {
  const payload: JwtPayload = { sub: user.id, email: user.email };
  const options: SignOptions = {
    expiresIn: Env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    algorithm: 'HS256',
  };
  return jwt.sign(payload, Env.JWT_SECRET, options);
}

/**
 * Verify a token and return its payload. Throws when the token is invalid or
 * expired, so callers decide what status to answer.
 */
function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, Env.JWT_SECRET);
  if (typeof decoded === 'string') {
    throw new jwt.JsonWebTokenError('Unexpected token payload');
  }
  return { sub: decoded.sub as string, email: decoded.email as string };
}

// ========================================================================= //
//                                  EXPORT                                   //
// ========================================================================= //

export default { signToken, verifyToken } as const;
