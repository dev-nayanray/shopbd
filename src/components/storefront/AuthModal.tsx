'use client';

import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';

// ============ PASSWORD STRENGTH CALCULATOR ============

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score <= 4) return { score, label: 'Fair', color: 'bg-amber-500' };
  return { score, label: 'Strong', color: 'bg-emerald-500' };
}

// ============ MAIN AUTH MODAL ============

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalTab, openAuthModal } = useUIStore();
  const { login, register, loginWithOAuth, isLoading } = useAuthStore();

  const [activeTab, setActiveTab] = useState<string>(authModalTab);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Auth flow states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [forgotEmail, setForgotEmail] = useState('');
  const [twoFACode, setTwoFACode] = useState('');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyToken, setVerifyToken] = useState('');

  // UI states
  const [loginError, setLoginError] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [twoFAError, setTwoFAError] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifySuccess, setVerifySuccess] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [showVerifyNotice, setShowVerifyNotice] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [localLoading, setLocalLoading] = useState(false);

  // Sync tab with store
  useEffect(() => {
    setActiveTab(authModalTab);
  }, [authModalTab]);

  // Reset forms when modal opens/closes
  useEffect(() => {
    if (!isAuthModalOpen) {
      setLoginError('');
      setRegisterError('');
      setForgotError('');
      setForgotSuccess(false);
      setTwoFAError('');
      setVerifyError('');
      setVerifySuccess(false);
      setShow2FA(false);
      setShowVerifyNotice(false);
      setTwoFACode('');
      setLocalLoading(false);
    }
  }, [isAuthModalOpen]);

  // ============ HANDLERS ============

  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError('');

      if (!loginForm.email || !loginForm.password) {
        setLoginError('Please fill in all fields');
        return;
      }

      const result = await login(loginForm.email, loginForm.password);
      if (result.success) {
        toast.success('Welcome back!');
        closeAuthModal();
        setLoginForm({ email: '', password: '' });
      } else {
        const err = result.error || 'Invalid credentials';
        setLoginError(err);
        // Check if 2FA is required
        if (err.toLowerCase().includes('2fa') || err.toLowerCase().includes('two-factor')) {
          setShow2FA(true);
        }
        toast.error(err);
      }
    },
    [login, loginForm, closeAuthModal]
  );

  const handle2FAVerify = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setTwoFAError('');

      if (!twoFACode || twoFACode.length !== 6) {
        setTwoFAError('Please enter a valid 6-digit code');
        return;
      }

      setLocalLoading(true);
      try {
        const res = await fetch('/api/auth/2fa/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: twoFACode }),
        });
        const data = await res.json();
        if (res.ok) {
          toast.success('2FA verification successful!');
          setShow2FA(false);
          setTwoFACode('');
          closeAuthModal();
        } else {
          setTwoFAError(data.error || 'Invalid code');
          toast.error(data.error || 'Invalid 2FA code');
        }
      } catch {
        setTwoFAError('Verification failed. Please try again.');
        toast.error('2FA verification failed');
      } finally {
        setLocalLoading(false);
      }
    },
    [twoFACode, closeAuthModal]
  );

  const handleRegister = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setRegisterError('');

      if (!registerForm.name || !registerForm.email || !registerForm.password) {
        setRegisterError('Please fill in all required fields');
        return;
      }

      if (registerForm.password.length < 8) {
        setRegisterError('Password must be at least 8 characters long');
        toast.error('Password must be at least 8 characters long');
        return;
      }

      if (registerForm.password !== registerForm.confirmPassword) {
        setRegisterError('Passwords do not match');
        toast.error('Passwords do not match');
        return;
      }

      const strength = getPasswordStrength(registerForm.password);
      if (strength.score <= 2) {
        setRegisterError('Password is too weak. Please use a stronger password.');
        toast.error('Please use a stronger password');
        return;
      }

      const result = await register({
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password,
        phone: registerForm.phone || undefined,
      });

      if (result.success) {
        setRegisteredEmail(registerForm.email);
        setShowVerifyNotice(true);
        toast.success('Registration successful! Please verify your email.');
        setRegisterForm({
          name: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: '',
        });
      } else {
        setRegisterError(result.error || 'Registration failed');
        toast.error(result.error || 'Registration failed');
      }
    },
    [register, registerForm]
  );

  const handleForgotPassword = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setForgotError('');
      setForgotSuccess(false);

      if (!forgotEmail) {
        setForgotError('Please enter your email address');
        return;
      }

      setLocalLoading(true);
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: forgotEmail }),
        });
        const data = await res.json();
        if (res.ok) {
          setForgotSuccess(true);
          toast.success('If an account with this email exists, a reset link has been sent.');
        } else {
          setForgotError(data.error || 'Failed to process request');
          toast.error(data.error || 'Failed to process request');
        }
      } catch {
        setForgotError('Something went wrong. Please try again.');
        toast.error('Something went wrong');
      } finally {
        setLocalLoading(false);
      }
    },
    [forgotEmail]
  );

  const handleVerifyEmail = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setVerifyError('');

      if (!verifyEmail || !verifyToken) {
        setVerifyError('Please enter both email and verification token');
        return;
      }

      setLocalLoading(true);
      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: verifyEmail, token: verifyToken }),
        });
        const data = await res.json();
        if (res.ok) {
          setVerifySuccess(true);
          toast.success('Email verified successfully! You can now sign in.');
        } else {
          setVerifyError(data.error || 'Verification failed');
          toast.error(data.error || 'Verification failed');
        }
      } catch {
        setVerifyError('Verification failed. Please try again.');
        toast.error('Email verification failed');
      } finally {
        setLocalLoading(false);
      }
    },
    [verifyEmail, verifyToken]
  );

  const handleGoogleLogin = useCallback(async () => {
    try {
      await loginWithOAuth('google');
    } catch {
      toast.error('Google sign-in failed');
    }
  }, [loginWithOAuth]);

  const handleGitHubLogin = useCallback(async () => {
    try {
      await loginWithOAuth('github');
    } catch {
      toast.error('GitHub sign-in failed');
    }
  }, [loginWithOAuth]);

  // ============ PASSWORD STRENGTH BAR ============

  const passwordStrength = getPasswordStrength(registerForm.password);
  const strengthPercent = registerForm.password
    ? (passwordStrength.score / 6) * 100
    : 0;

  // ============ TAB CHANGE HANDLER ============

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    // Reset errors when switching tabs
    setLoginError('');
    setRegisterError('');
    setForgotError('');
    setForgotSuccess(false);
    setShow2FA(false);
    setShowVerifyNotice(false);
    setTwoFAError('');
  };

  // ============ RENDER ============

  return (
    <Dialog open={isAuthModalOpen} onOpenChange={(open) => !open && closeAuthModal()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-white">
          <h2 className="text-2xl font-bold">Welcome to ShopBD</h2>
          <p className="text-amber-100 text-sm mt-1">
            Sign in to access your account, orders, and exclusive deals
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="w-full rounded-none border-b bg-transparent h-12">
            <TabsTrigger
              value="login"
              className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none"
            >
              Sign In
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none"
            >
              Register
            </TabsTrigger>
            <TabsTrigger
              value="forgot-password"
              className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-amber-500 rounded-none"
            >
              Reset Password
            </TabsTrigger>
          </TabsList>

          {/* ========== LOGIN TAB ========== */}
          <TabsContent value="login" className="p-6 mt-0">
            {/* 2FA Code Input */}
            {show2FA ? (
              <form onSubmit={handle2FAVerify} className="space-y-4">
                <div className="text-center mb-4">
                  <div className="mx-auto w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-3">
                    <ShieldCheck className="h-6 w-6 text-amber-600" />
                  </div>
                  <h3 className="text-lg font-semibold">Two-Factor Authentication</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter the 6-digit code from your authenticator app
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Verification Code</Label>
                  <Input
                    type="text"
                    placeholder="000000"
                    value={twoFACode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
                      setTwoFACode(val);
                    }}
                    className="text-center text-2xl tracking-[0.5em] font-mono h-14"
                    maxLength={6}
                    autoFocus
                  />
                </div>

                {twoFAError && (
                  <div className="flex items-center gap-2 text-sm text-red-500 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {twoFAError}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  disabled={localLoading || twoFACode.length !== 6}
                >
                  {localLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify Code
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setShow2FA(false);
                    setTwoFACode('');
                    setTwoFAError('');
                  }}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Sign In
                </Button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={loginForm.email}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, email: e.target.value })
                      }
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Password</Label>
                    <button
                      type="button"
                      className="text-xs text-amber-600 hover:text-amber-700 dark:text-amber-400"
                      onClick={() => openAuthModal('forgot-password')}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter password"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      className="pl-10 pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-7 w-7"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-center gap-2 text-sm text-red-500 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {loginError}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* OAuth Buttons — hide when in 2FA mode */}
            {!show2FA && (
              <>
                <div className="mt-4">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        Or continue with
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleGoogleLogin}
                      className="w-full"
                    >
                      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                          fill="#4285F4"
                        />
                        <path
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          fill="#34A853"
                        />
                        <path
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                          fill="#EA4335"
                        />
                      </svg>
                      Google
                    </Button>
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleGitHubLogin}
                      className="w-full"
                    >
                      <svg
                        className="mr-2 h-4 w-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                      GitHub
                    </Button>
                  </div>
                </div>

                {/* Demo Accounts */}
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                    Demo Accounts:
                  </p>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>👤 Customer: customer@shopbd.com</p>
                    <p>🔧 Admin: admin@shopbd.com</p>
                    <p>🏪 Vendor: vendor@shopbd.com</p>
                    <p>🔑 Password: password123</p>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          {/* ========== REGISTER TAB ========== */}
          <TabsContent value="register" className="p-6 mt-0">
            {/* Email Verification Notice */}
            {showVerifyNotice ? (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <div className="mx-auto w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-3">
                    <Mail className="h-6 w-6 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-semibold">Verify Your Email</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    We&apos;ve sent a verification link to{' '}
                    <span className="font-medium text-foreground">
                      {registeredEmail}
                    </span>
                    . Please check your inbox and enter the token below.
                  </p>
                </div>

                {verifySuccess ? (
                  <div className="text-center space-y-3">
                    <div className="mx-auto w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    </div>
                    <p className="text-emerald-600 font-medium">
                      Email verified successfully!
                    </p>
                    <Button
                      type="button"
                      className="bg-amber-600 hover:bg-amber-700"
                      onClick={() => {
                        setShowVerifyNotice(false);
                        openAuthModal('login');
                      }}
                    >
                      Sign In Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleVerifyEmail} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={verifyEmail}
                        onChange={(e) => setVerifyEmail(e.target.value)}
                        placeholder={registeredEmail}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Verification Token</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="text"
                          value={verifyToken}
                          onChange={(e) => setVerifyToken(e.target.value)}
                          className="pl-10"
                          placeholder="Enter verification token"
                          required
                        />
                      </div>
                    </div>

                    {verifyError && (
                      <div className="flex items-center gap-2 text-sm text-red-500 dark:text-red-400">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {verifyError}
                      </div>
                    )}

                    <Button
                      type="submit"
                      className="w-full bg-amber-600 hover:bg-amber-700"
                      disabled={localLoading}
                    >
                      {localLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          Verify Email
                          <CheckCircle2 className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full"
                      onClick={() => {
                        setShowVerifyNotice(false);
                        setVerifyError('');
                        setVerifyToken('');
                      }}
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Registration
                    </Button>

                    <p className="text-xs text-center text-muted-foreground">
                      Didn&apos;t receive the email? Check your spam folder or{' '}
                      <button
                        type="button"
                        className="text-amber-600 hover:text-amber-700 underline"
                        onClick={() => {
                          toast.info(
                            'In development mode, check the server console for the verification token.'
                          );
                        }}
                      >
                        request a new one
                      </button>
                    </p>
                  </form>
                )}
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Your full name"
                      value={registerForm.name}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, name: e.target.value })
                      }
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={registerForm.email}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, email: e.target.value })
                      }
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Phone (optional)</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="tel"
                      placeholder="+880 1XXX-XXXXXX"
                      value={registerForm.phone}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, phone: e.target.value })
                      }
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Password with strength indicator */}
                <div className="space-y-2">
                  <Label>Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 8 characters"
                      value={registerForm.password}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, password: e.target.value })
                      }
                      className="pl-10 pr-10"
                      required
                      minLength={8}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-7 w-7"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {/* Password Strength Indicator */}
                  {registerForm.password && (
                    <div className="space-y-1.5">
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color}`}
                          style={{ width: `${strengthPercent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs">
                        <span
                          className={
                            passwordStrength.label === 'Weak'
                              ? 'text-red-500'
                              : passwordStrength.label === 'Fair'
                              ? 'text-amber-500'
                              : 'text-emerald-500'
                          }
                        >
                          {passwordStrength.label}
                        </span>
                        <span className="text-muted-foreground">
                          {passwordStrength.score}/6 criteria met
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-xs text-muted-foreground">
                        <span
                          className={
                            registerForm.password.length >= 8
                              ? 'text-emerald-500'
                              : ''
                          }
                        >
                          {registerForm.password.length >= 8 ? '✓' : '○'} 8+
                          characters
                        </span>
                        <span
                          className={
                            /[A-Z]/.test(registerForm.password)
                              ? 'text-emerald-500'
                              : ''
                          }
                        >
                          {/[A-Z]/.test(registerForm.password) ? '✓' : '○'}{' '}
                          Uppercase
                        </span>
                        <span
                          className={
                            /[0-9]/.test(registerForm.password)
                              ? 'text-emerald-500'
                              : ''
                          }
                        >
                          {/[0-9]/.test(registerForm.password) ? '✓' : '○'}{' '}
                          Number
                        </span>
                        <span
                          className={
                            /[^A-Za-z0-9]/.test(registerForm.password)
                              ? 'text-emerald-500'
                              : ''
                          }
                        >
                          {/[^A-Za-z0-9]/.test(registerForm.password)
                            ? '✓'
                            : '○'}{' '}
                          Special char
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm password"
                      value={registerForm.confirmPassword}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      className="pl-10 pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-7 w-7"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  {registerForm.confirmPassword &&
                    registerForm.password !== registerForm.confirmPassword && (
                      <p className="text-xs text-red-500">Passwords do not match</p>
                    )}
                </div>

                {registerError && (
                  <div className="flex items-center gap-2 text-sm text-red-500 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {registerError}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  By creating an account, you agree to our{' '}
                  <span className="text-amber-600 cursor-pointer">
                    Terms of Service
                  </span>{' '}
                  and{' '}
                  <span className="text-amber-600 cursor-pointer">
                    Privacy Policy
                  </span>
                </p>
              </form>
            )}
          </TabsContent>

          {/* ========== FORGOT PASSWORD TAB ========== */}
          <TabsContent value="forgot-password" className="p-6 mt-0">
            {forgotSuccess ? (
              <div className="text-center space-y-4">
                <div className="mx-auto w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                </div>
                <h3 className="text-lg font-semibold">Check Your Email</h3>
                <p className="text-sm text-muted-foreground">
                  If an account with{' '}
                  <span className="font-medium text-foreground">{forgotEmail}</span>{' '}
                  exists, you&apos;ll receive a password reset link shortly.
                </p>
                <p className="text-xs text-muted-foreground">
                  In development mode, check the server console for the reset token.
                </p>
                <Button
                  type="button"
                  className="bg-amber-600 hover:bg-amber-700"
                  onClick={() => {
                    setForgotSuccess(false);
                    setForgotEmail('');
                    openAuthModal('login');
                  }}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="text-center mb-4">
                  <div className="mx-auto w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-3">
                    <KeyRound className="h-6 w-6 text-amber-600" />
                  </div>
                  <h3 className="text-lg font-semibold">Reset Your Password</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter your email address and we&apos;ll send you a link to reset
                    your password.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {forgotError && (
                  <div className="flex items-center gap-2 text-sm text-red-500 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {forgotError}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  disabled={localLoading}
                >
                  {localLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending reset link...
                    </>
                  ) : (
                    <>
                      Send Reset Link
                      <Mail className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setForgotError('');
                    openAuthModal('login');
                  }}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Sign In
                </Button>
              </form>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
