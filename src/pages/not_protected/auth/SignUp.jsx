import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import authService from "../../../services/authService";
import { useAuth } from "../../../context/AuthContext";

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { signIn } = useAuth(); // otomatik login için

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      // 1) Kayıt
      await authService.signUp({ username: email, password });
      // 2) Otomatik giriş
      const result = await signIn({ username: email, password });
      if (result?.success) {
        navigate("/dashboard");
      } else {
        // signIn başarısız olursa kullanıcıyı manuel girişe yönlendir
        navigate("/signin");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Kayıt işlemi başarısız oldu.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">Kayıt Ol</h2>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && (
            <div role="alert" className="p-3 text-sm rounded-lg bg-red-100 text-red-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              E-posta (Kullanıcı Adı)
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="ornek@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="block w-full rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Parola
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                placeholder="En az 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="block w-full rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? "Parolayı gizle" : "Parolayı göster"}
                className="absolute inset-y-0 right-2 my-auto rounded-md px-2 text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {showPw ? "🙈" : "👁️"}
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-500">En az 8 karakter önerilir.</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className={`w-full rounded-xl px-4 py-2 font-semibold text-white transition ${
              submitting ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
            } focus:outline-none focus:ring-2 focus:ring-green-500`}
          >
            {submitting ? "Kayıt olunuyor..." : "Kayıt Ol"}
          </button>

          <p className="text-center text-sm text-gray-600">
            Zaten hesabın var mı?{" "}
            <Link to="/signin" className="text-green-600 hover:underline">
              Giriş Yap
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
