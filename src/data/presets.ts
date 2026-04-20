export interface Preset {
  label: string;
  width: number;
  height: number;
  icon: string;
  category: 'desktop' | 'mobile' | 'tablet' | 'social' | 'common';
}

export const presets: Preset[] = [
  // Desktop
  { label: 'Full HD', width: 1920, height: 1080, icon: '🖥️', category: 'desktop' },
  { label: '2K QHD', width: 2560, height: 1440, icon: '🖥️', category: 'desktop' },
  { label: '4K UHD', width: 3840, height: 2160, icon: '🖥️', category: 'desktop' },
  { label: 'Macbook Air', width: 1440, height: 900, icon: '💻', category: 'desktop' },
  { label: 'Macbook Pro', width: 1512, height: 982, icon: '💻', category: 'desktop' },
  { label: 'XGA', width: 1024, height: 768, icon: '🖥️', category: 'desktop' },

  // Mobile
  { label: 'iPhone 15 Pro', width: 393, height: 852, icon: '📱', category: 'mobile' },
  { label: 'iPhone SE', width: 375, height: 667, icon: '📱', category: 'mobile' },
  { label: 'Samsung S24', width: 360, height: 780, icon: '📱', category: 'mobile' },
  { label: 'Pixel 8', width: 412, height: 915, icon: '📱', category: 'mobile' },

  // Tablet
  { label: 'iPad Pro 12.9"', width: 1024, height: 1366, icon: '📟', category: 'tablet' },
  { label: 'iPad Air', width: 820, height: 1180, icon: '📟', category: 'tablet' },
  { label: 'Galaxy Tab S9', width: 800, height: 1280, icon: '📟', category: 'tablet' },

  // Social Media
  { label: 'Instagram Post', width: 1080, height: 1080, icon: '📸', category: 'social' },
  { label: 'Instagram Story', width: 1080, height: 1920, icon: '📸', category: 'social' },
  { label: 'Twitter/X Banner', width: 1500, height: 500, icon: '🐦', category: 'social' },
  { label: 'LinkedIn Banner', width: 1584, height: 396, icon: '💼', category: 'social' },
  { label: 'YouTube Thumbnail', width: 1280, height: 720, icon: '▶️', category: 'social' },
  { label: 'Facebook Cover', width: 851, height: 315, icon: '📘', category: 'social' },

  // Common UI
  { label: 'Hero Banner', width: 1200, height: 400, icon: '🎨', category: 'common' },
  { label: 'Card', width: 320, height: 240, icon: '🃏', category: 'common' },
  { label: 'Avatar', width: 128, height: 128, icon: '👤', category: 'common' },
  { label: 'Icon', width: 64, height: 64, icon: '🔷', category: 'common' },
  { label: 'Favicon', width: 32, height: 32, icon: '🔖', category: 'common' },
  { label: 'OG Image', width: 1200, height: 630, icon: '🌐', category: 'common' },
];

export const categories = [
  { key: 'desktop', label: 'Desktop', icon: '🖥️' },
  { key: 'mobile', label: 'Mobile', icon: '📱' },
  { key: 'tablet', label: 'Tablet', icon: '📟' },
  { key: 'social', label: 'Social', icon: '📸' },
  { key: 'common', label: 'UI', icon: '🎨' },
] as const;
