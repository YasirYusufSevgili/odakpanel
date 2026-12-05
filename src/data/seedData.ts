import type { UserData } from '../types';

export const DEMO_USER_ID = 'demo-user';
export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = '1234';
export const DEMO_FULL_NAME = 'Deniz Kaya';

function toDateInputString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createEmptyUserData(): UserData {
  return {
    dailyFocus: {
      text: '',
      completed: false,
      updatedAt: new Date().toISOString(),
    },
    projects: [],
    ideas: [],
    dreams: [],
    learning: [],
    journal: [],
  };
}

export function createDemoUserData(): UserData {
  const now = new Date();
  const todayStr = toDateInputString(now);
  const twoDaysAgo = new Date(now);
  twoDaysAgo.setDate(now.getDate() - 2);
  const twoDaysAgoStr = toDateInputString(twoDaysAgo);
  const isoNow = now.toISOString();

  return {
    dailyFocus: {
      text: 'OdakPanel tasarım sistemini tamamlayıp haftalık öğrenme notlarını özetlemek',
      completed: false,
      updatedAt: isoNow,
    },
    projects: [
      {
        id: 'proj-demo-1',
        title: 'Minimalist Portföy & Blog Sitesi',
        description:
          'MDX tabanlı teknik yazılarımı ve vaka analizlerimi sergilediğim, hızlı açılan kişisel web sitesi.',
        status: 'devam_ediyor',
        progress: 72,
        tags: ['Yazılım', 'Tasarım'],
        liveUrl: 'https://denizkaya.dev',
        githubUrl: 'https://github.com/denizkaya/portfolio',
        createdAt: twoDaysAgo.toISOString(),
        updatedAt: isoNow,
      },
      {
        id: 'proj-demo-2',
        title: 'Pomodoro & Odak Asistanı',
        description:
          'Arka plan ambiyans sesleri ve günlük odak istatistikleri sunan masaüstü ve web zamanlayıcı.',
        status: 'planlaniyor',
        progress: 20,
        tags: ['Yazılım', 'Kişisel'],
        githubUrl: 'https://github.com/denizkaya/odak-timer',
        createdAt: twoDaysAgo.toISOString(),
        updatedAt: isoNow,
      },
      {
        id: 'proj-demo-3',
        title: 'UI Bileşen Kütüphanesi v1',
        description:
          'Kişisel projelerimde tekrar kullanabildiğim erişilebilir React ve Tailwind CSS bileşen seti.',
        status: 'tamamlandi',
        progress: 100,
        tags: ['Tasarım', 'Yazılım'],
        liveUrl: 'https://ui.denizkaya.dev',
        githubUrl: 'https://github.com/denizkaya/ui-kit',
        createdAt: twoDaysAgo.toISOString(),
        updatedAt: isoNow,
      },
    ],
    ideas: [
      {
        id: 'idea-demo-1',
        title: 'Türkçe Sesli Kitap Notu Özetleyici',
        description:
          'Yürüyüş sırasında alınan kısa ses kayıtlarını metne çevirip etiketli kitap notlarına dönüştüren mikro araç.',
        priority: 'yuksek',
        difficulty: 'orta',
        tags: ['Yapay Zeka', 'Üretkenlik'],
        createdAt: isoNow,
      },
      {
        id: 'idea-demo-2',
        title: 'Haftalık Alışkanlık Isı Haritası',
        description:
          'GitHub katkı grafiğine benzer şekilde okuma, spor ve kodlama alışkanlıklarını görselleştiren widget.',
        priority: 'orta',
        difficulty: 'kolay',
        tags: ['Kişisel', 'Veri Görselleştirme'],
        createdAt: isoNow,
      },
    ],
    dreams: [
      {
        id: 'dream-demo-1',
        title: 'Kendi SaaS Ürünümü Yayınlamak',
        description:
          'Tasarımından dağıtımına kadar tamamen kendi geliştirdiğim ilk mikro-SaaS ürününü 100 aktif kullanıcıya ulaştırmak.',
        imageUrl:
          'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',
        targetDate: '2027-06-01',
        achieved: false,
        createdAt: isoNow,
      },
      {
        id: 'dream-demo-2',
        title: 'Japonya Sonbahar Seyahati',
        description:
          'Kyoto ve Tokyo sokaklarında 2 haftalık dijital detoks, fotoğrafçılık ve kültür keşfi.',
        imageUrl:
          'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
        targetDate: '2027-10-15',
        achieved: false,
        createdAt: isoNow,
      },
    ],
    learning: [
      {
        id: 'learn-demo-1',
        title: 'TypeScript İleri Seviye Tip Sistemi',
        category: 'Teknoloji',
        status: 'ogreniliyor',
        resourceUrl: 'https://www.typescriptlang.org/docs/handbook/2/types-from-types.html',
        notes: 'Conditional types ve mapped types bölümlerinde pratik örnekler çözüyorum.',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
      {
        id: 'learn-demo-2',
        title: 'Atomik Alışkanlıklar — James Clear',
        category: 'Kitap',
        status: 'tamamlandi',
        notes: 'Küçük %1 iyileştirmelerin bileşik etkisi ve ortam tasarımı üzerine harika çıkarımlar.',
        createdAt: twoDaysAgo.toISOString(),
        updatedAt: isoNow,
      },
      {
        id: 'learn-demo-3',
        title: 'Sistem Tasarımı ve Ölçeklenebilir Mimari',
        category: 'Konu',
        status: 'baslanmadi',
        resourceUrl: 'https://roadmap.sh/system-design',
        notes: 'Önbellekleme stratejileri ve mesaj kuyrukları ile başlanacak.',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
    ],
    journal: [
      {
        id: 'journal-demo-1',
        date: todayStr,
        title: 'Yeni Sistem Kurulumu ve Haftalık Plan',
        content:
          'Bugün tüm projelerimi, fikirlerimi ve öğrenme hedeflerimi tek bir sade panelde topladım. Dağınık notlar yerine her sabah ilk olarak "Günün Odağı" kartına bakmak zihinsel netlik sağlıyor. Akşam 45 dakikalık TypeScript çalışması planlıyorum.',
        mood: 'odaklanmis',
        createdAt: isoNow,
        updatedAt: isoNow,
      },
      {
        id: 'journal-demo-2',
        date: twoDaysAgoStr,
        title: 'UI Kit Tamamlandı!',
        content:
          'Uzun süredir üzerinde çalıştığım temel bileşen kütüphanesinin ilk sürümünü tamamladım. Küçük adımlarla istikrarlı ilerlemenin ne kadar değerli olduğunu bir kez daha gördüm.',
        mood: 'harika',
        createdAt: twoDaysAgo.toISOString(),
        updatedAt: twoDaysAgo.toISOString(),
      },
    ],
  };
}
