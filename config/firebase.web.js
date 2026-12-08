import { getAuth } from 'firebase/auth';

import { app, db } from './firebaseApp';

// Tarayıcı için kullanıcı oturum sistemini başlatır
const auth = getAuth(app);

export { auth, db };