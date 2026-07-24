import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Mail, AlertCircle, ArrowRight, Loader2, KeyRound, Building2, UserCheck, Trash2 } from 'lucide-react';
import { AppConfig, AllowedUser, AppState } from '../types';
import { checkUserAuthorization, getAccountRegistry, removeAccountFromRegistry, AccountSummary } from '../utils/storage';

interface LoginScreenProps {
  config: AppConfig;
  allowedUsers: AllowedUser[];
  onLoginSuccess: (
    email: string,
    name: string,
    isEmailAuthorized: boolean,
    isUserAdmin: boolean,
    loadedState?: AppState
  ) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  config,
  onLoginSuccess,
}) => {
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [accountsList, setAccountsList] = useState<AccountSummary[]>([]);

  useEffect(() => {
    const registry = getAccountRegistry();
    setAccountsList(registry);
  }, []);

  const handleSelectAccount = (account: AccountSummary) => {
    setEmailInput(account.email);
    executeLogin(account.email, '');
  };

  const handleDeleteAccount = (account: AccountSummary, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Deseja remover a escolinha "${account.appName || account.email}" deste dispositivo?`)) {
      const updated = removeAccountFromRegistry(account.email);
      setAccountsList(updated);
    }
  };

  const executeLogin = async (emailToLogin: string, customName: string) => {
    const cleanEmail = emailToLogin.trim().toLowerCase();

    if (!cleanEmail) {
      setErrorMsg('Por favor, informe seu e-mail de acesso.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const result = await checkUserAuthorization(cleanEmail);

      if (result.authorized) {
        const finalName = customName.trim() || result.name || 'Usuário Autorizado';
        onLoginSuccess(cleanEmail, finalName, true, result.role === 'admin', result.loadedState);
      } else {
        setErrorMsg('E-mail não cadastrado no sistema. Solicite ao administrador a liberação do seu acesso.');
      }
    } catch (err: any) {
      console.error('Login authorization error:', err);
      setErrorMsg('Ocorreu um erro ao verificar permissões. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeLogin(emailInput, nameInput);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex items-center justify-center p-4 sm:p-6 select-none font-sans antialiased text-slate-100">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="w-full max-w-md bg-white text-slate-800 border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Top Decorative Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-white mx-auto flex items-center justify-center text-3xl shadow-lg shadow-emerald-500/30 font-bold mb-3">
            <span>{config.logoEmoji || '⚽'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
            {config.appName || 'Escolinha de Futebol'}
          </h1>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Sistema Multi-Escolinhas com Planilhas Separadas
          </p>
        </div>

        {/* Existing Accounts List (if available on device) */}
        {accountsList.length > 0 && (
          <div className="mb-6 bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2.5 text-slate-900 font-bold text-xs">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>Escolinhas salvas neste dispositivo:</span>
            </div>
            <div className="space-y-2">
              {accountsList.map((acc) => (
                <div
                  key={acc.email}
                  onClick={() => !loading && handleSelectAccount(acc)}
                  className="w-full text-left p-3 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <div className="min-w-0 flex-1 pr-1">
                    <div className="font-bold text-xs text-slate-900 truncate">
                      {acc.appName || 'Escolinha de Futebol'}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{acc.email}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleDeleteAccount(acc, e)}
                      title="Apagar escolinha salva"
                      aria-label="Apagar escolinha salva"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Login Form Box */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 mb-5">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="font-bold text-sm text-slate-900">Acesso via E-mail</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Cada e-mail carrega uma escolinha isolada, com seus próprios atletas, configurações e planilha Google associada.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              E-mail do Administrador ou Colaborador *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="exemplo@escolinha.com"
                className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Seu Nome (Opcional)
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Ex: Prof. Carlos Silva"
              className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all shadow-xs"
            />
          </div>

          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Carregando Escolinha...</span>
              </>
            ) : (
              <>
                <span>Entrar na Escolinha</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Access Hint Box */}
        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
            <KeyRound className="w-3.5 h-3.5 text-amber-500" />
            <span>Dados isolados por e-mail e planilha individualizada.</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

