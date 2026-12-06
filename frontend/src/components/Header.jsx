import './Header.css'
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useState } from 'react';
import WaAnimation from '@awesome.me/webawesome/dist/react/animation/index.js';
import WaAvatar from '@awesome.me/webawesome/dist/react/avatar/index.js';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js';
import WaButtonGroup from '@awesome.me/webawesome/dist/react/button-group/index.js';
import WaCard from '@awesome.me/webawesome/dist/react/card/index.js';
import WaIcon from '@awesome.me/webawesome/dist/react/icon/index.js';

export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useAuth();
  const initials = user ? user.name[0].toUpperCase() : '?';
  const [displayCard, setDisplayCard] = useState(false);
  const [fishPlaying, setFishPlaying] = useState(false);

  function pfpClick() {
    if (user) {
      setDisplayCard(!displayCard);
    }
  }

  function closeHandler() {
    setDisplayCard(false);
  }

  return (
    <header>
      <h1>
        <WaAnimation
          name="jello"
          duration={1000}
          iterations={1}
          play={fishPlaying}
          onWaFinish={() => setFishPlaying(false)}
        >
          <WaIcon name="fish-fins" onClick={() => setFishPlaying(true)} />
        </WaAnimation>
        fishlist
      </h1>

      <WaButtonGroup label="Alignment">
        <WaButton
          variant="brand"
          appearance={pathname === '/home' ? 'outlined' : 'filled-outlined'}
          size="medium"
          pill
          onClick={() => navigate('/home')}
        >
          home
        </WaButton>
        <WaButton
          variant="brand"
          appearance={pathname === '/mylist' ? 'outlined' : 'filled-outlined'}
          size="medium"
          pill
          onClick={() => navigate('/mylist')}
        >
          mijn verlanglijstje
        </WaButton>
        <WaButton
          variant="brand"
          appearance={pathname === '/name' ? 'outlined' : 'filled-outlined'}
          size="medium"
          pill
          onClick={() => navigate('/name')}
        >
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
        <WaIcon
          onClick={() => setScheme(!dark)}
          name={dark ? 'sun' : 'moon'}
          label={dark ? 'Lichte modus' : 'Donkere modus'}
        />
        <WaIcon name="x" onClick={closeHandler} />

        <p id="logout" onClick={logout}>uitloggen</p>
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