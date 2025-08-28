// src/pages/Dashboard.jsx
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin'); // Çıkış yaptıktan sonra giriş sayfasına yönlendir
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md w-full">
        <h1 className="text-3xl font-bold mb-4 text-gray-800">Hoş Geldiniz!</h1>
        <p className="text-gray-600 mb-6">Bu korunan bir sayfadır. Sadece oturum açmış kullanıcılar burayı görebilir.</p>
        
        <div className="flex flex-col gap-4">
          <button
            onClick={() => navigate('/users')}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Kullanıcı Yönetimi
          </button>
          
          <button
            onClick={() => navigate('/debug')}
            className="bg-yellow-500 hover:bg-yellow-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            JWT Token Debug (HttpOnly)
          </button>
          
          <button
            onClick={handleSignOut}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Çıkış Yap
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;