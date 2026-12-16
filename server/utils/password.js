const crypto = require('crypto');

// Easy-to-read characters only (no 0/O, 1/l/I) so a password can be read out or typed from paper
const LETTERS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ';
const DIGITS = '23456789';

const pick = (set) => set[crypto.randomInt(set.length)];

// 10 characters, always at least one letter and one digit (matches the password rule)
exports.generatePassword = () => {
  const chars = [pick(LETTERS), pick(DIGITS)];
  const all = LETTERS + DIGITS;
  while (chars.length < 10) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
};
