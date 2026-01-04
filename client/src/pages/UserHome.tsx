import React, { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Tabs from '../components/Tabs';


const API_BASE_URL = 'http://localhost:4000/api';

// типы для заявок
type ApplicationStatus = 'NEW' | 'APPROVED' | 'REJECTED';
type TrainingGoal = 'loss' | 'mass' | 'quality';

interface Application {
  _id: string;
  userId: string;
  name: string;
  age: number;
  weight: number;
  height: number;
  medical: string;
  goal: TrainingGoal;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

// тип для тренировок (пока моки)
interface Training {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  status: 'ACTIVE' | 'ARCHIVED';
  planFileUrl?: string;
  createdAt?: string;
}

// временный userId: читаем из query param `?user=...` или используем дефолт
const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
const DEV_USER_ID = (urlParams && urlParams.get('user')) || 'test-user-1';

function UserHome() {
  const [activeTab, setActiveTab] = useState<'trainings' | 'application'>(
    'trainings',
  );

  // ---- ТРЕНИРОВКИ ПОЛЬЗОВАТЕЛЯ ----
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loadingTrainings, setLoadingTrainings] = useState<boolean>(false);
  const [errorTrainings, setErrorTrainings] = useState<string | null>(null);

  // ---- СОСТОЯНИЕ ЗАЯВКИ ----
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // ---- ПОЛЯ ФОРМЫ ----
  const [name, setName] = useState('');
  const [age, setAge] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [height, setHeight] = useState<string>('');
  const [medical, setMedical] = useState('');
  const [goal, setGoal] = useState<TrainingGoal | ''>('');

  // --- modal state ---
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  // загрузка моей заявки при заходе на экран
  useEffect(() => {
    async function loadApplication() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${API_BASE_URL}/applications/my`, {
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': DEV_USER_ID,
          },
        });

        if (!res.ok) {
          throw new Error(`Ошибка загрузки заявки: ${res.status}`);
        }

        const data = (await res.json()) as Application | null;
        setApplication(data);
      } catch (e: any) {
        console.error(e);
        setError('Не удалось загрузить вашу заявку. Попробуйте позже.');
      } finally {
        setLoading(false);
      }
    }

    loadApplication();
    loadMyTrainings();
  }, []);

  // загрузка моих тренировок
  async function loadMyTrainings() {
    try {
      setLoadingTrainings(true);
      setErrorTrainings(null);

      const res = await fetch(`${API_BASE_URL}/trainings/my`, {
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': DEV_USER_ID,
        },
      });

      if (!res.ok) {
        throw new Error(`Ошибка загрузки тренировок: ${res.status}`);
      }

      const data = (await res.json()) as Training[];
      setTrainings(data);
    } catch (e: any) {
      console.error(e);
      setErrorTrainings('Не удалось загрузить тренировки.');
    } finally {
      setLoadingTrainings(false);
    }
  }





  // отправка формы заявки
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    try {
      if (!goal) {
        setError('Пожалуйста, выберите цель тренировок.');
        return;
      }

      const body = {
        name,
        age: Number(age),
        weight: Number(weight),
        height: Number(height),
        medical,
        goal,
      };

      const res = await fetch(`${API_BASE_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': DEV_USER_ID,
        },
        body: JSON.stringify(body),
      });

      // если уже есть активная заявка
      if (res.status === 409) {
        const conflictData = await res.json();
        setApplication(conflictData.application);
        setError('У вас уже есть активная заявка.');
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || 'Ошибка при отправке заявки');
      }

      const created = (await res.json()) as Application;
      setApplication(created);

      // очищаем форму
      setName('');
      setAge('');
      setWeight('');
      setHeight('');
      setMedical('');
      setGoal('');
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Не удалось отправить заявку.');
    }
  }

  return (
    <div>
      <Tabs
        tabs={[
          { id: 'trainings', label: 'Мои тренировки' },
          { id: 'application', label: 'Оставить заявку' },
        ]}
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'trainings' | 'application')}
      />

      {/* Вкладка "Мои тренировки" (пока без бэка) */}
      {activeTab === 'trainings' && (
        <>
          {loadingTrainings ? (
            <p style={{ fontSize: 13 }}>Загрузка тренировок...</p>
          ) : errorTrainings ? (
            <p style={{ color: 'red', fontSize: 13 }}>{errorTrainings}</p>
          ) : trainings.length === 0 ? (
            <p style={{ fontSize: 13 }}>
              У вас пока нет тренировок. Оставьте заявку тренеру ✋
            </p>
          ) : (
            trainings.map((tr) => (
              <div key={tr._id} className="tg-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div>
                      <div className="tg-card-header">{tr.title}</div>
                    {tr.description && (
                      <div className="tg-card-sub">{tr.description}</div>
                    )}
                    <div className="tg-status">
                      Статус:{' '}
                      {tr.status === 'ACTIVE' ? 'активная' : 'архив'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {tr.planFileUrl ? (
                      <button
                        type="button"
                        className="tg-btn tg-btn-outline"
                        onClick={() => setSelectedPlanId(tr._id)}
                      >
                        Открыть план
                      </button>
                    ) : (
                      <button type="button" className="tg-btn tg-btn-outline" disabled>
                        План отсутствует
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {/* Вкладка "Оставить заявку" */}
      {activeTab === 'application' && (
        <>
          {loading ? (
            <p style={{ fontSize: 13 }}>Загрузка вашей заявки...</p>
          ) : application ? (
            <div className="tg-card">
              <div className="tg-card-header">Заявка уже отправлена ✅</div>
              <div className="tg-status">
                Статус: <b>{application.status}</b>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="tg-field">
                <label className="tg-label">Имя</label>
                <input
                  className="tg-input"
                  placeholder="Ваше имя"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="tg-field">
                <label className="tg-label">Возраст</label>
                <input
                  type="number"
                  className="tg-input"
                  placeholder="Например: 25"
                  min={10}
                  max={100}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>

              <div className="tg-field">
                <label className="tg-label">Вес (кг)</label>
                <input
                  type="number"
                  className="tg-input"
                  placeholder="Например: 72"
                  required
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>

              <div className="tg-field">
                <label className="tg-label">Рост (см)</label>
                <input
                  type="number"
                  className="tg-input"
                  placeholder="Например: 175"
                  required
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>

              <div className="tg-field">
                <label className="tg-label">
                  Есть ли медицинские противопоказания?
                </label>
                <textarea
                  className="tg-textarea"
                  placeholder="Если есть — укажите какие. Если нет — напишите: нет."
                  required
                  value={medical}
                  onChange={(e) => setMedical(e.target.value)}
                />
              </div>

              <div className="tg-field">
                <label className="tg-label">Цель тренировок</label>
                <select
                  className="tg-input"
                  required
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as TrainingGoal)}
                >
                  <option value="">Выберите цель</option>
                  <option value="loss">Похудение</option>
                  <option value="mass">Набор массы</option>
                  <option value="quality">Улучшить качество тела</option>
                </select>
              </div>

              {error && (
                <p style={{ color: 'red', fontSize: 12, marginBottom: 8 }}>
                  {error}
                </p>
              )}

              <button type="submit" className="tg-btn tg-btn-primary">
                Отправить заявку
              </button>
            </form>
          )}
        </>
      )}

      {/* Модал/вьювер для плана */}
      {selectedPlanId && (
        <React.Suspense fallback={<div className="tg-card">Загрузка…</div>}>
          {(() => {
            const PlanModalLazy = React.lazy(() => import('../components/PlanModal'));
            return <PlanModalLazy id={selectedPlanId!} onClose={() => setSelectedPlanId(null)} />;
          })()}
        </React.Suspense>
      )}

    </div>
  );
}

export default UserHome;
