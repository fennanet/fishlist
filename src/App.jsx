import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Name from './pages/Name'
import MyList from './pages/MyList'

import Layout from './components/Layout'


export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/mylist" element={<MyList />} />
        <Route path="name" element={<Name />} /> 
        <Route path="*" element={<Home />} /> 
      </Route>
    </Routes>
  )
}
