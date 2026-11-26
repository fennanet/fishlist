import { Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Name from './pages/Name'
import MyList from './pages/MyList'
import Login from './pages/Login'
import Join from './pages/Join'

import Layout from './components/Layout'

let isLoggedIn = true;

export default function App() {
  let app;

  if (isLoggedIn) {
    app = (<Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/mylist" element={<MyList />} />
        <Route path="name" element={<Name />} /> 
        <Route path="login" element={<Login />} />
        <Route path='join' element={<Join />} />
        <Route path="*" element={<Home />} /> 
      </Route>
    </Routes>);
  } else {
    app = (<Routes>
      <Route element={<Layout />}>
        <Route path="*" element={<Login />} /> 
      </Route>
    </Routes>);
  }

  return app;
}
