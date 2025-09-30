import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import Signup from './myComponents/Signup';
import Login from './myComponents/Login';
import Dashboard from './myComponents/Dashboard';
import StudentDashboard from './myComponents/StudentDashboard';

import { Toaster } from 'react-hot-toast';

const ProtectedRoute = ({ children }) => {
    const isLoggedIn = localStorage.getItem("TeacherID");
    return isLoggedIn ? children : <Navigate to="/login" />;
  };


function App() {

  
  return (
    <>
      <Router>
        <div className="App">
          {/* <nav className="navbar">
            <div className="navbar-logo">logo</div>
            <div className="navbar-links">
              <Link to="/">SignUp</Link>
              <Link to="/login">Login</Link>
              <Link to="/dashboard">Dashboard</Link>
            </div>
          </nav> */}

          <Routes>
            <Route path="/" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
            <Route path="/student-dashboard" element={<StudentDashboard />} />
          </Routes>
        </div>
      </Router>
      <Toaster position="top-right" toastOptions={{
        success: {
          className: "toast-success",
        },
        error: {
          className: "toast-error",
        },
      }} />
    </>
  );
}

export default App;
