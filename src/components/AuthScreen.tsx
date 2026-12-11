import { Camera, Eye, EyeOff, Lock, MapPin, Moon, Phone, Sun, User } from 'lucide-react';
import { useRef, useState } from 'react';
import { MOOD_OPTIONS } from '../data/moroccanSeed';
import { useLanguage } from '../i18n/LanguageContext';
import {
  getFirebaseAuthErrorMessage,
  loginWithGoogle,
  loginWithIdentifier,
  signupWithIdentifier,
} from '../services/moodFirestore';
import { compressImageFile } from '../utils/imageCompress';
import { LanguageSelector } from './LanguageSelector';
import { UserAvatar } from './UserAvatar';

interface AuthScreenProps {
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  externalError?: string | null;
}

export function AuthScreen({
  theme = 'dark',
  onToggleTheme,
  externalError = null,
}: AuthScreenProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [submitting, setSubmitting] = useState(false);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupIdentifier, setSignupIdentifier] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupCity, setSignupCity] = useState(t.auth.cityPlaceholder);
  const [signupAvatar, setSignupAvatar] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!loginIdentifier.trim() || !loginPassword) {
      setErrorMsg(t.auth.errMissingLogin);
      return;
    }

    setSubmitting(true);
    try {
      await loginWithIdentifier(loginIdentifier, loginPassword);
    } catch (err) {
      setErrorMsg(getFirebaseAuthErrorMessage(err, t.auth));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!signupName.trim() || !signupIdentifier.trim() || signupPassword.length < 6) {
      setErrorMsg(t.auth.errMissingSignup);
      return;
    }

    setSubmitting(true);
    try {
      await signupWithIdentifier({
        name: signupName,
        city: signupCity,
        identifier: signupIdentifier,
        password: signupPassword,
        avatarUrl: signupAvatar,
      });
    } catch (err) {
      setErrorMsg(getFirebaseAuthErrorMessage(err, t.auth));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setErrorMsg(getFirebaseAuthErrorMessage(err, t.auth));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 192, 0.78);
      setSignupAvatar(compressed);
    } catch {
      setErrorMsg(t.auth.errBadImage);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <header className="h-14 border-b border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-[#0B0E14]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto h-full px-4 flex items-center justify-between gap-3">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white shrink-0">
            MOOD
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector compact />

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
                title={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
                className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-slate-100 dark:bg-[#131822] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center gap-2 text-xs font-medium transition-colors"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.header.lightMode}</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.header.darkMode}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Editorial Brand Column */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-8 sm:p-10 flex flex-col justify-between shadow-sm dark:shadow-none">
            <div>
              <div className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                MOOD
              </div>
              <h1 className="mt-6 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-tight">
                {t.auth.heroTitle}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
                {t.auth.heroSubtitle}
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800/80 space-y-4">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.moods.fiveCore}
              </div>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((mood) => (
                  <span
                    key={mood.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${mood.activeClass}`}
                  >
                    <span>{mood.emoji}</span>
                    <span>{t.moods[mood.id]}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-6 sm:p-8 flex flex-col justify-center shadow-sm dark:shadow-none">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className={`flex-1 min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg('');
                }}
                className={`flex-1 min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t.auth.signupTab}
              </button>
            </div>

            {(errorMsg || externalError) && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
              >
                {errorMsg || externalError}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-phone"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t.auth.phoneOrEmail}
                  </label>
                  <div className="relative">
                    <Phone
                      className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="login-phone"
                      type="text"
                      dir="auto"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder={t.auth.phonePlaceholderLogin}
                      className="w-full h-12 ps-10 pe-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t.auth.password}
                  </label>
                  <div className="relative">
                    <Lock
                      className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t.auth.enterPassword}
                      className="w-full h-12 ps-10 pe-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? t.auth.signingIn : t.auth.loginButton}
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleLogin}
                  className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] hover:bg-slate-100 dark:hover:bg-slate-800/80 disabled:opacity-60 text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>{t.auth.googleContinue}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                {/* Profile Picture Upload UI */}
                <div className="flex items-center gap-4 pb-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full"
                  >
                    <UserAvatar
                      src={signupAvatar}
                      name={signupName || t.auth.fullName}
                      size="lg"
                    />
                    <span className="absolute -bottom-1 -end-1 h-7 w-7 rounded-full bg-blue-600 border-2 border-white dark:border-[#131822] flex items-center justify-center text-white">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
                    >
                      {signupAvatar ? t.auth.changeAvatar : t.auth.uploadAvatar}
                    </button>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.auth.avatarHint}
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {t.auth.fullName}
                    </label>
                    <div className="relative">
                      <User
                        className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-name"
                        type="text"
                        dir="auto"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder={t.auth.namePlaceholder}
                        className="w-full h-11 ps-10 pe-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="signup-city"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {t.auth.city}
                    </label>
                    <div className="relative">
                      <MapPin
                        className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="signup-city"
                        type="text"
                        dir="auto"
                        value={signupCity}
                        onChange={(e) => setSignupCity(e.target.value)}
                        placeholder={t.auth.cityPlaceholder}
                        className="w-full h-11 ps-10 pe-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t.auth.phoneOrEmail}
                  </label>
                  <div className="relative">
                    <Phone
                      className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-phone"
                      type="text"
                      dir="auto"
                      value={signupIdentifier}
                      onChange={(e) => setSignupIdentifier(e.target.value)}
                      placeholder={t.auth.phonePlaceholderSignup}
                      className="w-full h-11 ps-10 pe-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {t.auth.passwordMin}
                  </label>
                  <div className="relative">
                    <Lock
                      className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder={t.auth.createPassword}
                      className="w-full h-11 ps-10 pe-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? t.auth.creatingAccount : t.auth.createAccountBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
