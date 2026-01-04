import { useAuth } from '../auth/AuthProvider';

export default function HeaderAuthControls() {
  const { user, status } = useAuth();

  // пока грузится — ничего не показываем
  if (status === 'loading') {
    return null;
  }

  // не авторизован — тоже ничего не показываем (App сам это обрабатывает)
  if (!user) {
    return null;
  }

  // авторизован — показываем имя / username
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <div style={{ color: '#333', fontWeight: 500 }}>
        {user.firstName || user.username || `id: ${user._id}`}
        {user.role ? ` — ${user.role}` : ''}
      </div>
    </div>
  );
}
