import { useState } from 'react'
import './Header.css'
import WaButtonGroup from '@awesome.me/webawesome/dist/react/button-group/index.js';

export default function App() {
  return (
    <div className='body'>
      <div className='header'>
        <h1>wishlist</h1>
        <wa-button-group label="Alignment">
          <wa-button appearance="filled" size="m" pill>Left</wa-button>
          <wa-button appearance="filled" size="m" pill>Center</wa-button>
          <wa-button appearance="filled" size="m" pill>Right</wa-button>
        </wa-button-group>

        <wa-avatar initials="F" label="Avatar with initials: WA"></wa-avatar>

      </div>
    </div>
  );
}