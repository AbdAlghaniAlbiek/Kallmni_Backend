import { User } from '@prisma/client';
import { createClassFromType } from './types.helper';

export const UserClass = createClassFromType<User>();
