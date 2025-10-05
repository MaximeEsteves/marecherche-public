// config/authGoogle.js
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";

export default function configurePassport() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL } = process.env;

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_CALLBACK_URL) {
    // Ne pas throw en prod automatiquement — mais log pour debug local.
    console.warn("Google OAuth env vars manquantes. Configurez GOOGLE_CLIENT_ID/SECRET/CALLBACK_URL.");
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: GOOGLE_CALLBACK_URL,
      },
      // verify callback
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();

          // Si pas d'email fourni par Google, on refuse (ton User.email est required)
          if (!email) {
            return done(new Error("Aucun email fourni par Google. Impossible de créer/lier le compte."), null);
          }

          // Cherche utilisateur existant par googleId ou email
          let user = await User.findOne({ $or: [{ googleId: profile.id }, { email }] });

          if (!user) {
            // Création d'un nouvel utilisateur
            const displayName = profile.displayName || "";
            const names = displayName.trim() ? displayName.split(" ") : [""];
            const firstName = names[0] || "";
            const lastName = names.slice(1).join(" ") || "";

            user = await User.create({
              googleId: profile.id,
              email,
              firstName,
              lastName,
              avatar: profile.photos?.[0]?.value || "",
            });
            return done(null, user);
          }

          // Si utilisateur trouvé mais sans googleId, on le lie
          if (!user.googleId) {
            user.googleId = profile.id;
            if (!user.avatar && profile.photos?.[0]?.value) {
              user.avatar = profile.photos[0].value;
            }
            await user.save();
          }

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
}
