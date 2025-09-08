import { Link } from "react-router-dom";

export default function Button({ children, onClick, to, className = "", ...rest }) {
  const base =
    "inline-flex items-center justify-center text-sm font-custom-inter font-bold " +
    "rounded-full py-2 px-6 shadow-md transition-all duration-300 " +
    // normal hâl
    "bg-gradient-to-r from-buttonBlue to-buttonIndigo text-white " +
    // hover hâl
    "hover:bg-none hover:bg-white hover:text-buttonBlue hover:shadow-lg " +
    className;

  if (to) {
    return (
      <Link to={to} className={base} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={base} {...rest}>
      {children}
    </button>
  );
}
