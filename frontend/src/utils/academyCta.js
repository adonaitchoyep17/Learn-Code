export const ACADEMY_REGISTER_PATH = "/academie/inscription";
export const LEARN_REGISTER_PATH = "/inscription";

export function academyRegisterHref(user) {
  return user ? "/academie" : ACADEMY_REGISTER_PATH;
}
