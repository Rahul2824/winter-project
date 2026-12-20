import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Donations from './pages/Donations';
import DonationDetails from './pages/DonationDetails';
import DonorDashboard from './pages/DonorDashboard';
import AddDonation from './pages/AddDonation';
import ReceiverDashboard from './pages/ReceiverDashboard';
import MyRequests from './pages/MyRequests';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/donations" element={<Donations />} />
              <Route path="/donations/:id" element={<DonationDetails />} />

              <Route element={<ProtectedRoute allowedRoles={['donor']} />}>
                <Route path="/donor" element={<DonorDashboard />} />
                <Route path="/donor/add" element={<AddDonation />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['receiver']} />}>
                <Route path="/receiver" element={<ReceiverDashboard />} />
                <Route path="/receiver/requests" element={<MyRequests />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>

              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
