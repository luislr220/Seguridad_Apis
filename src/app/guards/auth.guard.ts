import { CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const isLoggedIn = !!localStorage.getItem('rolUsu');
  const userRole = localStorage.getItem('rolUsu');

  if (!isLoggedIn) {
    return redirect('/');
  }

  const onlyAdmin = route.data['onlyAdmin'] === true;
  if (onlyAdmin && userRole !== '1') {
    return redirect('/home');
  }

  return true;
};

function redirect(path: string) {
  window.location.href = path;
  return false;
}
