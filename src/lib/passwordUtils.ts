import zxcvbn from 'zxcvbn';

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  avoidSimilar: boolean;
  excludeChars: string;
}

export interface PassphraseOptions {
  wordCount: number;
  separator: string;
  capitalization: 'lowercase' | 'capitalize' | 'uppercase';
}

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const SIMILAR_CHARS = /[Il1O0]/g;

// A small list of common/breached passwords for the warning feature
const COMMON_PASSWORDS = [
  'password', '123456', '123456789', 'qwerty', '12345', '12345678', '111111', '123123', 'admin', 'welcome'
];

export const generatePassword = (options: PasswordOptions): string => {
  let charset = '';
  if (options.uppercase) charset += UPPERCASE;
  if (options.lowercase) charset += LOWERCASE;
  if (options.numbers) charset += NUMBERS;
  if (options.symbols) charset += SYMBOLS;

  if (options.excludeChars) {
    const excludeSet = new Set(options.excludeChars.split(''));
    charset = charset.split('').filter(char => !excludeSet.has(char)).join('');
  }

  if (options.avoidSimilar) {
    charset = charset.replace(SIMILAR_CHARS, '');
  }

  if (charset.length === 0) return '';

  let password = '';
  const array = new Uint32Array(options.length);
  window.crypto.getRandomValues(array);

  for (let i = 0; i < options.length; i++) {
    password += charset[array[i] % charset.length];
  }

  return password;
};

// Mock wordlist for passphrase generation
const WORDLIST = [
  'apple', 'banana', 'cherry', 'dragon', 'eagle', 'forest', 'garden', 'harbor', 'island', 'jungle',
  'knight', 'lemon', 'mountain', 'nebula', 'ocean', 'planet', 'quartz', 'river', 'shadow', 'tiger',
  'ultra', 'valley', 'winter', 'xenon', 'yellow', 'zebra', 'amber', 'bright', 'crystal', 'desert',
  'echo', 'flame', 'glacier', 'horizon', 'iron', 'jade', 'karma', 'lunar', 'mist', 'night',
  'opal', 'pearl', 'river', 'silver', 'thunder', 'vortex', 'wave', 'zenith', 'alpha', 'bravo'
];

export const generatePassphrase = (options: PassphraseOptions): string => {
  const words: string[] = [];
  const array = new Uint32Array(options.wordCount);
  window.crypto.getRandomValues(array);

  for (let i = 0; i < options.wordCount; i++) {
    let word = WORDLIST[array[i] % WORDLIST.length];
    
    if (options.capitalization === 'capitalize') {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    } else if (options.capitalization === 'uppercase') {
      word = word.toUpperCase();
    }
    
    words.push(word);
  }

  return words.join(options.separator);
};

export const calculateEntropy = (password: string): number => {
  if (!password) return 0;
  const charsetSize = new Set(password.split('')).size;
  // This is a simplified entropy calculation: log2(charsetSize ^ length)
  // More accurately, we should use the pool size used to generate it
  // But for a general calculator, we estimate pool size
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;

  if (poolSize === 0) return 0;
  return Math.floor(password.length * Math.log2(poolSize));
};

export const checkBreached = (password: string): boolean => {
  const lower = password.toLowerCase();
  return COMMON_PASSWORDS.some(common => lower.includes(common));
};

export const getStrengthInfo = (password: string) => {
  const result = zxcvbn(password);
  return {
    score: result.score, // 0-4
    label: ['Very Weak', 'Weak', 'Medium', 'Strong', 'Very Strong'][result.score],
    crackTimes: {
      offline: result.crack_times_display.offline_fast_hashing_1e10_per_second,
      online: result.crack_times_display.online_no_throttling_10_per_second,
    },
    feedback: result.feedback,
  };
};
