export function inferGender (title) {
  if (/\b(women|female|ladies|woman|lady|girl|girls|daughter|mother)\b/i.test(title)) return 'Female';
  if (/\b(men|male|gentlemen|boys|man|boy|father)\b/i.test(title)) return 'Male';
  return null;
};