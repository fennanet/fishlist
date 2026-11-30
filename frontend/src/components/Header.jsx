import './Header.css'
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useState } from 'react';
import WaButtonGroup from '@awesome.me/webawesome/dist/react/button-group/index.js';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js'
import WaAvatar from '@awesome.me/webawesome/dist/react/avatar/index.js';
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import WaSwitch from '@awesome.me/webawesome/dist/react/switch/index.js';




export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const initials = user ? user.name[0].toUpperCase() : "?";
  const [displayCard, setDisplayCard] = useState(false);

  function pfpClick() {
    if (user) {
      setDisplayCard(!displayCard);
    } else {
      return
    }
  }

  function closeHandler() {
    setDisplayCard(false);
  }

  return (
      <header>
        <h1><wa-icon name="fish-fins"></wa-icon>fishlist</h1>
            <WaButtonGroup label="Alignment">
              <WaButton variant="brand" appearance={pathname === '/home' ? 'outlined' : 'filled-outlined'} size="m" pill onClick={() => navigate('/home')}>
                home
              </WaButton>
              <WaButton variant="brand" appearance={pathname === '/mylist' ? 'outlined' : 'filled-outlined'} size="m" pill onClick={() => navigate('/mylist')}>
                mijn verlanglijstje
              </WaButton>
              <WaButton variant="brand" appearance={pathname === '/name' ? 'outlined' : 'filled-outlined'} size="m" pill onClick={() => navigate('/name')}>
                mijn getrokken naam
              </WaButton>
            </WaButtonGroup>
        <WaAvatar initials={initials} variant="warning" onClick={pfpClick}></WaAvatar>
        <UserCard display={displayCard} closeHandler={closeHandler} />
      </header>
  );
}

function UserCard({ display, closeHandler }) {
    const { logout } = useAuth();
    const [dark, setScheme] = useColorScheme();

    if (!display) return null;

    return (
        <WaCard className="user-card">
            <div>
                <wa-icon onClick={() => setScheme(!dark)} name={dark ? 'sun' : 'moon'} label={dark ? 'Lichte modus' : 'Donkere modus'}></wa-icon>
                <wa-icon name="x" onClick={closeHandler}></wa-icon>

                <p id='logout' onClick={logout}>uitloggen</p>
            </div>
        </WaCard>
    );
}

function useColorScheme() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('wa-dark')
  );

  function setScheme(isDark) {
    document.documentElement.classList.toggle('wa-dark', isDark);
    localStorage.setItem('color-scheme', isDark ? 'dark' : 'light');
    setDark(isDark);
  }

  return [dark, setScheme];
}