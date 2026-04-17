import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VideoCall from './pages/VideoCall';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/Admindeshboard';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Notification from './components/Notification';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/Register" element={<Register/>}/>
        <Route path='/Dashboard' element={<Dashboard/>}/>
        <Route path='/video/:roomId' element={<VideoCall/>}/>
        <Route path='Resetpassword' element={<ResetPassword/>}/>
        <Route path='admin' element={<AdminDashboard/>}/>
        <Route path='sidebar' element={<Sidebar/>}/>
        <Route path='navbar' element={<Navbar/>}/>
        <Route path='notification' element={<Notification/>}/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;