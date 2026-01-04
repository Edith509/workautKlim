import { useEffect, useState } from 'react';
import Tabs from '../components/Tabs';

const API_BASE_URL = 'http://localhost:4000/api';

type ApplicationStatus = 'NEW' | 'APPROVED' | 'REJECTED';
type TrainingGoal = 'loss' | 'mass' | 'quality';
type TrainingStatus = 'ACTIVE' | 'ARCHIVED';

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

interface Training {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  status: TrainingStatus;
  planFileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

type Filter = 'ALL' | 'NEW' | 'APPROVED' | 'REJECTED';

function formatStatus(status: ApplicationStatus): string {
  switch (status) {
    case 'NEW':
      return 'Новая';
    case 'APPROVED':
      return 'Одобрена';
    case 'REJECTED':
      return 'Отклонена';
    default:
      return status;
  }
}

function formatGoal(goal: TrainingGoal): string {
  switch (goal) {
    case 'loss':
      return 'Похудение';
    case 'mass':
      return 'Набор массы';
    case 'quality':
      return 'Улучшить качество тела';
    default:
      return goal;
  }
}

function AdminHome() {
  const [activeTab, setActiveTab] = useState<'applications' | 'trainings'>(
    'applications',
  );

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // ===== Trainings state =====
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loadingTrainings, setLoadingTrainings] = useState<boolean>(false);
  const [errorTrainings, setErrorTrainings] = useState<string | null>(null);
  const [trainingFormData, setTrainingFormData] = useState({
    userId: '',
    title: '',
    description: '',
    planFileUrl: '',
  });
  const [creatingTraining, setCreatingTraining] = useState(false);
  const [planFile, setPlanFile] = useState<File | null>(null);

  // ===== загрузка заявок =====
  async function loadApplications(statusFilter?: ApplicationStatus) {
    try {
      setLoading(true);
      setError(null);

      const query =
        statusFilter && statusFilter !== 'NEW' && statusFilter !== 'APPROVED' && statusFilter !== 'REJECTED'
          ? ''
          : statusFilter
          ? `?status=${statusFilter}`
          : '';

      const res = await fetch(`${API_BASE_URL}/admin/applications${query}`);
      if (!res.ok) {
        throw new Error(`Ошибка загрузки заявок: ${res.status}`);
      }
      const data = (await res.json()) as Application[];
      setApplications(data);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Не удалось загрузить заявки');
    } finally {
      setLoading(false);
    }
  }

  // при первом заходе — грузим все заявки
  useEffect(() => {
    loadApplications();
    loadTrainings();
  }, []);

  // смена фильтра
  function handleFilterChange(nextFilter: Filter) {
    setFilter(nextFilter);
    if (nextFilter === 'ALL') {
      loadApplications();
    } else {
      loadApplications(nextFilter as ApplicationStatus);
    }
  }

  // ===== изменить статус заявки =====
  async function updateStatus(id: string, status: ApplicationStatus) {
    try {
      setUpdatingId(id);
      setError(null);

      const res = await fetch(
        `${API_BASE_URL}/admin/applications/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || 'Ошибка при обновлении статуса');
      }

      const updated = (await res.json()) as Application;

      // Обновляем список в стейте
      setApplications((prev) =>
        prev.map((app) => (app._id === updated._id ? updated : app)),
      );
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Не удалось обновить статус');
    } finally {
      setUpdatingId(null);
    }
  }

  // можно ещё дополнительно фильтровать на фронте (если хочется)
  const visibleApplications =
    filter === 'ALL'
      ? applications
      : applications.filter((app) => app.status === filter);

  // ===== загрузка тренировок =====
  async function loadTrainings() {
    try {
      setLoadingTrainings(true);
      setErrorTrainings(null);

      const res = await fetch(`${API_BASE_URL}/admin/trainings`);
      if (!res.ok) {
        throw new Error(`Ошибка загрузки тренировок: ${res.status}`);
      }
      const data = (await res.json()) as Training[];
      setTrainings(data);
    } catch (e: any) {
      console.error(e);
      setErrorTrainings(e.message || 'Не удалось загрузить тренировки');
    } finally {
      setLoadingTrainings(false);
    }
  }

  // ===== создание тренировки =====
  async function createTraining() {
    try {
      // Валидация
      if (!trainingFormData.userId.trim() || !trainingFormData.title.trim()) {
        setErrorTrainings('userId и title обязательны');
        return;
      }

      setCreatingTraining(true);
      setErrorTrainings(null);

      // Используем FormData для отправки файла
      const formData = new FormData();
      formData.append('userId', trainingFormData.userId);
      formData.append('title', trainingFormData.title);
      formData.append('description', trainingFormData.description);
      if (planFile) {
        formData.append('planFile', planFile);
      }

      const res = await fetch(`${API_BASE_URL}/admin/trainings`, {
        method: 'POST',
        body: formData,
        // НЕ устанавливаем Content-Type, браузер установит его автоматически как multipart/form-data
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || 'Ошибка при создании тренировки');
      }

      const newTraining = (await res.json()) as Training;

      // Добавляем в список
      setTrainings((prev) => [newTraining, ...prev]);

      // Очищаем форму
      setTrainingFormData({
        userId: '',
        title: '',
        description: '',
        planFileUrl: '',
      });
      setPlanFile(null);
    } catch (e: any) {
      console.error(e);
      setErrorTrainings(e.message || 'Не удалось создать тренировку');
    } finally {
      setCreatingTraining(false);
    }
  }

  // ===== удаление тренировки =====
  async function deleteTraining(id: string) {
    try {
      setErrorTrainings(null);

      const res = await fetch(`${API_BASE_URL}/admin/trainings/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || 'Ошибка при удалении тренировки');
      }

      // Удаляем из списка
      setTrainings((prev) => prev.filter((t) => t._id !== id));
    } catch (e: any) {
      console.error(e);
      setErrorTrainings(e.message || 'Не удалось удалить тренировку');
    }
  }

  return (
    <div>
      <Tabs
        tabs={[
          { id: 'applications', label: 'Заявки' },
          { id: 'trainings', label: 'Тренировки' }, // позже сделаем
        ]}
        activeId={activeTab}
        onChange={(id) =>
          setActiveTab(id as 'applications' | 'trainings')
        }
      />

      {activeTab === 'applications' && (
        <>
          {/* Фильтры */}
          <div
            style={{
              display: 'flex',
              gap: 8,
              marginBottom: 12,
              flexWrap: 'wrap',
            }}
          >
            <button
              className={`tg-chip ${filter === 'ALL' ? 'tg-chip-active' : ''}`}
              onClick={() => handleFilterChange('ALL')}
            >
              Все
            </button>
            <button
              className={`tg-chip ${filter === 'NEW' ? 'tg-chip-active' : ''}`}
              onClick={() => handleFilterChange('NEW')}
            >
              Новые
            </button>
            <button
              className={`tg-chip ${
                filter === 'APPROVED' ? 'tg-chip-active' : ''
              }`}
              onClick={() => handleFilterChange('APPROVED')}
            >
              Одобренные
            </button>
            <button
              className={`tg-chip ${
                filter === 'REJECTED' ? 'tg-chip-active' : ''
              }`}
              onClick={() => handleFilterChange('REJECTED')}
            >
              Отклонённые
            </button>
          </div>

          {loading && <p style={{ fontSize: 13 }}>Загрузка заявок...</p>}

          {error && (
            <p style={{ color: 'red', fontSize: 12, marginBottom: 8 }}>
              {error}
            </p>
          )}

          {!loading && visibleApplications.length === 0 && (
            <p style={{ fontSize: 13 }}>Пока нет заявок.</p>
          )}

          {visibleApplications.map((app) => (
            <div key={app._id} className="tg-card">
              <div className="tg-card-header">
                {app.name} ({app.age} лет)
              </div>
              <div className="tg-card-sub">userId: {app.userId}</div>

              <div style={{ fontSize: 13, marginTop: 8 }}>
                <div>
                  <b>Вес:</b> {app.weight} кг
                </div>
                <div>
                  <b>Рост:</b> {app.height} см
                </div>
                <div>
                  <b>Цель:</b> {formatGoal(app.goal)}
                </div>
                <div>
                  <b>Мед. противопоказания:</b> {app.medical}
                </div>
                <div className="tg-status" style={{ marginTop: 6 }}>
                  Статус: <b>{formatStatus(app.status)}</b>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  marginTop: 12,
                  justifyContent: 'flex-end',
                }}
              >
                {app.status === 'NEW' && (
                  <>
                    <button
                      className="tg-btn tg-btn-outline"
                      disabled={updatingId === app._id}
                      onClick={() => updateStatus(app._id, 'REJECTED')}
                    >
                      {updatingId === app._id
                        ? '...'
                        : 'Отклонить'}
                    </button>
                    <button
                      className="tg-btn tg-btn-primary"
                      disabled={updatingId === app._id}
                      onClick={() => updateStatus(app._id, 'APPROVED')}
                    >
                      {updatingId === app._id
                        ? '...'
                        : 'Одобрить'}
                    </button>
                  </>
                )}
                {app.status === 'APPROVED' && (
                  <span style={{ fontSize: 12, color: '#2e7d32' }}>
                    ✅ Одобрена
                  </span>
                )}
                {app.status === 'REJECTED' && (
                  <span style={{ fontSize: 12, color: '#b71c1c' }}>
                    ❌ Отклонена
                  </span>
                )}
              </div>
            </div>
          ))}
        </>
      )}

      {activeTab === 'trainings' && (
        <>
          {/* Форма создания тренировки */}
          <div className="tg-card" style={{ marginBottom: 20 }}>
            <div className="tg-card-header">Создать новую тренировку</div>

            {errorTrainings && (
              <p style={{ color: 'red', fontSize: 12, marginBottom: 8 }}>
                {errorTrainings}
              </p>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                type="text"
                placeholder="userId (например, 1001341655)"
                value={trainingFormData.userId}
                onChange={(e) =>
                  setTrainingFormData({
                    ...trainingFormData,
                    userId: e.target.value,
                  })
                }
                style={{
                  padding: '8px 12px',
                  fontSize: 13,
                  border: '1px solid #ccc',
                  borderRadius: 4,
                }}
              />

              <input
                type="text"
                placeholder="Название тренировки (обязательно)"
                value={trainingFormData.title}
                onChange={(e) =>
                  setTrainingFormData({
                    ...trainingFormData,
                    title: e.target.value,
                  })
                }
                style={{
                  padding: '8px 12px',
                  fontSize: 13,
                  border: '1px solid #ccc',
                  borderRadius: 4,
                }}
              />

              <input
                type="text"
                placeholder="Описание (опционально)"
                value={trainingFormData.description}
                onChange={(e) =>
                  setTrainingFormData({
                    ...trainingFormData,
                    description: e.target.value,
                  })
                }
                style={{
                  padding: '8px 12px',
                  fontSize: 13,
                  border: '1px solid #ccc',
                  borderRadius: 4,
                }}
              />

              <input
                type="file"
                accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                onChange={(e) => setPlanFile(e.target.files?.[0] || null)}
                style={{
                  padding: '8px 12px',
                  fontSize: 13,
                  border: '1px solid #ccc',
                  borderRadius: 4,
                }}
              />
              {planFile && (
                <p style={{ fontSize: 12, color: '#2e7d32' }}>
                  ✓ Выбран файл: {planFile.name}
                </p>
              )}

              <button
                className="tg-btn tg-btn-primary"
                onClick={createTraining}
                disabled={creatingTraining}
                style={{ alignSelf: 'flex-end' }}
              >
                {creatingTraining ? 'Создание...' : 'Создать'}
              </button>
            </div>
          </div>

          {/* Список тренировок */}
          {loadingTrainings && (
            <p style={{ fontSize: 13 }}>Загрузка тренировок...</p>
          )}

          {!loadingTrainings && trainings.length === 0 && (
            <p style={{ fontSize: 13 }}>Пока нет тренировок.</p>
          )}

          {trainings.map((training) => (
            <div key={training._id} className="tg-card">
              <div className="tg-card-header">{training.title}</div>
              <div className="tg-card-sub">userId: {training.userId}</div>

              <div style={{ fontSize: 13, marginTop: 8 }}>
                {training.description && (
                  <div>
                    <b>Описание:</b> {training.description}
                  </div>
                )}
                {training.planFileUrl && (
                  <div>
                    <b>План:</b>{' '}
                    <a
                      href={training.planFileUrl}
                      download
                      style={{ color: '#1976d2', textDecoration: 'none' }}
                    >
                      📥 Скачать файл
                    </a>
                  </div>
                )}
                <div className="tg-status" style={{ marginTop: 6 }}>
                  Статус:{' '}
                  <b style={{ color: training.status === 'ACTIVE' ? '#2e7d32' : '#b71c1c' }}>
                    {training.status}
                  </b>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  marginTop: 12,
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  className="tg-btn tg-btn-outline"
                  onClick={() => deleteTraining(training._id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default AdminHome;
