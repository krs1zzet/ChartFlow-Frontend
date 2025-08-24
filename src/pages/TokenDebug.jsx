// src/pages/TokenDebug.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const TokenDebug = () => {
  const [token, setToken] = useState('');
  const [decodedToken, setDecodedToken] = useState(null);
  const [tokenInfo, setTokenInfo] = useState({});

  useEffect(() => {
    // Backend'in HttpOnly cookie'si JavaScript ile okunamaz
    // Bu güvenlik özelliğidir
    setToken('HttpOnly cookie - JavaScript cannot read (Security Feature)');
    
          // HttpOnly cookie'ler JavaScript ile okunamaz
      // Bu güvenlik özelliğidir
      setDecodedToken(null);
      setTokenInfo({
        issuedAt: 'N/A (HttpOnly)',
        expiresAt: 'N/A (HttpOnly)',
        isExpired: false,
        timeUntilExpiry: 0,
        tokenLength: 0
      });
  }, []);

  const copyToken = () => {
    alert('HttpOnly cookie cannot be copied - Security Feature!');
  };

  const clearToken = () => {
    // Backend'in HttpOnly cookie'si frontend'den silinemez
    alert('HttpOnly cookie cannot be cleared from frontend - Security Feature!');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">JWT Token Debug (Backend HttpOnly Cookie)</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Token Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h2 className="text-xl font-bold text-blue-800 mb-3">Token Information</h2>
              <div className="space-y-2">
                <div>
                  <span className="font-semibold">Storage Type:</span> 
                  <span className="text-green-600 font-bold"> Backend HttpOnly Cookie (Most Secure)</span>
                </div>
                <div>
                  <span className="font-semibold">Token Length:</span> {tokenInfo.tokenLength || 'N/A'}
                </div>
                <div>
                  <span className="font-semibold">Issued At:</span> {tokenInfo.issuedAt || 'N/A'}
                </div>
                <div>
                  <span className="font-semibold">Expires At:</span> {tokenInfo.expiresAt || 'N/A'}
                </div>
                <div>
                  <span className="font-semibold">Is Expired:</span> 
                  <span className={tokenInfo.isExpired ? 'text-red-600' : 'text-green-600'}>
                    {tokenInfo.isExpired ? ' Yes' : ' No'}
                  </span>
                </div>
                {tokenInfo.timeUntilExpiry && (
                  <div>
                    <span className="font-semibold">Time Until Expiry:</span> {tokenInfo.timeUntilExpiry} seconds
                  </div>
                )}
                <div>
                  <span className="font-semibold">Cookie Security:</span> 
                  <span className="text-green-600">HttpOnly, Secure, SameSite=Lax (Backend Managed)</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h2 className="text-xl font-bold text-green-800 mb-3">Actions</h2>
              <div className="space-y-3">
                <button
                  onClick={copyToken}
                  className="w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                  Copy Token to Clipboard
                </button>
                <button
                  onClick={clearToken}
                  className="w-full bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                >
                  Clear Token
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="w-full bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full Token */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-3">JWT Token Status</h2>
          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <p className="text-yellow-800 font-semibold">
              🔒 HttpOnly Cookie - JavaScript Cannot Read (Security Feature)
            </p>
            <p className="text-yellow-700 mt-2">
              Backend'in döndürdüğü HttpOnly cookie'ler JavaScript ile okunamaz. 
              Bu, XSS saldırılarına karşı en güvenli yöntemdir.
            </p>
          </div>
        </div>

        {/* All Cookies */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-3">Cookie Information</h2>
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <p className="text-blue-800 font-semibold">
              🍪 Backend HttpOnly Cookie
            </p>
            <p className="text-blue-700 mt-2">
              Backend'in döndürdüğü HttpOnly cookie'ler JavaScript ile listelenemez. 
              Bu, güvenlik özelliğidir.
            </p>
            <p className="text-blue-600 mt-2 text-sm">
              Cookie'leri görmek için: F12 → Application → Cookies → localhost
            </p>
          </div>
        </div>

        {/* Decoded Token */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-3">JWT Header</h2>
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
              <p className="text-yellow-800 font-semibold">
                🔒 HttpOnly Cookie - Cannot Decode
              </p>
              <p className="text-yellow-700 mt-2">
                HttpOnly cookie'ler JavaScript ile okunamadığı için decode edilemez.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-3">JWT Payload</h2>
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
              <p className="text-yellow-800 font-semibold">
                🔒 HttpOnly Cookie - Cannot Decode
              </p>
              <p className="text-yellow-700 mt-2">
                HttpOnly cookie'ler JavaScript ile okunamadığı için decode edilemez.
              </p>
            </div>
          </div>
        </div>

        {/* Console Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
          <h3 className="text-lg font-bold text-yellow-800 mb-2">Console Logları Nasıl Görülür?</h3>
          <ol className="list-decimal list-inside space-y-1 text-yellow-700">
            <li>Tarayıcıda <strong>F12</strong> tuşuna basın</li>
            <li><strong>Console</strong> sekmesine tıklayın</li>
            <li>Sayfayı yenileyin veya giriş yapın</li>
            <li>JWT token loglarını göreceksiniz</li>
            <li>Log seviyesini <strong>All levels</strong> olarak ayarlayın</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default TokenDebug;
