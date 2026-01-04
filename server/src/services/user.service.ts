// src/services/user.service.ts
import { UserModel } from '../modules/user.model';
import { UserAttrs, UserDoc } from '../modules/user.types';

/**
 * Создаём или обновляем пользователя по telegramId.
 * Если пользователь уже есть — обновляем username / firstName / lastName.
 * Если нет — создаём с ролью USER.
 */
export async function upsertTelegramUser(attrs: UserAttrs): Promise<UserDoc> {
  const { telegramId, username, firstName, lastName, role } = attrs;

  const user = await UserModel.findOneAndUpdate(
    { telegramId },
    {
      $set: {
        username,
        firstName,
        lastName,
      },
      $setOnInsert: {
        role: role || 'USER',
      },
    },
    {
      new: true,
      upsert: true,
    },
  ).exec();

  return user.toObject() as UserDoc;
}
