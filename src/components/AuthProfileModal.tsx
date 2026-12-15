import React, { useEffect, useState } from 'react';
import {
  Bell,
  LogIn,
  LogOut,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { CREATOR_AVATAR_URL } from '../data/initialData';
import { StoredAccount, UserProfile } from '../types';

interface AuthProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  accounts: StoredAccount[];
  onSignUp: (data: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    avatarStyle: 'initials' | 'photo';
  }) => { ok: boolean; error?: string };
  onLogIn: (identifier: string, password: string) => {
    ok: boolean;
    error?: string;
  };
  onDemoLogin: () => void;
  onLogOut: () => void;
}

export function getUserInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function normalizeUsername(input: string): string {
  return input
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24);
}

export function AuthProfileModal({
  isOpen,
  onClose,
  currentUser,
  onSignUp,
  onLogIn,
  onDemoLogin,
  onLogOut,
}: AuthProfileModalProps) {
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form state
  const [fullName, setFullName] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [email, setEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [avatarStyle, setAvatarStyle] = useState<'initials' | 'photo'>('initials');

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
  }, [isOpen, authTab]);

  if (!isOpen) return null;

  const formattedHandle = normalizeUsername(usernameInput || fullName || 'username');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = onLogIn(loginIdentifier.trim(), loginPassword);
    if (!res.ok) {
      setError(res.error || 'Could not log in.');
      return;
    }
    setLoginIdentifier('');
    setLoginPassword('');
    onClose();
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanHandle = normalizeUsername(usernameInput || fullName);
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!cleanHandle) {
      setError('Please enter a valid username.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const res = onSignUp({
      fullName: fullName.trim(),
      username: cleanHandle,
      email: email.trim().toLowerCase(),
      password: signupPassword,
      avatarStyle,
    });
    if (!res.ok) {
      setError(res.error || 'Could not create account.');
      return;
    }

    setFullName('');
    setUsernameInput('');
    setEmail('');
    setSignupPassword('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B2942]/45 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] liquid-glass-modal rounded-t-[28px] sm:rounded-[28px] p-5 text-[#14181F] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {currentUser ? (
          /* ---------------- LOGGED-IN PROFILE STATE ---------------- */
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3 min-w-0">
                {currentUser.avatarStyle === 'photo' ? (
                  <img
                    src={CREATOR_AVATAR_URL}
                    alt={currentUser.fullName}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-xs shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2E90CF] to-[#FF639B] border-2 border-white shadow-xs flex items-center justify-center text-white text-[15px] font-bold shrink-0">
                    {getUserInitials(currentUser.fullName)}
                  </div>
                )}

                <div className="min-w-0">
                  <h2 className="text-[16.5px] font-semibold truncate">
                    {currentUser.fullName}
                  </h2>
                  <p className="text-[12.5px] text-[#5F6775] truncate">
                    @{currentUser.username} · postly.app/{currentUser.username}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Close profile"
              >
                <X className="w-4 h-4 text-[#4B5563]" />
              </button>
            </div>

            <div className="rounded-[18px] bg-white p-3.5 border border-black/6 space-y-2.5 mb-4">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#14181F]">
                <Bell className="w-4 h-4 text-[#FF639B]" />
                <span>Recent Updates</span>
              </div>
              <p className="text-[12.5px] text-[#5F6775]">
                • Signed in as <span className="font-medium text-[#14181F]">{currentUser.email}</span>.
              </p>
              <p className="text-[12.5px] text-[#5F6775]">
                • Your content ideas & auto-schedule queue are synced to this device.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onLogOut();
                onClose();
              }}
              className="w-full h-11 rounded-[14px] bg-[#FF4040]/10 hover:bg-[#FF4040]/18 text-[#D92B2B] text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        ) : (
          /* ---------------- GUEST MODE: LOG IN / CREATE ACCOUNT ---------------- */
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#2E90CF]/12 text-[#2E90CF] flex items-center justify-center">
                  <User className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-[16.5px] font-semibold leading-tight">
                    POSTLY Account
                  </h2>
                  <p className="text-[12px] text-[#5F6775]">
                    Guest Mode · Sign in to personalize your workspace
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center cursor-pointer"
                aria-label="Close authentication modal"
              >
                <X className="w-4 h-4 text-[#4B5563]" />
              </button>
            </div>

            {/* Segmented Switcher: Log In vs Create Account (Sign Up) */}
            <div
              className="p-1 rounded-[15px] bg-black/6 grid grid-cols-2 gap-1 mb-4"
              role="tablist"
              aria-label="Authentication options"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'login'}
                onClick={() => setAuthTab('login')}
                className={`h-9 rounded-[11px] text-[13px] font-semibold transition-all cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#14181F] shadow-xs'
                    : 'text-[#5A6270] hover:text-[#14181F]'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'signup'}
                onClick={() => setAuthTab('signup')}
                className={`h-9 rounded-[11px] text-[13px] font-semibold transition-all cursor-pointer ${
                  authTab === 'signup'
                    ? 'bg-white text-[#14181F] shadow-xs'
                    : 'text-[#5A6270] hover:text-[#14181F]'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-3 rounded-[12px] bg-[#FF4040]/12 border border-[#FF4040]/25 px-3.5 py-2.5 text-[12.5px] font-medium text-[#C82323]"
              >
                {error}
              </div>
            )}

            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#4D5562] mb-1">
                    Email or Username
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="you@example.com or @username"
                    className="w-full rounded-[14px] bg-white border border-black/10 px-3.5 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF639B]/50"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#4D5562] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-[14px] bg-white border border-black/10 px-3.5 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF639B]/50"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[14px] bg-[#FF639B] hover:bg-[#f2528b] text-white text-[14px] font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Log In</span>
                </button>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onDemoLogin();
                      onClose();
                    }}
                    className="w-full h-10 rounded-[13px] bg-white/80 hover:bg-white border border-black/10 text-[13px] font-medium text-[#2E90CF] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Quick Demo Creator Login</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#4D5562] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jordan Taylor"
                    className="w-full rounded-[14px] bg-white border border-black/10 px-3.5 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF639B]/50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] font-medium text-[#4D5562]">
                      Username / Handle
                    </label>
                    <span className="text-[11.5px] font-medium text-[#2E90CF]">
                      postly.app/{formattedHandle}
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(normalizeUsername(e.target.value))}
                    placeholder="jordantaylor"
                    className="w-full rounded-[14px] bg-white border border-black/10 px-3.5 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF639B]/50"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#4D5562] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="w-full rounded-[14px] bg-white border border-black/10 px-3.5 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF639B]/50"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#4D5562] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-[14px] bg-white border border-black/10 px-3.5 py-2.5 text-[14px] text-[#14181F] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF639B]/50"
                  />
                </div>

                {/* Avatar Style Choice */}
                <div>
                  <span className="block text-[12px] font-medium text-[#4D5562] mb-1.5">
                    Profile Avatar
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAvatarStyle('initials')}
                      className={`px-3 py-2 rounded-[12px] border flex items-center gap-2 text-[12.5px] font-medium cursor-pointer ${
                        avatarStyle === 'initials'
                          ? 'bg-white border-[#FF639B] text-[#14181F]'
                          : 'bg-white/55 border-black/10 text-[#5F6775]'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#2E90CF] to-[#FF639B] text-white text-[10px] font-bold flex items-center justify-center">
                        {getUserInitials(fullName || 'JT')}
                      </span>
                      <span>Initials Badge</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAvatarStyle('photo')}
                      className={`px-3 py-2 rounded-[12px] border flex items-center gap-2 text-[12.5px] font-medium cursor-pointer ${
                        avatarStyle === 'photo'
                          ? 'bg-white border-[#FF639B] text-[#14181F]'
                          : 'bg-white/55 border-black/10 text-[#5F6775]'
                      }`}
                    >
                      <img
                        src={CREATOR_AVATAR_URL}
                        alt="Creator portrait option"
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span>Creator Photo</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-[14px] bg-[#FF639B] hover:bg-[#f2528b] text-white text-[14px] font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account & Enter</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
