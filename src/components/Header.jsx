import { use, useState } from 'react'
import './Header.css'
import WaButtonGroup from '@awesome.me/webawesome/dist/react/button-group/index.js';
import { useNavigate } from 'react-router-dom';
export default function App() {
  const navigate = useNavigate();

  return (
    <div className='body'>
      <div className='header'>
        <h1>wishlist</h1>
        <wa-button-group label="Alignment">
          <wa-button appearance="outline" size="m" pill onClick={() => navigate('/home')}>home</wa-button>
          <wa-button appearance="outline" size="m" pill onClick={() => navigate('/mylist')}>mijn verlanglijstje</wa-button>
          <wa-button appearance="outline" size="m" pill onClick={() => navigate('/name')}>naam trekken/getrokken naam</wa-button>
        </wa-button-group>

        <wa-avatar initials="F" variant="warning"></wa-avatar>

      </div>
    </div>
  );
}