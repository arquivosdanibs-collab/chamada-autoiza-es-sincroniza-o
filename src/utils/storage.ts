import { AppState, AppConfig, Athlete, Presence, Evaluation, AllowedUser } from '../types';
import { DEFAULT_CONFIG, INITIAL_ALLOWED_USERS, INITIAL_ATHLETES, INITIAL_PRESENCE, INITIAL_EVALUATIONS } from './defaults';

const DEFAULT_STORAGE_KEY = 'escolinha_futebol_app_state_v1';
const ACCOUNTS_INDEX_KEY = 'escolinha_accounts_index_v1';

export interface AccountSummary {
  email: string;
  appName: string;
  techName: string;
  sheetsUrl: string;
  lastAccess: string;
}

export function getAccountStorageKey(email?: string): string {
  if (!email) return DEFAULT_STORAGE_KEY;
  const clean = email.trim().toLowerCase().replace(/[^a-z0-9_@.-]/g, '_');
  if (!clean) return DEFAULT_STORAGE_KEY;
  return `escolinha_state_${clean}`;
}

export function getAccountRegistry(): AccountSummary[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_INDEX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Error reading account registry:', e);
  }
  return [];
}

export function updateAccountRegistry(summary: Omit<AccountSummary, 'lastAccess'>): void {
  try {
    const list = getAccountRegistry();
    const cleanEmail = summary.email.trim().toLowerCase();
    if (!cleanEmail) return;

    const index = list.findIndex((a) => a.email.toLowerCase() === cleanEmail);
    const updatedItem: AccountSummary = {
      email: cleanEmail,
      appName: summary.appName || 'Escolinha de Futebol',
      techName: summary.techName || 'Técnico Responsável',
      sheetsUrl: summary.sheetsUrl || '',
      lastAccess: new Date().toISOString(),
    };

    if (index >= 0) {
      list[index] = { ...list[index], ...updatedItem };
    } else {
      list.push(updatedItem);
    }

    localStorage.setItem(ACCOUNTS_INDEX_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Error updating account registry:', e);
  }
}

export function removeAccountFromRegistry(email: string): AccountSummary[] {
  try {
    const list = getAccountRegistry();
    const cleanEmail = email.trim().toLowerCase();
    const updated = list.filter((a) => a.email.toLowerCase() !== cleanEmail);
    localStorage.setItem(ACCOUNTS_INDEX_KEY, JSON.stringify(updated));

    const key = getAccountStorageKey(cleanEmail);
    localStorage.removeItem(key);

    return updated;
  } catch (e) {
    console.error('Error removing account from registry:', e);
    return getAccountRegistry();
  }
}

export function loadLocalState(userEmail?: string): AppState {
  const targetEmail = userEmail?.trim().toLowerCase();
  const key = getAccountStorageKey(targetEmail);

  try {
    // 1. Try loading directly from email key
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        athletes: parsed.athletes || [],
        presence: parsed.presence || [],
        evaluations: parsed.evaluations || [],
        allowedUsers: parsed.allowedUsers || (targetEmail ? [{ email: targetEmail, name: 'Administrador', role: 'admin', phone: '' }] : INITIAL_ALLOWED_USERS),
        config: {
          ...DEFAULT_CONFIG,
          userEmail: targetEmail || parsed.config?.userEmail || '',
          ...(parsed.config || {}),
        },
        deletedIds: parsed.deletedIds || [],
        lastSyncedAt: parsed.lastSyncedAt,
      };
    }

    // 2. If targetEmail is provided, check if email belongs as collaborator to another saved school
    if (targetEmail) {
      const registry = getAccountRegistry();
      for (const account of registry) {
        const accKey = getAccountStorageKey(account.email);
        const accRaw = localStorage.getItem(accKey);
        if (accRaw) {
          try {
            const accParsed = JSON.parse(accRaw);
            const isCollaborator = (accParsed.allowedUsers || []).some(
              (u: AllowedUser) => u.email.trim().toLowerCase() === targetEmail
            );
            if (isCollaborator) {
              return {
                athletes: accParsed.athletes || [],
                presence: accParsed.presence || [],
                evaluations: accParsed.evaluations || [],
                allowedUsers: accParsed.allowedUsers || [],
                config: {
                  ...DEFAULT_CONFIG,
                  ...(accParsed.config || {}),
                  userEmail: targetEmail,
                },
                deletedIds: accParsed.deletedIds || [],
                lastSyncedAt: accParsed.lastSyncedAt,
              };
            }
          } catch (e) {}
        }
      }
    }

    // 3. Fallback to default legacy key if no email provided
    if (!targetEmail) {
      const legacyRaw = localStorage.getItem(DEFAULT_STORAGE_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        return {
          athletes: parsed.athletes || INITIAL_ATHLETES,
          presence: parsed.presence || INITIAL_PRESENCE,
          evaluations: parsed.evaluations || INITIAL_EVALUATIONS,
          allowedUsers: parsed.allowedUsers || INITIAL_ALLOWED_USERS,
          config: { ...DEFAULT_CONFIG, ...(parsed.config || {}) },
          deletedIds: parsed.deletedIds || [],
          lastSyncedAt: parsed.lastSyncedAt,
        };
      }
    }
  } catch (err) {
    console.error('Error loading local state:', err);
  }

  // 4. Create new isolated state for new email / default
  return {
    athletes: targetEmail ? [] : INITIAL_ATHLETES,
    presence: targetEmail ? [] : INITIAL_PRESENCE,
    evaluations: targetEmail ? [] : INITIAL_EVALUATIONS,
    allowedUsers: targetEmail
      ? [{ email: targetEmail, name: 'Administrador da Escolinha', role: 'admin', phone: '' }]
      : INITIAL_ALLOWED_USERS,
    config: {
      ...DEFAULT_CONFIG,
      userEmail: targetEmail || '',
      appName: targetEmail ? 'Escolinha de Futebol' : DEFAULT_CONFIG.appName,
    },
    deletedIds: [],
  };
}

export function saveLocalState(state: AppState, targetEmail?: string): void {
  const emailToUse = (targetEmail || state.config.userEmail || '').trim().toLowerCase();
  const key = getAccountStorageKey(emailToUse);

  try {
    localStorage.setItem(key, JSON.stringify(state));

    // Also update legacy key if default
    if (!emailToUse || key === DEFAULT_STORAGE_KEY) {
      localStorage.setItem(DEFAULT_STORAGE_KEY, JSON.stringify(state));
    }

    // Register account in registry if email exists
    if (emailToUse) {
      updateAccountRegistry({
        email: emailToUse,
        appName: state.config.appName || 'Escolinha de Futebol',
        techName: state.config.techName || 'Técnico Responsável',
        sheetsUrl: state.config.sheetsUrl || '',
      });
    }
  } catch (err) {
    console.error('Error saving local state:', err);
  }
}

/**
 * Checks authorization of user email against isolated state or Apps Script
 */
export async function checkUserAuthorization(
  email: string
): Promise<{ authorized: boolean; role: 'admin' | 'colaborador'; name: string; loadedState: AppState }> {
  const normalizedEmail = email.trim().toLowerCase();
  const loadedState = loadLocalState(normalizedEmail);
  const { sheetsUrl } = loadedState.config;
  const allowedUsers = loadedState.allowedUsers || [];

  // Check local allowed users
  const localUser = allowedUsers.find(
    (u) => u.email.trim().toLowerCase() === normalizedEmail
  );

  // If sheetsUrl is configured for this school, verify against its specific Apps Script
  if (sheetsUrl && sheetsUrl.startsWith('http')) {
    try {
      let data: any = null;

      try {
        const proxyRes = await fetch('/api/apps-script-proxy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sheetsUrl,
            payload: {
              action: 'checkUser',
              email: normalizedEmail,
            },
          }),
        });

        const contentType = proxyRes.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          data = await proxyRes.json();
        }
      } catch (proxyErr) {
        console.warn('Proxy fetch failed or not available:', proxyErr);
      }

      if (!data) {
        const directRes = await fetch(sheetsUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'checkUser',
            email: normalizedEmail,
          }),
          redirect: 'follow',
        });

        if (directRes.ok) {
          const text = await directRes.text();
          try {
            data = JSON.parse(text);
          } catch (e) {}
        }
      }

      if (data && data.status === 'success' && data.authorized) {
        return {
          authorized: true,
          role: data.role || 'colaborador',
          name: data.name || localUser?.name || 'Usuário do Sistema',
          loadedState,
        };
      }
    } catch (err) {
      console.warn('Apps Script checkUser failed, falling back to local allowed list:', err);
    }
  }

  if (localUser) {
    return {
      authorized: true,
      role: localUser.role,
      name: localUser.name,
      loadedState,
    };
  }

  // Allow any valid email to act as admin/creator of their isolated school dataset
  return {
    authorized: true,
    role: 'admin',
    name: 'Administrador da Escolinha',
    loadedState,
  };
}

/**
 * Synchronizes entire state with Google Apps Script Web App URL
 */
export async function syncWithGoogleSheets(
  state: AppState
): Promise<{ success: boolean; message: string; updatedState?: AppState }> {
  const { sheetsUrl, sheetsSyncEnabled, userEmail, userName } = state.config;

  if (!sheetsSyncEnabled || !sheetsUrl) {
    return {
      success: false,
      message: 'Sincronização em nuvem desativada ou URL do Google Apps Script não configurada nas Configurações.',
    };
  }

  try {
    const payload = {
      action: 'sync',
      email: userEmail,
      name: userName,
      athletes: state.athletes,
      presence: state.presence,
      evaluations: state.evaluations,
      allowedUsers: state.allowedUsers,
      deletedIds: state.deletedIds,
      config: {
        appName: state.config.appName,
        techName: state.config.techName,
        techPhone: state.config.techPhone,
        techEmail: state.config.techEmail,
        logoEmoji: state.config.logoEmoji,
        primaryColor: state.config.primaryColor,
        locations: state.config.locations,
        categories: state.config.categories,
        msgBirthday: state.config.msgBirthday,
        msgAthlete: state.config.msgAthlete,
        msgEvaluation: state.config.msgEvaluation,
        msgPresence: state.config.msgPresence,
        msgEvasion: state.config.msgEvasion,
      },
    };

    let data: any = null;

    try {
      const proxyRes = await fetch('/api/apps-script-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sheetsUrl, payload }),
      });

      const contentType = proxyRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await proxyRes.json();
      }
    } catch (proxyErr) {
      console.warn('Proxy fetch failed or not available:', proxyErr);
    }

    if (!data) {
      const directRes = await fetch(sheetsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
      });

      if (!directRes.ok) {
        throw new Error(`HTTP Error ${directRes.status}`);
      }

      const text = await directRes.text();
      try {
        data = JSON.parse(text);
      } catch (parseErr) {
        throw new Error('Resposta inválida do Google Apps Script. Verifique se o Script foi publicado como Web App com acesso para "Qualquer pessoa" (Anyone).');
      }
    }

    if (data && data.status === 'success') {
      const now = new Date().toISOString();
      const updatedState: AppState = {
        ...state,
        athletes: Array.isArray(data.athletes) ? data.athletes : state.athletes,
        presence: Array.isArray(data.presence) ? data.presence : state.presence,
        evaluations: Array.isArray(data.evaluations) ? data.evaluations : state.evaluations,
        allowedUsers: Array.isArray(data.allowedUsers) ? data.allowedUsers : state.allowedUsers,
        deletedIds: [], // reset deleted tracker after sync
        lastSyncedAt: now,
        config: {
          ...state.config,
          ...(data.config && typeof data.config === 'object' ? data.config : {}),
          isEmailAuthorized: data.authorized !== undefined ? data.authorized : state.config.isEmailAuthorized,
          isUserAdmin: data.role ? data.role === 'admin' : state.config.isUserAdmin,
        },
      };

      saveLocalState(updatedState, userEmail);
      return {
        success: true,
        message: 'Dados sincronizados com sucesso com a Planilha Google!',
        updatedState,
      };
    } else {
      return {
        success: false,
        message: data?.message || 'Erro de autorização ou execução na planilha.',
      };
    }
  } catch (err: any) {
    console.error('Error during Google Sheets sync:', err);
    return {
      success: false,
      message: `Falha na conexão com a planilha: ${err.message || 'Verifique a URL do Google Apps Script'}`,
    };
  }
}

