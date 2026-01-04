import React from 'react';
import UserHome from './pages/UserHome';
import AdminHome from './pages/AdminHome';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import HeaderAuthControls from './components/HeaderAuthControls';

// простая функция: понимаем, в Телеге мы или нет
function isTelegramWebApp() {
  if (typeof window === 'undefined') return false;
  const tg = (window as any).Telegram?.WebApp;

  // ВАЖНО:
  // Telegram.WebApp существует и в обычном браузере,
  // но initData будет ПУСТОЙ строкой.
  // Значит, "мы реально в Telegram" только если initData непустой.
  if (!tg) return false;
  if (typeof tg.initData !== 'string') return false;
  return tg.initData.length > 0;
}


// Внутренний компонент, который уже имеет доступ к useAuth
function AppInner() {
  const { user, status, loginWithInitData } = useAuth();

  // 1) Пока загружаем токен / юзера
  if (status === 'loading') {
    return (
      <div className="app-root">
        <div className="app-shell">
          <main className="app-content">
            <div className="center">Загружаем...</div>
          </main>
        </div>
      </div>
    );
  }

  // 2) Если не авторизованы
  if (status === 'unauth') {
    const inTelegram = isTelegramWebApp();

    // === DEV РЕЖИМ ДЛЯ ЛОКАЛЬНОЙ РАЗРАБОТКИ ===
    // Если мы не в Telegram И мы в dev-режиме (npm run dev),
    // показываем экран с кнопкой "Dev: войти через initData"
    if (!inTelegram && import.meta.env.DEV) {
      return <DevLoginScreen />;
    }

    // === ПРОДАКШЕН-ПОВЕДЕНИЕ ===
    // 2.1) Не Телега — говорим, что надо зайти через Telegram
    if (!inTelegram) {
      return (
        <div className="app-root">
          <div className="app-shell">
            <main className="app-content">
              <div className="center">
                <h1 className="app-title">Gym Trainer</h1>
                <p className="app-subtitle">Открой это приложение через Telegram</p>
                <p>Перейди в бота и запусти Mini App с кнопки.</p>
                {/* сюда потом добавишь ссылку на бота, когда он будет готов */}
                {/* <a href="https://t.me/ТВОЙ_БОТ" target="_blank">Перейти в бота</a> */}
              </div>
            </main>
          </div>
        </div>
      );
    }

    // 2.2) Мы в Telegram, но авторизация не прошла — показываем кнопки для отладки
    return (
      <div className="app-root">
        <div className="app-shell">
          <main className="app-content">
            <div className="center">
              <h1 className="app-title">Gym Trainer</h1>
              <p className="app-subtitle">Не удалось авторизоваться через Telegram</p>

              <p>Попробуй закрыть и заново открыть мини-приложение.</p>

              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button
                  className="tg-btn"
                  onClick={async () => {
                    try {
                      const tg = (window as any).Telegram?.WebApp;
                      if (!tg || !tg.initData) return alert('initData отсутствует');
                      await loginWithInitData(tg.initData);
                      alert('Login attempt sent');
                    } catch (e: any) {
                      alert('Ошибка автологина: ' + (e.message || e));
                    }
                  }}
                >
                  Попробовать снова (использовать initData из WebApp)
                </button>

                <button
                  className="tg-btn tg-btn-outline"
                  onClick={async () => {
                    const s = window.prompt('Вставь initData и нажми OK');
                    if (!s) return;
                    try {
                      await loginWithInitData(s);
                      alert('Пробуем логин…');
                    } catch (e: any) {
                      alert('Ошибка логина: ' + (e.message || e));
                    }
                  }}
                >
                  Вставить initData вручную
                </button>

                {import.meta.env.DEV && (
                  <button
                    className="tg-btn tg-btn-secondary"
                    onClick={async () => {
                      try {
                        const resp = await fetch('/api/dev/initdata');
                        const data = await resp.json();
                        if (!data?.initData) return alert('Dev-эндпоинт вернул ошибку');
                        await loginWithInitData(data.initData);
                        alert('Попытка логина с генерированным initData отправлена');
                      } catch (e: any) {
                        alert('Ошибка: ' + (e.message || e));
                      }
                    }}
                  >
                    Dev: сгенерировать initData и войти
                  </button>
                )}
              </div>

              <div style={{ marginTop: 16, fontSize: 13, color: '#666' }}>
                <p>Подсказки:</p>
                <ul style={{ textAlign: 'left' }}>
                  <li>Открой DevTools → Console и Network, чтобы увидеть ошибки и ответ сервера</li>
                  <li>Если видишь "Invalid initData hash" — открой Mini App через Telegram (initData должен быть подписан ботом)</li>
                  <li>В DEV мы автоматически попытаемся сгенерировать тестовый initData и залогиниться — если вы не хотите этого поведения, закройте Dev режим</li>
                </ul>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // 3) status === 'auth' — пользователь авторизован
  const isTrainer = user?.role === 'TRAINER' || user?.role === 'ADMIN';

  return (
    <div className="app-root">
      <div className="app-shell">
        <header className="app-header">
          <div>
            <h1 className="app-title">Gym Trainer</h1>
            <p className="app-subtitle">
              {isTrainer ? 'Панель тренера' : 'Ваши тренировки и заявки'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {/* Переключателя ролей больше нет, только инфо о пользователе */}
            <HeaderAuthControls />
          </div>
        </header>

        <main className="app-content">
          {isTrainer ? <AdminHome /> : <UserHome />}
        </main>
      </div>
    </div>
  );
}

// ===== DEV КОМПОНЕНТ ДЛЯ ЛОКАЛЬНОГО ЛОГИНА =====
function DevLoginScreen() {
  const { loginWithInitData } = useAuth();
  const [loading, setLoading] = React.useState(false);

  const [generated, setGenerated] = React.useState<string | null>(null);

  async function onDevLogin() {
    const initData = window.prompt('Вставь Telegram initData (для DEV-теста)');
    if (!initData) return;
    setLoading(true);
    try {
      await loginWithInitData(initData);
      alert('Dev-логин успешен');
    } catch (e: any) {
      alert('Dev-логин не удался: ' + (e.message || e));
    } finally {
      setLoading(false);
    }
  }

  async function onGenerate(telegramId = '1001341655') {
    setLoading(true);
    try {
      const res = await fetch(`/api/dev/initdata?telegramId=${encodeURIComponent(telegramId)}`);
      const data = await res.json();
      if (data && data.initData) {
        setGenerated(data.initData);
        await loginWithInitData(data.initData);
        alert('Dev-логин успешен (сгенерирован initData)');
      } else {
        alert('Не удалось сгенерировать initData');
      }
    } catch (e: any) {
      alert('Ошибка генерации initData: ' + (e.message || e));
    } finally {
      setLoading(false);
    }
  }

  function onCopyGenerated() {
    if (!generated) return;
    try {
      navigator.clipboard.writeText(generated);
      alert('InitData скопирован в буфер');
    } catch {
      window.prompt('Скопируй вручную initData:', generated);
    }
  }

  return (
    <div className="app-root">
      <div className="app-shell">
        <main className="app-content">
          <div className="center">
            <h1 className="app-title">Gym Trainer (DEV режим)</h1>
            <p className="app-subtitle">Сейчас ты в обычном браузере.</p>
            <p>Для разработки можешь войти вручную через initData или сгенерировать тестовый initData одним кликом.</p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
              <button className="tg-btn" onClick={onDevLogin} disabled={loading}>
                {loading ? 'Логинимся…' : 'Dev: вставить initData'}
              </button>

              <button className="tg-btn tg-btn-outline" onClick={() => onGenerate()} disabled={loading}>
                {loading ? 'Генерируем…' : 'Dev: сгенерировать и войти'}
              </button>

              <button className="tg-btn tg-btn-secondary" onClick={onCopyGenerated} disabled={!generated}>
                {generated ? 'Скопировать последний initData' : 'Скопировать last initData'}
              </button>
            </div>

            {generated && (
              <div style={{ marginTop: 12, textAlign: 'left' }}>
                <label style={{ fontSize: 12, color: '#666' }}>Последний сгенерированный initData (dev):</label>
                <textarea readOnly value={generated} style={{ width: '100%', height: 80, marginTop: 6 }} />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;
