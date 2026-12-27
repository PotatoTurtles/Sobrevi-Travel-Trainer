import bcrypt from 'bcryptjs';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';

export function configurePassport(passport, prisma, { jwtSecret, sessionCookie }) {
  passport.use('local', new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async (email, password, done) => {
    try {
      const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return done(null, false, { message: 'Email or password is incorrect.' });
      }
      return done(null, user);
    } catch (error) { return done(error); }
  }));

  passport.use('jwt', new JwtStrategy({
    jwtFromRequest: ExtractJwt.fromExtractors([(req) => req?.cookies?.[sessionCookie] || null]),
    secretOrKey: jwtSecret,
    algorithms: ['HS256'],
  }, async (payload, done) => {
    try {
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || user.authVersion !== payload.authVersion) return done(null, false);
      return done(null, user);
    } catch (error) { return done(error); }
  }));
}

export function safeUser(user) {
  return { id: user.id, email: user.email, displayName: user.displayName, xpTotal: user.xpTotal, lastStudySetSlug: user.lastStudySetSlug };
}
