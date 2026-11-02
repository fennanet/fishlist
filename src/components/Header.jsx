import { use, useState } from 'react'
import './Header.css'
import WaButtonGroup from '@awesome.me/webawesome/dist/react/button-group/index.js';
import { useNavigate, useLocation } from 'react-router-dom';

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
      <header>
        <h1>wishlist</h1>
        <wa-button-group label="Alignment">
          <wa-button appearance={pathname === '/home' ? 'outlined' : 'filled-outlined'} size="m" pill onClick={() => navigate('/home')}>
            home
          </wa-button>
          <wa-button appearance={pathname === '/mylist' ? 'outlined' : 'filled-outlined'} size="m" pill onClick={() => navigate('/mylist')}>
            mijn verlanglijstje
          </wa-button>
          <wa-button appearance={pathname === '/name' ? 'outlined' : 'filled-outlined'} size="m" pill onClick={() => navigate('/name')}>
            naam trekken
          </wa-button>
        </wa-button-group>
        <wa-avatar initials="?" variant="warning" onClick={() => navigate('/login')}></wa-avatar>

      </header>
  );
}