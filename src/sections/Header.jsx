import logo from "../assets/logo.png";
import Button from "../components/Button";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


export default function Header() {
  const { isAuthenticated } = useAuth();
  const {signOut} = useAuth();
  const navigate = useNavigate();

  const handleLogoClick = () => {
    // If authenticated, go to home page, otherwise go to landing page
    if (isAuthenticated) {
      navigate("/home");
    } else {
      navigate("/");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin');
  }

  return (
    <header className="bg-gray-800 text-white flex justify-center items-center">
      <div className="flex mx-24 justify-between w-full items-center">
        <div
          onClick={handleLogoClick}
          className="flex items-center  py-4 gap-2 cursor-pointer"
        >
          <img className="w-10" src={logo} alt="ChartFlow Logo" />
          <h1 className="font-bold text-lg">ChartFlow</h1>
        </div>

        <div>
          <ul className="flex items-center gap-6 cursor-pointer">
            {!isAuthenticated ? (
              <>
                <li>
                  <Link to="/signin"> Sign In</Link>
                </li>
                <li>
                  <Button>Get Started</Button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link onClick={handleSignOut} to="/signin"> Signout </Link>
                </li>
                <li>
                <Button to="/create">Create</Button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </header>
  );
}
