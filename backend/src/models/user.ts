import {
  Model, Schema, model, Document,
} from 'mongoose';
import validator from 'validator';
import bcrypt from 'bcryptjs';
import AuthError from '../errors/auth-error';

export interface IUser {
  name?: string;
  email: string;
  password: string;
  tokens: { token: string }[];
}

interface UserModel extends Model<IUser> {
  findUserByCredentials: (
    email: string,
    password: string,
  ) => Promise<Document<IUser>>;
}

const userSchema = new Schema<IUser, UserModel>({
  name: {
    type: String,
    minlength: 2,
    maxlength: 30,
    default: 'Ё-мое',
  },
  email: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: (v: string) => validator.isEmail(v),
      message: 'Неправильный формат почты',
    },
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
  tokens: [
    {
      _id: false,
      token: {
        type: String,
        required: true,
      },
    },
  ],
});

userSchema.static(
  'findUserByCredentials',
  function findUserByCredentials(email: string, password: string) {
    return this.findOne({ email })
      .select('+password')
      .then((user) => {
        if (!user) {
          return Promise.reject(new AuthError('Неправильные почта или пароль'));
        }

        return bcrypt.compare(password, user.password).then((matched) => {
          if (!matched) {
            return Promise.reject(
              new AuthError('Неправильные почта или пароль'),
            );
          }
          return user;
        });
      });
  },
);

userSchema.set('toJSON', { versionKey: false });

export default model<IUser, UserModel>('User', userSchema);
