import logo from "../assets/logo.png";
import Button from "../components/Button";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate(isAuthenticated ? "/home" : "/");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/signin");
  };

  return (
    <header className="bg-gray-800 text-white flex justify-center items-center">
      <div className="flex mx-24 justify-between w-full items-center">
        <div onClick={handleLogoClick} className="flex items-center py-4 gap-2 cursor-pointer">
          <img className="w-10" src={logo} alt="ChartFlow Logo" />
          <h1 className="font-bold text-lg">ChartFlow</h1>
        </div>

        <div>
          <ul className="flex items-center gap-6">
            {!isAuthenticated ? (
              <>
                <li><Link to="/signin">Sign In</Link></li>
                <li><Button to="/signup">Get Started</Button></li>
              </>
            ) : (
              <>
                <li>
                  <button onClick={handleSignOut} className="hover:text-stone-300">
                    Sign out
                  </button>
                </li>
                <li>
                  <Link to="/sheets" className="hover:text-stone-300">Archive</Link>
                </li>
                <li>
                  {/* İstersen direkt Button'u Link gibi kullan */}
                  <Button to="/excelprocess/new">Create</Button>
                  {/* veya onClick ile:
                  <Button onClick={() => navigate("/excelprocess")}>Create</Button>
                  */}
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </header>
  );
}
