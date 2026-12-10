/** Password rule shared by password reset and forced password-change flows. */
export const PASSWORD_POLICY_MESSAGE =
  "Use at least 8 characters and include at least one number or special character.";

/** Matches the API rule: 8+ characters and a digit or non-whitespace symbol. */
export function isPasswordPolicyValid(password: string): boolean {
  return password.length >= 8 && /[\p{Nd}]|[^\p{L}\p{Nd}\s]/u.test(password);
}
