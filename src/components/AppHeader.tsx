import logo from '../assets/logo.png';
import { UserIcon } from './Icons';

const WAVES = {
  client: 'M0 0H402V118C352 170 292 190 226 166C168 145 120 142 74 172C40 194 14 186 0 170Z',
  kitchen: 'M0 0H1280V150C1100 164 900 120 700 96C500 74 250 100 0 70Z',
};

export default function AppHeader({ variant = 'client' }: { variant?: 'client' | 'kitchen' }) {
  const viewBox = variant === 'kitchen' ? '0 0 1280 170' : '0 0 402 190';
  return (
    <header className={`app-header app-header--${variant}`}>
      <svg className="app-header__wave" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
        <path d={WAVES[variant]} fill="currentColor" />
      </svg>
      <div className="app-header__content">
        <img className="logo" src={logo} alt="Grano" />
        {/* Solo decorativo (como en el diseño): no hay login. */}
        {variant === 'client' && <UserIcon className="app-header__user" />}
      </div>
    </header>
  );
}
