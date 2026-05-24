import {
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from './firebase';
import type { User } from '@/types';

function toUser(u: FirebaseUser | null): User | null {
  if (!u) return null;
  return {
    uid: u.uid,
    displayName: u.displayName,
    email: u.email,
    photoURL: u.photoURL,
  };
}

function resizeToDataUrl(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(src);
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error('Canvas não suportado.')); return; }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      reject(new Error('Falha ao processar imagem.'));
    };
    img.src = src;
  });
}

const avatarKey = (uid: string) => `oc.avatar.${uid}`;

export const authService = {
  isConfigured: isFirebaseConfigured,

  subscribe(cb: (user: User | null) => void): () => void {
    if (!auth) {
      cb(null);
      return () => {};
    }
    return onAuthStateChanged(auth, (u) => {
      const user = toUser(u);
      if (user && u) {
        const localPhoto = localStorage.getItem(avatarKey(u.uid));
        if (localPhoto) user.photoURL = localPhoto;
      }
      cb(user);
    });
  },

  async signInWithGoogle(): Promise<User> {
    if (!auth) {
      throw new Error(
        'Firebase não configurado. Preencha o .env com as variáveis VITE_FIREBASE_*.',
      );
    }
    const result = await signInWithPopup(auth, googleProvider);
    const user = toUser(result.user);
    if (!user) throw new Error('Falha ao autenticar.');
    const localPhoto = localStorage.getItem(avatarKey(result.user.uid));
    if (localPhoto) user.photoURL = localPhoto;
    return user;
  },

  async signOut(): Promise<void> {
    if (auth) await fbSignOut(auth);
  },

  async updatePhoto(file: File): Promise<string> {
    if (!auth?.currentUser) {
      throw new Error('Usuário não autenticado.');
    }
    const dataUrl = await resizeToDataUrl(file, 128);
    try {
      localStorage.setItem(avatarKey(auth.currentUser.uid), dataUrl);
    } catch {
      throw new Error('Não foi possível salvar a foto. Tente uma imagem menor.');
    }
    return dataUrl;
  },

  mockUser(): User {
    return {
      uid: 'demo-user',
      displayName: 'Camila Mendes',
      email: 'demo@organizacash.app',
      photoURL: null,
    };
  },
};
